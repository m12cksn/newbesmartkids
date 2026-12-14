// Memeriksa daftar video bab: id YouTube sah dan unik, poster ada, panel terpasang di komponen bab.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { chapterVideo, chapterVideos } from "../src/data/chapter-videos.ts";
const entries = Object.entries(chapterVideos), seen = new Set();
const sources = readdirSync("src/components/learn").filter(f => f.endsWith(".tsx")).map(f => readFileSync(`src/components/learn/${f}`, "utf8")).join("\n");
const catalog = readFileSync("src/data/materials.ts", "utf8");
for (const [id, v] of entries) {
  assert.match(v.youtubeId, /^[A-Za-z0-9_-]{11}$/, id);
  assert.ok(!seen.has(v.youtubeId), `id YouTube ganda: ${id}`); seen.add(v.youtubeId);
  assert.ok(existsSync(`public${v.poster}`), `poster tidak ada: ${id}`);
  assert.ok(existsSync(`src/chapters/${id}/meta.ts`) || catalog.includes(`id: "${id}"`), `bab tidak dikenal: ${id}`);
  assert.ok(sources.includes(`<ChapterVideo materialId="${id}" />`), `panel belum dipasang: ${id}`);
  assert.equal(chapterVideo(id) !== null, v.tayang, id);
}
assert.equal(chapterVideo("bab-tidak-ada"), null);
console.log(`PASS verify-video-bab: ${entries.length} video, ${entries.filter(([, v]) => v.tayang).length} tayang`);
