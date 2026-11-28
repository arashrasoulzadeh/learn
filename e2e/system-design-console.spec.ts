import {test,expect} from '@playwright/test';
const fixtures=[
 ['reverse-proxy','200 OK','30','40','0','0'],
 ['load-balancing','پاسخ موفق','75','90','45','60'],
 ['scaling','پاسخ موفق / ثانیه','150','180','90','90'],
 ['cdn','Origin requests','100','20','100','100'],
 ['message-queue','پردازش شده','120','120','80','80'],
 ['rate-limiting','مجاز','60','30','30','30'],
 ['circuit-breaker','تماس با dependency','20','3','20','20'],
 ['distributed-lock','مقدار نهایی','A: old','B: fresh','A: old','A: old'],
 ['cap-theorem','مقدار پاسخ','Unavailable','x=0','x=1','x=1'],
 ['raft','امکان اکثریت','Yes','Yes','No','Yes']
] as const;
for(const [slug,metric,a,b,c,d] of fixtures){
 test(slug+' — design comparison, changed load, fault and mobile',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/learn/concepts/system-design/'+slug+'/',{waitUntil:'domcontentloaded'});
  const lab=page.locator('[data-lesson="'+slug+'"]'),console=lab.getByRole('region',{name:'میز کنترل طراحی سیستم'});
  await expect(page.locator('astro-island').filter({has:lab})).not.toHaveAttribute('ssr','');
  await expect(console).toBeVisible();
  const results=console.locator('.design-policy');
  await expect(results).toHaveCount(2);
  const value=(i:number)=>results.nth(i).locator('.design-metric').filter({has:page.getByText(metric,{exact:true})}).locator('dd');
  await expect(value(0)).toHaveText(a);await expect(value(1)).toHaveText(b);
  const toggle=console.getByRole('checkbox');await toggle.click();
  await expect(value(0)).toHaveText(c);await expect(value(1)).toHaveText(d);
  const slider=console.getByRole('slider');const initial=await slider.inputValue();
  await slider.focus();await slider.press('Home');
  if(initial===await slider.inputValue())await slider.press('End');
  expect(await slider.inputValue()).not.toBe(initial);
  await console.getByRole('button',{name:'بازنشانی'}).click();await expect(slider).toHaveValue(initial);
  await expect(value(0)).toHaveText(a);await expect(value(1)).toHaveText(b);
  await console.getByRole('heading',{level:2}).scrollIntoViewIfNeeded();
  await page.screenshot({path:'test-results/advanced/'+slug+'-design-desktop.png',animations:'disabled'});
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
  await console.getByRole('button',{name:'مشاهدهٔ جزئیات پروتکل و سناریوها ↓'}).click();
  await expect(lab.getByRole('heading',{name:'جزئیات پروتکل و سناریوها'})).toBeFocused();
  await lab.getByRole('button',{name:'میز کنترل',exact:true}).click();
  await expect(value(0)).toHaveText(a);
  await console.getByRole('heading',{level:2}).scrollIntoViewIfNeeded();
  await page.screenshot({path:'test-results/advanced/'+slug+'-design-mobile.png',fullPage:true,animations:'disabled'});
 });
}
