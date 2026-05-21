// capture_screens.js
// This script launches the SCADA dashboard (assumed at http://localhost:5173) and captures screenshots
// for the presentation document. Screenshots are saved in the docs/screens directory.

const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  // Define viewports for desktop, tablet, mobile
  const viewports = {
    desktop: { width: 1920, height: 1080 },
    tablet: { width: 800, height: 1280 },
    mobile: { width: 375, height: 667 }
  };

  // List of screenshots to capture
  const shots = [
    { name: 'Full_Dashboard_Overview', selector: 'body', viewport: 'desktop' },
    { name: 'Header_Panel', selector: 'header', viewport: 'desktop' },
    { name: 'PID_Controller', selector: '#pid-card', viewport: 'desktop' },
    { name: 'Process_Control_Panel', selector: '#process-card', viewport: 'desktop' },
    { name: 'Digital_Twin', selector: '#digital-twin', viewport: 'desktop' },
    { name: 'Siemens_HMI_Panel', selector: '#wincc-panel', viewport: 'desktop' },
    { name: 'Trend_Charts', selector: '#trend-charts', viewport: 'desktop' },
    { name: 'Tag_Monitor', selector: '#tag-monitor', viewport: 'desktop' },
    { name: 'Ladder_Logic_Monitor', selector: '#ladder-editor', viewport: 'desktop' },
    { name: 'Alarm_Panel', selector: '#alarm-panel', viewport: 'desktop' },
    { name: 'Historian_Section', selector: '#historian-card', viewport: 'desktop' },
    { name: 'Event_Console', selector: '#event-console', viewport: 'desktop' },
    { name: 'Footer_Status_Bar', selector: 'footer', viewport: 'desktop' },
    { name: 'Responsive_Tablet_View', selector: 'body', viewport: 'tablet' },
    { name: 'Responsive_Mobile_View', selector: 'body', viewport: 'mobile' }
  ];

  const fs = require('fs');
  const path = require('path');
  const outDir = path.resolve(__dirname, 'docs', 'screens');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // Navigate to the running dev server
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });

  for (const shot of shots) {
    const vp = viewports[shot.viewport];
    await page.setViewport(vp);
    // Wait a short moment for UI to settle
    await page.waitForTimeout(500);
    const element = await page.$(shot.selector);
    const imagePath = path.join(outDir, `${shot.name}.png`);
    if (element) {
      await element.screenshot({ path: imagePath });
    } else {
      // fallback to full page screenshot
      await page.screenshot({ path: imagePath, fullPage: true });
    }
    console.log(`Saved ${imagePath}`);
  }

  await browser.close();
})();
