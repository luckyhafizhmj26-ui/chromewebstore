import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { getSession } from "./auth";
import { safeJsonParse } from "./utils";

export const GUEST_INSTALLS_COOKIE = "cws_guest_installs";

export const OFFICIAL_EXTENSION_GROUP_BY_SLUG: Record<string, string> = {
  communication: "Productivity",
  "developer-tools": "Productivity",
  education: "Productivity",
  tools: "Productivity",
  "workflow-planning": "Productivity",
  "art-design-ext": "Lifestyle",
  entertainment: "Lifestyle",
  games: "Lifestyle",
  household: "Lifestyle",
  "just-for-fun": "Lifestyle",
  "news-weather": "Lifestyle",
  shopping: "Lifestyle",
  "social-networking": "Lifestyle",
  travel: "Lifestyle",
  "well-being": "Lifestyle",
  accessibility: "Make Chrome Yours",
  "functionality-ui": "Make Chrome Yours",
  "privacy-security": "Make Chrome Yours",
};

export function resolveCategoryGroupName(cat: {
  slug: string;
  type: string;
  groupName?: string | null;
}): string {
  if (cat.groupName) return cat.groupName;
  if (cat.type === "THEME") return "Themes";
  return OFFICIAL_EXTENSION_GROUP_BY_SLUG[cat.slug] ?? "Productivity";
}

export interface InstalledEntry {
  itemId: string;
  isEnabled: boolean;
}

export interface ItemCardData {
  id: string;
  slug: string;
  name: string;
  type: string;
  tagline: string;
  iconBg: string;
  iconName: string;
  iconUrl: string | null;
  bannerGradient: string;
  accentColor: string;
  isFeatured: boolean;
  isEditorsPick: boolean;
  version: string;
  installCount: number;
  avgRating: number;
  ratingCount: number;
  category: {
    id: string;
    name: string;
    slug: string;
    type: string;
  };
  developer: {
    id: string;
    name: string;
    publisherName: string | null;
    isVerifiedPublisher: boolean;
  };
  screenshots?: Array<{
    imageUrl: string;
    title: string;
  }>;
}

export const itemCardSelect = {
  id: true,
  slug: true,
  name: true,
  type: true,
  tagline: true,
  iconBg: true,
  iconName: true,
  iconUrl: true,
  bannerGradient: true,
  accentColor: true,
  isFeatured: true,
  isEditorsPick: true,
  version: true,
  installCount: true,
  avgRating: true,
  ratingCount: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      type: true,
    },
  },
  developer: {
    select: {
      id: true,
      name: true,
      publisherName: true,
      isVerifiedPublisher: true,
    },
  },
  screenshots: {
    take: 1,
    orderBy: { sortOrder: "asc" as const },
    select: {
      imageUrl: true,
      title: true,
    },
  },
} as const;

export async function getCategories(type?: "EXTENSION" | "THEME") {
  const rows = await prisma.category.findMany({
    where: type ? { type } : undefined,
    orderBy: [{ type: "asc" }, { sortOrder: "asc" }],
    include: {
      _count: {
        select: {
          items: {
            where: { status: "PUBLISHED" },
          },
        },
      },
    },
  });

  return rows.map((cat) => ({
    ...cat,
    groupName: resolveCategoryGroupName(cat),
  }));
}

async function buildTopChartFullLists() {
  const [popularAll, trendingAll, newestAll] = await Promise.all([
    prisma.item.findMany({
      where: { status: "PUBLISHED", type: "EXTENSION" },
      orderBy: [{ installCount: "desc" }],
      select: itemCardSelect,
    }),
    prisma.item.findMany({
      where: { status: "PUBLISHED", type: "EXTENSION" },
      orderBy: [
        { isFeatured: "desc" },
        { avgRating: "desc" },
        { ratingCount: "desc" },
        { installCount: "desc" },
      ],
      select: itemCardSelect,
    }),
    prisma.item.findMany({
      where: { status: "PUBLISHED", type: "EXTENSION" },
      orderBy: [{ createdAt: "desc" }, { updatedAt: "desc" }],
      select: itemCardSelect,
    }),
  ]);

  const popularTop3 = popularAll.slice(0, 3);
  const popularTopIds = new Set(popularTop3.map((i) => i.id));

  const trendingLead = trendingAll.filter((i) => !popularTopIds.has(i.id));
  const trendingOrdered = [
    ...trendingLead,
    ...trendingAll.filter((i) => popularTopIds.has(i.id)),
  ];
  const trendingTop3 = trendingOrdered.slice(0, 3);
  const usedIds = new Set([
    ...popularTop3.map((i) => i.id),
    ...trendingTop3.map((i) => i.id),
  ]);

  const newestLead = newestAll.filter((i) => !usedIds.has(i.id));
  const newestOrdered = [
    ...newestLead,
    ...newestAll.filter((i) => usedIds.has(i.id)),
  ];

  return {
    popular: popularAll,
    trending: trendingOrdered,
    newAndNotable: newestOrdered,
  };
}

