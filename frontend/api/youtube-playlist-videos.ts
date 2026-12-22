import type { IncomingMessage, ServerResponse } from "node:http";

type ApiRequest = IncomingMessage & { url?: string };
type ApiResponse = ServerResponse<IncomingMessage> & { statusCode: number };

type YouTubePlaylistItem = {
  snippet?: {
    title?: string;
    thumbnails?: {
      maxres?: { url?: string };
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
  contentDetails?: { videoId?: string };
};

function send(res: ApiResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.end(JSON.stringify(payload));
}

/** Returns the public episodes in the Khawarizm Go course playlist, in chronological order, oldest first. */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "Method not allowed" });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return send(res, 503, { error: "YouTube integration is not configured yet." });
  }

  try {
    const items: Array<{ videoId: string; title: string; thumbnail: string }> = [];
    let pageToken: string | undefined;

    do {
      const params = new URLSearchParams({
        part: "snippet,contentDetails",
        playlistId: "PLbSL3giyvFyc",
        maxResults: "50",
        key: apiKey,
      });
      if (pageToken) params.set("pageToken", pageToken);

      const response = await fetch(`https://youtube.googleapis.com/youtube/v3/playlistItems?${params}`);
      if (!response.ok) {
        return send(res, 502, { error: "YouTube playlist could not be loaded." });
      }

      const data = (await response.json()) as {
        items?: YouTubePlaylistItem[];
        nextPageToken?: string;
      };

      for (const item of data.items ?? []) {
        const videoId = item.contentDetails?.videoId;
        const title = item.snippet?.title;
        const thumbnails = item.snippet?.thumbnails;
        const thumbnail =
          thumbnails?.maxres?.url ??
          thumbnails?.high?.url ??
          thumbnails?.medium?.url ??
          thumbnails?.default?.url;

        if (videoId && title && thumbnail && title !== "Deleted video" && title !== "Private video") {
          items.push({ videoId, title, thumbnail });
        }
      }

      pageToken = data.nextPageToken;
    } while (pageToken);

    return send(res, 200, { items: items.reverse() });
  } catch {
    return send(res, 502, { error: "YouTube playlist could not be loaded." });
  }
}
