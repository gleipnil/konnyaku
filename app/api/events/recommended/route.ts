import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getRecommendedEvents } from "@/lib/curation/recommendation";

/**
 * GET: おすすめイベント一覧取得（認証必須）
 * クエリパラメータ:
 * - limit: 取得件数（デフォルト10、最大100）
 * - offset: スキップする件数（デフォルト0）
 */
export async function GET(request: NextRequest) {
  try {
    // 認証チェック
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    // クエリパラメータの取得
    const limit = Math.min(
      parseInt(searchParams.get("limit") || "10"),
      100 // 最大100件
    );
    const offset = parseInt(searchParams.get("offset") || "0");

    // 入力値のバリデーション
    if (limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: "limit must be between 1 and 100" },
        { status: 400 }
      );
    }

    if (offset < 0) {
      return NextResponse.json(
        { error: "offset must be non-negative" },
        { status: 400 }
      );
    }

    // おすすめイベントを取得
    const events = await getRecommendedEvents(session.user.id, {
      limit,
      offset,
    });

    return NextResponse.json({
      events,
      message: events.length === 0
        ? "No recommended events found"
        : `Found ${events.length} recommended events`,
    });
  } catch (error) {
    console.error("Error fetching recommended events:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommended events" },
      { status: 500 }
    );
  }
}
