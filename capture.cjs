const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Ensure docs folder exists
const docsDir = path.resolve(__dirname, 'docs');
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir, { recursive: true });
}

// Helper for timeout
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1920, height: 1080 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  const baseUrl = 'http://localhost:5173'; // Vite dev server default
  
  console.log('Navigating to ' + baseUrl);
  await page.goto(baseUrl, { waitUntil: 'networkidle2' });
  await wait(3000); // wait for 3D and charts to load

  // Helper to capture and save
  const capture = async (name) => {
    const filePath = path.join(docsDir, `${name}.png`);
    await page.screenshot({ path: filePath, fullPage: true });
    console.log(`Captured ${name}`);
  };

  // 1. Full Dashboard Overview
  await capture('01_Full_Dashboard');

  // 2. Header Panel (scroll to top)
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture('02_Header_Panel');

  // 3. PID Controller
  await capture('03_PID_Controller');

  // 4. Process Control Panel
  await capture('04_Process_Control');

  // 5. 3D Digital Twin ("DigitalTwin" component)
  await page.evaluate(() => { const el = document.querySelector('#digital-twin') || document.querySelector('[data-testid="digital-twin"]'); if (el) el.scrollIntoView(); });
  await wait(1000);
  await capture('05_3D_Digital_Twin');

  // 6. Siemens HMI Panel ("WinCCPanel")
  await page.evaluate(() => { const el = document.querySelector('#wincc-panel') || document.querySelector('[data-testid="wincc-panel"]'); if (el) el.scrollIntoView(); });
  await wait(1000);
  await capture('06_Siemens_HMI_Panel');

  // 7. Trend Charts
  await page.evaluate(() => { const el = document.querySelector('#trend-charts') || document.querySelector('[data-testid="trend-charts"]'); if (el) el.scrollIntoView(); });
  await wait(1000);
  await capture('07_Trend_Charts');

  // 8. Tag Monitor
  await page.evaluate(() => { const el = document.querySelector('#tag-monitor') || document.querySelector('[data-testid="tag-monitor"]'); if (el) el.scrollIntoView(); });
  await wait(1000);
  await capture('08_Tag_Monitor');

  // 9. Ladder Logic Monitor ("LadderEditor")
  await page.evaluate(() => { const el = document.querySelector('#ladder-editor') || document.querySelector('[data-testid="ladder-editor"]'); if (el) el.scrollIntoView(); });
  await wait(1000);
  await capture('09_Ladder_Logic');

  // 10. Alarm Panel
  await page.evaluate(() => { const el = document.querySelector('#alarm-panel') || document.querySelector('[data-testid="alarm-panel"]') || document.querySelector('.bg-red-500\\/10'); if (el) el.scrollIntoView(); });
  await wait(1000);
  await capture('10_Alarm_Panel');

  // 11. Historian Section ("Historian" or similar)
  await page.evaluate(() => { const el = document.querySelector('#historian') || document.querySelector('[data-testid="historian"]'); if (el) el.scrollIntoView(); });
  await wait(1000);
  await capture('11_Historian');

  // 12. Event Console
  await page.evaluate(() => { const el = document.querySelector('#event-console') || document.querySelector('[data-testid="event-console"]') || document.querySelector('.bg-gray-900\\/50'); if (el) el.scrollIntoView(); });
  await wait(1000);
  await capture('12_Event_Console');

  // 13. Footer Status Bar
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await capture('13_Footer_Status_Bar');

  // 14. Tablet view (viewport 768x1024)
  await page.setViewport({ width: 768, height: 1024 });
  await page.reload({ waitUntil: 'networkidle2' });
  await wait(2000);
  await capture('14_Responsive_Tablet');

  // 15. Mobile view (viewport 375x667)
  await page.setViewport({ width: 375, height: 667 });
  await page.reload({ waitUntil: 'networkidle2' });
  await wait(2000);
  await capture('15_Responsive_Mobile');

  await browser.close();
  console.log('Screenshots done.');
})();
