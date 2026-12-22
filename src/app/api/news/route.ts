import { NextRequest, NextResponse } from "next/server";
import { getAggregatedNews } from "@/lib/rss";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const forceRefresh = request.nextUrl.searchParams.get("refresh") === "1";
    const data = await getAggregatedNews(forceRefresh);

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error("Failed to fetch RSS news:", error);
    return NextResponse.json(
      {
        error: "Không thể tải dữ liệu tin tức từ các nguồn RSS lúc này.",
        articles: [],
        fetchedAt: new Date().toISOString(),
        cached: false,
        stats: {
          totalSources: 0,
          succeededSources: 0,
          failedSources: [],
        },
      },
      { status: 500 }
    );
  }
}
