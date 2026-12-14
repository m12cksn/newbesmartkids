// Uji browser panel video bab: tampil hanya bila tayang, pemutar baru dimuat setelah ditekan, tanpa geser mendatar.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { chapterVideos } from "../src/data/chapter-videos.ts";
const origin = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3000", folder = process.env.SCREENSHOTS ?? "/tmp/video-bab-screenshots";
const paths = {
  "kelas-1-membilang-10": "/kelas/matematika-dasar-kelas-1/materi/membilang-sampai-dengan-10",
  "kelas-2-membilang-50": "/kelas/bermain-angka-kelas-2/materi/ayo-membilang-sampai-50",
  "kelas-3-bilangan-cacah-1000": "/kelas/dasar-matematika-kelas-3/materi/bilangan-cacah-sampai-1000",
  "kelas-8-bilangan-berpangkat": "/kelas/hubungan-geometri-kelas-8/materi/bilangan-berpangkat",
};
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });
try {
  for (const width of [320, 390, 768, 1280]) for (const [id, v] of Object.entries(chapterVideos)) {
    const page = await browser.newPage({ viewport: { width, height: 900 } }); page.setDefaultTimeout(10000);
    const yt = []; await page.route(/youtube/, r => { yt.push(r.request().url()); return r.fulfill({ contentType: "text/html", body: "<p>pemutar</p>" }); });
    const errors = []; page.on("pageerror", e => errors.push(e.message)); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    const res = await page.goto(origin + paths[id]); assert.equal(res.status(), 200, id);
    await page.getByRole("main").getByText("Belajar lewat peraga").first().waitFor();
    const panel = page.getByRole("main").getByTestId("video-bab");
    if (!v.tayang) assert.equal(await panel.count(), 0, `${id} belum tayang tetapi panelnya muncul`);
    else {
      await panel.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => { const i = document.querySelector('[data-testid="video-bab"] img'); return i?.complete && i.naturalWidth > 0; });
      assert.equal(yt.length, 0, "YouTube dimuat sebelum ditekan");
      await panel.screenshot({ path: `${folder}/${width}-${id}.png` });
      await page.screenshot({ path: `${folder}/${width}-${id}-layar.png` });
      await page.getByRole("button", { name: `Putar video ${v.title}`, exact: true }).click();
      await panel.locator(`iframe[src*="youtube-nocookie.com/embed/${v.youtubeId}"]`).waitFor();
    }
    const s = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(s[0] <= s[1], `geser mendatar ${width} ${id} ${s}`);
    assert.deepEqual(errors, [], `${width} ${id}`); await page.close();
  }
  console.log("PASS smoke-video-bab");
} finally { await browser.close(); }
