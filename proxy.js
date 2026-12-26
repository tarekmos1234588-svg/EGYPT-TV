// Egypt TV - تلفزيون مصر | HLS proxy core (shared logic)
// Mirrors server.py: relays public HLS streams same-origin, rewrites
// playlist URLs back through /proxy, forwards Range + Referer.
const UA = "Mozilla/5.0 (Windows NT 10.0 Win64 x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function proxyUrl(absUrl, referer) {
  const q = new URLSearchParams({ url: absUrl });
  if (referer) q.set("referer", referer);
  return "/proxy?" + q.toString();
}

function rewritePlaylist(text, baseUrl, referer) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const s = line.trim();
    if (!s) continue;
    if (s.startsWith("#")) {
      out.push(s.replace(/URI="([^"]+)"/g, (m, uri) =>
        'URI="' + proxyUrl(new URL(uri, baseUrl).href, referer) + '"'));
    } else {
      out.push(proxyUrl(new URL(s, baseUrl).href, referer));
    }
  }
  return out.join("\n") + "\n";
}

async function processProxy(target, referer, range) {
  const headers = { "User-Agent": UA, "Accept": "*/*" };
  let host = "";
  try { host = new URL(target).hostname; } catch (e) {}
  if (referer) headers["Referer"] = referer;
  else if (host.includes("rotana")) headers["Referer"] = "https://rotana.net/";
  else if (host === "185.9.2.18") headers["Referer"] = "https://entv.dz/";
  if (range) headers["Range"] = range;

  const resp = await fetch(target, { headers, redirect: "follow" });
  const buf = Buffer.from(await resp.arrayBuffer());
  if (resp.status >= 400) {
    return { status: 502, ctype: "text/plain", body: Buffer.from("Upstream error " + resp.status), isPlaylist: false };
  }
  const finalUrl = resp.url || target;
  const ctype = resp.headers.get("content-type") || "";
  let path = "";
  try { path = new URL(finalUrl).pathname.toLowerCase(); } catch (e) {}
  const head = buf.slice(0, 64).toString("utf8").replace(/^\uFEFF/, "").trimStart();
  const isPlaylist = path.includes(".m3u8") || ctype.includes("mpegurl") || head.startsWith("#EXTM3U");

  if (isPlaylist) {
    const rewritten = Buffer.from(rewritePlaylist(buf.toString("utf8"), finalUrl, referer), "utf8");
    return { status: 200, ctype: "application/vnd.apple.mpegurl", body: rewritten, isPlaylist: true };
  }
  return {
    status: resp.status,
    ctype: ctype || "video/MP2T",
    body: buf,
    contentRange: resp.headers.get("content-range"),
    isPlaylist: false
  };
}

module.exports = async (req, res) => {
  try {
    const u = new URL(req.url, "http://localhost");
    if (u.pathname === "/api/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end('{"ok":true}');
    }
    const target = u.searchParams.get("url") || "";
    const referer = u.searchParams.get("referer") || null;
    if (!/^https?:\/\//i.test(target)) {
      res.writeHead(400, { "Content-Type": "text/plain" });
      return res.end("missing url");
    }
    const r = await processProxy(target, referer, req.headers.range || null);
    const headers = {
      "Content-Type": r.ctype,
      "Cache-Control": "no-cache",
      "Access-Control-Allow-Origin": "*"
    };
    if (r.contentRange) headers["Content-Range"] = r.contentRange;
    headers["Content-Length"] = String(r.body.length);
    res.writeHead(r.status, headers);
    res.end(r.body);
  } catch (e) {
    res.writeHead(502, { "Content-Type": "text/plain" });
    res.end("Proxy error: " + ((e && e.message) || e));
  }
};
