import * as cheerio from "cheerio";
import axios from 'axios';
import { URL } from "url";

export async function crawlWebsite(startUrl: string, maxPages = 1) {
  const visited = new Set<string>();
  const pages: { url: string; text: string }[] = [];
  const queue: string[] = [startUrl];

  while (queue.length > 0 && visited.size < maxPages) {
    const url = queue.shift();
    if (!url || visited.has(url)) continue;
    
    visited.add(url);

    try {
      const res = await axios.get(url, { timeout: 10000 });
      const $ = cheerio.load(res.data);

      const text = $("body").text().replace(/\s+/g, " ").trim();
      if (text.length > 0) {
        pages.push({ url, text });
      }
      
      const base = new URL(startUrl);
      $("a[href]").each((_, el) => {
        const link = $(el).attr("href");
        if (!link) return;

        try {
          const absolute = new URL(link, base).toString();
          if (absolute.startsWith(base.origin) && !visited.has(absolute) && !queue.includes(absolute)) {
            queue.push(absolute);
          }
        } catch {}
      });
    } catch (err) {
      console.error("Failed to fetch:", url, err);
    }
  }

  return pages;
}