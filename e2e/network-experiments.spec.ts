import {test,expect} from '@playwright/test';
import {networkExperiments,evaluateNetworkExperiment} from '../src/lib/network-experiments';

test('network calculations cover all ten lessons and produce finite nonnegative results',()=>{
  expect(Object.keys(networkExperiments)).toHaveLength(10);
  expect(evaluateNetworkExperiment('http-request',[30,40,40,120])).toEqual([230,120]);
  expect(evaluateNetworkExperiment('dns',[120,150])).toEqual([0,30]);
  expect(evaluateNetworkExperiment('ip-port',[24])).toEqual([256,254]);
  expect(evaluateNetworkExperiment('tcp',[100,10])).toEqual([109,110]);
  expect(evaluateNetworkExperiment('udp',[10,12])).toEqual([0,100]);
  expect(evaluateNetworkExperiment('cookies-sessions',[1,0])).toEqual([1,0]);
  expect(evaluateNetworkExperiment('http-methods',[3,2])).toEqual([3,3]);
  expect(evaluateNetworkExperiment('http-methods',[3,3])).toEqual([1,3]);
  expect(evaluateNetworkExperiment('websocket',[120,80,10])).toEqual([1200,400]);
  for(const [slug,model] of Object.entries(networkExperiments)){
    for(const v of [model.inputs,model.max,model.inputs.map((_,i)=>model.min?.[i]??0)]){
      expect(evaluateNetworkExperiment(slug,v).every(n=>Number.isFinite(n)&&n>=0)).toBe(true);
    }
  }
});
test('TCP calculator responds to keyboard and reset inside study guide',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/learn/concepts/networking/tcp/');
  await page.getByRole('button',{name:'راهنمای مطالعه',exact:true}).click();
  const experiment=page.locator('[data-network-experiment="tcp"]');
  await expect(experiment.locator('[data-experiment-result="1"]')).toHaveText('1,120');
  const bytes=experiment.locator('[data-experiment-input="1"]');
  await bytes.focus();
  await bytes.press('End');
  await expect(experiment.locator('[data-experiment-result="1"]')).toHaveText('2,500');
  await experiment.getByRole('button',{name:'بازنشانی آزمایش'}).click();
  await expect(experiment.locator('[data-experiment-result="1"]')).toHaveText('1,120');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
});
