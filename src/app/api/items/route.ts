import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getBrowseItems, itemCardSelect } from "@/lib/catalog";
import { slugify } from "@/lib/utils";
import { buildScreenshotSvg } from "@/lib/screenshot-svg";

const createItemSchema = z.object({
  type: z.enum(["EXTENSION", "THEME"]),
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(60),
  categoryId: z.string().min(1, "Category is required"),
  tagline: z.string().trim().min(10, "Tagline must be at least 10 characters").max(160),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(4000),
  version: z
    .string()
    .trim()
    .regex(/^\d+\.\d+(\.\d+)?$/, "Use semantic version like 1.0.0"),
  sizeLabel: z.string().trim().min(2).max(20).optional().default("1.2 MiB"),
  languages: z.string().trim().min(2).max(160).optional().default("English, Bahasa Indonesia"),
  iconName: z.string().trim().max(40).optional().default("Puzzle"),
  accentColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).optional().default("#0b57d0"),
  iconBg: z.string().trim().max(180).optional(),
  websiteUrl: z.string().trim().max(250).optional(),
  supportEmail: z.string().trim().max(120).optional(),
  status: z.enum(["PUBLISHED", "DRAFT"]).optional().default("PUBLISHED"),
  permissions: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        level: z.enum(["Low", "Medium", "High"]),
        description: z.string().trim().min(1),
      })
    )
    .optional()
    .default([]),
  dataCollected: z.array(z.string().trim()).optional().default([]),
  changelog: z.string().trim().max(1000).optional(),
  highlights: z.array(z.string().trim()).optional(),
});

