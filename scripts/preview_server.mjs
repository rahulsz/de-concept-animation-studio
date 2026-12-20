import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function discoverVideos() {
  const contentDir = path.join(rootDir, "content");
  if (!fs.existsSync(contentDir)) return [];
  const entries = fs.readdirSync(contentDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  const list = [];
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const timingsPath = path.join(contentDir, ent.name, "timings.json");
    if (!fs.existsSync(timingsPath)) continue;
    const timings = JSON.parse(fs.readFileSync(timingsPath, "utf8"));
    const mp4Path = path.join(rootDir, "out", `${timings.videoId}.mp4`);
    if (!fs.existsSync(mp4Path)) continue;
    const stat = fs.statSync(mp4Path);
    list.push({
      id: timings.videoId,
      title: timings.title || timings.videoId,
      mp4Path,
      sizeMb: (stat.size / (1024 * 1024)).toFixed(1),
      durationMin: `${Math.floor((timings.totalDurationSec || 0) / 60)}m ${Math.round((timings.totalDurationSec || 0) % 60)}s`,
      timings,
    });
  }
  return list;
}

const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function renderPage(selectedId) {
  const videos = discoverVideos();
  const active = videos.find((v) => v.id === selectedId) || videos[0];
  if (!active) return "<h1>No rendered MP4 videos found in out/. Run py scripts/render_video.py --video &lt;folder&gt;.</h1>";

  const chapters = [];
  let t = 0;
  for (const sc of active.timings.scenes) {
    chapters.push({ title: sc.title, part: sc.part, startSec: Number(t.toFixed(2)) });
    t += sc.durationSec;
  }

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>${esc(active.title)}</title>
<style>
body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:#0f172a; color:#f8fafc; display:flex; justify-content:center; padding:24px; }
.wrap { width:100%; max-width:1120px; }
.tabs { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px; }
.tab { text-decoration:none; background:#1e293b; color:#cbd5e1; border:1px solid #334155; border-radius:8px; padding:7px 13px; font-size:13px; }
.tab.active { background:#2563eb; border-color:#3b82f6; color:#fff; font-weight:600; }
.hdr { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:12px; }
h1 { font-size:22px; margin:0; }
.dl { text-decoration:none; background:#059669; color:#fff; border-radius:8px; padding:8px 14px; font-size:14px; font-weight:600; }
video { width:100%; aspect-ratio:16/9; background:#000; border-radius:12px; }
.chapters { display:flex; flex-wrap:wrap; gap:8px; margin-top:16px; }
.ch { background:#1e293b; color:#e2e8f0; border:1px solid #334155; border-radius:8px; padding:8px 12px; font-size:13px; cursor:pointer; }
.ch:hover { background:#334155; }
</style></head><body><div class="wrap">
${videos.length > 1 ? `<div class="tabs">${videos.map((v) => `<a class="tab ${v.id === active.id ? "active" : ""}" href="/?video=${encodeURIComponent(v.id)}">${esc(v.title)}</a>`).join("")}</div>` : ""}
<div class="hdr"><h1>${esc(active.title)}</h1><a class="dl" href="/download/${encodeURIComponent(active.id)}.mp4" download="${esc(active.id)}.mp4">Download MP4 (${active.sizeMb} MB · ${active.durationMin})</a></div>
<video id="v" controls src="/video/${encodeURIComponent(active.id)}.mp4"></video>
<div class="chapters">${chapters.map((c) => `<button class="ch" onclick="const v=document.getElementById('v');v.currentTime=${c.startSec};v.play();">${esc(c.part)} · ${esc(c.title)} (${Math.floor(c.startSec / 60)}:${String(Math.floor(c.startSec % 60)).padStart(2, "0")})</button>`).join("")}</div>
</div></body></html>`;
}

const port = Number(process.env.PORT || 4326);
const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  const match = url.pathname.match(/^\/(video|download)\/([^/]+)\.mp4$/);
  if (match) {
    const [, kind, rawId] = match;
    const video = discoverVideos().find((v) => v.id === decodeURIComponent(rawId));
    if (!video) return res.writeHead(404).end("Not found");
    const stat = fs.statSync(video.mp4Path);
    if (kind === "download") {
      res.writeHead(200, {
        "Content-Type": "video/mp4",
        "Content-Length": stat.size,
        "Content-Disposition": `attachment; filename="${path.basename(video.mp4Path)}"`,
      });
      return fs.createReadStream(video.mp4Path).pipe(res);
    }
    const range = req.headers.range;
    if (range) {
      const [sStr, eStr] = range.replace(/bytes=/, "").split("-");
      const start = Number(sStr);
      const end = eStr ? Number(eStr) : stat.size - 1;
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        "Content-Type": "video/mp4",
      });
      return fs.createReadStream(video.mp4Path, { start, end }).pipe(res);
    }
    res.writeHead(200, { "Content-Type": "video/mp4", "Content-Length": stat.size });
    return fs.createReadStream(video.mp4Path).pipe(res);
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(renderPage(url.searchParams.get("video")));
});

server.listen(port, "127.0.0.1", () => console.log(`DE_PREVIEW_URL=http://127.0.0.1:${port}/`));
