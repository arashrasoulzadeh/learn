import {test,expect} from '@playwright/test';
import {backendExperiments,evaluateBackendExperiment} from '../src/lib/backend-experiments';

test('backend models cover ten distinct topics and all permitted combinations',()=>{
 expect(Object.keys(backendExperiments)).toHaveLength(10);
 expect(evaluateBackendExperiment('process-thread',['8','2','10','0'])).toEqual(['800','200']);
 expect(evaluateBackendExperiment('stack-heap',['1000','8','100'])).toEqual(['100','800']);
 expect(evaluateBackendExperiment('event-loop',['10','100','40'])).toEqual(['140','130']);
 expect(evaluateBackendExperiment('async-await',['10','4','100'])).toEqual(['3','300']);
 expect(evaluateBackendExperiment('middleware',['handler-first','invalid'])).toEqual(['401','1']);
 expect(evaluateBackendExperiment('middleware',['auth-first','invalid'])).toEqual(['401','0']);
 expect(evaluateBackendExperiment('api-routing',['parameter-first','any','GET latest'])).toEqual(['200','byId']);
 expect(evaluateBackendExperiment('api-routing',['parameter-first','numeric','GET latest'])).toEqual(['200','latest']);
 expect(evaluateBackendExperiment('api-routing',['parameter-first','numeric','GET 42'])).toEqual(['200','byId']);
 expect(evaluateBackendExperiment('api-routing',['parameter-first','numeric','GET unknown'])).toEqual(['404','No route']);
 expect(evaluateBackendExperiment('rest-api',['5','3','offset'])).toEqual(['18, 17, 16, 15, 14','3']);
 expect(evaluateBackendExperiment('rest-api',['5','3','cursor'])).toEqual(['15, 14, 13, 12, 11','0']);
 expect(evaluateBackendExperiment('authentication',['no','valid','yes','missing'])).toEqual(['MFA required','No']);
 expect(evaluateBackendExperiment('authorization',['valid','viewer','self','delete'])).toEqual(['403','Role prohibits delete']);
 expect(evaluateBackendExperiment('jwt',['valid','yes','yes','not-yet-valid'])).toEqual(['Reject','nbf']);
 for(const [slug,model] of Object.entries(backendExperiments)){
  expect(model.controls.every(c=>c[1].includes(c[2]))).toBe(true);
  const combinations=model.controls.reduce<string[][]>((acc,c)=>acc.flatMap(v=>c[1].map(x=>[...v,x])),[[]]);
  for(const v of combinations)expect(evaluateBackendExperiment(slug,v).every(x=>x.length>0&&!x.includes('NaN'))).toBe(true);
  expect(()=>evaluateBackendExperiment(slug,[])).toThrow();
 }
});
test('authorization workbench changes decision and restores defaults on mobile',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/learn/concepts/software-engineering/authorization/');
 await page.getByRole('button',{name:'راهنمای مطالعه',exact:true}).click();
 const experiment=page.locator('[data-backend-experiment="authorization"]');
 const outcome=experiment.locator('[data-decision-result="0"]');
 await expect(outcome).toHaveText('403');
 await experiment.locator('[data-decision-input="2"]').selectOption('self');
 await expect(outcome).toHaveText('Allowed');
 await experiment.locator('[data-decision-input="1"]').selectOption('viewer');
 await expect(outcome).toHaveText('403');
 await experiment.getByRole('button',{name:'بازنشانی مدل'}).click();
 await expect(experiment.locator('[data-decision-input="2"]')).toHaveValue('other');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
});
