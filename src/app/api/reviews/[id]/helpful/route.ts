import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const updated = await prisma.review.update({
      where: { id },
      data: { helpfulCount: { increment: 1 } },
      select: { id: true, helpfulCount: true },
    });
    return NextResponse.json({ review: updated });
  } catch (err) {
    console.error("Helpful vote error:", err);
    return NextResponse.json(
      { error: "Failed to mark review helpful" },
      { status: 500 }
    );
  }
}
