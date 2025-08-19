// 使用 Wikimedia Commons API 按产品名称检索可用图片并下载到本地
// 替换已有的 /public/images/products/<slug>.jpg

const fs = require('fs');
const path = require('path');
const https = require('https');

const products = [
  { slug: 'iphone-15-pro-max', query: 'iPhone 15 Pro Max' },
  { slug: 'samsung-galaxy-s24-ultra', query: 'Samsung Galaxy S24 Ultra' },
  { slug: 'google-pixel-8-pro', query: 'Google Pixel 8 Pro' },
  { slug: 'macbook-pro-16-m3-max', query: 'MacBook Pro 16 M3' },
  { slug: 'dell-xps-15-oled', query: 'Dell XPS 15 OLED' },
  { slug: 'asus-rog-zephyrus-g16', query: 'ASUS ROG Zephyrus G16' },
  { slug: 'ipad-pro-12-9-m2', query: 'iPad Pro 12.9 M2' },
  { slug: 'samsung-galaxy-tab-s9-ultra', query: 'Samsung Galaxy Tab S9 Ultra' },
  { slug: 'airpods-pro-2', query: 'AirPods Pro 2' },
  { slug: 'sony-wh-1000xm5', query: 'Sony WH-1000XM5' },
  { slug: 'bose-quietcomfort-ultra', query: 'Bose QuietComfort Ultra' },
  { slug: 'apple-watch-ultra-2', query: 'Apple Watch Ultra 2' },
  { slug: 'samsung-galaxy-watch-6-classic', query: 'Samsung Galaxy Watch 6 Classic' },
  { slug: 'playstation-5', query: 'PlayStation 5 console' },
  { slug: 'xbox-series-x', query: 'Xbox Series X console' },
  { slug: 'canon-eos-r5', query: 'Canon EOS R5 camera' },
  { slug: 'sony-alpha-7r-v', query: 'Sony Alpha 7R V camera' },
  { slug: 'amazon-echo-studio', query: 'Amazon Echo Studio speaker' },
  { slug: 'google-nest-hub-max', query: 'Google Nest Hub Max' },
  { slug: 'anker-powerbank-737', query: 'Anker PowerBank 737' },
];

const outDir = path.resolve(__dirname, '..', 'public', 'images', 'products');

function getJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'Ecom-Image-Fetcher/1.0 (local dev)' } }, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(url, { headers: { 'User-Agent': 'Ecom-Image-Fetcher/1.0 (local dev)' } }, (response) => {
        if (response.statusCode !== 200) {
          file.close();
          fs.unlink(dest, () => {});
          return reject(new Error(`HTTP ${response.statusCode} for ${url}`));
        }
        response.pipe(file);
        file.on('finish', () => file.close(resolve));
      })
      .on('error', (err) => {
        file.close();
        fs.unlink(dest, () => {});
        reject(err);
      });
  });
}

async function findCommonsImage(query) {
  const api = 'https://commons.wikimedia.org/w/api.php';
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrlimit: '1',
    gsrsearch: query,
    gsrnamespace: '6', // 文件命名空间
    prop: 'imageinfo',
    iiprop: 'url',
    iiurlwidth: '1200',
    origin: '*',
  });
  const url = `${api}?${params.toString()}`;
  const json = await getJson(url);
  const pages = json?.query?.pages || {};
  const first = Object.values(pages)[0];
  const info = first?.imageinfo?.[0];
  if (!info) return null;
  return info.thumburl || info.url;
}

async function main() {
  for (const { slug, query } of products) {
    const dest = path.join(outDir, `${slug}.jpg`);
    try {
      console.log(`Searching Commons for: ${query}`);
      const imageUrl = await findCommonsImage(query);
      if (!imageUrl) {
        console.warn(`No Commons image for ${query}. Keeping existing.`);
        continue;
      }
      console.log(`Downloading -> ${imageUrl}`);
      await download(imageUrl, dest);
      console.log(`Replaced -> ${dest}`);
    } catch (e) {
      console.warn(`Failed for ${query}: ${e.message}`);
    }
  }
}

main();





