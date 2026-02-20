const { chromium } = require('playwright');
(async ()=>{
  const browser = await chromium.launch();
  const page = await browser.newPage();
  try{
    await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle' , timeout: 15000});
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'playwright/operator-view-latest.png', fullPage: true });
    console.log('ok');
  }catch(e){
    console.error('err',e.toString());
    process.exit(2);
  }finally{
    await browser.close();
  }
})();
