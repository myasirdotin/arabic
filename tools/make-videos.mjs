// Builds the "Download video" files: video/s1.mp4 … one per story.
// Each sentence is one still frame (picture with its labels, Arabic with full harakat, English, Urdu),
// shown for exactly as long as the narrator reads it (the data-t times), over the story's own recording.
// Narration only: nothing is added to the sound.
//
// Not part of the site. Run by hand after a story changes:
//   node tools/export-content.mjs && node tools/make-videos.mjs [story numbers]
// Needs Playwright (Chromium) and ffmpeg on the machine, and the web fonts (Google Fonts) reachable.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const W = 1280, H = 720, FPS = 5;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const dataUrl = (p) => `data:image/webp;base64,${readFileSync(p).toString('base64')}`;
const duration = (p) => +execFileSync('ffprobe', ['-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).toString();

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@400;600;700&family=Noto+Nastaliq+Urdu:wght@400;600&display=swap');
* { box-sizing: border-box; margin: 0; }
body { width: ${W}px; height: ${H}px; background: #faf6ee; color: #1d2733; font-family: Inter, sans-serif; overflow: hidden; }
header { height: 84px; padding: 0 40px; display: flex; align-items: center; justify-content: space-between; background: #0f5c45; color: #fff; }
header .en { font-size: 30px; font-weight: 700; }
header .ar { font-family: Amiri, serif; font-size: 42px; font-weight: 700; }
main { display: flex; gap: 32px; padding: 28px 40px 0; height: ${H - 84 - 46}px; align-items: center; }
.pic { position: relative; flex: 0 0 660px; height: 440px; border-radius: 18px; overflow: hidden; box-shadow: 0 6px 22px rgba(0,0,0,.18); }
.pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pin { position: absolute; transform: translate(-50%, -50%); background: rgba(255,255,255,.94); border-radius: 12px; padding: 3px 12px 5px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,.25); white-space: nowrap; }
.pin .ar { display: block; font-family: Amiri, serif; font-size: 27px; font-weight: 700; line-height: 1.5; color: #0a4735; }
.pin .en { display: block; font-size: 14px; color: #55606e; margin-top: -4px; }
.txt { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
.txt .ar { font-family: Amiri, serif; font-weight: 700; line-height: 1.85; color: #0a4735; direction: rtl; text-align: right; }
.txt .en { font-size: 25px; line-height: 1.4; color: #1d2733; }
.txt .ur { font-family: 'Noto Nastaliq Urdu', serif; font-size: 25px; line-height: 2.2; color: #55606e; direction: rtl; text-align: right; }
footer { height: 46px; padding: 0 40px; display: flex; align-items: center; gap: 6px; direction: rtl; }
footer i { flex: 1; height: 8px; border-radius: 4px; background: #e2dccb; }
footer i.on { background: #0f5c45; }
footer i.now { background: #c8922b; }
`;

function frame(story, k, pic) {
  const l = story.lines[k];
  const sceneIdx = story.scenes.reduce((best, s, i) => (s.fromLine <= k ? i : best), 0);
  const sc = story.scenes[sceneIdx];
  const big = l.ar.length > 95 ? 38 : l.ar.length > 60 ? 44 : 52; // long sentences a little smaller so the frame never overflows
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
<header><span class="en">${esc(story.title)}</span><span class="ar" lang="ar" dir="rtl">${esc(story.titleAr)}</span></header>
<main>
  <div class="pic"><img src="${pic[sceneIdx]}" alt="">${sc.pins.map((p) => `<span class="pin" style="left:${p.x}%;top:${p.y}%"><span class="ar" lang="ar" dir="rtl">${esc(p.ar)}</span><span class="en">${esc(p.en)}</span></span>`).join('')}</div>
  <div class="txt"><p class="ar" lang="ar" style="font-size:${big}px">${esc(l.ar)}</p><p class="en">${esc(l.en)}</p>${l.ur ? `<p class="ur" lang="ur">${esc(l.ur)}</p>` : ''}</div>
</main>
<footer>${story.lines.map((_, i) => `<i class="${i < k ? 'on' : i === k ? 'now' : ''}"></i>`).join('')}</footer>
</body></html>`;
}

const all = readdirSync('content/stories').map((f) => +f.replace('.json', '')).filter(Boolean).sort((a, b) => a - b);
const want = process.argv.slice(2).map(Number).filter(Boolean);
mkdirSync('video', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
for (const n of want.length ? want : all) {
  const story = JSON.parse(readFileSync(`content/stories/${n}.json`, 'utf8'));
  const pic = story.scenes.map((s) => dataUrl(s.image));
  const dir = join(tmpdir(), `arabic-video-${n}`);
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const total = duration(story.audio);
  let list = '', overflow = 0;
  for (let k = 0; k < story.lines.length; k++) {
    await page.setContent(frame(story, k, pic), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (await page.evaluate(() => { const m = document.querySelector('main'); return m.scrollHeight > m.clientHeight + 1 || document.querySelector('.txt').scrollHeight > m.clientHeight; })) overflow++;
    const png = join(dir, `${String(k).padStart(3, '0')}.png`);
    await page.screenshot({ path: png });
    // Whole frames only, so the pictures never drift away from the voice.
    const from = Math.round(story.lines[k].t * FPS), to = Math.round((k + 1 < story.lines.length ? story.lines[k + 1].t : total + 0.3) * FPS);
    list += `file '${png}'\nduration ${((to - from) / FPS).toFixed(3)}\n`;
    if (k === story.lines.length - 1) list += `file '${png}'\n`;
  }
  writeFileSync(join(dir, 'list.txt'), list);
  const out = `video/s${n}.mp4`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-i', story.audio,
    '-vf', `fps=${FPS},format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'stillimage', '-crf', '26', '-g', String(FPS * 10),
    '-c:a', 'aac', '-b:a', '80k', '-ac', '1', '-movflags', '+faststart', '-shortest', out]);
  rmSync(dir, { recursive: true, force: true });
  console.log(`story ${n}: ${out}, ${story.lines.length} sentences, ${duration(out).toFixed(1)} s (recording ${total.toFixed(1)} s), ${(readFileSync(out).length / 1048576).toFixed(1)} MB${overflow ? `, ${overflow} FRAMES OVERFLOW` : ''}`);
}
await browser.close();
