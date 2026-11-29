import {test,expect} from '@playwright/test';
const cases=[
 ['networking/dns','.request-experience'],
 ['networking/http-request','.request-experience'],
 ['software-engineering/event-loop','.focused-primary'],
 ['databases/b-tree','.database-main']
];
for(const [lesson,scope] of cases)test('prediction is optional, hidden initially and reset after moving '+lesson,async({page})=>{
 await page.goto('/learn/concepts/'+lesson+'/');
 const root=page.locator(scope);
 await expect(page.locator('astro-island').filter({has:root})).not.toHaveAttribute('ssr','');
 const prediction=root.locator('.prediction-prompt').first();
 await prediction.locator('summary').click();
 await expect(prediction.locator('.prediction-answer')).toHaveCount(0);
 await prediction.getByRole('button',{name:'بررسی پیش‌بینی'}).click();
 await expect(prediction.locator('.prediction-answer')).toBeVisible();
 await prediction.getByRole('button',{name:'پنهان کردن نتیجه'}).click();
 await expect(prediction.locator('.prediction-answer')).toHaveCount(0);
});
test('B-tree highlights the selected leaf and respects reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/learn/concepts/databases/b-tree/');
 const lab=page.locator('.database-playground');
 await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
 await lab.getByRole('button',{name:'اجرای گام بعد'}).click();
 const path=lab.locator('.database-tree-branches path[data-active=true]');
 await expect(path).toHaveCount(1);
 await expect(path).toHaveAttribute('d','M150 0 V12 H150 V43');
 expect(await path.evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});
