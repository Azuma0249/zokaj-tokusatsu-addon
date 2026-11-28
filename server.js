
const express = require("express");
const cheerio = require("cheerio");

const app = express();
const PORT = process.env.PORT || 7000;

const BASE = "https://zokaj.net";

const catalogs = {
  "kamen-rider": `${BASE}/kamen-rider`,
  "super-sentai": `${BASE}/super-sentai`
};

const cache = new Map();

const manifest = {
  id: "com.zokaj.tokusatsu",
  version: "1.1.0",
  name: "ZOKAJ Tokusatsu",
  description: "Katalog Kamen Rider dan Super Sentai",
  resources: ["catalog", "meta"],
  types: ["series"],
  catalogs: [
    {
      type: "series",
      id: "kamen-rider",
      name: "Kamen Rider"
    },
    {
      type: "series",
      id: "super-sentai",
      name: "Super Sentai"
    }
  ],
  idPrefixes: ["zokaj:"]
};

app.get("/manifest.json", (req, res) => {
  res.json(manifest);
});

async function getCatalog(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0"
    }
  });

  if (!response.ok) {
    throw new Error("ZOKAJ page unavailable");
  }

  const html = await response.text();
  const $ = cheerio.load(html);
  console.log("HTML length:", html.length);
console.log("Total links:", $("a[href]").length);
console.log("HTML links:", $('a[href*=".html"]').length);
  const items = [];
  const seen = new Set();

  $("a[href]").each((i, element) => {
    const a = $(element);
    const href = new URL(a.attr("href"), BASE);

    if (href.hostname !== "zokaj.net") return;
    if (!href.pathname.endsWith(".html")) return;

    const title =
      a.text().trim() ||
      a.find("img").attr("alt") ||
      "";

    if (!title || seen.has(href.href)) return;

    seen.add(href.href);

    const id = "zokaj:" +
      href.pathname.split("/").pop().replace(".html", "");

    const poster =
      a.find("img").attr("data-src") ||
      a.find("img").attr("src");

    const meta = {
      id,
      type: "series",
      name: title,
      links: [{
        name: "Open on ZOKAJ",
        category: "external",
        url: href.href
      }]
    };

    if (poster) {
      meta.poster = new URL(poster, BASE).href;
    }

    cache.set(id, meta);
    items.push(meta);
  });

  return items;
}

app.get("/catalog/:type/:id.json", async (req, res) => {
  try {
    const url = catalogs[req.params.id];

    if (req.params.type !== "series" || !url) {
      return res.json({ metas: [] });
    }

    const metas = await getCatalog(url);
    res.json({ metas });
  } catch (error) {
    console.error(error);
    res.status(502).json({ metas: [] });
  }
});

app.get("/meta/:type/:id.json", (req, res) => {
  const id = decodeURIComponent(req.params.id);
  const meta = cache.get(id);

  if (!meta) {
    return res.json({ meta: null });
  }

  res.json({ meta });
});

app.listen(PORT, () => {
  console.log("ZOKAJ Tokusatsu running on port " + PORT);
});