export async function GET(request: NextRequest) {
  await connection();
  const sp = request.nextUrl.searchParams;
  try {
    const developerOnly = sp.get("developerOnly") === "true";

    if (developerOnly) {
      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const items = await prisma.item.findMany({
        where: { developerId: user.id },
        orderBy: { updatedAt: "desc" },
        select: {
          ...itemCardSelect,
          status: true,
          updatedAt: true,
          _count: { select: { reviews: true } },
        },
      });
      return NextResponse.json({ items });
    }

    const typeParam = sp.get("type");
    const sortParam = sp.get("sort");
    const filterParam = sp.get("filter");
    const minRatingRaw = Number(sp.get("minRating") || "0");

    const items = await getBrowseItems({
      q: sp.get("q") || undefined,
      type:
        typeParam === "EXTENSION" || typeParam === "THEME"
          ? typeParam
          : undefined,
      category: sp.get("category") || undefined,
      sort:
        sortParam === "popular" ||
        sortParam === "rating" ||
        sortParam === "newest" ||
        sortParam === "featured"
          ? sortParam
          : "featured",
      minRating: Number.isFinite(minRatingRaw) ? minRatingRaw : 0,
      featuredOnly:
        sp.get("featured") === "true" || filterParam === "editors-choice",
      verifiedOnly:
        sp.get("verified") === "true" || filterParam === "established",
      privateOnly: filterParam === "private",
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error("Get items error:", err);
    return NextResponse.json(
      { error: "Failed to load items" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    }
    if (user.role !== "DEVELOPER" && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Developer account required to publish items" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = createItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid item payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category || category.type !== data.type) {
      return NextResponse.json(
        { error: "Selected category does not match item type" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(data.name) || `item-${Date.now()}`;
    let finalSlug = baseSlug;
    let suffix = 2;
    while (await prisma.item.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${baseSlug}-${suffix++}`;
    }

    const accent = data.accentColor;
    const iconBg =
      data.iconBg || `linear-gradient(135deg, ${accent} 0%, #1e293b 100%)`;
    const bannerGradient =
      data.type === "THEME"
        ? `linear-gradient(135deg, #0f172a 0%, ${accent} 100%)`
        : `linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)`;

    const manifestJson = JSON.stringify(
      data.type === "THEME"
        ? {
            manifest_version: 3,
            name: data.name,
            version: data.version,
            description: data.tagline,
            theme: {
              colors: {
                frame: [24, 28, 38],
                toolbar: [40, 46, 62],
              },
            },
          }
        : {
            manifest_version: 3,
            name: data.name,
            version: data.version,
            description: data.tagline,
            permissions: data.permissions.map((p) => p.name),
            action: { default_popup: "popup.html" },
          },
      null,
      2
    );

    const screenshotDir = path.join(process.cwd(), "public", "screenshots");
    fs.mkdirSync(screenshotDir, { recursive: true });

    const highlights =
      data.highlights && data.highlights.length > 0
        ? data.highlights
        : [data.tagline, "Built with Manifest V3", "Fast & Privacy-First"];

    const slides: Array<{ variant: 1 | 2 | 3; badge: string; subtitle: string }> = [
      {
        variant: 1,
        badge: data.type === "THEME" ? "THEME OVERVIEW" : "NEW RELEASE",
        subtitle: data.tagline,
      },
      {
        variant: 2,
        badge: data.type === "THEME" ? "TOOLBAR & OMNIBOX" : "WORKSPACE PREVIEW",
        subtitle: highlights[0] || data.tagline,
      },
    ];

    const screenshotPaths: Array<{ title: string; caption: string; imageUrl: string; sortOrder: number }> = [];
    for (let i = 0; i < slides.length; i++) {
      const s = slides[i];
      const fileName = `${finalSlug}-${s.variant}.svg`;
      const svg = buildScreenshotSvg({
        title: data.name,
        subtitle: s.subtitle,
        badge: s.badge,
        type: data.type,
        accentColor: accent,
        bgStart: data.type === "THEME" ? "#0f172a" : "#eff6ff",
        bgEnd: data.type === "THEME" ? accent : "#dbeafe",
        variant: s.variant,
        highlights,
      });
      fs.writeFileSync(path.join(screenshotDir, fileName), svg, "utf8");
      screenshotPaths.push({
        title: `${data.name} — Preview ${s.variant}`,
        caption: s.subtitle,
        imageUrl: `/screenshots/${fileName}`,
        sortOrder: i,
      });
    }

    const created = await prisma.$transaction(async (tx) => {
      const item = await tx.item.create({
        data: {
          developerId: user.id,
          categoryId: category.id,
          type: data.type,
          name: data.name,
          slug: finalSlug,
          tagline: data.tagline,
          description: data.description,
          iconBg,
          iconName: data.iconName,
          bannerGradient,
          accentColor: accent,
          isFeatured: false,
          isEditorsPick: false,
          version: data.version,
          sizeLabel: data.sizeLabel,
          languages: data.languages,
          installCount: 1,
          avgRating: 0,
          ratingCount: 0,
          status: data.status,
          websiteUrl: data.websiteUrl || user.websiteUrl || null,
          supportEmail: data.supportEmail || user.email,
        },
      });

      await tx.itemScreenshot.createMany({
        data: screenshotPaths.map((sc) => ({
          itemId: item.id,
          ...sc,
        })),
      });

      await tx.itemVersion.create({
        data: {
          itemId: item.id,
          version: data.version,
          changelog: data.changelog || `Initial release v${data.version}`,
          manifestJson,
        },
      });

      await tx.itemPrivacyPractice.create({
        data: {
          itemId: item.id,
          permissionsJson: JSON.stringify(data.permissions),
          dataCollectedJson: JSON.stringify(data.dataCollected),
          sellsData: false,
          usesDataBeyondPurpose: false,
          privacyPolicyUrl: data.websiteUrl ? `${data.websiteUrl}/privacy` : null,
          declarationNote:
            data.type === "THEME"
              ? "Themes contain purely visual styles and artwork — zero background scripts."
              : "Developer certifies user data is never sold and only used for declared functionality.",
        },
      });

      return item;
    });

    revalidatePath("/");
    revalidatePath("/extensions");
    revalidatePath("/themes");
    revalidatePath("/developer");

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("Create item error:", err);
    return NextResponse.json(
      { error: "Failed to publish item" },
      { status: 500 }
    );
  }
}
