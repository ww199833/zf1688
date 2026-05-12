import { chromium } from 'playwright';

const BASE_URL = 'http://localhost:3003';

const devices = [
  { name: 'iPhone 14 Pro', width: 393, height: 852, isMobile: true },
  { name: 'iPhone SE (小螢幕)', width: 375, height: 667, isMobile: true },
  { name: 'Pixel 5 (Android)', width: 393, height: 851, isMobile: true },
  { name: 'iPad (平板)', width: 820, height: 1180, isMobile: true },
];

const browser = await chromium.launch({ headless: true });

for (const device of devices) {
  console.log(`\n📱 測試: ${device.name} (${device.width}x${device.height})`);
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    deviceScaleFactor: 2,
    isMobile: device.isMobile,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  try {
    // 1. 首頁
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(3000);

    const checks = {
      'Navbar 導航列': await page.$('.navbar-wrapper'),
      '輪播圖': await page.$('.hero-section'),
      '漢堡選單按鈕': await page.$('.mobile-hamburger'),
      '分類導航': await page.$('.category-nav'),
      '統計區塊': await page.$('.stats-strip'),
      '商品展示區': await page.$('.showcase-section, .featured-section-wrap'),
      'Footer': await page.$('.footer-app'),
    };

    let allOk = true;
    for (const [name, el] of Object.entries(checks)) {
      if (el) {
        console.log(`  ✅ ${name}`);
      } else {
        console.log(`  ❌ ${name} 缺失`);
        allOk = false;
      }
    }

    // 2. 測試漢堡選單
    const hamburger = await page.$('.mobile-hamburger');
    if (hamburger) {
      await hamburger.click();
      await page.waitForTimeout(600);
      const drawer = await page.$('.mobile-nav-drawer');
      const drawerOpen = await page.$('.mobile-nav-header');
      console.log(`  ${drawer && drawerOpen ? '✅' : '❌'} 漢堡選單打開: ${drawer && drawerOpen ? '正常' : '失敗'}`);

      if (drawerOpen) {
        // 檢查選單內容
        const navLinks = await page.$$('.mobile-nav-link');
        console.log(`  ✅ 導航連結: ${navLinks.length} 個`);
        const cartBtn = await page.$('.mobile-nav-action-btn');
        console.log(`  ${cartBtn ? '✅' : '❌'} 底部快捷按鈕`);

        // 關閉
        const closeBtn = await page.$('.mobile-nav-close');
        if (closeBtn) await closeBtn.click();
        await page.waitForTimeout(300);
      }
    } else {
      console.log(`  ⚠️  漢堡按鈕未顯示（非預期）`);
    }

    // 3. 商品頁
    await page.goto(`${BASE_URL}/goods`, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(2000);
    const goodsGrid = await page.$('.goods-grid, .goods-page-wrap');
    console.log(`  ${goodsGrid ? '✅' : '❌'} 商品頁面`);

    // 4. 商品詳情頁
    const firstGood = await page.$('.goods-card');
    if (firstGood) {
      await firstGood.click();
      await page.waitForTimeout(2000);
      const detailGrid = await page.$('.goods-detail-grid');
      console.log(`  ${detailGrid ? '✅' : '⚠️'} 商品詳情頁`);
    }

    // 5. 購物車頁
    await page.goto(`${BASE_URL}/cart`, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(1500);
    const cartPage = await page.$('.cart-page, .page');
    console.log(`  ${cartPage ? '✅' : '❌'} 購物車頁面`);

    // 6. JS 錯誤
    if (consoleErrors.length > 0) {
      console.log(`  ⚠️  JS 錯誤 (${consoleErrors.length}個):`);
      consoleErrors.slice(0, 5).forEach(e => console.log(`     - ${e.substring(0, 120)}`));
    } else {
      console.log(`  ✅ 無 JS 錯誤`);
    }

    console.log(`\n  ${allOk && consoleErrors.length === 0 ? '🎉' : '⚠️ '}${device.name} 測試 ${allOk ? '通過' : '有問題'}`);

  } catch (err) {
    console.log(`  ❌ 測試失敗: ${err.message.substring(0, 100)}`);
  }

  await context.close();
}

await browser.close();
console.log('\n\n✅ 全部測試完成！');
