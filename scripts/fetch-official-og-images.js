// 从各品牌官网产品页抓取 og:image，若为 jpg 则覆盖本地 /public/images/products/<slug>.jpg
// 对于 png/webp 将仅报告，不做覆盖，避免与前端现有 .jpg 路径不一致

const fs = require('fs');
const path = require('path');
const https = require('https');
const { URL } = require('url');

const targets = [
  { slug: 'iphone-15-pro-max', url: 'https://www.apple.com/iphone-15-pro/' },
  { slug: 'samsung-galaxy-s24-ultra', url: 'https://www.samsung.com/global/galaxy/galaxy-s24-ultra/' },
  { slug: 'google-pixel-8-pro', url: 'https://store.google.com/product/pixel_8_pro' },
  { slug: 'macbook-pro-16-m3-max', url: 'https://www.apple.com/macbook-pro-14-and-16/' },
  { slug: 'dell-xps-15-oled', url: 'https://www.dell.com/en-us/shop/laptops/xps-15-laptop/spd/xps-15-9530-laptop' },
  { slug: 'asus-rog-zephyrus-g16', url: 'https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g16-2024/' },
  { slug: 'ipad-pro-12-9-m2', url: 'https://www.apple.com/ipad-pro/' },
  { slug: 'samsung-galaxy-tab-s9-ultra', url: 'https://www.samsung.com/global/galaxy/galaxy-tab-s9-ultra/' },
  { slug: 'airpods-pro-2', url: 'https://www.apple.com/airpods-pro/' },
  { slug: 'sony-wh-1000xm5', url: 'https://electronics.sony.com/audio/headphones/headband-headphones/p/wh1000xm5-b' },
  { slug: 'bose-quietcomfort-ultra', url: 'https://www.bose.com/p/headphones/bose-quietcomfort-ultra-headphones' },
  { slug: 'apple-watch-ultra-2', url: 'https://www.apple.com/apple-watch-ultra-2/' },
  { slug: 'samsung-galaxy-watch-6-classic', url: 'https://www.samsung.com/global/galaxy/galaxy-watch6-classic/' },
  { slug: 'playstation-5', url: 'https://www.playstation.com/en-us/ps5/' },
  { slug: 'xbox-series-x', url: 'https://www.xbox.com/en-US/consoles/xbox-series-x' },
  { slug: 'canon-eos-r5', url: 'https://www.usa.canon.com/shop/p/eos-r5' },
  { slug: 'sony-alpha-7r-v', url: 'https://electronics.sony.com/imaging/interchangeable-lens-cameras/full-frame/p/ilce7rm5-b' },
  { slug: 'amazon-echo-studio', url: 'https://www.amazon.com/dp/B07G9Y3ZMC' },
  { slug: 'google-nest-hub-max', url: 'https://store.google.com/us/product/google_nest_hub_max' },
  { slug: 'anker-powerbank-737', url: 'https://www.anker.com/products/a1289' },
];

const outDir = path.resolve(__dirname, '..', 'public', 'images', 'products');

function fetchWithRedirects(urlStr, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    const visited = [];
    function _fetch(currentUrl, redirectsLeft) {
      const req = https.get(currentUrl, { headers: { 'User-Agent': 'Ecom-OG-Fetcher/1.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirectsLeft > 0) {
          const nextUrl = new URL(res.headers.location, currentUrl).toString();
          visited.push(currentUrl);
          res.resume();
          _fetch(nextUrl, redirectsLeft - 1);
          return;
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} for ${currentUrl}`));
        }
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => resolve(data));
      });
      req.on('error', reject);
    }
    _fetch(urlStr, maxRedirects);
  });
}

function resolveUrl(base, maybeUrl) {
  try {
    return new URL(maybeUrl, base).toString();
  } catch {
    return null;
  }
}

function extractOgImage(html, baseUrl) {
  const patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+name=["']og:image["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+name=["']twitter:image:src["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["'][^>]*>/i,
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m && m[1]) {
      const u = resolveUrl(baseUrl, m[1]);
      if (u) return u;
    }
  }
  return null;
}

function downloadDetermineExt(url, destBase) {
  return new Promise((resolve, reject) => {
    function handleResponse(response, originalUrl) {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        const nextUrl = new URL(response.headers.location, originalUrl).toString();
        response.resume();
        return https.get(nextUrl, { headers: { 'User-Agent': 'Ecom-OG-Fetcher/1.0' } }, (r2) => handleResponse(r2, nextUrl)).on('error', reject);
      }
      if (response.statusCode !== 200) {
        return reject(new Error(`HTTP ${response.statusCode} for ${originalUrl}`));
      }
      const contentType = (response.headers['content-type'] || '').toLowerCase();
      let ext = '.jpg';
      if (contentType.includes('png')) ext = '.png';
      else if (contentType.includes('webp')) ext = '.webp';
      else if (contentType.includes('jpeg') || contentType.includes('jpg')) ext = '.jpg';
      const dest = destBase + ext;
      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => file.close(() => resolve({ dest, ext })));
      response.on('error', (e) => {
        file.close();
        fs.unlink(dest, () => {});
        reject(e);
      });
    }

    https.get(url, { headers: { 'User-Agent': 'Ecom-OG-Fetcher/1.0' } }, (res) => handleResponse(res, url)).on('error', reject);
  });
}

async function main() {
  const results = [];
  for (const { slug, url } of targets) {
    try {
      console.log(`Fetching page -> ${url}`);
      const html = await fetchWithRedirects(url);
      const imgUrl = extractOgImage(html, url);
      if (!imgUrl) {
        console.warn(`No og:image for ${slug}`);
        results.push({ slug, status: 'no-og-image' });
        continue;
      }
      const destBase = path.resolve(outDir, `${slug}`);
      console.log(`Downloading og:image -> ${imgUrl}`);
      const { dest, ext } = await downloadDetermineExt(imgUrl, destBase);
      console.log(`Replaced -> ${dest}`);
      results.push({ slug, status: 'replaced', url: imgUrl, ext });
    } catch (e) {
      console.warn(`Failed for ${slug}: ${e.message}`);
      results.push({ slug, status: 'error', error: e.message });
    }
  }
  // 输出结果摘要
  console.log('\nSummary:');
  for (const r of results) {
    console.log(`${r.slug}: ${r.status}${r.url ? ' -> ' + r.url : ''}`);
  }
}

main();


