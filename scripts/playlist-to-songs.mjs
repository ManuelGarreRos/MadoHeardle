#!/usr/bin/env node

import fs from "fs";
import https from "https";

function parseArgs(argv) {
  const args = argv.slice(2);
  const options = {
    input: "",
    out: "",
    rawTitle: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg) continue;

    if (arg === "--out" || arg === "-o") {
      options.out = args[i + 1] || "";
      i += 1;
      continue;
    }

    if (arg === "--raw-title") {
      options.rawTitle = true;
      continue;
    }

    if (!options.input) {
      options.input = arg;
    }
  }

  return options;
}

function printUsage() {
  console.log(
    [
      "Usage:",
      "  YOUTUBE_API_KEY=your_key yarn playlist:to-songs <playlist-url-or-id> [--out output.json] [--raw-title]",
      "",
      "Examples:",
      "  YOUTUBE_API_KEY=... yarn playlist:to-songs \"https://www.youtube.com/playlist?list=PL123\"",
      "  YOUTUBE_API_KEY=... yarn playlist:to-songs PL123 --out songs.generated.json",
    ].join("\n")
  );
}

function extractPlaylistId(input) {
  if (!input) return "";
  if (!input.includes("http")) return input.trim();

  try {
    const url = new URL(input);
    const list = url.searchParams.get("list");
    return (list || "").trim();
  } catch (error) {
    return "";
  }
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          const statusCode = res.statusCode || 0;
          if (statusCode < 200 || statusCode >= 300) {
            reject(new Error(`Request failed (${statusCode}): ${data}`));
            return;
          }

          try {
            resolve(JSON.parse(data));
          } catch (error) {
            reject(new Error(`Invalid JSON response: ${error.message}`));
          }
        });
      })
      .on("error", (error) => reject(error));
  });
}

async function fetchAllPlaylistVideoIds(apiKey, playlistId) {
  const ids = [];
  let pageToken = "";

  do {
    const endpoint = new URL(
      "https://www.googleapis.com/youtube/v3/playlistItems"
    );
    endpoint.searchParams.set("part", "contentDetails");
    endpoint.searchParams.set("maxResults", "50");
    endpoint.searchParams.set("playlistId", playlistId);
    endpoint.searchParams.set("key", apiKey);
    if (pageToken) endpoint.searchParams.set("pageToken", pageToken);

    const payload = await httpGetJson(endpoint.toString());
    const items = Array.isArray(payload.items) ? payload.items : [];

    items.forEach((item) => {
      const id = item?.contentDetails?.videoId;
      if (id) ids.push(id);
    });

    pageToken = payload.nextPageToken || "";
  } while (pageToken);

  return Array.from(new Set(ids));
}

function splitArtistAndSong(title) {
  const normalizedTitle = title.replace(/\s+/g, " ").trim();
  const separators = [" - ", " – ", " — "];
  const separator = separators.find((entry) => normalizedTitle.includes(entry));

  if (!separator) {
    return { artist: "Unknown", name: normalizedTitle };
  }

  const [artist, ...rest] = normalizedTitle.split(separator);
  const name = rest.join(separator).trim();

  return {
    artist: artist.trim() || "Unknown",
    name: name || normalizedTitle,
  };
}

function cleanVideoTitle(title) {
  return title
    .replace(/\[[^\]]*official[^\]]*\]/gi, "")
    .replace(/\([^\)]*official[^\)]*\)/gi, "")
    .replace(/\[[^\]]*lyrics?[^\]]*\]/gi, "")
    .replace(/\([^\)]*lyrics?[^\)]*\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchVideoTitles(apiKey, videoIds) {
  const titlesById = new Map();

  for (let i = 0; i < videoIds.length; i += 50) {
    const chunk = videoIds.slice(i, i + 50);
    const endpoint = new URL("https://www.googleapis.com/youtube/v3/videos");
    endpoint.searchParams.set("part", "snippet");
    endpoint.searchParams.set("id", chunk.join(","));
    endpoint.searchParams.set("key", apiKey);

    const payload = await httpGetJson(endpoint.toString());
    const items = Array.isArray(payload.items) ? payload.items : [];

    items.forEach((item) => {
      const id = item?.id;
      const title = item?.snippet?.title;
      if (id && title) {
        titlesById.set(id, title);
      }
    });
  }

  return titlesById;
}

async function main() {
  const options = parseArgs(process.argv);
  const apiKey = process.env.YOUTUBE_API_KEY || "";
  const playlistId = extractPlaylistId(options.input);

  if (!apiKey || !playlistId) {
    printUsage();
    process.exit(1);
  }

  const videoIds = await fetchAllPlaylistVideoIds(apiKey, playlistId);
  const titlesById = await fetchVideoTitles(apiKey, videoIds);

  const songs = videoIds.map((videoId) => {
    const rawTitle = titlesById.get(videoId) || "Unknown title";
    const sourceTitle = options.rawTitle ? rawTitle : cleanVideoTitle(rawTitle);
    const parsed = splitArtistAndSong(sourceTitle);

    return {
      artist: parsed.artist,
      name: parsed.name,
      youtubeId: videoId,
    };
  });

  const output = JSON.stringify(songs, null, 2);

  if (options.out) {
    fs.writeFileSync(options.out, `${output}\n`, "utf8");
    console.log(`Wrote ${songs.length} songs to ${options.out}`);
    return;
  }

  console.log(output);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
