import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const replySchema = z.object({
  reply: z.string().trim().min(2, "Reply cannot be empty").max(1000),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const review = await prisma.review.findUnique({
      where: { id },
      include: { item: true },
    });
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }
    if (review.item.developerId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only the publisher can reply to this review" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = replySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reply" },
        { status: 400 }
      );
    }

    const updated = await prisma.review.update({
      where: { id: review.id },
      data: {
        developerReply: parsed.data.reply,
        developerRepliedAt: new Date(),
      },
    });

    revalidatePath(`/item/${review.item.slug}`);
    return NextResponse.json({ review: updated });
  } catch (err) {
    console.error("Developer reply error:", err);
    return NextResponse.json(
      { error: "Failed to save reply" },
      { status: 500 }
    );
  }
}
