const { chromium } = require('playwright');
const path = require('path');

class DemoRecorder {
  constructor() {
    this.browser = null;
    this.page = null;
    this.context = null;
  }

  async setup() {
    console.log('🎬 Setting up Playwright browser for demo recording...');
    this.browser = await chromium.launch({
      headless: false, // Set to true for headless recording
      slowMo: 800,     // Slightly faster for smoother recording
      args: [
        '--start-maximized',
        '--disable-blink-features=AutomationControlled',
        '--disable-web-security',
        '--allow-running-insecure-content',
        '--no-sandbox',
        '--disable-dev-shm-usage'
      ]
    });

    this.context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: {
        dir: path.join(__dirname, 'demos'),
        size: { width: 1920, height: 1080 }
      },
      ignoreHTTPSErrors: true
    });

    this.page = await this.context.newPage();
    
    // Set reasonable timeouts
    this.page.setDefaultTimeout(15000);
    this.page.setDefaultNavigationTimeout(15000);
  }

  async recordIndicesDashboardDemo() {
    console.log('📹 Recording Indices Dashboard Demo...');
    
    try {
      // Step 1: Navigate to homepage
      console.log('Step 1: Navigating to homepage...');
      await this.page.goto('http://localhost:5173');
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(3000);

      // Step 2: Show the page loading
      console.log('Step 2: Page loaded - showing homepage...');
      await this.page.waitForTimeout(3000);

      // Step 3: Scroll to indices section
      console.log('Step 3: Scrolling to indices section...');
      // Scroll down to find the indices section
      await this.page.evaluate(() => {
        window.scrollTo({ top: 800, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(3000);

      // Step 4: Wait for indices data to load and show
      console.log('Step 4: Waiting for indices data to load...');
      
      // Wait for the indices section to be visible
      try {
        await this.page.waitForSelector('h2:has-text("Live Market Indices"), h3:has-text("Live Market Indices")', { timeout: 10000 });
        console.log('Found Live Market Indices heading');
      } catch {
        console.log('Live Market Indices heading not found, continuing...');
      }

      // Wait for actual index cards to load (either with data or error state)
      try {
        await this.page.waitForFunction(() => {
          const cards = document.querySelectorAll('[class*="bg-white"], [class*="rounded"], [class*="shadow"]');
          const grids = document.querySelectorAll('[class*="grid"]');
          const indices = document.querySelectorAll('[class*="indices"], [data-testid*="index"]');
          return cards.length > 0 || grids.length > 0 || indices.length > 0;
        }, { timeout: 10000 });
        console.log('Index cards or grid elements found');
      } catch {
        console.log('No specific index elements found, continuing with available content...');
      }
      
      await this.page.waitForTimeout(3000);

      // Step 5: Highlight the indices grid or show current state
      console.log('Step 5: Showing indices dashboard state...');
      await this.page.evaluate(() => {
        // Look for various possible index card selectors
        let indicesCards = document.querySelectorAll('.bg-white.rounded-lg.shadow-lg, .bg-white.rounded.shadow, [class*="index-card"], [class*="card"]');
        
        // If no specific cards, look for any grid or card-like elements
        if (indicesCards.length === 0) {
          indicesCards = document.querySelectorAll('[class*="grid"] > div, [class*="bg-white"], [class*="rounded"], [class*="shadow"]');
        }

        // If still no cards, look for any divs that might contain market data
        if (indicesCards.length === 0) {
          indicesCards = document.querySelectorAll('div[class*="p-"], div[class*="m-"], section div div');
        }

        console.log(`Found ${indicesCards.length} potential index elements to highlight`);
        
        if (indicesCards.length > 0) {
          // Highlight the first few elements that look like cards
          Array.from(indicesCards).slice(0, 6).forEach((card, index) => {
            setTimeout(() => {
              card.style.boxShadow = '0 0 20px rgba(59, 130, 246, 0.5)';
              card.style.transform = 'scale(1.02)';
              card.style.transition = 'all 0.3s ease';
              card.style.border = '2px solid #3B82F6';
              
              setTimeout(() => {
                card.style.boxShadow = '';
                card.style.transform = '';
                card.style.border = '';
              }, 2000);
            }, index * 400);
          });
        } else {
          console.log('No index cards found - highlighting the main section');
          // Highlight any section that might contain the indices
          const sections = document.querySelectorAll('section, main, [class*="container"]');
          if (sections.length > 0) {
            const section = sections[Math.floor(sections.length / 2)]; // Middle section
            section.style.border = '3px solid #3B82F6';
            section.style.borderRadius = '8px';
            setTimeout(() => {
              section.style.border = '';
              section.style.borderRadius = '';
            }, 4000);
          }
        }
      });
      await this.page.waitForTimeout(6000);

      // Step 6: Show data refreshing (simulate waiting for updates)
      console.log('Step 6: Demonstrating real-time data updates...');
      await this.page.waitForTimeout(2000);

      // Step 7: Showcase the indices dashboard features
      console.log('Step 7: Showcasing indices dashboard features...');
      
      // Try to interact with visible elements
      try {
        const indexCards = await this.page.locator('[class*="bg-white"], [class*="card"], [class*="shadow"]').all();
        
        if (indexCards.length > 0) {
          console.log(`Found ${indexCards.length} potential index cards to interact with`);
          for (let i = 0; i < Math.min(indexCards.length, 3); i++) {
            try {
              if (await indexCards[i].isVisible()) {
                await indexCards[i].hover();
                await this.page.waitForTimeout(1000);
              }
            } catch (e) {
              console.log(`Skipping interaction with card ${i}: ${e.message}`);
            }
          }
        }
      } catch (e) {
        console.log('Skipping card interactions:', e.message);
      }

      // Step 8: Final overview
      console.log('Step 8: Final overview of the indices dashboard...');
      await this.page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(1500);

      await this.page.evaluate(() => {
        window.scrollTo({ top: 800, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(2000);

      console.log('✅ Demo recording completed successfully!');
      
    } catch (error) {
      console.error('❌ Error during demo recording:', error);
      throw error;
    }
  }

  async finishRecording() {
    console.log('🎬 Finishing recording and saving video...');
    
    try {
      // Wait a moment before closing to ensure recording finishes
      if (this.page && !this.page.isClosed()) {
        await this.page.waitForTimeout(2000);
      }
    } catch (error) {
      console.log('Error waiting before close:', error.message);
    }

    try {
      if (this.page && !this.page.isClosed()) {
        await this.page.close();
      }
    } catch (error) {
      console.log('Page already closed or error closing page');
    }
    
    try {
      if (this.context) {
        await this.context.close();
      }
    } catch (error) {
      console.log('Context already closed or error closing context');
    }
    
    try {
      if (this.browser) {
        await this.browser.close();
      }
    } catch (error) {
      console.log('Browser already closed or error closing browser');
    }
    
    console.log('✅ Video saved to demos/ directory');
  }

  async recordDemo() {
    let success = false;
    let error = null;
    
    try {
      await this.setup();
      await this.recordIndicesDashboardDemo();
      success = true;
    } catch (err) {
      console.error('❌ Demo recording failed:', err);
      error = err.message;
    } finally {
      await this.finishRecording();
    }
    
    return {
      success,
      error,
      message: success ? 'Demo recorded successfully' : 'Demo recording failed',
      videoPath: path.join(__dirname, 'demos')
    };
  }
}

// Run demo if called directly
if (require.main === module) {
  const recorder = new DemoRecorder();
  recorder.recordDemo().then(result => {
    if (result.success) {
      console.log('🎉 Demo recording completed!');
      console.log('📁 Video saved in:', result.videoPath);
    } else {
      console.error('❌ Demo recording failed:', result.error);
      process.exit(1);
    }
  });
}

module.exports = DemoRecorder;
