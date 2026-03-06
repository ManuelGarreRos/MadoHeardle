#!/usr/bin/env node

import fs from "fs";
import { spawnSync } from "child_process";

function parseArgs(argv) {
  const args = argv.slice(2);
  const options = {
    input: "",
    out: "",
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg) continue;

    if (arg === "--out" || arg === "-o") {
      options.out = args[i + 1] || "";
      i += 1;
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
      "  yarn playlist:to-songs:ytdlp <playlist-url-or-id> [--out output.json]",
      "",
      "Examples:",
      "  yarn playlist:to-songs:ytdlp \"https://www.youtube.com/playlist?list=PL123\"",
      "  yarn playlist:to-songs:ytdlp PL123 --out songs.generated.json",
    ].join("\n")
  );
}

function toPlaylistUrl(input) {
  if (!input) return "";
  if (input.includes("http://") || input.includes("https://")) return input;
  return `https://www.youtube.com/playlist?list=${input.trim()}`;
}

function runYtDlpJson(playlistUrl) {
  const hasYtDlp = spawnSync("yt-dlp", ["--version"], { encoding: "utf8" });
  if (hasYtDlp.error || hasYtDlp.status !== 0) {
    throw new Error("yt-dlp is not installed or not available in PATH.");
  }

  const result = spawnSync(
    "yt-dlp",
    ["--flat-playlist", "--dump-single-json", playlistUrl],
    { encoding: "utf8", maxBuffer: 1024 * 1024 * 10 }
  );

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(result.stderr || "yt-dlp failed.");
  }

  try {
    return JSON.parse(result.stdout);
  } catch (error) {
    throw new Error(`Could not parse yt-dlp JSON output: ${error.message}`);
  }
}

function normalizeTitle(title) {
  if (!title) return "Unknown title";
  return String(title).replace(/\s+/g, " ").trim();
}

function main() {
  const options = parseArgs(process.argv);
  const playlistUrl = toPlaylistUrl(options.input);

  if (!playlistUrl) {
    printUsage();
    process.exit(1);
  }

  const payload = runYtDlpJson(playlistUrl);
  const entries = Array.isArray(payload.entries) ? payload.entries : [];

  const songs = entries
    .map((entry) => {
      const youtubeId = entry?.id ? String(entry.id).trim() : "";
      const title = normalizeTitle(entry?.title);
      if (!youtubeId) return null;

      return {
        artist: title,
        name: title,
        youtubeId,
      };
    })
    .filter(Boolean);

  const output = JSON.stringify(songs, null, 2);

  if (options.out) {
    fs.writeFileSync(options.out, `${output}\n`, "utf8");
    console.log(`Wrote ${songs.length} songs to ${options.out}`);
    return;
  }

  console.log(output);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
