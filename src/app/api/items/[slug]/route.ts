import { NextResponse } from "next/server";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getItemBySlug } from "@/lib/catalog";

const patchItemSchema = z.object({
  name: z.string().trim().min(3).max(60).optional(),
  tagline: z.string().trim().min(10).max(160).optional(),
  description: z.string().trim().min(20).max(4000).optional(),
  status: z.enum(["PUBLISHED", "DRAFT"]).optional(),
  newVersion: z
    .string()
    .trim()
    .regex(/^\d+\.\d+(\.\d+)?$/, "Use semantic version like 1.1.0")
    .optional(),
  changelog: z.string().trim().max(1000).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  await connection();
  try {
    const { slug } = await params;
    const data = await getItemBySlug(slug);
    if (!data) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (err) {
    console.error("Get item detail error:", err);
    return NextResponse.json(
      { error: "Failed to load item" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { slug } = await params;
    const existing = await prisma.item.findUnique({
      where: { slug },
      include: { privacyPractice: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    if (existing.developerId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = patchItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      const item = await tx.item.update({
        where: { id: existing.id },
        data: {
          name: data.name ?? existing.name,
          tagline: data.tagline ?? existing.tagline,
          description: data.description ?? existing.description,
          status: data.status ?? existing.status,
          version: data.newVersion ?? existing.version,
        },
      });

      if (data.newVersion) {
        await tx.itemVersion.create({
          data: {
            itemId: existing.id,
            version: data.newVersion,
            changelog: data.changelog || `Released v${data.newVersion}`,
            manifestJson: JSON.stringify(
              {
                manifest_version: 3,
                name: item.name,
                version: data.newVersion,
                description: item.tagline,
              },
              null,
              2
            ),
          },
        });
      }

      return item;
    });

    revalidatePath("/");
    revalidatePath("/extensions");
    revalidatePath("/themes");
    revalidatePath(`/item/${slug}`);
    revalidatePath("/developer");

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("Patch item error:", err);
    return NextResponse.json(
      { error: "Failed to update item" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { slug } = await params;
    const existing = await prisma.item.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    if (existing.developerId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.item.delete({ where: { id: existing.id } });

    revalidatePath("/");
    revalidatePath("/extensions");
    revalidatePath("/themes");
    revalidatePath("/developer");

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete item error:", err);
    return NextResponse.json(
      { error: "Failed to delete item" },
      { status: 500 }
    );
  }
}
