import {test,expect} from '@playwright/test';

test('recall requires reveal, supports self-assessment and resets independently of study status',async({page})=>{
  await page.goto('/learn/concepts/networking/tcp/');
  await page.getByRole('button',{name:'راهنمای مطالعه',exact:true}).click();
  const recall=page.locator('[data-study-recall]');
  const cards=recall.locator('[data-recall-card]');
  await expect(cards).toHaveCount(3);
  const first=cards.nth(0),second=cards.nth(1);
  await expect(first.locator('[data-recall-answer]')).toBeHidden();
  await first.locator('summary').click();
  await expect(first.locator('[data-recall-answer]')).toBeVisible();
  await first.getByRole('button',{name:'پاسخ من کافی بود'}).click();
  await expect(first.getByRole('button',{name:'پاسخ من کافی بود'})).toHaveAttribute('aria-pressed','true');
  await second.locator('summary').click();
  await second.getByRole('button',{name:'دوباره تمرین می‌کنم'}).click();
  await expect(recall.locator('[data-recall-score]')).toContainText('۱ پاسخ کافی');
  await expect(recall.locator('[data-recall-score]')).toContainText('۱ نیازمند تمرین');
  await recall.getByRole('button',{name:'شروع دوبارهٔ مرور'}).click();
  await expect(first.locator('[data-recall-answer]')).toBeHidden();
  await expect(recall.locator('[data-recall-score]')).toContainText('هنوز خودارزیابی');
  expect(await page.evaluate(()=>localStorage.getItem('learn:study-progress:v1'))).toBeNull();
});
test('recall uses distinct content on supplementary lessons and fits a phone',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/learn/concepts/server-infrastructure/failover/');
  await page.getByRole('button',{name:'راهنمای مطالعه',exact:true}).click();
  const recall=page.locator('[data-study-recall]');
  await expect(recall.locator('[data-recall-card]')).toHaveCount(3);
  await expect(recall.locator('[data-recall-card]').first()).toContainText('fencing');
  await recall.locator('summary').first().click();
  await expect(recall.locator('[data-recall-answer]').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
});
