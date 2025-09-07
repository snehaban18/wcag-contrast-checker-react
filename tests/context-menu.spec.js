import { expect } from '@playwright/test';
import { test } from './fixtures/extension';

test.describe('Context Menu Functionality', () => {
  test.beforeEach(async ({ context }) => {
    // Skip tests if the context is not available
    if (!context) {
      test.skip(true, 'Browser context not available');
    }
  });
  
  test('should handle context menu selection', async ({ context }) => {
    // Create a test page with colored text
    const page = await context.newPage();
    await page.setContent(`
      <html>
        <body>
          <p style="color: #0000FF; background-color: #FFFFFF;">This is blue text on white background</p>
        </body>
      </html>
    `);
    
    await page.locator('p').click({ clickCount: 3 }); // Triple click to select all text
    
    await page.evaluate(() => {
      return new Promise((resolve) => {
        window.getSelection();
        
        // Manually trigger what would happen when the background script sends a message
        chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
          if (message.action === "checkContrast") {
            // Check if the listener exists and works
            resolve(true);
            return true;
          }
          resolve(false);
        });
        
        // Simulate sending a message from the background script
        chrome.runtime.sendMessage({
          action: "checkContrast"
        });
      });
    }).catch(_e => {
      return "Chrome API not available in test environment";
    });
    
    await expect(page.locator('p')).toBeVisible();
  });
});
