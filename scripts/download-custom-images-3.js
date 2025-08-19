const fs = require('fs');
const path = require('path');
const https = require('https');

const targets = [
  { slug: 'google-nest-hub-max-official-3', url: 'https://m.media-amazon.com/images/I/61JRE6wk8+L._AC_SX300_SY300_.jpg' },
  { slug: 'samsung-galaxy-s24-ultra-official-3', url: 'https://images.samsung.com/my/smartphones/galaxy-s24-ultra/images/galaxy-s24-ultra-highlights-color-carousel-global.jpg?imbypass=true' },
];

const outDir = path.resolve(__dirname, '..', 'public', 'images', 'products');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function downloadWithType(url, destBase) {
  return new Promise((resolve, reject) => {
    function handle(res, currentUrl) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = new URL(res.headers.location, currentUrl).toString();
        res.resume();
        return https.get(nextUrl, (r2) => handle(r2, nextUrl)).on('error', reject);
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
    https.get(url, (res) => handle(res, url)).on('error', reject);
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





