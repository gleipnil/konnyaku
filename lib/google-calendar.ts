import { google } from 'googleapis';
import type { Event } from '@prisma/client';

// OAuth2クライアント作成
export function createOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.NEXTAUTH_URL + '/api/auth/callback/google'
  );
}

// 認証URL生成
export function getAuthorizationUrl(oAuth2Client: ReturnType<typeof createOAuthClient>) {
  return oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar.events'],
  });
}

// カレンダーへイベント追加
export async function addEventToCalendar(
  accessToken: string,
  event: Event
): Promise<string> {
  const oAuth2Client = createOAuthClient();
  oAuth2Client.setCredentials({ access_token: accessToken });

  const calendar = google.calendar({ version: 'v3', auth: oAuth2Client });

  const response = await calendar.events.insert({
    calendarId: 'primary',
    requestBody: {
      summary: event.title,
      description: event.description || undefined,
      location: event.address || event.venue,
      start: {
        dateTime: event.startDate.toISOString(),
        timeZone: 'Asia/Tokyo',
      },
      end: {
        dateTime: (event.endDate || event.startDate).toISOString(),
        timeZone: 'Asia/Tokyo',
      },
    },
  });

  return response.data.id!;
}

// アクセストークンリフレッシュ
export async function refreshAccessToken(refreshToken: string): Promise<string> {
  const oAuth2Client = createOAuthClient();
  oAuth2Client.setCredentials({ refresh_token: refreshToken });

  const { credentials } = await oAuth2Client.refreshAccessToken();
  return credentials.access_token!;
}
