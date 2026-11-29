import {test,expect} from '@playwright/test';

const lessons=[
 'networking/http-request','software-engineering/event-loop','databases/transactions-acid',
 'design-patterns/solid','system-design/scaling','server-infrastructure/failover'
];
for(const lesson of lessons)test('presentation preserves lesson and fits projector '+lesson,async({page})=>{
 await page.setViewportSize({width:1280,height:720});
 await page.goto('/learn/concepts/'+lesson+'/');
 const toggle=page.locator('#presentation-toggle');
 await toggle.click();
 await expect(page.locator('html')).toHaveAttribute('data-presentation','true');
 await expect(toggle).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.learning-content')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1281);
 await page.reload();
 await expect(toggle).toHaveAttribute('aria-pressed','true');
 await page.keyboard.press('Alt+p');
 await expect(toggle).toHaveAttribute('aria-pressed','false');
});
test('presentation waits to reveal applied answer and next link',async({page})=>{
 await page.goto('/learn/concepts/software-engineering/event-loop/');
 await page.locator('#presentation-toggle').click();
 await page.getByRole('button',{name:'تمرین و مرور',exact:true}).click();
 const practice=page.locator('.practice-check');
 const right=practice.locator('[data-option-index="1"]');
 await right.click();
 await expect(practice.locator('.practice-feedback')).toHaveCount(0);
 await expect(practice.locator('.practice-next')).toHaveCount(0);
 await expect(right).not.toHaveAttribute('data-result','correct');
 await practice.getByRole('button',{name:'نمایش نتیجه'}).click();
 await expect(practice.locator('.practice-feedback')).toHaveAttribute('data-correct','true');
 await expect(practice.locator('.practice-next')).toBeVisible();
 await practice.getByRole('button',{name:'پاسخ دوباره'}).click();
 await expect(practice.locator('.practice-feedback')).toHaveCount(0);
});
test('knowledge check delays result and wrong choice does not immediately reveal explanation',async({page})=>{
 await page.goto('/learn/concepts/networking/dns/');
 await page.locator('#presentation-toggle').click();
 await page.getByRole('button',{name:'نکته‌ها و منابع'}).click();
 const dialog=page.getByRole('dialog',{name:'مرور و تکمیل یادگیری'});
 await dialog.locator('summary').filter({hasText:'سنجش یادگیری'}).click();
 const quiz=dialog.locator('.assessment');
 await quiz.locator('[data-option-index="0"]').click();
 await expect(quiz.locator('.quiz-feedback')).toHaveCount(0);
 await quiz.getByRole('button',{name:'نمایش نتیجه'}).click();
 await expect(quiz.locator('.quiz-feedback')).toContainText('درست نیست');
 await quiz.getByRole('button',{name:'نمایش دلیل پاسخ'}).click();
 await expect(quiz.locator('.quiz-feedback')).toContainText('کش حل‌کننده');
});
