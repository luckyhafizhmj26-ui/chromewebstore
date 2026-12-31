import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  getGuestInstallEntries,
  GUEST_INSTALLS_COOKIE,
  InstalledEntry,
} from "@/lib/catalog";

const installSchema = z.object({
  action: z.enum(["install", "uninstall", "toggle"]).default("install"),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const item = await prisma.item.findUnique({ where: { slug } });
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = installSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const action = parsed.data.action;
    const user = await getCurrentUser();

    if (user) {
      const existing = await prisma.userInstall.findUnique({
        where: { userId_itemId: { userId: user.id, itemId: item.id } },
      });

      let installed = Boolean(existing);
      let isEnabled = existing?.isEnabled ?? true;
      let updatedCount = item.installCount;

      if (action === "install" && !existing) {
        await prisma.$transaction([
          prisma.userInstall.create({
            data: { userId: user.id, itemId: item.id, isEnabled: true },
          }),
          prisma.item.update({
            where: { id: item.id },
            data: { installCount: { increment: 1 } },
          }),
        ]);
        installed = true;
        isEnabled = true;
        updatedCount += 1;
      } else if (action === "uninstall" && existing) {
        await prisma.$transaction([
          prisma.userInstall.delete({ where: { id: existing.id } }),
          prisma.item.update({
            where: { id: item.id },
            data: { installCount: Math.max(0, item.installCount - 1) },
          }),
        ]);
        installed = false;
        updatedCount = Math.max(0, item.installCount - 1);
      } else if (action === "toggle" && existing) {
        const nextEnabled = !existing.isEnabled;
        await prisma.userInstall.update({
          where: { id: existing.id },
          data: { isEnabled: nextEnabled },
        });
        installed = true;
        isEnabled = nextEnabled;
      }

      revalidatePath(`/item/${slug}`);
      revalidatePath("/installed");
      return NextResponse.json({
        installed,
        isEnabled,
        installCount: updatedCount,
      });
    }

    // Guest cookie-backed persistence so Add to Chrome works immediately without forced sign-in
    const guestEntries = await getGuestInstallEntries();
    const index = guestEntries.findIndex((e) => e.itemId === item.id);
    let nextEntries: InstalledEntry[] = [...guestEntries];
    let installed = index !== -1;
    let isEnabled = index !== -1 ? guestEntries[index].isEnabled : true;
    let updatedCount = item.installCount;

    if (action === "install" && index === -1) {
      nextEntries.push({ itemId: item.id, isEnabled: true });
      const updated = await prisma.item.update({
        where: { id: item.id },
        data: { installCount: { increment: 1 } },
        select: { installCount: true },
      });
      installed = true;
      isEnabled = true;
      updatedCount = updated.installCount;
    } else if (action === "uninstall" && index !== -1) {
      nextEntries = nextEntries.filter((e) => e.itemId !== item.id);
      const updated = await prisma.item.update({
        where: { id: item.id },
        data: { installCount: Math.max(0, item.installCount - 1) },
        select: { installCount: true },
      });
      installed = false;
      updatedCount = updated.installCount;
    } else if (action === "toggle" && index !== -1) {
      isEnabled = !nextEntries[index].isEnabled;
      nextEntries[index] = { itemId: item.id, isEnabled };
      installed = true;
    }

    revalidatePath(`/item/${slug}`);
    revalidatePath("/installed");

    const res = NextResponse.json({
      installed,
      isEnabled,
      installCount: updatedCount,
    });

    res.cookies.set(GUEST_INSTALLS_COOKIE, JSON.stringify(nextEntries), {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (err) {
    console.error("Install toggle error:", err);
    return NextResponse.json(
      { error: "Failed to update installation status" },
      { status: 500 }
    );
  }
}
