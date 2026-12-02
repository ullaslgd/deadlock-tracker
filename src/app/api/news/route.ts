import { NextResponse } from "next/server";

const PATCHES_API_URL = "https://api.deadlock-api.com/v2/patches";

export type NewsCategory = "patch-notes" | "balance-changes" | "recent-updates";

export interface RawPatchItem {
  source?: string;
  title?: string;
  pub_date?: string;
  link?: string;
  content?: string;
}

export interface NewsItem {
  id: string;
  source: "steam" | "forum";
  title: string;
  publishedAt: string;
  link: string;
  category: NewsCategory;
  tags: NewsCategory[];
  lines: string[];
  summary: string;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function parseContentLines(rawHtml?: string): string[] {
  if (!rawHtml) return [];

  const withBreaks = rawHtml
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
    .replace(/<[^>]*>/g, "");

  return decodeHtmlEntities(withBreaks)
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(
      (line) =>
        line.length > 0 &&
        line !== "store.steampowered.com" &&
        !line.startsWith("http")
    );
}

function classifyPatch(title: string, lines: string[]): {
  category: NewsCategory;
  tags: NewsCategory[];
} {
  const lowerTitle = title.toLowerCase();
  const fullText = `${lowerTitle} ${lines.join(" ").toLowerCase()}`;

  const isAnnouncement =
    /season|halloween|event|parade|ranked|city never sleeps|paint the town|shh/i.test(
      lowerTitle
    ) || !/update|\d{2}-\d{2}-\d{4}/i.test(lowerTitle);

  const hasBalanceChanges =
    /increased from|reduced from|cooldown|damage|health|spirit|lifesteal|resistance|stamina|scaling|dps|nerf|buff|rework/i.test(
      fullText
    );

  const tags: NewsCategory[] = [];

  if (isAnnouncement) {
    tags.push("recent-updates");
  }
  if (hasBalanceChanges) {
    tags.push("balance-changes");
  }
  if (/update|\d{2}-\d{2}-\d{4}|patch|gameplay/i.test(lowerTitle)) {
    tags.push("patch-notes");
  }

  if (tags.length === 0) {
    tags.push("recent-updates");
  }

  const category: NewsCategory = isAnnouncement
    ? "recent-updates"
    : hasBalanceChanges && /minor update/i.test(lowerTitle)
      ? "balance-changes"
      : "patch-notes";

  return { category, tags };
}

export async function GET() {
  try {
    const response = await fetch(PATCHES_API_URL, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Deadlock news feed is currently unavailable" },
        { status: response.status }
      );
    }

    const rawItems: RawPatchItem[] = await response.json();

    const items: NewsItem[] = (Array.isArray(rawItems) ? rawItems : [])
      .map((item, index): NewsItem => {
        const title = (item.title ?? "Deadlock Update").trim();
        const lines = parseContentLines(item.content);
        const { category, tags } = classifyPatch(title, lines);
        const summary =
          lines.find((line) => line.length > 20) ??
          lines[0] ??
          "Read the official update thread for full details.";

        return {
          id: `${item.pub_date ?? "undated"}-${index}`,
          source: item.source === "forum" ? "forum" : "steam",
          title,
          publishedAt: item.pub_date ?? "",
          link: item.link ?? "https://store.steampowered.com/news/app/1422450",
          category,
          tags,
          lines,
          summary,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );

    return NextResponse.json(items);
  } catch (error) {
    console.error("News API error:", error);

    return NextResponse.json(
      { error: "Unable to fetch Deadlock news" },
      { status: 500 }
    );
  }
}
