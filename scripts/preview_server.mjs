import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const videoFlagIdx = args.indexOf("--video");
const requestedDefaultId =
  videoFlagIdx >= 0 && args[videoFlagIdx + 1]
    ? args[videoFlagIdx + 1]
    : process.env.VIDEO_ID || "";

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
    if (stat.size < 1024) continue;

    const coverPath = path.join(rootDir, "out", `${timings.videoId}_cover.png`);
    const width = Number(timings.width || 1920);
    const height = Number(timings.height || 1080);

    list.push({
      id: timings.videoId,
      folder: ent.name,
      title: timings.title || timings.videoId,
      width,
      height,
      isPortrait: height > width,
      aspectTag: height > width ? "9:16" : "16:9",
      mp4Path,
      hasCover: fs.existsSync(coverPath),
      sizeBytes: stat.size,
      sizeMb: (stat.size / (1024 * 1024)).toFixed(1),
      durationSec: timings.totalDurationSec || 0,
      durationMin: `${Math.floor((timings.totalDurationSec || 0) / 60)}m ${Math.round((timings.totalDurationSec || 0) % 60)}s`,
      timings,
    });
  }
  return list;
}

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function renderPage(selectedId) {
  const videos = discoverVideos();
  const active =
    videos.find((v) => v.id === selectedId || v.folder === selectedId) ||
    videos.find((v) => v.id === requestedDefaultId || v.folder === requestedDefaultId) ||
    videos[0];
  if (!active) {
    return "<h1>No rendered MP4 videos found in out/. Run: npm run render -- --video &lt;folder&gt;</h1>";
  }

  const chapters = [];
  let cursorSec = 0;
  for (const sc of active.timings.scenes) {
    chapters.push({
      id: sc.id,
      part: sc.part,
      title: sc.title,
      startSec: Number(cursorSec.toFixed(2)),
    });
    cursorSec += sc.durationSec;
  }

  const switcherHtml =
    videos.length > 1
      ? `<div class="switcher">
      ${videos
        .map(
          (v) =>
            `<a class="tab ${v.id === active.id ? "active" : ""}" href="/?video=${encodeURIComponent(v.id)}"><span class="aspect-pill">${v.aspectTag}</span> ${escapeHtml(v.title)}</a>`,
        )
        .join("\n      ")}
    </div>`
      : "";

  const playerClass = active.isPortrait ? "player-portrait" : "player-landscape";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(active.title)} — DE Concept Studio</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; display: flex; flex-direction: column; align-items: center; padding: 24px; }
    .wrap { width: 100%; max-width: 1120px; }
    .switcher { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .tab { text-decoration: none; background: #1e293b; color: #cbd5e1; border: 1px solid #334155; border-radius: 8px; padding: 7px 13px; font-size: 13px; display: inline-flex; align-items: center; gap: 6px; }
    .tab.active { background: #2563eb; border-color: #3b82f6; color: #ffffff; font-weight: 600; }
    .aspect-pill { background: #0f172a; color: #38bdf8; border-radius: 4px; padding: 1px 6px; font-size: 11px; font-weight: 700; }
    .header-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
    h1 { font-size: 22px; margin: 0; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .dl-btn { text-decoration: none; background: #059669; color: #ffffff; border: 1px solid #10b981; border-radius: 8px; padding: 8px 14px; font-size: 14px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; }
    .dl-btn:hover { background: #047857; }
    .cover-btn { text-decoration: none; background: #1e293b; color: #e2e8f0; border: 1px solid #475569; border-radius: 8px; padding: 8px 14px; font-size: 14px; font-weight: 600; }
    .stage { display: flex; justify-content: center; width: 100%; }
    video.player-landscape { width: 100%; aspect-ratio: 16/9; background: #000; border-radius: 12px; box-shadow: 0 16px 40px rgba(0,0,0,0.45); }
    video.player-portrait { width: 100%; max-width: 430px; aspect-ratio: 9/16; background: #000; border-radius: 26px; border: 4px solid #334155; box-shadow: 0 20px 50px rgba(0,0,0,0.55); }
    .chapters { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
    button.ch-btn { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; border-radius: 8px; padding: 8px 12px; cursor: pointer; font-size: 13px; }
    button.ch-btn:hover { background: #334155; }
    button.ch-btn.active-ch { background: #2563eb; border-color: #60a5fa; color: #ffffff; font-weight: 600; }
    .downloads { margin-top: 22px; background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 14px 16px; }
    .downloads h2 { font-size: 14px; margin: 0 0 10px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.6px; }
    .dl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 10px; }
    .dl-card { display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #0f172a; border: 1px solid #334155; border-radius: 8px; padding: 10px 12px; }
    .dl-meta strong { display: block; font-size: 13px; color: #f8fafc; }
    .dl-meta span { color: #94a3b8; font-size: 12px; }
  </style>
</head>
<body>
  <div class="wrap">
    ${switcherHtml}
    <div class="header-row">
      <h1>${escapeHtml(active.title)}</h1>
      <div class="actions">
        ${active.hasCover ? `<a class="cover-btn" href="/cover/${encodeURIComponent(active.id)}_cover.png" download="${escapeHtml(active.id)}_cover.png">Download Cover PNG</a>` : ""}
        <a class="dl-btn" href="/download/${encodeURIComponent(active.id)}.mp4" download="${escapeHtml(active.id)}.mp4">Download MP4 (${escapeHtml(active.sizeMb)} MB · ${escapeHtml(active.durationMin)})</a>
      </div>
    </div>
    <div class="stage">
      <video id="vid" class="${playerClass}" controls preload="metadata" src="/video/${encodeURIComponent(active.id)}.mp4"></video>
    </div>
    <div class="chapters">
      ${chapters
        .map(
          (c, i) =>
            `<button class="ch-btn" data-start="${c.startSec}" data-idx="${i}" onclick="const v=document.getElementById('vid');v.currentTime=${c.startSec};v.play();">${escapeHtml(c.part)}: ${escapeHtml(c.title)} (${Math.floor(c.startSec / 60)}:${String(Math.floor(c.startSec % 60)).padStart(2, "0")})</button>`,
        )
        .join("\n      ")}
    </div>
    <script>
      (function () {
        const vid = document.getElementById("vid");
        const btns = Array.from(document.querySelectorAll(".ch-btn"));
        function syncChapter() {
          const t = vid.currentTime || 0;
          let activeIdx = 0;
          for (let i = 0; i < btns.length; i++) {
            if (t + 0.1 >= Number(btns[i].dataset.start)) activeIdx = i;
          }
          btns.forEach((b, idx) => b.classList.toggle("active-ch", idx === activeIdx));
        }
        vid.addEventListener("timeupdate", syncChapter);
        vid.addEventListener("loadedmetadata", syncChapter);
      })();
    </script>
    <div class="downloads">
      <h2>All Rendered Videos (${videos.length}) — Direct Download</h2>
      <div class="dl-grid">
        ${videos
          .map(
            (v) =>
              `<div class="dl-card"><div class="dl-meta"><strong>[${v.aspectTag}] ${escapeHtml(v.title)}</strong><span>${escapeHtml(v.id)}.mp4 · ${escapeHtml(v.sizeMb)} MB · ${escapeHtml(v.durationMin)}</span></div><a class="dl-btn" href="/download/${encodeURIComponent(v.id)}.mp4" download="${escapeHtml(v.id)}.mp4">Download</a></div>`,
          )
          .join("\n        ")}
      </div>
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(s) {
  return esc(s);
}

function streamFile(req, res, filePath, contentType, downloadFilename) {
  const stat = fs.statSync(filePath);
  const total = stat.size;
  const extraHeaders = downloadFilename
    ? { "Content-Disposition": `attachment; filename="${downloadFilename}"` }
    : {};
  const range = req.headers.range;
  if (range && !downloadFilename) {
    const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
    const start = Math.max(0, parseInt(startStr, 10) || 0);
    const end = endStr ? Math.min(total - 1, parseInt(endStr, 10)) : total - 1;
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Accept-Ranges": "bytes",
      "Content-Length": Math.max(0, end - start + 1),
      "Content-Type": contentType,
      ...extraHeaders,
    });
    const stream = fs.createReadStream(filePath, { start, end });
    res.on("close", () => stream.destroy());
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  } else {
    res.writeHead(200, {
      "Content-Length": total,
      "Content-Type": contentType,
      "Accept-Ranges": "bytes",
      ...extraHeaders,
    });
    const stream = fs.createReadStream(filePath);
    res.on("close", () => stream.destroy());
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  }
}

const port = Number(process.env.PORT || 4326);
const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${port}`);

  if (url.pathname === "/" || url.pathname === "/index.html") {
    const selectedId = url.searchParams.get("video") || requestedDefaultId;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(renderPage(selectedId));
    return;
  }

  if (url.pathname === "/api/videos") {
    const videos = discoverVideos().map(({ mp4Path: _m, timings: _t, ...meta }) => meta);
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ videos }, null, 2));
    return;
  }

  const coverMatch = url.pathname.match(/^\/cover\/([^/]+)_cover\.png$/);
  if (coverMatch) {
    const vid = decodeURIComponent(coverMatch[1]);
    const coverPath = path.join(rootDir, "out", `${vid}_cover.png`);
    if (!fs.existsSync(coverPath)) return res.writeHead(404).end("Not found");
    return streamFile(req, res, coverPath, "image/png", `${vid}_cover.png`);
  }

  const mediaMatch = url.pathname.match(/^\/(video|download)\/([^/]+)\.mp4$/);
  if (mediaMatch) {
    const [, kind, rawId] = mediaMatch;
    const video = discoverVideos().find((v) => v.id === decodeURIComponent(rawId));
    if (!video) return res.writeHead(404).end("Not found");
    return streamFile(
      req,
      res,
      video.mp4Path,
      "video/mp4",
      kind === "download" ? `${video.id}.mp4` : undefined,
    );
  }

  res.writeHead(404).end("Not found");
});

server.listen(port, "127.0.0.1", () => console.log(`DE_PREVIEW_URL=http://127.0.0.1:${port}/`));
