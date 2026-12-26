import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.toLowerCase().trim() || "";
  const category = sp.get("category");
  const station = sp.get("station");
  const hiddenGem = sp.get("hiddenGem") === "1" || sp.get("hiddenGem") === "true";
  const limit = Math.min(Number(sp.get("limit") ?? 60), 200);
  const offset = Math.max(Number(sp.get("offset") ?? 0), 0);

  const where = {
    ...(category && category !== "all" ? { category } : {}),
    ...(station && station !== "all" ? { stationSlug: station } : {}),
    ...(hiddenGem ? { hiddenGem: true } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
            { stationName: { contains: q, mode: "insensitive" as const } },
            { placeType: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.directoryPlace.findMany({
      where,
      orderBy: [{ stationSlug: "asc" }, { category: "asc" }, { name: "asc" }],
      take: limit,
      skip: offset,
    }),
    prisma.directoryPlace.count({ where }),
  ]);

  return NextResponse.json({
    items: items.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category,
      stationSlug: p.stationSlug,
      stationName: p.stationName,
      state: p.state,
      type: p.placeType,
      distanceKm: p.distanceKm,
      hiddenGem: p.hiddenGem,
      description: p.description,
      snippet: p.snippet,
      imageUrl: p.imageUrl,
      sourceUrl: p.sourceUrl,
    })),
    total,
    limit,
    offset,
  });
}
