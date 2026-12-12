import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

type Theme='dark'|'light';
const themes:Theme[]=['dark','light'];
const common=['/learn/','/learn/catalog/','/learn/search/','/learn/404.html'];
const representative=[
  'networking/tcp','software-engineering/authorization','databases/transactions-acid',
  'architecture/dependency-injection','system-design/raft','server-infrastructure/failover'
].map(id=>'/learn/concepts/'+id+'/');
const surfaces=['--bg','--panel','--panel2','--accent-soft','--accent-selected','--danger-soft'];
const foregrounds=['--ink','--muted','--accent','--blue','--danger'];
const tokens=[...surfaces,...foregrounds,'--onaccent','--accent-hover'];

function luminance(hex:string){
  const value=hex.trim().replace(/^#/,'');
  const expanded=value.length===3?value.split('').map(c=>c+c).join(''):value;
  if(!/^[a-f0-9]{6}$/i.test(expanded))throw new Error('Expected hex colour: '+hex);
  const c=[0,2,4].map(i=>parseInt(expanded.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*c[0]+.7152*c[1]+.0722*c[2];
}
function contrast(a:string,b:string){
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
async function configure(page:Page,theme:Theme,mobile=false){
  await page.setViewportSize(mobile?{width:390,height:844}:{width:1440,height:900});
  await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
  await page.addInitScript(t=>{try{localStorage.setItem('learn.theme',t);}catch{}},theme);
}
async function open(page:Page,path:string,theme:Theme){
  await page.goto(path,{waitUntil:'domcontentloaded'});
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await expect(page.locator('#theme-toggle')).toBeVisible();
  const palette=await page.evaluate(keys=>{
    const root=getComputedStyle(document.documentElement),body=getComputedStyle(document.body);
    return {root:Object.fromEntries(keys.map(k=>[k,root.getPropertyValue(k).trim()])),body:Object.fromEntries(keys.map(k=>[k,body.getPropertyValue(k).trim()])),scheme:body.colorScheme};
  },tokens);
  expect.soft(palette.body,path+' must inherit the same palette as the root').toEqual(palette.root);
  expect.soft(palette.scheme,path+' colour scheme').toBe(theme);
  for(const fg of foregrounds)for(const bg of surfaces){
    expect.soft(contrast(palette.body[fg],palette.body[bg]),path+' '+theme+' '+fg+' / '+bg).toBeGreaterThanOrEqual(fg==='--ink'?7:4.5);
  }
  for(const bg of ['--accent','--accent-hover']){
    expect.soft(contrast(palette.body['--onaccent'],palette.body[bg]),path+' '+theme+' primary button').toBeGreaterThanOrEqual(4.5);
  }
}
async function audit(page:Page,path:string,theme:Theme,scope?:string){
  let builder=new AxeBuilder({page}).withRules(['color-contrast']);
  if(scope)builder=builder.include(scope);
  const result=await builder.analyze();
  const failures=result.violations.flatMap(v=>v.nodes.map(n=>({rule:v.id,target:n.target,summary:n.failureSummary})));
  expect.soft(failures,theme+' '+path+' '+(scope??'main view')).toEqual([]);
}
async function screenshot(page:Page,path:string,theme:Theme,device:string,view:string){
  const slug=path.replace(/^\/learn\/?/,'').replace(/[^a-z0-9]+/gi,'-').replace(/-$/,'')||'home';
  await page.screenshot({path:'qa-theme-visuals/'+theme+'-'+device+'-'+slug+'-'+view+'.png',animations:'disabled'});
}
async function guide(page:Page,path:string,theme:Theme,device?:string){
  await page.getByRole('button',{name:'راهنمای مطالعه',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'راهنمای مطالعه'});
  await expect(dialog).toBeVisible();
  const first=dialog.locator('[data-recall-card]').first();
  await first.locator('summary').click();
  await expect(first.locator('[data-recall-answer]')).toBeVisible();
  if(device)await screenshot(page,path,theme,device,'study');
  await audit(page,path,theme,'#study-guide-dialog');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
}

for(const theme of themes){
  // Discover the actual published routes instead of keeping a second curriculum list.
  for(let group=0;group<6;group++){
    test(theme+' contrast: published lessons '+(group*10+1)+'–'+(group*10+10),async({page})=>{
      await configure(page,theme);
      await page.goto('/learn/catalog/');
      const routes=await page.locator('.lesson-card').evaluateAll(cards=>Array.from(new Set(cards.map(c=>c.getAttribute('href')!))).sort());
      expect(routes).toHaveLength(60);
      for(const path of routes.slice(group*10,group*10+10)){
        await open(page,path,theme);
        await audit(page,path,theme);
        await screenshot(page,path,theme,'desktop','main');
        await guide(page,path,theme,representative.includes(path)?'desktop':undefined);
      }
    });
  }
  for(const mobile of [false,true]){
    const device=mobile?'mobile':'desktop';
    test(theme+' '+device+' common pages and search results',async({page})=>{
      await configure(page,theme,mobile);
      for(const path of common){
        await open(page,path,theme);
        if(path.includes('/search/')){
          const input=page.locator('#search input');
          await expect(input).toBeVisible();
          await input.fill('HTTP');
          await expect(page.locator('.pagefind-ui__result-link').first()).toBeVisible({timeout:20000});
        }
        await audit(page,path,theme);
        await screenshot(page,path,theme,device,'main');
        if(path==='/learn/'){
          await page.getByRole('button',{name:'انتخاب درس',exact:true}).click();
          await expect(page.getByRole('dialog',{name:'انتخاب درس'})).toBeVisible();
          await audit(page,path,theme,'#lesson-picker-dialog');
          await screenshot(page,path,theme,device,'picker');
          await page.keyboard.press('Escape');
        }
        if(mobile)expect.soft(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth),path+' horizontal overflow').toBeLessThanOrEqual(1);
      }
    });
  }
  test(theme+' mobile representative lesson and open guide',async({page})=>{
    await configure(page,theme,true);
    for(const path of representative){
      await open(page,path,theme);
      await audit(page,path,theme);
      await screenshot(page,path,theme,'mobile','main');
      await guide(page,path,theme,'mobile');
      expect.soft(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth),path+' horizontal overflow').toBeLessThanOrEqual(1);
    }
  });
}
test('theme preference persists across learning, catalog and search; system default is respected',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/learn/');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  for(const path of ['/learn/catalog/','/learn/search/','/learn/concepts/networking/tcp/']){
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  }
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
