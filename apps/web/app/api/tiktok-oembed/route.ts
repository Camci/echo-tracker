import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  // Validate it looks like a TikTok URL before hitting the external API
  if (!url.includes('tiktok.com')) {
    return NextResponse.json({ error: 'Not a TikTok URL' }, { status: 400 });
  }

  try {
    const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`;
    const res = await fetch(oembedUrl, {
      headers: {
        // Some CDNs require a browser-like User-Agent
        'User-Agent':
          'Mozilla/5.0 (compatible; EchoTracker/1.0)',
      },
      // 8 second timeout
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `TikTok oEmbed returned ${res.status}` },
        { status: 502 },
      );
    }

    const data = await res.json();

    return NextResponse.json({
      thumbnailUrl: data.thumbnail_url ?? null,
      title: data.title ?? null,
      authorName: data.author_name ?? null,
      authorUrl: data.author_url ?? null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
