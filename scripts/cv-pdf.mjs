import { mkdirSync, writeFileSync } from 'node:fs';
import { build, preview } from 'astro';
import { PDFDocument } from 'pdf-lib';
import { chromium } from 'playwright';

const PORT = 4410;
const MAX_PAGES = 2;
const OUT = 'dist-pdf/Le_Minh_Chien_Flutter_CV.pdf';

await build({});
const server = await preview({ server: { port: PORT } });
// Bản Chromium của Playwright hay lệch phiên bản; dùng Chrome cài sẵn nếu chưa tải kịp
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
let failed = false;

try {
  const base = `http://localhost:${PORT}`;

  const cv = await browser.newPage();
  await cv.goto(`${base}/cv`, { waitUntil: 'networkidle' });
  const pdf = await cv.pdf({ format: 'A4', preferCSSPageSize: true });
  mkdirSync('dist-pdf', { recursive: true });
  writeFileSync(OUT, pdf);
  const pages = (await PDFDocument.load(pdf)).getPageCount();
  console.log(`pdf: ${OUT}`);
  console.log(`pages: ${pages}`);
  if (pages > MAX_PAGES) {
    console.error(`FAIL: /cv prints to ${pages} pages, limit is ${MAX_PAGES}`);
    failed = true;
  }

  const phone = await browser.newPage({ viewport: { width: 375, height: 800 } });
  for (const path of ['/', '/cv']) {
    await phone.goto(`${base}${path}`, { waitUntil: 'networkidle' });
    const { scrollWidth, innerWidth } = await phone.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    const overflow = scrollWidth > innerWidth;
    console.log(`mobile overflow ${path}: ${overflow ? 'YES' : 'none'}`);
    if (overflow) failed = true;
  }
} finally {
  await browser.close();
  await server.stop();
}

process.exit(failed ? 1 : 0);
