import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getActiveInstallEntries } from "@/lib/catalog";

export async function GET() {
  await connection();
  try {
    const [user, installedEntries] = await Promise.all([
      getCurrentUser(),
      getActiveInstallEntries(),
    ]);

    return NextResponse.json({
      user,
      installedEntries,
    });
  } catch (err) {
    console.error("Auth me error:", err);
    return NextResponse.json({ user: null, installedEntries: [] });
  }
}
