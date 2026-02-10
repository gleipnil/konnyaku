import { z } from 'zod';
import {
  VENUE_TYPES,
  AREAS,
  CATEGORIES,
  PREFECTURES,
  VenueType,
  Area,
  Category,
  Prefecture,
} from '@/lib/utils/constants';

// ヘルパー関数: 定数オブジェクトのキーをZodエニュムに変換
const createEnumFromConstant = <T extends Record<string, any>>(
  constant: T
): [keyof T, ...(keyof T)[]] => {
  const keys = Object.keys(constant) as (keyof T)[];
  return [keys[0], ...keys.slice(1)];
};

// ========================================
// eventCreateSchema: イベント作成時のバリデーション
// ========================================
export const eventCreateSchema = z.object({
  title: z
    .string()
    .min(1, 'タイトルを入力してください')
    .max(200, 'タイトルは200文字以内で入力してください'),
  description: z
    .string()
    .max(2000, '説明は2000文字以内で入力してください')
    .optional()
    .or(z.literal('')),
  venue: z
    .string()
    .min(1, '会場名を入力してください')
    .max(100, '会場名は100文字以内で入力してください'),
  venueType: z.enum(
    createEnumFromConstant(VENUE_TYPES),
    {
      errorMap: () => ({
        message: '有効な施設タイプを選択してください',
      }),
    }
  ) as z.ZodType<VenueType>,
  area: z.enum(
    createEnumFromConstant(AREAS),
    {
      errorMap: () => ({
        message: '有効なエリアを選択してください',
      }),
    }
  ) as z.ZodType<Area>,
  prefecture: z.enum(
    createEnumFromConstant(PREFECTURES),
    {
      errorMap: () => ({
        message: '有効な都道府県を選択してください',
      }),
    }
  ) as z.ZodType<Prefecture>,
  address: z
    .string()
    .max(200, '住所は200文字以内で入力してください')
    .optional()
    .or(z.literal('')),
  category: z.enum(
    createEnumFromConstant(CATEGORIES),
    {
      errorMap: () => ({
        message: '有効なカテゴリを選択してください',
      }),
    }
  ) as z.ZodType<Category>,
  startDate: z
    .string()
    .datetime({ offset: true })
    .or(z.date()),
  endDate: z
    .string()
    .datetime({ offset: true })
    .or(z.date())
    .optional(),
  openingHours: z
    .string()
    .max(100, '営業時間は100文字以内で入力してください')
    .optional()
    .or(z.literal('')),
  admissionFee: z
    .string()
    .max(100, '入場料は100文字以内で入力してください')
    .optional()
    .or(z.literal('')),
  imageUrl: z
    .string()
    .url('有効なURL形式で入力してください')
    .optional()
    .or(z.literal('')),
  websiteUrl: z
    .string()
    .url('有効なURL形式で入力してください')
    .optional()
    .or(z.literal('')),
  isActive: z.boolean().default(true),
});

// Refine: endDateがstartDate以降であることを検証
export const eventCreateSchemaWithRefine = eventCreateSchema.refine(
  (data) => {
    if (data.endDate) {
      const startDate = new Date(data.startDate);
      const endDate = new Date(data.endDate);
      return endDate >= startDate;
    }
    return true;
  },
  {
    message: '終了日時は開始日時以降である必要があります',
    path: ['endDate'],
  }
);

export type EventCreate = z.infer<typeof eventCreateSchemaWithRefine>;

// ========================================
// eventUpdateSchema: イベント更新時のバリデーション
// ========================================
export const eventUpdateSchema = eventCreateSchema.partial();

export const eventUpdateSchemaWithRefine = eventUpdateSchema.refine(
  (data) => {
    if (data.startDate && data.endDate) {
      const startDate = new Date(data.startDate);
      const endDate = new Date(data.endDate);
      return endDate >= startDate;
    }
    return true;
  },
  {
    message: '終了日時は開始日時以降である必要があります',
    path: ['endDate'],
  }
);

export type EventUpdate = z.infer<typeof eventUpdateSchemaWithRefine>;

// ========================================
// eventSearchSchema: 検索クエリのバリデーション
// ========================================
export const eventSearchSchema = z.object({
  keyword: z
    .string()
    .optional()
    .or(z.literal('')),
  category: z.enum(
    createEnumFromConstant(CATEGORIES),
    {
      errorMap: () => ({
        message: '有効なカテゴリを選択してください',
      }),
    }
  )
    .optional() as z.ZodType<Category | undefined>,
  area: z.enum(
    createEnumFromConstant(AREAS),
    {
      errorMap: () => ({
        message: '有効なエリアを選択してください',
      }),
    }
  )
    .optional() as z.ZodType<Area | undefined>,
  prefecture: z.enum(
    createEnumFromConstant(PREFECTURES),
    {
      errorMap: () => ({
        message: '有効な都道府県を選択してください',
      }),
    }
  )
    .optional() as z.ZodType<Prefecture | undefined>,
  venueType: z.enum(
    createEnumFromConstant(VENUE_TYPES),
    {
      errorMap: () => ({
        message: '有効な施設タイプを選択してください',
      }),
    }
  )
    .optional() as z.ZodType<VenueType | undefined>,
  startDateFrom: z
    .string()
    .datetime({ offset: true })
    .or(z.date())
    .optional(),
  startDateTo: z
    .string()
    .datetime({ offset: true })
    .or(z.date())
    .optional(),
  page: z
    .number()
    .int()
    .positive('ページ番号は1以上である必要があります')
    .default(1),
  limit: z
    .number()
    .int()
    .positive('表示件数は1以上である必要があります')
    .max(100, '表示件数は100以下である必要があります')
    .default(20),
});

export const eventSearchSchemaWithRefine = eventSearchSchema.refine(
  (data) => {
    if (data.startDateFrom && data.startDateTo) {
      const from = new Date(data.startDateFrom);
      const to = new Date(data.startDateTo);
      return to >= from;
    }
    return true;
  },
  {
    message: '終了日時は開始日時以降である必要があります',
    path: ['startDateTo'],
  }
);

export type EventSearch = z.infer<typeof eventSearchSchemaWithRefine>;

// ========================================
// バリデーション実行用ヘルパー関数
// ========================================

/**
 * イベント作成データをバリデーション
 */
export function validateEventCreate(data: unknown) {
  return eventCreateSchemaWithRefine.safeParse(data);
}

/**
 * イベント更新データをバリデーション
 */
export function validateEventUpdate(data: unknown) {
  return eventUpdateSchemaWithRefine.safeParse(data);
}

/**
 * イベント検索クエリをバリデーション
 */
export function validateEventSearch(data: unknown) {
  return eventSearchSchemaWithRefine.safeParse(data);
}
