import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(5, "Please write at least 5 characters in your review")
    .max(1000),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to submit a review" },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const item = await prisma.item.findUnique({ where: { slug } });
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid review input" },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const review = await tx.review.upsert({
        where: {
          itemId_userId: {
            itemId: item.id,
            userId: user.id,
          },
        },
        update: {
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        },
        create: {
          itemId: item.id,
          userId: user.id,
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatarColor: true,
            },
          },
        },
      });

      const stats = await tx.review.aggregate({
        where: { itemId: item.id },
        _avg: { rating: true },
        _count: { id: true },
      });

      const avgRating = Number((stats._avg.rating ?? 0).toFixed(1));
      const ratingCount = stats._count.id;

      await tx.item.update({
        where: { id: item.id },
        data: { avgRating, ratingCount },
      });

      return { review, avgRating, ratingCount };
    });

    revalidatePath(`/item/${slug}`);
    revalidatePath("/");
    revalidatePath("/extensions");
    revalidatePath("/themes");

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("Create review error:", err);
    return NextResponse.json(
      { error: "Failed to save review" },
      { status: 500 }
    );
  }
}
