import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // サンプルイベントの作成
  const events = [
    {
      title: '印象派展覧会',
      description: 'モネ、ルノワール、ドガなど印象派の巨匠たちの作品を一堂に展示。19世紀フランス美術の魅力を体感できる特別展です。',
      venue: '東京都美術館',
      venueType: 'museum',
      area: 'tokyo_taito',
      prefecture: 'tokyo',
      address: '東京都台東区上野公園8-36',
      category: 'art',
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-05-31'),
      openingHours: '9:30-17:30（金曜日は20:00まで）',
      admissionFee: '一般 1,800円、大学生 1,200円、高校生以下無料',
      imageUrl: 'https://placehold.co/800x600/6366f1/ffffff?text=Impressionism',
      websiteUrl: 'https://www.tobikan.jp',
      isActive: true,
    },
    {
      title: '恐竜博2026',
      description: '最新の恐竜研究成果を紹介する大規模展示。ティラノサウルスの全身骨格や、新発見の恐竜化石も公開。',
      venue: '国立科学博物館',
      venueType: 'history_museum',
      area: 'tokyo_taito',
      prefecture: 'tokyo',
      address: '東京都台東区上野公園7-20',
      category: 'science',
      startDate: new Date('2026-02-15'),
      endDate: new Date('2026-06-30'),
      openingHours: '9:00-17:00（金・土曜日は20:00まで）',
      admissionFee: '一般 2,000円、大学生 1,500円、高校生以下 600円',
      imageUrl: 'https://placehold.co/800x600/10b981/ffffff?text=Dinosaurs',
      websiteUrl: 'https://www.kahaku.go.jp',
      isActive: true,
    },
    {
      title: '春のファッションフェア',
      description: '国内外の人気ブランドが集結。2026年春夏の最新トレンドをチェック。限定アイテムも多数ご用意。',
      venue: '新宿伊勢丹',
      venueType: 'department_store',
      area: 'tokyo_shinjuku',
      prefecture: 'tokyo',
      address: '東京都新宿区新宿3-14-1',
      category: 'fashion',
      startDate: new Date('2026-02-20'),
      endDate: new Date('2026-03-15'),
      openingHours: '10:00-20:00',
      admissionFee: '入場無料',
      imageUrl: 'https://placehold.co/800x600/ec4899/ffffff?text=Fashion',
      websiteUrl: 'https://www.mistore.jp/store/shinjuku.html',
      isActive: true,
    },
    {
      title: '横浜トリエンナーレ2026',
      description: '現代アートの国際展。世界各国のアーティストによる斬新な作品を展示。',
      venue: '横浜美術館',
      venueType: 'museum',
      area: 'kanagawa_yokohama',
      prefecture: 'kanagawa',
      address: '神奈川県横浜市西区みなとみらい3-4-1',
      category: 'contemporary',
      startDate: new Date('2026-07-01'),
      endDate: new Date('2026-10-10'),
      openingHours: '10:00-18:00（金曜日は20:00まで）',
      admissionFee: '一般 1,500円、大学生 1,000円、高校生以下無料',
      imageUrl: 'https://placehold.co/800x600/f59e0b/ffffff?text=Contemporary+Art',
      websiteUrl: 'https://yokohama.art.museum',
      isActive: true,
    },
    {
      title: '日本の伝統工芸展',
      description: '陶磁器、漆器、染織など日本各地の伝統工芸品を展示。職人の技を間近で見られる実演コーナーも。',
      venue: '埼玉県立近代美術館',
      venueType: 'museum',
      area: 'saitama_saitama',
      prefecture: 'saitama',
      address: '埼玉県さいたま市浦和区常盤9-30-1',
      category: 'crafts',
      startDate: new Date('2026-04-01'),
      endDate: new Date('2026-06-15'),
      openingHours: '10:00-17:30',
      admissionFee: '一般 1,000円、大学生 700円、高校生以下無料',
      imageUrl: 'https://placehold.co/800x600/8b5cf6/ffffff?text=Traditional+Crafts',
      websiteUrl: 'https://www.pref.spec.ed.jp/momas/',
      isActive: true,
    },
    {
      title: '写真展「東京の四季」',
      description: '東京の美しい四季を捉えた写真展。プロ・アマチュア写真家による厳選作品200点を展示。',
      venue: '東京都写真美術館',
      venueType: 'museum',
      area: 'tokyo_meguro',
      prefecture: 'tokyo',
      address: '東京都目黒区三田1-13-3',
      category: 'photography',
      startDate: new Date('2026-02-10'),
      endDate: new Date('2026-04-20'),
      openingHours: '10:00-18:00（木・金曜日は20:00まで）',
      admissionFee: '一般 800円、学生 600円、中学生以下無料',
      imageUrl: 'https://placehold.co/800x600/06b6d4/ffffff?text=Photography',
      websiteUrl: 'https://topmuseum.jp',
      isActive: true,
    },
  ];

  for (const eventData of events) {
    const event = await prisma.event.create({
      data: eventData,
    });
    console.log(`Created event: ${event.title}`);

    // タグを追加
    const tags = [
      eventData.category,
      eventData.area.split('_')[0], // 都道府県
      eventData.venueType,
    ];

    for (const tag of tags) {
      await prisma.eventTag.create({
        data: {
          eventId: event.id,
          tag: tag,
        },
      });
    }
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
