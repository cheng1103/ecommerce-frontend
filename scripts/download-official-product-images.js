// 尝试从品牌官网（或其官方CDN/新闻稿）下载部分产品的官方图片
// 注意：部分官网可能限制直链下载或需要特定header，失败时将跳过保留现有图片

const fs = require('fs');
const path = require('path');
const https = require('https');

// 每个产品提供多个候选URL，按顺序尝试
const candidates = {
  'iphone-15-pro-max': [
    'https://www.apple.com/v/iphone-15-pro/c/images/overview/welcome/hero_endframe__e6khcva4hkeq_large.jpg',
  ],
  'macbook-pro-16-m3-max': [
    'https://www.apple.com/v/macbook-pro-16/c/images/overview/hero_endframe__bsni0bm0vwc2_large.jpg',
  ],
  'ipad-pro-12-9-m2': [
    'https://www.apple.com/v/ipad-pro/am/images/overview/hero_endframe__exwk8b9g0jki_large.jpg',
  ],
  'airpods-pro-2': [
    'https://www.apple.com/v/airpods-pro/c/images/overview/airpods_pro__bnx0xvdq76mq_large.jpg',
  ],
  'apple-watch-ultra-2': [
    'https://www.apple.com/v/apple-watch-ultra-2/c/images/overview/hero/hero_endframe__gk1l8x1sz1qm_large.jpg',
  ],
  'playstation-5': [
    'https://gmedia.playstation.com/is/image/SIEPDC/ps5-console-hero-image?$1600px$'
  ],
  'xbox-series-x': [
    'https://compass-ssl.xbox.com/assets/3a/9c/3a9c1a1d-4b44-4c4c-8a3a-8c8f8a3a9c1d.jpg?n=Xbox-Series-X_Image-0_1083x1222.jpg'
  ],
};

const outDir = path.resolve(__dirname, '..', 'public', 'images', 'products');

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(url, (response) => {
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

async function tryDownload(slug, urls) {
  const dest = path.join(outDir, `${slug}.jpg`);
  for (const url of urls) {
    try {
      console.log(`Downloading official for ${slug} -> ${url}`);
      await download(url, dest);
      console.log(`Replaced -> ${dest}`);
      return true;
    } catch (e) {
      console.warn(`Failed: ${url} (${e.message})`);
    }
  }
  console.warn(`No official image downloaded for ${slug}. Keeping existing file.`);
  return false;
}

async function main() {
  for (const [slug, urls] of Object.entries(candidates)) {
    await tryDownload(slug, urls);
  }
}

main();





