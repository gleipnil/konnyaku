import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// GET: イベント一覧取得（フィルタリング、ページネーション）
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // ページネーション
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    // フィルタリングパラメータ
    const prefecture = searchParams.get("prefecture");
    const area = searchParams.get("area");
    const category = searchParams.get("category");
    const venueType = searchParams.get("venueType");
    const startDateFrom = searchParams.get("startDateFrom");
    const startDateTo = searchParams.get("startDateTo");
    const isActive = searchParams.get("isActive");

    // フィルタ条件構築
    const where: any = {};

    if (prefecture) where.prefecture = prefecture;
    if (area) where.area = area;
    if (category) where.category = category;
    if (venueType) where.venueType = venueType;
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true";
    } else {
      where.isActive = true; // デフォルトはアクティブのみ
    }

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
    });
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

// POST: 新規イベント作成（認証必須）
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    // 必須フィールドのバリデーション
    const requiredFields = ["title", "venue", "venueType", "area", "prefecture", "category", "startDate"];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // タグを分離
    const { tags, ...eventData } = body;

    // イベント作成
    const event = await prisma.event.create({
      data: {
        ...eventData,
        startDate: new Date(eventData.startDate),
        endDate: eventData.endDate ? new Date(eventData.endDate) : null,
        createdBy: session.user.id,
        tags: tags && Array.isArray(tags) ? {
          create: tags.map((tag: string) => ({ tag })),
        } : undefined,
      },
      include: {
        tags: true,
      },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}
