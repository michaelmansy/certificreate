import puppeteer, { type Browser } from "puppeteer";

const MAX_CONCURRENT_RENDERS = 2;
const LAUNCH_ARGS = [
  "--no-sandbox",
  "--disable-setuid-sandbox",
  "--disable-dev-shm-usage",
];

let browserPromise: Promise<Browser> | null = null;
let activeRenders = 0;
const waiters: Array<() => void> = [];

function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    browserPromise = puppeteer.launch({ headless: true, args: LAUNCH_ARGS });
  }
  return browserPromise;
}

function acquireSlot(): Promise<void> {
  if (activeRenders < MAX_CONCURRENT_RENDERS) {
    activeRenders += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waiters.push(() => {
      activeRenders += 1;
      resolve();
    });
  });
}

function releaseSlot(): void {
  activeRenders -= 1;
  waiters.shift()?.();
}

export async function renderCertificatePng(url: string): Promise<Buffer> {
  await acquireSlot();
  try {
    const browser = await getBrowser();
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 900, height: 700, deviceScaleFactor: 2 });
      await page.goto(url, { waitUntil: "networkidle0" });
      await page.evaluate(() => document.fonts.ready);

      const certificate = await page.$("#certificate");
      if (!certificate) {
        throw new Error("Certificate element not found on print route");
      }
      const screenshot = await certificate.screenshot({ type: "png" });
      return Buffer.from(screenshot);
    } finally {
      await page.close();
    }
  } finally {
    releaseSlot();
  }
}
