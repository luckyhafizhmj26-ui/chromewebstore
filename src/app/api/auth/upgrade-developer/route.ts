import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getCurrentUser,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";

const upgradeSchema = z.object({
  publisherName: z
    .string()
    .trim()
    .min(2, "Publisher name must be at least 2 characters")
    .max(80),
  websiteUrl: z.string().trim().max(200).optional(),
});

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Please sign in first" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = upgradeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid publisher details" },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        role: "DEVELOPER",
        publisherName: parsed.data.publisherName,
        websiteUrl: parsed.data.websiteUrl || currentUser.websiteUrl,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarColor: true,
        publisherName: true,
        websiteUrl: true,
        isVerifiedPublisher: true,
      },
    });

    const token = await signSessionToken({
      userId: updated.id,
      email: updated.email,
      role: updated.role,
    });

    const res = NextResponse.json({ user: updated });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Upgrade developer error:", err);
    return NextResponse.json(
      { error: "Failed to enable developer access" },
      { status: 500 }
    );
  }
}
