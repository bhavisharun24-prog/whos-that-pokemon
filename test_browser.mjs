import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('requestfailed', request => console.log('REQUEST FAILED:', request.url(), request.failure()?.errorText));

  try {
    console.log('Navigating to http://localhost:5173/');
    await page.goto('http://localhost:5173/', { waitUntil: 'load' });
    console.log('App loaded.');
    await new Promise(r => setTimeout(r, 1000));
    
    const playBtn = await page.$('#play-btn');
    if (playBtn) {
      console.log('Clicking play...');
      await playBtn.click();
      await new Promise(r => setTimeout(r, 500));
      
      console.log('Typing name...');
      await page.type('input', 'Ash', {delay: 50});
      
      console.log('Clicking Start...');
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('.btn-primary'));
        const start = btns.find(b => b.textContent && b.textContent.includes('Start Game'));
        if (start) start.click();
      });
      
      await new Promise(r => setTimeout(r, 2000));
      console.log('Game started. Evaluated for 2 seconds.');
    } else {
      console.log('Could not find play button.');
    }
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    await browser.close();
  }
})();
