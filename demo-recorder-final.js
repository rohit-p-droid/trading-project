const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

class DemoRecorder {
  constructor() {
    this.browser = null;
    this.page = null;
    this.context = null;
  }

  async setup() {
    console.log('🎬 Setting up Playwright browser for demo recording...');
    
    // Ensure demos directory exists
    const demosDir = path.join(__dirname, 'demos');
    if (!fs.existsSync(demosDir)) {
      fs.mkdirSync(demosDir, { recursive: true });
    }

    this.browser = await chromium.launch({
      headless: false,
      slowMo: 500,
      args: ['--start-maximized']
    });

    this.context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: {
        dir: demosDir,
        size: { width: 1920, height: 1080 }
      }
    });

    this.page = await this.context.newPage();
    this.page.setDefaultTimeout(15000);
  }

  async recordIndicesDashboardDemo() {
    console.log('📹 Recording Indices Dashboard Demo...');
    
    try {
      // Navigate to homepage
      console.log('Step 1: Navigating to homepage...');
      await this.page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
      await this.page.waitForTimeout(3000);

      // Show homepage
      console.log('Step 2: Showing homepage overview...');
      await this.page.waitForTimeout(2000);

      // Scroll to indices section
      console.log('Step 3: Scrolling to Live Market Indices section...');
      await this.page.evaluate(() => {
        const element = document.querySelector('h2, h3, [class*="indices"], section');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          window.scrollTo({ top: 800, behavior: 'smooth' });
        }
      });
      await this.page.waitForTimeout(4000);

      // Highlight the section
      console.log('Step 4: Highlighting indices dashboard...');
      await this.page.evaluate(() => {
        // Find and highlight any grids or card containers
        const grids = document.querySelectorAll('.grid, [class*="grid"], [class*="card"]');
        grids.forEach((grid, index) => {
          setTimeout(() => {
            grid.style.border = '2px solid #3B82F6';
            grid.style.borderRadius = '8px';
            grid.style.transition = 'all 0.3s ease';
            setTimeout(() => {
              grid.style.border = '';
              grid.style.borderRadius = '';
            }, 2000);
          }, index * 500);
        });
      });
      await this.page.waitForTimeout(5000);

      // Show interaction with dashboard
      console.log('Step 5: Demonstrating dashboard interaction...');
      
      // Scroll through different parts
      await this.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      await this.page.waitForTimeout(2000);
      
      await this.page.evaluate(() => window.scrollTo({ top: 600, behavior: 'smooth' }));
      await this.page.waitForTimeout(2000);
      
      await this.page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'smooth' }));
      await this.page.waitForTimeout(2000);

      // Return to indices section
      console.log('Step 6: Final view of indices dashboard...');
      await this.page.evaluate(() => window.scrollTo({ top: 800, behavior: 'smooth' }));
      await this.page.waitForTimeout(3000);

      console.log('✅ Demo recording completed successfully!');
      
    } catch (error) {
      console.error('❌ Error during demo recording:', error);
      // Don't throw, let it continue to cleanup
    }
  }

  async finishRecording() {
    console.log('🎬 Finishing recording...');
    
    try {
      // Wait a bit before closing to ensure recording finishes
      if (this.page && !this.page.isClosed()) {
        await this.page.waitForTimeout(2000);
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
    
    console.log('✅ Recording finished and saved to demos/ directory');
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
      videoPath: path.join(__dirname, 'demos')
    };
  }
}

// Export for use as module
module.exports = DemoRecorder;

// Run demo if called directly
if (require.main === module) {
  const recorder = new DemoRecorder();
  recorder.recordDemo().then(result => {
    if (result.success) {
      console.log('🎉 Demo recording completed successfully!');
      console.log('📁 Videos saved in:', result.videoPath);
    } else {
      console.error('❌ Demo recording failed:', result.error);
    }
    
    // List the created videos
    const fs = require('fs');
    try {
      const files = fs.readdirSync(result.videoPath);
      const videoFiles = files.filter(f => f.endsWith('.webm'));
      console.log('📹 Video files created:');
      videoFiles.forEach(file => console.log(`  - ${file}`));
    } catch (err) {
      console.log('Could not list video files');
    }
  });
}
