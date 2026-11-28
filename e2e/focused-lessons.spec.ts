import {test,expect} from '@playwright/test';
const groups=[
 ['software-engineering',['process-thread','stack-heap','event-loop','async-await','api-routing','middleware','rest-api','authentication','authorization','jwt'],'دیباگر','دیباگر تعاملی بک‌اند'],
 ['design-patterns',['solid','singleton','factory','strategy','observer'],'کارگاه طراحی','کارگاه طراحی با کد'],
 ['architecture',['dependency-injection','repository-pattern','clean-architecture','monolith-microservices','event-driven-architecture'],'کارگاه طراحی','کارگاه طراحی با کد'],
 ['system-design',['reverse-proxy','load-balancing','scaling','cdn','message-queue','rate-limiting','circuit-breaker','distributed-lock','cap-theorem','raft'],'میز کنترل','میز کنترل طراحی سیستم']
] as const;
for(const [category,slugs,primary,region] of groups)for(const slug of slugs)test(slug+' — focused lesson and on-demand technical trace',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/learn/concepts/'+category+'/'+slug+'/');
 const lab=page.locator('.focused-lesson');
 await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
 await expect(lab).toHaveAttribute('data-view','primary');
 await expect(lab.locator('.request-experience,.flow-diagram,.request-detail')).toHaveCount(0);
 await expect(lab.getByRole('region',{name:region})).toBeVisible();
 await lab.getByRole('button',{name:'تمرین و مرور',exact:true}).click();
 await expect(lab.getByRole('region',{name:'تمرین کاربردی'})).toBeVisible();
 await lab.getByRole('button',{name:primary,exact:true}).click();
 await lab.getByRole('button',{name:'جزئیات فنی',exact:true}).click();
 await expect(lab.locator('.flow-diagram')).toBeVisible();
 await lab.getByRole('button',{name:primary,exact:true}).click();
 await expect(lab.locator('.flow-diagram')).toHaveCount(0);
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
 await expect(lab.getByRole('region',{name:region})).toBeVisible();
});
test('network shows the active explanation and leaves technical detail closed until requested',async({page})=>{
 await page.goto('/learn/');
 const lab=page.getByRole('region',{name:'آموزش تعاملی درخواست HTTP'});
 await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
 const details=lab.locator('.network-stage-technical');
 await expect(details).not.toHaveAttribute('open','');
 await expect(lab.locator('.request-stage h2')).toBeVisible();
 await expect(lab.locator('.flow-diagram')).toBeVisible();
 await details.locator('summary').first().click();
 await expect(lab.locator('.stage-diagnostic')).toBeVisible();
 await lab.getByRole('button',{name:'مرحلهٔ بعد'}).click();
 await expect(details).toHaveAttribute('open','');
 await details.locator('summary').first().click();
 await expect(lab.locator('.stage-diagnostic')).not.toBeVisible();
});
