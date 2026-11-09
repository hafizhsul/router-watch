async (page) => {
  const check = (condition, message) => { if (!condition) throw new Error(message); };
  const evidence = [];
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('http://localhost:5173');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator('#lang-select').selectOption('en');
  await page.locator('#theme-select').selectOption('light');
  check(await page.locator('article').count() === 10, 'Initial directory count');
  await page.locator('#catalog-search').fill('  KIMI-K2.5  ');
  check(await page.locator('article h3').allTextContents().then((names) => names.join() === 'Bluesminds'), 'Exact model ID search');
  evidence.push('Search: trimmed, case-insensitive model ID finds Bluesminds');
  await page.locator('#catalog-search').fill('no-such-gateway');
  check(await page.locator('.empty-state').isVisible(), 'Empty state');
  await page.locator('.empty-state button').click();
  check(await page.locator('article').count() === 10, 'Reset restores directory');
  check(await page.locator('#catalog-search').evaluate((element) => element === document.activeElement), 'Reset focus');
  evidence.push('Empty/reset: restores 10 rows and focuses search');
  await page.locator('#catalog-category').selectOption('Official Router');
  check(await page.locator('article h3').allTextContents().then((names) => names.join() === 'Xiaomi Mimo'), 'Category filter');
  await page.locator('#catalog-model').selectOption('anthropic');
  check(await page.locator('article').count() === 0, 'Combined filters');
  await page.locator('.empty-state button').click();
  for (const [family, count] of [['anthropic', 3], ['chinese', 1], ['wide', 6]]) {
    await page.locator('#catalog-model').selectOption(family);
    check(await page.locator('article').count() === count, `Model filter ${family}`);
  }
  await page.locator('#catalog-model').selectOption('all');
  for (const order of ['name', 'rating', 'category', 'featured']) {
    await page.locator('#catalog-sort').selectOption(order);
    check(await page.locator('article').count() === 10, `Sort ${order} retains rows`);
    if (order === 'name') {
      const names = await page.locator('article h3').allTextContents();
      check(JSON.stringify(names) === JSON.stringify([...names].sort((a, b) => a.localeCompare(b))), 'Name order');
    }
    if (order === 'rating') {
      const ratings = await page.locator('.provider-rating strong').allTextContents();
      check(ratings.every((value, index) => index === 0 || parseFloat(ratings[index - 1]) >= parseFloat(value)), 'Rating order');
    }
  }
  evidence.push('Type, all model-family filters, combined empty state, and four sort options exercised');
  for (const summary of await page.locator('summary').all()) {
    await summary.click();
    check(await summary.evaluate((element) => element.parentElement.open), 'Details opens');
    await summary.press('Enter');
    check(await summary.evaluate((element) => !element.parentElement.open), 'Details closes by keyboard');
  }
  const bluesminds = page.getByRole('article', { name: 'Bluesminds', exact: true });
  await bluesminds.locator('summary').press('Space');
  check(await bluesminds.locator('.model-list li').count() === 8, 'All stored models accessible');
  await bluesminds.locator('summary').press('Space');
  evidence.push('All ten disclosures open by click and close by Enter; Space works; all eight Bluesminds models accessible');
  const matrix = [];
  for (const theme of ['light', 'dark']) {
    await page.locator('#theme-select').selectOption(theme);
    for (const width of [320, 375, 560, 768, 900, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const language of ['en', 'id', 'ja', 'zh', 'es', 'pt', 'fr']) {
        await page.locator('#lang-select').selectOption(language);
        check(await page.locator('html').getAttribute('lang') === language, 'Document language');
        const layout = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth,
          shortTargets: [...document.querySelectorAll('a,button,input,select,summary')]
            .filter((element) => !element.classList.contains('skip-link'))
            .filter((element) => element.getBoundingClientRect().height < 44).map((element) => element.id || element.textContent),
        }));
        check(!layout.overflow, `Overflow ${theme}/${width}/${language}`);
        check(layout.shortTargets.length === 0, `Small target ${theme}/${width}/${language}: ${layout.shortTargets}`);
      }
      matrix.push(`${theme}/${width}: seven locales`);
    }
  }
  evidence.push(...matrix);
  await page.locator('#theme-select').selectOption('system');
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    check(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme) === colorScheme, `System theme ${colorScheme}`);
  }
  await page.locator('#theme-select').selectOption('light');
  await page.reload();
  check(await page.locator('#theme-select').inputValue() === 'light', 'Theme persistence');
  evidence.push('Theme: explicit light/dark, OS light/dark, stored choice after reload');
  await page.locator('#lang-select').selectOption('en');
  await page.setViewportSize({ width: 320, height: 900 });
  await page.evaluate(() => document.documentElement.style.fontSize = '200%');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '200% text resize');
  await page.evaluate(() => document.documentElement.style.fontSize = '');
  await page.goto('http://localhost:5173');
  await page.keyboard.press('Tab');
  check(await page.locator('.skip-link').evaluate((element) => element === document.activeElement), 'Skip link first');
  await page.keyboard.press('Enter');
  check(await page.evaluate(() => document.activeElement.id === 'catalog'), 'Skip link transfers focus');
  await page.keyboard.press('Tab');
  check(await page.locator('#catalog-search').evaluate((element) => element === document.activeElement), 'Search follows skip');
  check(await page.locator('#catalog-search').evaluate((element) => getComputedStyle(element).outlineStyle === 'solid'), 'Focus ring');
  await page.locator('.brand').click();
  check(await page.evaluate(() => location.hash) === '#top', 'Brand anchor');
  await page.locator('.intro-context a').click();
  check(await page.evaluate(() => location.hash) === '#catalog', 'Catalog anchor');
  evidence.push('Keyboard: skip, focus transfer, search ring, brand and catalog anchors; 200% text resize at 320px');
  check(errors.length === 0, `Page errors: ${errors.join('; ')}`);
  return { evidence, pageErrors: errors };
}
