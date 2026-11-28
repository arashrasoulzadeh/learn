import {test,expect} from '@playwright/test';
const groups=[
 ['networking',['http-request','dns','ip-port','tcp','udp','tls-https','http-methods','http-status-codes','cookies-sessions','websocket'],1,'بازرس رویداد شبکه'],
 ['software-engineering',['process-thread','stack-heap','event-loop','async-await','api-routing','middleware','rest-api','authentication','authorization','jwt'],2,'دیباگر تعاملی بک‌اند'],
 ['databases',['sql-nosql','database-index','b-tree','transactions-acid','database-locking','connection-pooling','caching','cache-invalidation','replication','sharding'],3,'آزمایشگاه تعاملی داده'],
 ['design-patterns',['solid','singleton','factory','strategy','observer'],4,'کارگاه طراحی با کد'],
 ['architecture',['dependency-injection','repository-pattern','clean-architecture','monolith-microservices','event-driven-architecture'],4,'کارگاه طراحی با کد'],
 ['system-design',['reverse-proxy','load-balancing','scaling','cdn','message-queue','rate-limiting','circuit-breaker','distributed-lock','cap-theorem','raft'],5,'میز کنترل طراحی سیستم']
] as const;
for(const [category,slugs,level,region] of groups){
 test('distinct learning mode '+category,async({page})=>{
  for(const slug of slugs){
   await page.goto('/learn/concepts/'+category+'/'+slug+'/',{waitUntil:'domcontentloaded'});
   const screen=page.locator(level===3?'.database-lesson':level===1?'.request-experience':'.focused-lesson');
   await expect(screen).toHaveAttribute('data-learning-level',String(level));
   await expect(screen.getByRole('region',{name:'ماموریت آموزشی'})).toBeVisible();
   await expect(screen.getByRole('region',{name:region})).toBeVisible();
  }
 });
}
test('network inspector uses the current HTTP step and actual modeled messages',async({page})=>{
 await page.goto('/learn/');const screen=page.locator('.request-experience');
 await expect(page.locator('astro-island').filter({has:screen})).not.toHaveAttribute('ssr','');
 await screen.getByRole('navigation',{name:'مراحل درخواست'}).getByRole('button').nth(2).click();
 const inspector=screen.getByRole('region',{name:'بازرس رویداد شبکه'});
 const events=inspector.locator('.network-inspector-event');
 await expect(events).toHaveCount(3);
 await events.nth(1).click();await expect(events.nth(1)).toHaveAttribute('aria-pressed','true');
 await expect(inspector.getByRole('status')).toContainText('SYN-ACK');
});
test('debugger steps update the active operation and shared execution timeline',async({page})=>{
 await page.goto('/learn/concepts/software-engineering/stack-heap/');
 const lab=page.locator('[data-lesson=stack-heap]');
 await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
 const dbg=lab.getByRole('region',{name:'دیباگر تعاملی بک‌اند'});
 await dbg.getByRole('button',{name:'گام بعدی دیباگر'}).click();
 await expect(dbg.locator('.debug-line').nth(1)).toHaveAttribute('aria-pressed','true');
 await expect(dbg.locator('.debug-watch[data-changed=true]').first()).toBeVisible();
 await expect(lab.getByRole('navigation',{name:'مراحل درس'}).getByRole('button').nth(1)).toHaveAttribute('aria-current','step');
});
test('transaction changes show cell deltas and respect reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/learn/concepts/databases/transactions-acid/');
 const lab=page.locator('[data-lesson=transactions-acid]');await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
 const wb=lab.getByRole('region',{name:'آزمایشگاه تعاملی داده'});
 await wb.getByRole('button',{name:'اجرای گام بعد'}).click();
 const changed=wb.locator('td[data-value-changed=true]');
 await expect(changed).toHaveCount(1);await expect(changed).toContainText('70');
 expect(await changed.evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});
test('refactoring reveals the concept-specific relationship map',async({page})=>{
 await page.goto('/learn/concepts/design-patterns/solid/');const lab=page.locator('[data-lesson=solid]');
 await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
 const wb=lab.getByRole('region',{name:'کارگاه طراحی با کد'});
 await wb.locator('.workshop-choices button').first().click();await wb.getByRole('button',{name:'۴. مقایسه کد و نتیجه'}).click();
 const map=wb.getByRole('region',{name:'مقایسه ساختار طراحی'});await expect(map).toContainText('Renderer');await expect(wb.locator('.workshop-code-line[data-new=true]').first()).toBeVisible();
});
test('system design topology stays visible and load changes its calculated metrics',async({page})=>{
 await page.goto('/learn/concepts/system-design/scaling/');const lab=page.locator('[data-lesson=scaling]');
 await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
 const c=lab.getByRole('region',{name:'میز کنترل طراحی سیستم'});
 await expect(c.locator('.design-topology')).toHaveCount(2);
 const metric=c.locator('.design-policy').nth(1).locator('.design-metric').filter({has:page.getByText('پاسخ موفق / ثانیه',{exact:true})}).locator('dd');
 await expect(metric).toHaveText('180');await c.getByRole('checkbox').click();await expect(metric).toHaveText('90');
});
