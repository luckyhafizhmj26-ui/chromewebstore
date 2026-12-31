import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  role: z.enum(["USER", "DEVELOPER"]).optional().default("USER"),
  publisherName: z.string().trim().max(80).optional(),
  websiteUrl: z.string().trim().max(200).optional(),
});

const AVATAR_PALETTE = ["#0b57d0", "#137333", "#b06000", "#8430ce", "#c5221f"];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid registration input",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email is already registered" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const avatarColor =
      AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)];

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        role: parsed.data.role,
        avatarColor,
        publisherName:
          parsed.data.role === "DEVELOPER"
            ? parsed.data.publisherName?.trim() || parsed.data.name
            : null,
        websiteUrl: parsed.data.websiteUrl?.trim() || null,
        isVerifiedPublisher: false,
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
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Failed to register account" },
      { status: 500 }
    );
  }
}
