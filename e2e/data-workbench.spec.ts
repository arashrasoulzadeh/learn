import {test,expect} from '@playwright/test';
const fixtures=[
 ['sql-nosql','Sara — fresh','Sam — stale copy'],
 ['database-index','5 comparisons; 5 table rows examined','2 comparisons; 1 table rows examined'],
 ['b-tree','35 | 1 leaf pages','20, 30, 35, 40 | 3 leaf pages'],
 ['transactions-acid','A=70; B=80; total=150','A=100; B=50; total=150'],
 ['database-locking','No deadlock; T2 continues','T2 aborted; T1 continues'],
 ['connection-pooling','R3 acquired C1','R3 timed out'],
 ['caching','t=70; MISS 45; DB reads=2','t=70; MISS 45; DB reads=3'],
 ['cache-invalidation','STALE 50 v1','FRESH 45 v2'],
 ['replication','Both 45','Both 45'],
 ['sharding','total=55; 1 shards contacted','total=165; 3 shards contacted']
] as const;
for(const [slug,...outputs] of fixtures){
 test(slug+' — computed data workbench, both policies and mobile',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/learn/concepts/databases/'+slug+'/',{waitUntil:'domcontentloaded'});
  const lab=page.locator('[data-lesson="'+slug+'"]'),workbench=lab.getByRole('region',{name:'آزمایشگاه تعاملی داده'});
  await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
  await expect(workbench).toBeVisible();
  const next=workbench.getByRole('button',{name:'اجرای گام بعد'});
  const status=workbench.getByRole('status');
  for(let mode=0;mode<2;mode++){
   await workbench.locator('.data-workbench-modes button').nth(mode).click();
   await expect(workbench.getByRole('button',{name:'گام قبل'})).toBeDisabled();
   let steps=0;const metrics:string[]=[];
   while(await next.isEnabled()){
    await next.click();await expect(workbench.locator('.database-visual')).toBeVisible();
    metrics.push(await status.locator('code').innerText());
    expect(++steps).toBeLessThan(12);
   }
   await expect(status.locator('code')).toHaveText(outputs[mode]);
   if(slug==='replication')expect(metrics).toContain(mode===0?'Read 50':'Read 45');
   if(slug==='database-locking'&&mode===1)expect(metrics).toContain('Deadlock: T1 ↔ T2');
   await expect(workbench.getByRole('heading',{name:'نتیجهٔ آزمایش'})).toBeVisible();
   await workbench.getByRole('button',{name:'گام قبل'}).click();await expect(next).toBeEnabled();
   await workbench.getByRole('button',{name:'از نو'}).click();await expect(workbench.getByRole('button',{name:'گام قبل'})).toBeDisabled();
  }
  await workbench.getByRole('heading',{level:2}).scrollIntoViewIfNeeded();
  await page.screenshot({path:'test-results/data/'+slug+'-workbench-desktop.png',animations:'disabled'});
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
  await expect(lab.locator('.flow-diagram')).toHaveCount(0);
  await lab.getByRole('button',{name:'جزئیات فنی',exact:true}).click();
  await expect(lab.getByRole('heading',{name:'مسیر فنی و سناریوهای تکمیلی'})).toBeFocused();
  await lab.getByRole('button',{name:'آزمایش',exact:true}).click();
  await expect(workbench).toBeVisible();
  await expect(lab.locator('.flow-diagram')).toHaveCount(0);
  await page.screenshot({path:'test-results/data/'+slug+'-workbench-mobile.png',fullPage:true,animations:'disabled'});
 });
}
