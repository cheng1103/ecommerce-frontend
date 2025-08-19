const fs = require('fs');
const path = require('path');
const https = require('https');

const targets = [
  { slug: 'amazon-echo-studio-official-2', url: 'https://m.media-amazon.com/images/I/81AKqD2YSxL._AC_SY300_SX300_.jpg' },
  { slug: 'google-nest-hub-max-official-2', url: 'https://down-my.img.susercontent.com/file/17663ff4414cf4f6c23c25167d383c30@resize_w900_nl.webp' },
  { slug: 'google-nest-hub-max-fallback', url: 'https://down-my.img.susercontent.com/file/my-11134258-7rasb-mcugoismtnhr04' },
  { slug: 'samsung-galaxy-tab-s9-ultra-official-2', url: 'https://images.samsung.com/my/galaxy-tab-s9/buy/kv_series_keyboard_PC.jpg?imbypass=true' },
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





