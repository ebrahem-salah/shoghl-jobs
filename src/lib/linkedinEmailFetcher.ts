import { IFetchedVacancy, mapCategory } from './liveJobFetcher';

function decodeBase64Url(data: string): string {
  const normalized = data.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(normalized, 'base64').toString('utf8');
}

function extractBodyFromPayload(payload: any): string {
  if (!payload) return '';
  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    // Prefer text/html for structured job links, fallback to text/plain
    const htmlPart = payload.parts.find((p: any) => p.mimeType === 'text/html');
    if (htmlPart) {
      const content = extractBodyFromPayload(htmlPart);
      if (content) return content;
    }
    for (const part of payload.parts) {
      const content = extractBodyFromPayload(part);
      if (content) return content;
    }
  }
  return '';
}

function mapLocationFromText(text: string): { city: string; district: string; isRemote: boolean } {
  const s = text.toLowerCase();
  const isRemote = /\bremote\b|عن بعد|عن بُعد/.test(s);
  if (/(saudi|riyadh|jeddah|dammam|السعودية|الرياض|جدة|الدمام)/.test(s)) {
    return { city: 'السعودية', district: isRemote ? 'Remote' : 'المملكة العربية السعودية', isRemote };
  }
  if (/(united arab emirates|\buae\b|dubai|abu dhabi|الإمارات|دبي|أبوظبي)/.test(s)) {
    return { city: 'الإمارات', district: isRemote ? 'Remote' : 'الإمارات العربية المتحدة', isRemote };
  }
  if (/(qatar|doha|قطر|الدوحة)/.test(s)) {
    return { city: 'قطر', district: isRemote ? 'Remote' : 'الدوحة', isRemote };
  }
  if (/(kuwait|الكويت)/.test(s)) {
    return { city: 'الكويت', district: isRemote ? 'Remote' : 'الكويت', isRemote };
  }
  if (/(oman|muscat|عمان|مسقط)/.test(s)) {
    return { city: 'سلطنة عمان', district: isRemote ? 'Remote' : 'مسقط', isRemote };
  }
  if (/(bahrain|manama|البحرين|المنامة)/.test(s)) {
    return { city: 'البحرين', district: isRemote ? 'Remote' : 'المنامة', isRemote };
  }
  if (/(germany|berlin|munich|ألمانيا|برلين|ميونخ)/.test(s)) {
    return { city: 'ألمانيا', district: isRemote ? 'Remote' : 'ألمانيا', isRemote };
  }
  if (/(europe|european union|ireland|spain|italy|austria|romania|france|netherlands|أوروبا)/.test(s)) {
    return { city: 'أوروبا', district: isRemote ? 'Remote' : 'أوروبا', isRemote };
  }
  if (/(suez|السويس)/.test(s)) {
    return { city: 'السويس', district: isRemote ? 'Remote' : 'السويس', isRemote };
  }
  if (isRemote) {
    return { city: 'عن بُعد / Remote', district: 'عمل عن بُعد', isRemote: true };
  }
  return { city: 'القاهرة', district: 'مصر', isRemote: false };
}

/**
 * Fetches LinkedIn Job Alert emails from the user's connected Gmail account
 * and extracts verified LinkedIn job listings with direct LinkedIn job URLs.
 */
export async function fetchLinkedInAlertJobs(limit = 10): Promise<IFetchedVacancy[]> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return [];
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
      cache: 'no-store',
    });
    if (!tokenRes.ok) return [];
    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;
    if (!accessToken) return [];

    const q = 'from:(jobalerts-noreply@linkedin.com OR jobs-noreply@linkedin.com) newer_than:7d';
    const listRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(q)}&maxResults=5`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: 'no-store',
      }
    );
    if (!listRes.ok) return [];
    const listData = await listRes.json();
    const messages = Array.isArray(listData.messages) ? listData.messages : [];
    if (messages.length === 0) return [];

    const seenJobIds = new Set<string>();
    const vacancies: IFetchedVacancy[] = [];

    for (const msg of messages) {
      if (vacancies.length >= limit) break;
      const msgRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=full`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: 'no-store',
        }
      );
      if (!msgRes.ok) continue;
      const msgData = await msgRes.json();

      const subjectHeader = (msgData.payload?.headers || []).find(
        (h: any) => h.name?.toLowerCase() === 'subject'
      )?.value || '';

      const html = extractBodyFromPayload(msgData.payload);
      if (!html) continue;

      const linkRegex =
        /<a[^>]+href=["'](https:\/\/www\.linkedin\.com\/(?:comm\/)?jobs\/view\/(\d+)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
      for (const match of html.matchAll(linkRegex)) {
        const jobId = match[2];
        if (!jobId || seenJobIds.has(jobId)) continue;

        const rawAnchorText = match[3]
          .replace(/<[^>]+>/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&nbsp;/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (
          !rawAnchorText ||
          rawAnchorText.length < 4 ||
          /^(view job|apply|see more|unsubscribe|manage alerts)/i.test(rawAnchorText)
        ) {
          continue;
        }

        seenJobIds.add(jobId);

        // Grab small surrounding snippet after the anchor for company/location hints
        const matchEnd = (match.index || 0) + match[0].length;
        const afterText = html
          .slice(matchEnd, matchEnd + 500)
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        const loc = mapLocationFromText(`${subjectHeader} ${rawAnchorText} ${afterText}`);

        vacancies.push({
          title: rawAnchorText.slice(0, 140),
          company: 'LinkedIn Verified Listing',
          companySlug: '',
          category: mapCategory(`${rawAnchorText} ${subjectHeader}`),
          city: loc.city,
          district: loc.district,
          type: loc.isRemote ? 'عن بُعد / Remote' : 'دوام كامل',
          experienceLevel: 'متنوع',
          salaryMin: 0,
          salaryMax: 0,
          currency: 'USD',
          hideSalary: true,
          description: `فرصة عمل واردة عبر تنبيهات LinkedIn الرسمية (${subjectHeader || rawAnchorText}).\n\nيمكنك التقديم مباشرة عبر صفحة الوظيفة الرسمية على LinkedIn.`,
          requirements: ['التقديم مباشرة عبر صفحة الوظيفة على LinkedIn'],
          benefits: ['إعلان رسمي مباشر من LinkedIn'],
          applicationLink: `https://www.linkedin.com/jobs/view/${jobId}/`,
        });

        if (vacancies.length >= limit) break;
      }
    }

    return vacancies;
  } catch (err: any) {
    console.error('[LinkedInEmailFetcher Error]:', err.message);
    return [];
  }
}
