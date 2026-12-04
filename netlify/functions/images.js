// Reads the public Google Drive folder (and its sub-folders, one level) and returns the images.
const path = require("path");
const fs = require("fs");

function loadConfig() {
  const tries = [process.env.PICKER_CONFIG || "",path.join(__dirname, "../../site-config.json"), path.join(process.cwd(), "site-config.json"), path.join(__dirname, "site-config.json")];
  for (const p of tries) { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) {} }
  return {};
}
function folderIdFrom(link) {
  if (!link || /PASTE_/.test(link)) return null;
  let m = link.match(/folders\/([-\w]{10,})/) || link.match(/[?&]id=([-\w]{10,})/);
  if (m) return m[1];
  if (/^[-\w]{10,}$/.test(link.trim())) return link.trim();
  return null;
}
function resourceKeyFrom(link) { const m = (link || "").match(/resourcekey=([-\w]+)/); return m ? m[1] : null; }
function decode(s) {
  return s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
}
async function readFolder(id, rk) {
  const url = "https://drive.google.com/embeddedfolderview?id=" + id + (rk ? "&resourcekey=" + rk : "");
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0", "Accept-Language": "en" } });
  const html = await res.text();
  if (res.status !== 200 || !html.includes("flip-entries")) {
    const err = new Error(html.includes("ServiceLogin") || res.status === 404 ? "NOT_PUBLIC" : "READ_FAILED");
    throw err;
  }
  const t = html.match(/<title>([^<]*)<\/title>/);
  const title = t ? decode(t[1]) : "";
  const parts = html.split('class="flip-entry"').slice(1);
  const images = [], folders = [];
  for (const p of parts) {
    const nameM = p.match(/class="flip-entry-title">([^<]*)</);
    const name = nameM ? decode(nameM[1]) : "";
    const f = p.match(/drive\/folders\/([-\w]+)/);
    if (f) { folders.push({ id: f[1], name }); continue; }
    const fm = p.match(/file\/d\/([-\w]+)/);
    if (!fm) continue;
    const isImg = /\/type\/image\//.test(p) || /\.(png|jpe?g|webp|gif|bmp|heic)$/i.test(name);
    if (isImg) images.push({ id: fm[1], name });
  }
  const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  images.sort((a, b) => coll.compare(a.name, b.name));
  folders.sort((a, b) => coll.compare(a.name, b.name));
  return { title, images, folders };
}

exports.handler = async () => {
  const cfg = loadConfig();
  const id = folderIdFrom(cfg.driveFolderLink);
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=120" };
  if (!id) return { statusCode: 200, headers, body: JSON.stringify({ error: "NO_FOLDER" }) };
  try {
    const root = await readFolder(id, resourceKeyFrom(cfg.driveFolderLink));
    const groups = [];
    if (root.images.length) groups.push({ name: "", images: root.images });
    const subs = await Promise.all(root.folders.slice(0, 40).map(f => readFolder(f.id).then(r => ({ name: f.name, images: r.images })).catch(() => null)));
    for (const s of subs) if (s && s.images.length) groups.push(s);
    return { statusCode: 200, headers, body: JSON.stringify({ title: root.title, groups }) };
  } catch (e) {
    return { statusCode: 200, headers, body: JSON.stringify({ error: e.message || "READ_FAILED" }) };
  }
};
