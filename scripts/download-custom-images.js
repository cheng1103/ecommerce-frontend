// 下载用户提供的官方图片到本地，并按 slug+"-official" 命名
const fs = require('fs');
const path = require('path');
const https = require('https');

const targets = [
  {
    slug: 'iphone-15-pro-max-official',
    url: 'https://www.apple.com/newsroom/images/2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/article/Apple-iPhone-15-Pro-lineup-hero-230912_Full-Bleed-Image.jpg.xlarge_2x.jpg',
  },
  {
    slug: 'google-pixel-8-pro-official',
    url: 'https://photo2.tinhte.vn/data/attachment-files/2023/10/8140617_cover-Google-pixel-8.png',
  },
  {
    slug: 'dell-xps-15-oled-official',
    url: 'https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/xps-15-9520/media-gallery/black/laptop-xps-9520-t-black-gallery-3.psd?fmt=png-alpha&pscan=auto&scl=1&hei=402&wid=653&qlt=100,1&resMode=sharp2&size=653,402&chrss=full',
  },
  {
    slug: 'macbook-pro-16-m3-max-official',
    url: 'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/mbp16-spaceblack-select-202410?wid=904&hei=840&fmt=jpeg&qlt=90&.v=Nys1UFFBTmI1T0VnWWNyeEZhdDFYamhTSEZFNjlmT2xUUDNBTjljV1BxWVk4UDMvOWNCVUEyZk1VN2FtQlpZWXZvdUZlR0V0VUdJSjBWaDVNVG95YlBROXI4TlIyY1pzUUZwNVlXcEFNb2c',
  },
];

const outDir = path.resolve(__dirname, '..', 'public', 'images', 'products');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function downloadWithType(url, destBase) {
  return new Promise((resolve, reject) => {
    function handle(res, currentUrl) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = new URL(res.headers.location, currentUrl).toString();
        res.resume();
        return https.get(nextUrl, handleBind(nextUrl)).on('error', reject);
      }
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
      const ct = (res.headers['content-type'] || '').toLowerCase();
      let ext = path.extname(new URL(currentUrl).pathname).toLowerCase();
      if (!ext || ext === '.psd') {
        if (ct.includes('png')) ext = '.png';
        else if (ct.includes('jpeg') || ct.includes('jpg')) ext = '.jpg';
        else if (ct.includes('webp')) ext = '.webp';
        else ext = '.jpg';
      }
      const dest = destBase + ext;
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => file.close(() => resolve(dest)));
      res.on('error', (e) => {
        file.close();
        fs.unlink(dest, () => {});
        reject(e);
      });
    }
    function handleBind(u){
      return (r)=>handle(r,u)
    }
    https.get(url, handleBind(url)).on('error', reject);
  });
}

async function main(){
  for (const t of targets){
    try{
      const dest = await downloadWithType(t.url, path.join(outDir, t.slug));
      console.log(`Saved: ${dest}`);
    }catch(e){
      console.error(`Failed ${t.slug}:`, e.message);
    }
  }
}

main();





