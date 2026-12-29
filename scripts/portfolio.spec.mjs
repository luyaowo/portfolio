import { test, expect } from '@playwright/test';

const mobile = { width: 390, height: 844 };
const longArticle = '/writing/agent/';
const caseStudy = '/work/aftersales-agent/';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
});

test('首页自由滚动、目录跳转和主题记忆', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.rain-hero')).toHaveAttribute('data-art-theme', 'light');
  await page.locator('[data-theme-set="dark"]').click();
  await expect(page.locator('.rain-hero')).toHaveAttribute('data-art-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.mouse.wheel(0, 130);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(130, 0);
  await page.locator('.hero-scroll').click();
  await expect(page).toHaveURL(/#index-sections$/);
  await expect(page.locator('.selection')).toBeInViewport();
});

test('首页雨景响应系统减少动态效果的变化', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hasRain = () => page.locator('#rain-overlay').evaluate(canvas => {
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    return pixels.data.some(channel => channel !== 0);
  });
  await expect.poll(hasRain).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(hasRain).toBe(false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(hasRain).toBe(true);
});

test('列表与网格分别记忆，封面尺寸随视图切换', async ({ page }) => {
  for (const [path, view, list] of [['/work/', 'list', '.work-shell'], ['/writing/', 'grid', '.item-list']]) {
    await page.goto(path);
    const button = page.locator(`[data-view="${view}"]`);
    await button.click();
    await page.reload();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    const cover = page.locator(list + ' img[data-grid-sizes]').first();
    await expect(cover).toHaveAttribute('sizes', await cover.getAttribute('data-' + view + '-sizes'));
    expect(await page.locator(list).evaluate(el => el.classList.contains('is-grid'))).toBe(view === 'grid');
  }
});

test('桌面长文目录跟随章节，支持折叠和展开', async ({ page }) => {
  await page.goto(longArticle);
  const group = page.locator('.toc-group').first();
  const toggle = group.getByRole('button');
  const open = await toggle.getAttribute('aria-expanded');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', String(open !== 'true'));
  if (open === 'true') await toggle.click();
  const link = group.locator('.toc-sublink').first();
  await link.click();
  await expect(link).toHaveAttribute('aria-current', 'true');
  await expect(page.locator(':target')).toBeInViewport();
});

test('吉他谱夹试翻、纸墨开关、对比滑块与截图切换', async ({ page }) => {
  await page.goto('/work/guitar-score-folder/');
  const reader = page.locator('.reader');
  await expect(reader.locator('.position')).toContainText('间奏');
  await reader.locator('.next').click();
  await expect(reader.locator('.position')).toContainText('副歌反复');
  await reader.getByRole('switch').click();
  await expect(reader.getByRole('switch')).toBeChecked();
  await page.getByRole('button', { name: '看精印结果' }).click();
  await expect.poll(() => page.locator('.compare-img').evaluateAll(
    images => images.filter(image => image.naturalWidth > 0).length
  )).toBe(2);
  await expect(page.locator('.compare-range')).toHaveValue('0');
  await expect(page.locator('.compare-tag-left')).toBeHidden();
  await page.getByRole('button', { name: '看原图' }).click();
  await expect(page.locator('.compare-tag-right')).toBeHidden();
  await expect(page.locator('.compare-range')).toHaveValue('100');
  await page.locator('.compare-range').press('ArrowLeft');
  await expect(page.locator('.compare-range')).toHaveValue('99');
  await page.locator('.hero-device').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('.lightbox-meta')).toContainText('2 /');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test.describe('触屏', () => {
  test.use({ viewport: mobile, hasTouch: true, isMobile: true });

  test('手机菜单、作品封面和开发复盘互相跳转', async ({ page }) => {
    await page.goto('/');
    await page.locator('.mobile-menu summary').tap();
    await page.locator('.mobile-menu a[href="/work"]').tap();
    await page.locator('#qieji a[href="/visual#qieji"]').tap();
    await expect(page.locator('#qieji')).toBeInViewport();
    await page.locator('#qieji button').tap();
    await page.locator('#lightbox-link').tap();
    await expect(page).toHaveURL(/\/writing\/formatted\/?$/);
    await expect(page.locator('.recent-articles a[href="/visual#qieji"]')).toBeAttached();
  });

  for (const [path, key, tag, rows] of [
    ['/work/', 'filter', 'ai', '.work-item'],
    ['/writing/', 'tag', '造物实践', '.post-row'],
    ['/study/', 'tag', '界面组件', '.study-card'],
  ]) {
    test(path + ' 筛选、刷新和历史记录', async ({ page }) => {
      await page.goto(path + '?ref=test');
      const button = page.locator(`button[data-${key}="${tag}"]`);
      const count = Number(await button.locator('.tag-count').textContent());
      await button.tap();
      await expect.poll(() => new URL(page.url()).searchParams.get('tag')).toBe(tag);
      await page.reload();
      await expect(page.locator(rows + ':visible')).toHaveCount(count);
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await page.locator(`button[data-${key}="all"]`).tap();
      await expect(page).toHaveURL(new RegExp(path + '\\?ref=test$'));
      await page.goBack();
      await expect(page.locator(rows + ':visible')).toHaveCount(count);
      await page.goForward();
      await expect(button).toHaveAttribute('aria-pressed', 'false');
    });
  }

  test('浮动目录定位当前章节、跳转和返回顶部', async ({ page }) => {
    await page.goto('/writing/fde/');
    const launcher = page.locator('.toc-launcher');
    await expect(launcher).toBeHidden();
    await page.locator('.essay-body h2').nth(3).evaluate(el => el.scrollIntoView());
    await launcher.tap();
    const sheet = page.locator('#toc-sheet');
    await expect(sheet.locator('[aria-current=true]')).toHaveText(/^04/);
    await sheet.locator('nav a').nth(4).tap();
    await expect(page.locator(':target')).toHaveText(/^05/);
    await expect(page.locator(':target')).toBeInViewport();
    await launcher.tap();
    await sheet.locator('a[href="#top"]').tap();
    await expect(launcher).toBeHidden();
    await expect(page.locator('h1').first()).toBeInViewport();
  });

  test('长图双击、斜向拖动、恢复和返回原位置', async ({ page }) => {
    await page.goto(caseStudy);
    const source = page.locator('.essay-body img[alt^="Dify 工作流与状态配置"]');
    await source.evaluate(el => el.scrollIntoView({block:'start'}));
    const before = await page.evaluate(() => scrollY);
    await page.touchscreen.tap(180, 300);
    const preview = page.locator('.preview-image');
    await expect.poll(() => preview.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    const width = (await preview.boundingBox()).width;
    expect(width).toBeGreaterThanOrEqual((await source.boundingBox()).width);
    const doubleTap = async () => {
      await page.touchscreen.tap(180, 330);
      await page.touchscreen.tap(180, 330);
    };
    await doubleTap();
    await expect.poll(async () => (await preview.boundingBox()).width).toBeGreaterThan(width * 2);
    const position = () => page.locator('.preview-stage').evaluate(el => [el.scrollLeft, el.scrollTop]);
    const [left, top] = await position();
    const session = await page.context().newCDPSession(page);
    for (const [type, x, y] of [['touchStart', 220, 450], ['touchMove', 80, 230]]) {
      await session.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x, y }] });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
    await expect.poll(async () => (await position())[0]).toBeGreaterThan(left);
    await expect.poll(async () => (await position())[1]).toBeGreaterThan(top);
    await doubleTap();
    await expect.poll(async () => (await preview.boundingBox()).width).toBe(width);
    await page.locator('.preview-close').tap();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, 0);
  });
});

for (const width of [390, 1280, 1440]) {
  test(width + 'px 页面无横向溢出', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/', '/work/', caseStudy, '/writing/', longArticle, '/photography/', '/work/guitar-score-folder/']) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
}
