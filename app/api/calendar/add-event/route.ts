import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { addEventToCalendar } from "@/lib/google-calendar";

// POST: イベントをGoogleカレンダーに追加
export async function POST(request: NextRequest) {
  try {
    // セッション認証チェック
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // リクエストボディからeventId取得
    const body = await request.json();
    const { eventId } = body;

    if (!eventId) {
      return NextResponse.json(
        { error: "Missing required field: eventId" },
        { status: 400 }
      );
    }

    // イベント情報取得（Prisma）
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        tags: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    // アクセストークン取得（AccountテーブルからGoogle provider）
    const account = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        provider: "google",
      },
    });

    if (!account || !account.access_token) {
      return NextResponse.json(
        { error: "Google Calendar is not connected. Please authorize access to your Google Calendar." },
        { status: 400 }
      );
    }

    // addEventToCalendar呼び出し
    const calendarEvent = await addEventToCalendar(
      account.access_token,
      event
    );

    // EventSelectionをupsert（addedToCalendar: true）
    const eventSelection = await prisma.eventSelection.upsert({
      where: {
        userId_eventId: {
          userId: session.user.id,
          eventId: eventId,
        },
      },
      update: {
        addedToCalendar: true,
      },
      create: {
        userId: session.user.id,
        eventId: eventId,
        addedToCalendar: true,
      },
    });

    // 成功レスポンス返却
    return NextResponse.json({
      message: "Event added to calendar successfully",
      calendarEvent,
      eventSelection,
    }, { status: 200 });
  } catch (error) {
    console.error("Error adding event to calendar:", error);
    return NextResponse.json(
      { error: "Failed to add event to calendar" },
      { status: 500 }
    );
  }
}
