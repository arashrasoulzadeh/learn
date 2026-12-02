import {test,expect} from '@playwright/test';
import {nextReview,addLocalDays,parseReviewSchedule} from '../src/lib/review-schedule';

test('review intervals advance only at due dates and reset on difficult recall',()=>{
  const first=nextReview(undefined,'good','2026-12-02');
  expect(first).toEqual({stage:0,due:'2026-12-03',last:'2026-12-02'});
  expect(nextReview(first,'good','2026-12-02')).toEqual(first);
  const second=nextReview(first,'good','2026-12-03');
  expect(second).toEqual({stage:1,due:'2026-12-06',last:'2026-12-03'});
  expect(nextReview(second,'again','2026-12-04')).toEqual({stage:0,due:'2026-12-05',last:'2026-12-04'});
  expect(addLocalDays('2026-12-31',1)).toBe('2027-01-01');
  expect(addLocalDays('2028-02-28',1)).toBe('2028-02-29');
  expect(parseReviewSchedule(JSON.stringify({'networking/tcp':first,'fake/lesson':{...first,due:'2026-02-30'}}))).toEqual({'networking/tcp':first});
});
test('review queue persists across visits, shows due lessons, and permits deletion',async({page})=>{
  const key='learn:review-schedule:v1';
  await page.clock.install({time:new Date(2026,11,2,12)});
  await page.goto('/learn/concepts/networking/tcp/');
  const trigger=page.getByRole('button',{name:'راهنمای مطالعه',exact:true});
  await trigger.click();
  const review=page.locator('[data-spaced-review]');
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
  const good=review.getByRole('button',{name:'مرور خوب بود'});
  await good.click();
  await expect(review.locator('[data-review-current]')).toHaveAttribute('data-due','2026-12-03');
  await good.click();
  await expect(review.locator('[data-review-current]')).toHaveAttribute('data-due','2026-12-03');
  await page.clock.setFixedTime(new Date(2026,11,3,12));
  await page.reload();
  await trigger.click();
  await expect(review.locator('[data-review-id="networking/tcp"]')).toBeVisible();
  await good.click();
  await expect(review.locator('[data-review-current]')).toHaveAttribute('data-due','2026-12-06');
  await expect(review.locator('[data-review-id="networking/tcp"]')).toBeHidden();
  await review.getByRole('button',{name:'حذف برنامهٔ این درس'}).click();
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
});
