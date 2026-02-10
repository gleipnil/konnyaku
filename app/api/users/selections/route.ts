import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// EventSelection レスポンス型
interface EventSelectionWithEvent {
  id: string;
  userId: string;
  eventId: string;
  addedToCalendar: boolean;
  createdAt: string;
  event: {
    id: string;
    title: string;
    description: string | null;
    venue: string;
    venueType: string;
    area: string;
    prefecture: string;
    address: string | null;
    category: string;
    startDate: string;
    endDate: string | null;
    openingHours: string | null;
    admissionFee: string | null;
    imageUrl: string | null;
    websiteUrl: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    tags: Array<{
      id: string;
      tag: string;
    }>;
  };
}

// GET リクエストボディの型
interface GetSelectionsQuery {
  limit?: string;
  offset?: string;
}

// POST リクエストボディの型
interface CreateSelectionRequest {
  eventId: string;
}

// DELETE リクエストボディの型
interface DeleteSelectionRequest {
  eventId: string;
}

/**
 * GET: ユーザーの選択済みイベント一覧取得
 * 認証必須。ユーザーが選択したイベントの履歴を取得する
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // クエリパラメータから limit と offset を取得
    const { searchParams } = new URL(request.url);
    const limit = Math.min(
      parseInt(searchParams.get("limit") || "20"),
      100
    );
    const offset = Math.max(parseInt(searchParams.get("offset") || "0"), 0);

    // ユーザーの選択履歴を取得
    // include: event, tags
    // createdAt の降順でソート
    const selections = await prisma.eventSelection.findMany({
      where: { userId },
      include: {
        event: {
          include: {
            tags: {
              select: {
                id: true,
                tag: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });

    // レスポンス形式に変換
    const response: EventSelectionWithEvent[] = selections.map((selection) => ({
      id: selection.id,
      userId: selection.userId,
      eventId: selection.eventId,
      addedToCalendar: selection.addedToCalendar,
      createdAt: selection.createdAt.toISOString(),
      event: {
        id: selection.event.id,
        title: selection.event.title,
        description: selection.event.description,
        venue: selection.event.venue,
        venueType: selection.event.venueType,
        area: selection.event.area,
        prefecture: selection.event.prefecture,
        address: selection.event.address,
        category: selection.event.category,
        startDate: selection.event.startDate.toISOString(),
        endDate: selection.event.endDate?.toISOString() || null,
        openingHours: selection.event.openingHours,
        admissionFee: selection.event.admissionFee,
        imageUrl: selection.event.imageUrl,
        websiteUrl: selection.event.websiteUrl,
        isActive: selection.event.isActive,
        createdAt: selection.event.createdAt.toISOString(),
        updatedAt: selection.event.updatedAt.toISOString(),
        tags: selection.event.tags,
      },
    }));

    return NextResponse.json({
      selections: response,
      pagination: {
        limit,
        offset,
        total: selections.length,
      },
    });
  } catch (error) {
    console.error("Error fetching user selections:", error);
    return NextResponse.json(
      { error: "Failed to fetch user selections" },
      { status: 500 }
    );
  }
}

/**
 * POST: イベントを選択リストに追加
 * 認証必須。ユーザーが新しいイベントを選択する
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body: CreateSelectionRequest = await request.json();

    // リクエストボディのバリデーション
    if (!body.eventId) {
      return NextResponse.json(
        { error: "eventId is required" },
        { status: 400 }
      );
    }

    if (typeof body.eventId !== "string") {
      return NextResponse.json(
        { error: "eventId must be a string" },
        { status: 400 }
      );
    }

    // イベントの存在確認
    const event = await prisma.event.findUnique({
      where: { id: body.eventId },
      include: {
        tags: {
          select: {
            id: true,
            tag: true,
          },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    // EventSelectionをupsert
    // addedToCalendar: false（デフォルト）
    const selection = await prisma.eventSelection.upsert({
      where: {
        userId_eventId: {
          userId,
          eventId: body.eventId,
        },
      },
      update: {},
      create: {
        userId,
        eventId: body.eventId,
        addedToCalendar: false,
      },
      include: {
        event: {
          include: {
            tags: {
              select: {
                id: true,
                tag: true,
              },
            },
          },
        },
      },
    });

    // レスポンス形式に変換
    const response: EventSelectionWithEvent = {
      id: selection.id,
      userId: selection.userId,
      eventId: selection.eventId,
      addedToCalendar: selection.addedToCalendar,
      createdAt: selection.createdAt.toISOString(),
      event: {
        id: selection.event.id,
        title: selection.event.title,
        description: selection.event.description,
        venue: selection.event.venue,
        venueType: selection.event.venueType,
        area: selection.event.area,
        prefecture: selection.event.prefecture,
        address: selection.event.address,
        category: selection.event.category,
        startDate: selection.event.startDate.toISOString(),
        endDate: selection.event.endDate?.toISOString() || null,
        openingHours: selection.event.openingHours,
        admissionFee: selection.event.admissionFee,
        imageUrl: selection.event.imageUrl,
        websiteUrl: selection.event.websiteUrl,
        isActive: selection.event.isActive,
        createdAt: selection.event.createdAt.toISOString(),
        updatedAt: selection.event.updatedAt.toISOString(),
        tags: selection.event.tags,
      },
    };

    return NextResponse.json(
      { selection: response },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating user selection:", error);
    return NextResponse.json(
      { error: "Failed to create user selection" },
      { status: 500 }
    );
  }
}

/**
 * DELETE: イベントを選択リストから削除
 * 認証必須。ユーザーが選択したイベントを削除する
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body: DeleteSelectionRequest = await request.json();

    // リクエストボディのバリデーション
    if (!body.eventId) {
      return NextResponse.json(
        { error: "eventId is required" },
        { status: 400 }
      );
    }

    if (typeof body.eventId !== "string") {
      return NextResponse.json(
        { error: "eventId must be a string" },
        { status: 400 }
      );
    }

    // EventSelectionを削除
    const deleted = await prisma.eventSelection.deleteMany({
      where: {
        userId,
        eventId: body.eventId,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: "Selection not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Selection deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting user selection:", error);
    return NextResponse.json(
      { error: "Failed to delete user selection" },
      { status: 500 }
    );
  }
}
