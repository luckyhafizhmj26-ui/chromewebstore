import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { getCategories } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  await connection();
  const typeParam = request.nextUrl.searchParams.get("type");
  try {
    const type =
      typeParam === "EXTENSION" || typeParam === "THEME" ? typeParam : undefined;
    const categories = await getCategories(type);
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("Get categories error:", err);
    return NextResponse.json(
      { error: "Failed to load categories" },
      { status: 500 }
    );
  }
}
