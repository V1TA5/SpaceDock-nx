const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    console.log('Navigating to SpaceDock...');
    await page.goto('http://localhost:5080', { waitUntil: 'networkidle', timeout: 30000 });
    console.log('Page loaded:', await page.title());

    // Check if the home page loads
    console.log('\n=== Home Page ===');
    const homeContent = await page.content();
    console.log('Home page HTML length:', homeContent.length);

    // Navigate to a game page
    console.log('\n=== Game Page ===');
    const gameLink = await page.locator('a[href*="/games/"]').first();
    if (await gameLink.isVisible()) {
      const href = await gameLink.getAttribute('href');
      console.log('Clicking game link:', href);
      await page.goto(`http://localhost:5080${href}`, { waitUntil: 'networkidle', timeout: 30000 });
      
      // Check if game image is displayed
      console.log('\n=== Game Image Check ===');
      const gameImages = await page.locator('img').all();
      console.log('Found', gameImages.length, 'images on game page');
      
      for (let i = 0; i < Math.min(gameImages.length, 5); i++) {
        const img = gameImages[i];
        try {
          const src = await img.getAttribute('src');
          const alt = await img.getAttribute('alt');
          console.log(`Image ${i}: src=${src} alt=${alt}`);
          
          // Check if image loaded
          const naturalWidth = await img.evaluate(el => el.naturalWidth);
          const naturalHeight = await img.evaluate(el => el.naturalHeight);
          console.log(`  Natural size: ${naturalWidth}x${naturalHeight}`);
          
          if (naturalWidth > 0 && naturalHeight > 0) {
            console.log('  ✓ Image loaded successfully');
          } else {
            console.log('  ✗ Image failed to load');
          }
        } catch (e) {
          console.log(`  Error checking image ${i}:`, e.message);
        }
      }
      
      // Check if mod cards are displayed
      console.log('\n=== Mod Cards Check ===');
      const modCards = await page.locator('.card').all();
      console.log('Found', modCards.length, 'mod cards');
      
      if (modCards.length > 0) {
        console.log('✓ Mod cards are displayed');
      } else {
        console.log('✗ No mod cards found');
      }
      
      // Check if slideshow is displayed
      console.log('\n=== Slideshow Check ===');
      const slideshow = await page.locator('.slideshow, .featured, [class*="slideshow"]');
      if (slideshow && await slideshow.isVisible()) {
        console.log('✓ Slideshow is displayed');
      } else {
        console.log('ℹ Slideshow not found or not visible');
      }
    } else {
      console.log('No game links found');
    }
    
  } catch (e) {
    console.log('Error:', e.message);
  } finally {
    await browser.close();
  }
})();