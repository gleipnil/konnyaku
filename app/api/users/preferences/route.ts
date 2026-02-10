import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// ユーザー設定のレスポンス型
interface UserPreferenceResponse {
  id: string;
  userId: string;
  interestedCategories: string[];
  interestedAreas: string[];
  notificationEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// リクエストボディの型
interface UpdatePreferenceRequest {
  interestedCategories?: string[];
  interestedAreas?: string[];
  notificationEnabled?: boolean;
}

/**
 * GET: ユーザー設定取得
 * 認証必須。ユーザーの関心カテゴリ、エリア、通知設定を取得する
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

    // ユーザー設定を取得
    const preference = await prisma.userPreference.findUnique({
      where: { userId },
    });

    if (!preference) {
      return NextResponse.json(
        {
          error: "User preference not found",
        },
        { status: 404 }
      );
    }

    // JSONをパース
    const response: UserPreferenceResponse = {
      id: preference.id,
      userId: preference.userId,
      interestedCategories: JSON.parse(preference.interestedCategories),
      interestedAreas: JSON.parse(preference.interestedAreas),
      notificationEnabled: preference.notificationEnabled,
      createdAt: preference.createdAt.toISOString(),
      updatedAt: preference.updatedAt.toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching user preference:", error);
    return NextResponse.json(
      { error: "Failed to fetch user preference" },
      { status: 500 }
    );
  }
}

/**
 * PUT: ユーザー設定更新
 * 認証必須。ユーザーの関心カテゴリ、エリア、通知設定を更新する
 * 設定がない場合は新規作成（upsert）
 */
export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body: UpdatePreferenceRequest = await request.json();

    // リクエストボディのバリデーション
    if (
      !body.interestedCategories &&
      !body.interestedAreas &&
      body.notificationEnabled === undefined
    ) {
      return NextResponse.json(
        { error: "At least one field must be provided for update" },
        { status: 400 }
      );
    }

    // interestedCategoriesのバリデーション
    if (body.interestedCategories !== undefined) {
      if (!Array.isArray(body.interestedCategories)) {
        return NextResponse.json(
          { error: "interestedCategories must be an array" },
          { status: 400 }
        );
      }
      if (!body.interestedCategories.every((cat) => typeof cat === "string")) {
        return NextResponse.json(
          { error: "interestedCategories must contain only strings" },
          { status: 400 }
        );
      }
    }

    // interestedAreasのバリデーション
    if (body.interestedAreas !== undefined) {
      if (!Array.isArray(body.interestedAreas)) {
        return NextResponse.json(
          { error: "interestedAreas must be an array" },
          { status: 400 }
        );
      }
      if (!body.interestedAreas.every((area) => typeof area === "string")) {
        return NextResponse.json(
          { error: "interestedAreas must contain only strings" },
          { status: 400 }
        );
      }
    }

    // notificationEnabledのバリデーション
    if (body.notificationEnabled !== undefined) {
      if (typeof body.notificationEnabled !== "boolean") {
        return NextResponse.json(
          { error: "notificationEnabled must be a boolean" },
          { status: 400 }
        );
      }
    }

    // 更新データの構築
    const updateData: any = {};
    if (body.interestedCategories !== undefined) {
      updateData.interestedCategories = JSON.stringify(body.interestedCategories);
    }
    if (body.interestedAreas !== undefined) {
      updateData.interestedAreas = JSON.stringify(body.interestedAreas);
    }
    if (body.notificationEnabled !== undefined) {
      updateData.notificationEnabled = body.notificationEnabled;
    }

    // upsert（存在しなければ作成、存在すれば更新）
    const preference = await prisma.userPreference.upsert({
      where: { userId },
      update: updateData,
      create: {
        userId,
        interestedCategories: JSON.stringify(
          body.interestedCategories || []
        ),
        interestedAreas: JSON.stringify(body.interestedAreas || []),
        notificationEnabled: body.notificationEnabled ?? true,
      },
    });

    // JSONをパース
    const response: UserPreferenceResponse = {
      id: preference.id,
      userId: preference.userId,
      interestedCategories: JSON.parse(preference.interestedCategories),
      interestedAreas: JSON.parse(preference.interestedAreas),
      notificationEnabled: preference.notificationEnabled,
      createdAt: preference.createdAt.toISOString(),
      updatedAt: preference.updatedAt.toISOString(),
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error updating user preference:", error);
    return NextResponse.json(
      { error: "Failed to update user preference" },
      { status: 500 }
    );
  }
}