export async function getDiscoverData() {
  const [
    collections,
    extensionCategories,
    themeCategories,
    featuredSpotlight,
    chartLists,
  ] = await Promise.all([
    prisma.collection.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        items: {
          orderBy: { sortOrder: "asc" },
          include: {
            item: {
              select: itemCardSelect,
            },
          },
        },
      },
    }),
    getCategories("EXTENSION"),
    getCategories("THEME"),
    prisma.item.findMany({
      where: { status: "PUBLISHED", isFeatured: true },
      orderBy: [{ isEditorsPick: "desc" }, { installCount: "desc" }],
      take: 10,
      select: itemCardSelect,
    }),
    buildTopChartFullLists(),
  ]);

  return {
    collections: collections.map((col) => ({
      ...col,
      items: col.items
        .map((ci) => ci.item)
        .filter(Boolean),
    })),
    extensionCategories,
    themeCategories,
    featuredSpotlight,
    topCharts: {
      trending: chartLists.trending.slice(0, 3),
      popular: chartLists.popular.slice(0, 3),
      newAndNotable: chartLists.newAndNotable.slice(0, 3),
    },
  };
}

const CHART_COLLECTION_META: Record<
  string,
  { title: string; subtitle: string; key: "trending" | "popular" | "newAndNotable" }
> = {
  trending: {
    title: "Trending",
    subtitle: "Extensions gaining rapid momentum across Chrome",
    key: "trending",
  },
  popular: {
    title: "Popular",
    subtitle: "Most installed extensions trusted by Chrome users",
    key: "popular",
  },
  "new-and-notable": {
    title: "New and notable",
    subtitle: "Recently launched and updated extensions worth discovering",
    key: "newAndNotable",
  },
};

export async function getCollectionBySlug(slug: string) {
  const chartMeta = CHART_COLLECTION_META[slug];
  if (chartMeta) {
    const chartLists = await buildTopChartFullLists();
    return {
      id: `chart-${slug}`,
      slug,
      title: chartMeta.title,
      subtitle: chartMeta.subtitle,
      isChart: true,
      items: chartLists[chartMeta.key],
    };
  }

  const collection = await prisma.collection.findUnique({
    where: { slug },
    include: {
      items: {
        orderBy: { sortOrder: "asc" },
        include: {
          item: {
            select: itemCardSelect,
          },
        },
      },
    },
  });

  if (!collection) return null;

  return {
    ...collection,
    isChart: false,
    items: collection.items.map((ci) => ci.item).filter(Boolean),
  };
}

export interface BrowseFilterParams {
  q?: string;
  type?: "EXTENSION" | "THEME";
  category?: string;
  group?: string;
  sort?: "featured" | "popular" | "rating" | "newest";
  minRating?: number;
  featuredOnly?: boolean;
  verifiedOnly?: boolean;
  privateOnly?: boolean;
}

