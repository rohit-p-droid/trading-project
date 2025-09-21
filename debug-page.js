const { chromium } = require('playwright');

async function debugPage() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    console.log('Navigating to http://localhost:5176...');
    await page.goto('http://localhost:5176');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);

    // Take a screenshot
    await page.screenshot({ path: 'debug-homepage.png', fullPage: true });
    
    // Check what grids exist
    const grids = await page.locator('[class*="grid"]').all();
    console.log(`Found ${grids.length} elements with 'grid' in class name`);
    
    for (let i = 0; i < grids.length; i++) {
      const className = await grids[i].getAttribute('class');
      const isVisible = await grids[i].isVisible();
      console.log(`Grid ${i}: class="${className}", visible=${isVisible}`);
    }
    
    // Check if indices section exists
    const section = await page.locator('section').all();
    console.log(`Found ${section.length} sections`);
    
    // Check market indices text
    const marketText = await page.locator('text=Market Indices').first();
    const marketVisible = await marketText.isVisible().catch(() => false);
    console.log(`Market Indices text visible: ${marketVisible}`);
    
    // Check Live Market Indices text
    const liveText = await page.locator('text=Live Market Indices').first();
    const liveVisible = await liveText.isVisible().catch(() => false);
    console.log(`Live Market Indices text visible: ${liveVisible}`);
    
    // Check if any errors in console
    page.on('console', msg => {
      console.log('BROWSER CONSOLE:', msg.text());
    });
    
    console.log('Waiting for user to inspect the page...');
    await page.waitForTimeout(30000);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
  }
}

debugPage();
