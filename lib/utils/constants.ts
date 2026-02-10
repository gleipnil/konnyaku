// Konnyaku - 定数定義
// エリア、カテゴリ、施設タイプなどの定義

// 都道府県
export const PREFECTURES = {
  tokyo: '東京都',
  kanagawa: '神奈川県',
  saitama: '埼玉県',
} as const;

export type Prefecture = keyof typeof PREFECTURES;

// エリア（区市町村レベル）
export const AREAS = {
  // 東京都
  tokyo_shibuya: '東京都渋谷区',
  tokyo_shinjuku: '東京都新宿区',
  tokyo_minato: '東京都港区',
  tokyo_chiyoda: '東京都千代田区',
  tokyo_chuo: '東京都中央区',
  tokyo_taito: '東京都台東区',
  tokyo_bunkyo: '東京都文京区',
  tokyo_meguro: '東京都目黒区',
  tokyo_setagaya: '東京都世田谷区',
  tokyo_toshima: '東京都豊島区',

  // 神奈川県
  kanagawa_yokohama: '神奈川県横浜市',
  kanagawa_kawasaki: '神奈川県川崎市',
  kanagawa_kamakura: '神奈川県鎌倉市',
  kanagawa_hakone: '神奈川県箱根町',

  // 埼玉県
  saitama_saitama: '埼玉県さいたま市',
  saitama_kawagoe: '埼玉県川越市',
  saitama_tokorozawa: '埼玉県所沢市',
} as const;

export type Area = keyof typeof AREAS;

// イベントカテゴリ
export const CATEGORIES = {
  art: '美術',
  history: '歴史',
  science: '科学',
  culture: '文化',
  fashion: 'ファッション',
  design: 'デザイン',
  photography: '写真',
  crafts: '工芸',
  contemporary: '現代アート',
  traditional: '伝統文化',
} as const;

export type Category = keyof typeof CATEGORIES;

// 施設タイプ
export const VENUE_TYPES = {
  museum: '美術館',
  history_museum: '博物館',
  department_store: '百貨店',
  gallery: 'ギャラリー',
  event_space: 'イベントスペース',
  cultural_center: '文化会館',
} as const;

export type VenueType = keyof typeof VENUE_TYPES;

// エリアを都道府県にマッピング
export const AREA_TO_PREFECTURE: Record<Area, Prefecture> = {
  tokyo_shibuya: 'tokyo',
  tokyo_shinjuku: 'tokyo',
  tokyo_minato: 'tokyo',
  tokyo_chiyoda: 'tokyo',
  tokyo_chuo: 'tokyo',
  tokyo_taito: 'tokyo',
  tokyo_bunkyo: 'tokyo',
  tokyo_meguro: 'tokyo',
  tokyo_setagaya: 'tokyo',
  tokyo_toshima: 'tokyo',
  kanagawa_yokohama: 'kanagawa',
  kanagawa_kawasaki: 'kanagawa',
  kanagawa_kamakura: 'kanagawa',
  kanagawa_hakone: 'kanagawa',
  saitama_saitama: 'saitama',
  saitama_kawagoe: 'saitama',
  saitama_tokorozawa: 'saitama',
};

// ヘルパー関数
export function getPrefectureLabel(prefecture: Prefecture): string {
  return PREFECTURES[prefecture];
}

export function getAreaLabel(area: Area): string {
  return AREAS[area];
}

export function getCategoryLabel(category: Category): string {
  return CATEGORIES[category];
}

export function getVenueTypeLabel(venueType: VenueType): string {
  return VENUE_TYPES[venueType];
}