export async function getBrowseItems(filters: BrowseFilterParams) {
  const where: Record<string, unknown> = {
    status: "PUBLISHED",
  };

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.category && filters.category !== "all") {
    where.category = { slug: filters.category };
  } else if (filters.group) {
    const slugsInGroup = Object.entries(OFFICIAL_EXTENSION_GROUP_BY_SLUG)
      .filter(([, grp]) => grp === filters.group)
      .map(([slug]) => slug);
    if (slugsInGroup.length > 0) {
      where.category = { slug: { in: slugsInGroup } };
    }
  }

  if (filters.featuredOnly) {
    where.OR = [
      { isEditorsPick: true },
      { isFeatured: true },
    ];
  }

  if (filters.verifiedOnly) {
    where.developer = { isVerifiedPublisher: true };
  }

  if (filters.privateOnly) {
    where.privacyPractice = {
      dataCollectedJson: "[]",
      sellsData: false,
      usesDataBeyondPurpose: false,
    };
  }

  if (filters.minRating && filters.minRating > 0) {
    where.avgRating = { gte: filters.minRating };
  }

  const trimmedQ = filters.q?.trim();
  if (trimmedQ) {
    const searchOr = [
      { name: { contains: trimmedQ } },
      { tagline: { contains: trimmedQ } },
      { description: { contains: trimmedQ } },
      { category: { name: { contains: trimmedQ } } },
      { developer: { publisherName: { contains: trimmedQ } } },
      { developer: { name: { contains: trimmedQ } } },
    ];
    if (where.OR) {
      where.AND = [{ OR: where.OR }, { OR: searchOr }];
      delete where.OR;
    } else {
      where.OR = searchOr;
    }
  }

  let orderBy: Array<Record<string, "asc" | "desc">> = [
    { isFeatured: "desc" },
    { installCount: "desc" },
  ];

  switch (filters.sort) {
    case "popular":
      orderBy = [{ installCount: "desc" }];
      break;
    case "rating":
      orderBy = [{ avgRating: "desc" }, { ratingCount: "desc" }];
      break;
    case "newest":
      orderBy = [{ updatedAt: "desc" }];
      break;
    default:
      orderBy = [{ isFeatured: "desc" }, { installCount: "desc" }];
  }

  return prisma.item.findMany({
    where,
    orderBy,
    select: itemCardSelect,
  });
}

export async function getItemBySlug(slug: string) {
  const item = await prisma.item.findUnique({
    where: { slug },
    include: {
      category: true,
      developer: {
        select: {
          id: true,
          name: true,
          publisherName: true,
          websiteUrl: true,
          isVerifiedPublisher: true,
          avatarColor: true,
        },
      },
      screenshots: {
        orderBy: { sortOrder: "asc" },
      },
      versions: {
        orderBy: { createdAt: "desc" },
      },
      privacyPractice: true,
      reviews: {
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatarColor: true,
            },
          },
        },
      },
    },
  });

  if (!item) return null;

  const sameCategoryItems = await prisma.item.findMany({
    where: {
      status: "PUBLISHED",
      categoryId: item.categoryId,
      id: { not: item.id },
    },
    orderBy: { installCount: "desc" },
    take: 4,
    select: itemCardSelect,
  });

  let relatedItems = [...sameCategoryItems];
  if (relatedItems.length < 4) {
    const existingIds = [item.id, ...relatedItems.map((i) => i.id)];
    const fallbackItems = await prisma.item.findMany({
      where: {
        status: "PUBLISHED",
        type: item.type,
        id: { notIn: existingIds },
      },
      orderBy: { installCount: "desc" },
      take: 4 - relatedItems.length,
      select: itemCardSelect,
    });
    relatedItems = [...relatedItems, ...fallbackItems];
  }

  return { item, relatedItems };
}

export async function getGuestInstallEntries(): Promise<InstalledEntry[]> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(GUEST_INSTALLS_COOKIE)?.value;
  const parsed = safeJsonParse<InstalledEntry[]>(raw, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (e) => e && typeof e.itemId === "string" && typeof e.isEnabled === "boolean"
  );
}

export async function getActiveInstallEntries(): Promise<InstalledEntry[]> {
  const session = await getSession();
  if (session) {
    const rows = await prisma.userInstall.findMany({
      where: { userId: session.userId },
      select: { itemId: true, isEnabled: true },
    });
    return rows;
  }
  return getGuestInstallEntries();
}

export async function getInstalledItemsDetailed() {
  const entries = await getActiveInstallEntries();
  if (entries.length === 0) return [];

  const ids = entries.map((e) => e.itemId);
  const items = await prisma.item.findMany({
    where: { id: { in: ids } },
    select: itemCardSelect,
  });

  const enabledMap = new Map(entries.map((e) => [e.itemId, e.isEnabled]));
  return items.map((item) => ({
    ...item,
    isEnabled: enabledMap.get(item.id) ?? true,
  }));
}
