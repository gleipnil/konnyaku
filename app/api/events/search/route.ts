import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: イベント検索
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // ページネーション
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    // 検索パラメータ
    const keyword = searchParams.get("keyword");
    const category = searchParams.get("category");
    const area = searchParams.get("area");
    const prefecture = searchParams.get("prefecture");
    const venueType = searchParams.get("venueType");
    const startDateFrom = searchParams.get("startDateFrom");
    const startDateTo = searchParams.get("startDateTo");
    const tag = searchParams.get("tag");

    // 検索条件構築
    const where: any = {
      isActive: true, // デフォルトでアクティブのみ
    };

    // キーワード検索（title, description, venue, address）
    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { description: { contains: keyword } },
        { venue: { contains: keyword } },
        { address: { contains: keyword } },
      ];
    }

    // フィルタ条件
    if (category) where.category = category;
    if (area) where.area = area;
    if (prefecture) where.prefecture = prefecture;
    if (venueType) where.venueType = venueType;

    // 日付範囲フィルタ
    if (startDateFrom || startDateTo) {
      where.startDate = {};
      if (startDateFrom) {
        where.startDate.gte = new Date(startDateFrom);
      }
      if (startDateTo) {
        where.startDate.lte = new Date(startDateTo);
      }
    }

    // タグフィルタ
    if (tag) {
      where.tags = {
        some: {
          tag: { contains: tag },
        },
      };
    }

    // データ取得
    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startDate: "asc" },
        include: {
          tags: true,
          _count: {
            select: { selections: true },
          },
        },
      }),
      prisma.event.count({ where }),
    ]);

    return NextResponse.json({
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      query: {
        keyword,
        category,
        area,
        prefecture,
        venueType,
        startDateFrom,
        startDateTo,
        tag,
      },
    });
  } catch (error) {
    console.error("Error searching events:", error);
    return NextResponse.json(
      { error: "Failed to search events" },
      { status: 500 }
    );
  }
}
