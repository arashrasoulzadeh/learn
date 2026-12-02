import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for(const path of ['/learn/','/learn/catalog/','/learn/search/','/learn/concepts/databases/transactions-acid/','/learn/concepts/server-infrastructure/load-balancing/']){
  test('WCAG audit '+path,async({page},info)=>{
    await page.goto(path,{waitUntil:'domcontentloaded'});
    await page.locator('main').waitFor();
    const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    await info.attach('axe-report',{body:JSON.stringify(results,null,2),contentType:'application/json'});
    expect(results.violations.filter(v=>v.impact==='critical')).toEqual([]);
  });
}

const studySamples=[
  ['networking','networking/tcp','[data-network-experiment]'],
  ['backend','software-engineering/authorization','[data-backend-experiment]'],
  ['data','databases/transactions-acid','[data-remaining-study]'],
  ['architecture','architecture/dependency-injection','[data-remaining-study]'],
  ['systems','system-design/raft','[data-remaining-study]'],
  ['infrastructure','server-infrastructure/failover','[data-remaining-study]']
] as const;
for(const [group,id,selector] of studySamples){
  for(const [device,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]] as const){
    test('open study guide WCAG and visual evidence '+group+' '+device,async({page},info)=>{
      await page.setViewportSize(viewport);
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.goto('/learn/concepts/'+id+'/',{waitUntil:'domcontentloaded'});
      const trigger=page.getByRole('button',{name:'راهنمای مطالعه',exact:true});
      await trigger.click();
      const dialog=page.getByRole('dialog',{name:'راهنمای مطالعه'});
      await expect(dialog).toBeVisible();
      const model=dialog.locator(selector);
      await expect(model).toBeVisible();
      await model.scrollIntoViewIfNeeded();
      await page.screenshot({path:'qa-visuals/study-'+group+'-'+device+'.png',animations:'disabled'});
      const first=dialog.locator('[data-recall-card]').first();
      await first.locator('summary').click();
      await expect(first.locator('[data-recall-answer]')).toBeVisible();
      const result=await new AxeBuilder({page}).include('#study-guide-dialog').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
      await info.attach('study-axe-report',{body:JSON.stringify(result,null,2),contentType:'application/json'});
      expect(result.violations.filter(v=>v.impact==='critical'||v.impact==='serious')).toEqual([]);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  }
}

test('HTTP timeline visible labels are the native accessible names',async({page},info)=>{
  await page.goto('/learn/');
  const timeline=page.getByRole('navigation',{name:'مراحل درخواست'});
  await expect(timeline.getByRole('button',{name:/۲\s*DNS/})).toBeVisible();
  const results=await new AxeBuilder({page}).include('.request-timeline').withRules(['label-content-name-mismatch']).analyze();
  await info.attach('timeline-label-audit',{body:JSON.stringify(results,null,2),contentType:'application/json'});
  expect(results.violations).toEqual([]);
});
