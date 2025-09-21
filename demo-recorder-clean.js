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
      slowMo: 1000,    // Slow down actions for better visibility
      args: [
        '--start-maximized',
        '--disable-blink-features=AutomationControlled',
        '--disable-web-security',
        '--allow-running-insecure-content'
      ]
    });

    this.context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: {
        dir: path.join(__dirname, 'demos'),
        size: { width: 1920, height: 1080 }
      }
    });

    this.page = await this.context.newPage();
    
    // Set longer timeouts for demo purposes
    this.page.setDefaultTimeout(30000);
    this.page.setDefaultNavigationTimeout(30000);
  }

  async recordIndicesDashboardDemo() {
    console.log('📹 Recording Indices Dashboard Demo...');
    
    try {
      // Step 1: Navigate to homepage
      console.log('Step 1: Navigating to homepage...');
      await this.page.goto('http://localhost:5176');
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(2000);

      // Step 2: Show the page loading
      console.log('Step 2: Page loaded - showing homepage...');
      await this.page.waitForTimeout(3000);

      // Step 3: Scroll to indices section
      console.log('Step 3: Scrolling to indices section...');
      await this.page.evaluate(() => {
        window.scrollTo({ top: 800, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(3000);

      // Step 4: Wait for indices section to be visible
      console.log('Step 4: Waiting for indices section to load...');
      try {
        await this.page.waitForSelector('text=Live Market Indices', { timeout: 5000 });
        console.log('Found Live Market Indices section');
      } catch {
        console.log('Live Market Indices section not found, continuing...');
      }
      await this.page.waitForTimeout(3000);

      // Step 5: Show the indices dashboard state
      console.log('Step 5: Showcasing indices dashboard...');
      await this.page.evaluate(() => {
        // Highlight the indices section
        const section = document.querySelector('section');
        if (section) {
          section.style.border = '3px solid #3B82F6';
          section.style.borderRadius = '8px';
          section.style.transition = 'all 0.3s ease';
          setTimeout(() => {
            section.style.border = '';
            section.style.borderRadius = '';
          }, 3000);
        }
      });
      await this.page.waitForTimeout(4000);

      // Step 6: Show different sections of the dashboard
      console.log('Step 6: Demonstrating dashboard sections...');
      await this.page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(2000);

      await this.page.evaluate(() => {
        window.scrollTo({ top: 800, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(2000);

      await this.page.evaluate(() => {
        window.scrollTo({ top: 1600, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(2000);

      // Step 7: Final overview
      console.log('Step 7: Final overview of the dashboard...');
      await this.page.evaluate(() => {
        window.scrollTo({ top: 800, behavior: 'smooth' });
      });
      await this.page.waitForTimeout(3000);

      console.log('✅ Demo recording completed successfully!');
      
    } catch (error) {
      console.error('❌ Error during demo recording:', error);
      throw error;
    }
  }

  async finishRecording() {
    console.log('🎬 Finishing recording and saving video...');
    
    if (this.page) {
      await this.page.close();
    }
    
    if (this.context) {
      await this.context.close();
    }
    
    if (this.browser) {
      await this.browser.close();
    }
    
    console.log('✅ Video saved to demos/ directory');
  }

  async recordDemo() {
    try {
      await this.setup();
      await this.recordIndicesDashboardDemo();
      await this.finishRecording();
      
      return {
        success: true,
        message: 'Demo recorded successfully',
        videoPath: path.join(__dirname, 'demos')
      };
    } catch (error) {
      console.error('❌ Demo recording failed:', error);
      await this.finishRecording();
      
      return {
        success: false,
        error: error.message
      };
    }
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
