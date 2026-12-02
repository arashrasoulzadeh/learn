import {test,expect} from '@playwright/test';
import {remainingStudyModels,evaluateRemainingStudyModel,getRemainingStudyModel} from '../src/lib/remaining-study-models';
test('all remaining study models cover valid input combinations',()=>{
  expect(Object.keys(remainingStudyModels)).toHaveLength(40);
  let count=0;
  for(const [id,model] of Object.entries(remainingStudyModels)){
    expect(model.inputs.every(i=>i.options.includes(i.initial))).toBe(true);
    const combinations=model.inputs.reduce<string[][]>((acc,c)=>acc.flatMap(v=>c.options.map(x=>[...v,x])),[[]]);
    for(const values of combinations){
      const result=evaluateRemainingStudyModel(id,values);
      expect(result.every(x=>x.trim().length>0&&!/\b(?:NaN|Infinity)\b/.test(x))).toBe(true);
      count++;
    }
    expect(()=>evaluateRemainingStudyModel(id,[])).toThrow();
    expect(()=>evaluateRemainingStudyModel(id,model.inputs.map(()=>'?'))).toThrow();
  }
  expect(count).toBe(1427);
});
test('independent model expectations and safety edge cases',()=>{
 const cases:[string,string[],string[]][]=[
 ['databases/sql-nosql',['100'],['1','100']],
 ['databases/database-index',['100000','1'],['1,000','4,012']],
 ['databases/b-tree',['1000000','64'],['10,000','4']],
 ['databases/transactions-acid',['100','75'],['-50','25']],
 ['databases/database-locking',['1'],['2','1']],
 ['databases/connection-pooling',['10','20','150'],['200','15']],
 ['databases/replication',['100','100','50','10'],['600','500']],
 ['databases/sharding',['4','50','1000'],['625','125']],
 ['databases/caching',['1000','90'],['900','100']],
 ['databases/cache-invalidation',['100'],['100','1']],
 ['design-patterns/solid',['stricter-limit','75'],['accepted','rejected']],
 ['design-patterns/singleton',['2','10','2','transient'],['40','per resolve']],
 ['design-patterns/factory',['dark','light','abstract-factory'],['dark / dark','compatible']],
 ['design-patterns/strategy',['10','fixed-20'],['0','10']],
 ['design-patterns/observer',['B','isolate'],['A, C','partial; error reported']],
 ['architecture/dependency-injection',['singleton','scoped','capture'],['incompatible','captive dependency']],
 ['architecture/repository-pattern',['unit-of-work','failure'],['none','preserved']],
 ['architecture/clean-architecture',['application','infrastructure'],['violates direction','define inner port; inject adapter']],
 ['architecture/monolith-microservices',['microservices','20','lost-after-commit'],['70','unknown; reconcile']],
 ['architecture/event-driven-architecture',['transactional-outbox','after-send-before-mark','atomic'],['redelivery possible','1']],
 ['system-design/reverse-proxy',['50','200','100'],['250','504 timeout']],
 ['system-design/load-balancing',['8','2','2','weighted-least-load'],['B','4 / 2']],
 ['system-design/scaling',['4','100','250','2'],['125','DB']],
 ['system-design/cdn',['1000','100','90'],['10,000','100,000']],
 ['system-design/message-queue',['after-commit-before-ack','none'],['2','2']],
 ['system-design/rate-limiting',['10','2','3','10'],['6','4']],
 ['system-design/circuit-breaker',['3','3','elapsed','failure'],['open after failed probe','reject until cooldown']],
 ['system-design/distributed-lock',['yes','atomic-fencing'],['rejected','8']],
 ['system-design/cap-theorem',['partitioned','serve-local'],['0','stale; violates linearizability']],
 ['system-design/raft',['5','2'],['3','no majority']],
 ['server-infrastructure/load-balancing',['3','1','100','250'],['200','50']],
 ['server-infrastructure/replication',['1000','50','100'],['50','20']],
 ['server-infrastructure/reverse-proxy',['api.local','/v1/orders','unavailable'],['api-v1','502 in model']],
 ['server-infrastructure/horizontal-scaling',['500','100','yes'],['9','55.56']],
 ['server-infrastructure/vertical-scaling',['25','8'],['2.91','34.38']],
 ['server-infrastructure/health-checks',['responsive','down','process-only'],['not ready','keep running']],
 ['server-infrastructure/service-discovery',['60','20'],['40','stale endpoint possible']],
 ['server-infrastructure/connection-pooling',['10','5','20','200'],['300','13']],
 ['server-infrastructure/failover',['not-fenced','healthy','0','0'],['hold','old writer not fenced']],
 ['server-infrastructure/session-affinity',['100','shared','up'],['100','0']],
 ['server-infrastructure/failover',['fenced','healthy','10','0'],['hold','loss exceeds budget']],
 ['system-design/raft',['3','7'],['2','invalid: copies exceed members']],
 ['architecture/event-driven-architecture',['direct-publish','before-publish','atomic'],['lost','0']],
 ['system-design/message-queue',['after-commit-before-ack','atomic-dedup'],['2','1']],
 ['system-design/distributed-lock',['no','atomic-fencing'],['accepted','7']]
 ];
 for(const [id,values,expected] of cases)expect(evaluateRemainingStudyModel(id,values)).toEqual(expected);
 for(const id of ['unknown','constructor','toString','__proto__']){expect(getRemainingStudyModel(id)).toBeUndefined();expect(()=>evaluateRemainingStudyModel(id,[])).toThrow();}
});
for(const [id,model] of Object.entries(remainingStudyModels)){
  test(`study model ${id}: default, changed input, reset`,async({page})=>{
    await page.goto(`/learn/concepts/${id}/`);
    await page.getByRole('button',{name:'راهنمای مطالعه',exact:true}).click();
    const root=page.locator(`[data-remaining-study="${id}"]`);
    await expect(root).toBeVisible();
    const inputs=root.locator('[data-study-model-input]');
    const outputs=root.locator('[data-study-model-output]');
    const defaults=model.inputs.map(i=>i.initial);
    await expect(inputs).toHaveCount(defaults.length);
    const initial=evaluateRemainingStudyModel(id,defaults);
    for(let i=0;i<initial.length;i++)await expect(outputs.nth(i)).toHaveText(initial[i]);
    const index=model.inputs.findIndex(i=>i.options.length>1);
    const different=model.inputs[index].options.find(o=>o!==defaults[index])!;
    const changed=[...defaults];changed[index]=different;
    await inputs.nth(index).selectOption(different);
    const result=evaluateRemainingStudyModel(id,changed);
    for(let i=0;i<result.length;i++)await expect(outputs.nth(i)).toHaveText(result[i]);
    await root.getByRole('button',{name:'بازنشانی مدل مطالعه'}).click();
    for(let i=0;i<initial.length;i++)await expect(outputs.nth(i)).toHaveText(initial[i]);
  });
}
test('remaining model keyboard and mobile layout',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/learn/concepts/server-infrastructure/failover/');
  await page.getByRole('button',{name:'راهنمای مطالعه',exact:true}).click();
  const root=page.locator('[data-remaining-study="server-infrastructure/failover"]');
  const select=root.locator('[data-study-model-input]').first();
  await select.focus();await expect(select).toBeFocused();
  await select.press('Home');await expect(select).toHaveValue('fenced');
  await expect(root.locator('[data-study-model-output]').nth(1)).toHaveText('loss exceeds budget');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({path:'test-results/remaining-study-mobile.png',animations:'disabled'});
});
