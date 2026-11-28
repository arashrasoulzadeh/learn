// Deterministic, bounded teaching models. No external database, SQL interpreter or network.
export type Frame={command:string;note:string;columns:string[];rows:string[][];metric:string;changed?:number[]};
export type Experiment={title:string;problem:string;question:string;choices:readonly [string,string];lesson:string;limit:string;run:(choice:0|1)=>Frame[]};
const f=(command:string,note:string,columns:string[],rows:(string|number)[][],metric:string,changed?:number[]):Frame=>({command,note,columns,rows:rows.map(r=>r.map(String)),metric,changed});
const products=[['A','Keyboard',50],['B','Mouse',25],['C','Screen',150],['D','Cable',10],['E','Stand',35]] as const;
const productRows=products.map(r=>[...r]);
const customers=[{id:7,name:'Sam'},{id:8,name:'Lee'}],orders=[{id:42,customer:7,total:100},{id:43,customer:8,total:50}];
export const experiments:Record<string,Experiment>={
 'sql-nosql':{
  title:'یک سفارش، دو مدل داده',problem:'نام مشتری و مبلغ سفارش را نمایش دهید. بعد نام مشتری را عوض کنید و اثر آن را روی داده‌ها ببینید.',question:'برای این آزمایش کدام مدل را انتخاب می‌کنید؟',choices:['جدول‌های رابطه‌ای و JOIN','سند با کپی نام مشتری'],
  lesson:'مدل رابطه‌ای می‌تواند نام را از یک محل بخواند؛ سند تعبیه‌شده خواندن مستقل را ساده می‌کند اما کپی‌ها باید هماهنگ شوند.',limit:'سند در این مدل عمداً نام مشتری را کپی کرده است؛ NoSQL می‌تواند reference و SQL هم می‌تواند denormalization داشته باشد.',
  run:c=>{
   const cols=['order_id','customer_name','total'];const joined=orders.map(o=>[o.id,customers.find(u=>u.id===o.customer)!.name,o.total]);
   const renamed=customers.map(u=>u.id===7?{...u,name:'Sara'}:u);
   const result=c===0?orders.map(o=>[o.id,renamed.find(u=>u.id===o.customer)!.name,o.total]):joined;
   return [f(c===0?'SELECT o.id, c.name, o.total FROM orders o JOIN customers c ON o.customer_id=c.id;':'orders.find({})','خروجی خواندن اولیه برای هر دو مدل یکسان است.',cols,joined,'2 orders'),
   f(c===0?"UPDATE customers SET name='Sara' WHERE id=7;":"customers.updateOne({id:7}, {$set:{name:'Sara'}})",'نام در رکورد اصلی مشتری تغییر کرد. هنوز دوباره سفارش‌ها را نخوانده‌ایم.',['customer_id','name'],renamed.map(u=>[u.id,u.name]),'1 customer updated',[0]),
   f(c===0?'SELECT ... JOIN customers ...;':'orders.find({})',c===0?'JOIN نام تازه را از جدول مشتری می‌خواند.':'سند سفارش همچنان نام قدیمی را دارد؛ به‌روزرسانی کپی جداگانه لازم است.',cols,result,c===0?'Sara — fresh':'Sam — stale copy',[0])];
  }},
 'database-index':{
  title:'موتور برای پیدا کردن یک ردیف چه می‌کند؟',problem:'در جدول پنج محصول، SKU برابر D را پیدا کنید. تعداد مقایسه‌های کلید و خواندن ردیف را بررسی کنید.',question:'کدام مسیر را آزمایش کنیم؟',choices:['اسکن کامل جدول','جست‌وجوی دودویی روی ایندکس مرتب'],
  lesson:'ایندکس نتیجهٔ query را تغییر نمی‌دهد؛ مسیر دسترسی و هزینه را تغییر می‌دهد.',limit:'مقایسه‌ها در مدل حافظه‌ای شمارش می‌شوند، نه page I/O واقعی یا هزینه EXPLAIN موتور؛ planner ممکن است اسکن را ترجیح دهد.',
  run:c=>{
   const cols=['SKU','Product','Price'];const frames=[f("SELECT * FROM products WHERE sku='D';",'جدول اولیه؛ هدف پیدا کردن D است.',cols,productRows,'0 key comparisons')];
   let checks=0;let hit=-1;
   if(c===0){for(let i=0;i<products.length;i++){checks++;if(products[i][0]==='D')hit=i;frames.push(f('SCAN row '+(i+1),'هر ردیف بررسی می‌شود؛ حتی پس از یافتن D اسکن کامل ادامه دارد.',cols,productRows,checks+' key comparisons',[i]));}}
   else{let lo=0,hi=products.length-1;while(lo<=hi){const mid=Math.floor((lo+hi)/2);checks++;const key=products[mid][0];frames.push(f('INDEX compare '+key,'کلید میانی دامنهٔ جست‌وجو را کوچک می‌کند.',['Index key','Row locator'],products.map((p,i)=>[p[0],'r'+(i+1)]),checks+' key comparisons',[mid]));if(key==='D'){hit=mid;break;}if(key<'D')lo=mid+1;else hi=mid-1;}}
   frames.push(f('RETURN matching row','نتیجهٔ منطقی یکسان است؛ مقایسهٔ کلید با خواندن صفحه یکی نیست.',cols,hit<0?[]:[[...products[hit]]],checks+' comparisons; '+(c===0?products.length:1)+' table rows examined',[0]));return frames;
  }},
 'b-tree':{
  title:'صفحه‌های درخت و محدودهٔ کلید',problem:'در یک مدل کوچک B+Tree، کلیدهای ۱۰ تا ۵۰ در سه برگ مرتب قرار دارند.',question:'جست‌وجوی نقطه‌ای یا بازه‌ای؟',choices:['پیدا کردن ۳۵','خواندن بازهٔ ۲۰ تا ۴۰'],
  lesson:'کلید جداکننده مسیر رسیدن به برگ را مشخص می‌کند. برگ‌های مرتبط، خواندن بازه را ساده می‌کنند.',limit:'این B+Tree آموزشی با ریشه ثابت و برگ‌های کوچک است؛ split، ظرفیت صفحه، concurrency و I/O واقعی در مدل تکمیلی بررسی می‌شوند.',
  run:c=>{
   const leaves=[[10,20],[30,35],[40,50]],low=c===0?35:20,high=c===0?35:40;
   const start=low<30?0:low<40?1:2;const cols=['Page','Keys'];const rows=leaves.map((keys,i)=>['L'+(i+1),keys.join(', ')]);
   const frames=[f('ROOT [30 | 40]','کلیدهای جداکننده در ریشه؛ برگ‌ها از چپ به راست مرتب‌اند.',cols,rows,'0 leaf pages')];let found:number[]=[];
   for(let i=start;i<leaves.length;i++){found=found.concat(leaves[i].filter(k=>k>=low&&k<=high));frames.push(f('READ L'+(i+1),'کلیدهای برگ با شرط بازه مقایسه می‌شوند.',cols,rows,(i-start+1)+' leaf pages',[i]));if(c===0||i===leaves.length-1||leaves[i+1][0]>high){frames.push(f('RETURN keys','نتیجه پس از خواندن برگ‌های لازم آماده است.',['key'],found.map(k=>[k]),found.join(', ')+' | '+(i-start+1)+' leaf pages'));break;}}
   return frames;
  }},
 'transactions-acid':{
  title:'انتقال پول؛ ثبت یا بازگشت؟',problem:'حساب A دارای ۱۰۰ و B دارای ۵۰ واحد است. باید ۳۰ واحد منتقل کنیم.',question:'بعد از برداشت چه اتفاقی بیفتد؟',choices:['واریز موفق و COMMIT','خطای واریز و ROLLBACK'],
  lesson:'Atomicity مانع ثبت انتقال ناقص می‌شود؛ حفظ مجموع موجودی به منطق صحیح و قیود لازم هم وابسته است.',limit:'نمای ثبت‌شده و نمای داخل تراکنش جدا شده‌اند. این مدل ساده PostgreSQL یا موتور تراکنشی واقعی نیست؛ isolation و durability نیازمند شرایط بیشتری هستند.',
  run:c=>{
   let a=100,b=50,pa=a,pb=b;
   const frame=(command:string,note:string,metric:string,changed?:number[])=>f(command,note,['Account','Committed','Transaction view'],[['A',a,pa],['B',b,pb]],metric,changed);
   const out=[frame('BEGIN;','تراکنش باز می‌شود؛ هیچ تغییر ثبت‌شده‌ای نداریم.','Committed total = '+(a+b))];
   pa-=30;out.push(frame("UPDATE accounts SET balance=balance-30 WHERE id='A';",'برداشت فقط در نمای این تراکنش دیده می‌شود.','Committed total = '+(a+b),[0]));
   if(c===0){pb+=30;out.push(frame("UPDATE accounts SET balance=balance+30 WHERE id='B';",'واریز انجام شد اما هنوز ثبت نشده است.','Pending total = '+(pa+pb),[1]));a=pa;b=pb;out.push(frame('COMMIT;','هر دو تغییر ثبت شدند.','A='+a+'; B='+b+'; total='+(a+b),[0,1]));}
   else{out.push(frame('ERROR: credit failed','واریز انجام نشده است؛ برداشت نباید به تنهایی ثبت شود.','Transaction must abort'));pa=a;pb=b;out.push(frame('ROLLBACK;','تغییر ثبت‌نشده کنار گذاشته شد.','A='+a+'; B='+b+'; total='+(a+b),[0]));}return out;
  }},
 'database-locking':{
  title:'دو تراکنش، دو قفل',problem:'T1 و T2 هر دو باید ردیف‌های A و B را تغییر دهند. ترتیب گرفتن قفل را تغییر دهید.',question:'کدام ترتیب را اجرا کنیم؟',choices:['هر دو ابتدا A سپس B','T1 ابتدا A؛ T2 ابتدا B'],
  lesson:'ترتیب یکسان گرفتن قفل‌ها از این چرخه جلوگیری می‌کند؛ در بن‌بست، یکی از تراکنش‌ها باید کنار گذاشته و در صورت مناسب دوباره اجرا شود.',limit:'مدل قفل انحصاری ردیف، دو تراکنش و انتخاب فرضی T2 به عنوان قربانی است؛ سیاست واقعی موتور ممکن است متفاوت باشد.',
  run:c=>{
   const owner:Record<string,string>={A:'—',B:'—'};const wait:Record<string,string>={T1:'—',T2:'—'};
   const out:Frame[]=[];const frame=(cmd:string,note:string,metric:string)=>out.push(f(cmd,note,['Resource','Owner','Waiting'],Object.entries(owner).map(([row,tx])=>[row,tx,Object.keys(wait).filter(t=>wait[t]===row).join(', ')||'—']),metric));
   const lock=(tx:string,row:string)=>{if(owner[row]==='—')owner[row]=tx;else if(owner[row]!==tx)wait[tx]=row;};
   frame('BEGIN T1; BEGIN T2;','هر دو تراکنش فعال‌اند.','No locks');lock('T1','A');frame('T1 LOCK A','T1 قفل A را گرفت.','A owned by T1');
   lock('T2',c===0?'A':'B');frame(c===0?'T2 LOCK A':'T2 LOCK B',c===0?'T2 منتظر A می‌ماند.':'T2 قفل B را گرفت.',c===0?'T2 waits':'A and B held');
   lock('T1','B');frame('T1 LOCK B',c===0?'B آزاد است؛ T1 می‌تواند ادامه دهد.':'T1 منتظر B متعلق به T2 است.',c===0?'T1 owns both':'T1 waits for T2');
   if(c===1){lock('T2','A');frame('T2 LOCK A','هر تراکنش منتظر قفل دیگری است؛ چرخه ایجاد شد.','Deadlock: T1 ↔ T2');wait.T2='—';owner.B='T1';wait.T1='—';frame('ROLLBACK T2','مدل T2 را قربانی می‌کند؛ قفل B به T1 می‌رسد.','T2 aborted; T1 continues');}
   else{owner.A='T2';owner.B='—';wait.T2='—';frame('COMMIT T1','T1 قفل‌ها را آزاد کرد؛ T2 قفل A را می‌گیرد.','No deadlock; T2 continues');}return out;
  }},
 'connection-pooling':{
  title:'دو اتصال برای سه درخواست',problem:'Pool تنها دو اتصال دارد. سه درخواست هم‌زمان وارد می‌شوند.',question:'درخواست اول بعد از پایان کار چه کند؟',choices:['اتصال را در finally آزاد کند','اتصال را نگه دارد (leak)'],
  lesson:'pool اتصال را بازاستفاده می‌کند، نه اینکه تعداد نامحدود اتصال بسازد. صف و timeout باید محدود باشند.',limit:'دو اتصال، ورود هم‌زمان، مهلت فرضی R3 و R2 همچنان مشغول است؛ زمان و ظرفیت واقعی به driver وابسته است.',
  run:c=>{
   const con=['—','—'];const queue:string[]=[];const out:Frame[]=[];
   const frame=(cmd:string,note:string,metric:string)=>out.push(f(cmd,note,['Connection','Borrower'],con.map((r,i)=>['C'+(i+1),r]).concat([['Queue',queue.join(', ')||'—']]),metric));
   frame('pool(max=2)','دو اتصال آماده هستند.','0 busy');
   for(const r of ['R1','R2','R3']){const i=con.indexOf('—');if(i>=0)con[i]=r;else queue.push(r);frame('acquire('+r+')',i>=0?'اتصال قرض گرفته شد.':'pool پر است؛ درخواست منتظر می‌ماند.',con.filter(x=>x!=='—').length+' busy; '+queue.length+' waiting');}
   if(c===0){con[0]=queue.shift()??'—';frame('release(C1)','R1 اتصال را تحویل داد؛ R3 آن را قرض گرفت.','R3 acquired C1');}
   else{queue.shift();frame('R3 acquisition timeout','R1 تمام شد ولی اتصال را تحویل نداد؛ R3 تا مهلت خود اتصال نگرفت.','R3 timed out');}return out;
  }},
 'caching':{
  title:'هزینه خواندن و عمر کش',problem:'قیمت محصول ۵۰ است؛ درخواست در زمان‌های ۰، ۲۰ و ۷۰ ثانیه می‌رسد. دیتابیس در ثانیه ۳۰ قیمت را ۴۵ می‌کند.',question:'TTL را چقدر قرار دهیم؟',choices:['۶۰ ثانیه','۱۰ ثانیه'],
  lesson:'TTL کوتاه احتمال کهنگی را کمتر و تعداد خواندن دیتابیس را بیشتر می‌کند؛ TTL به تنهایی تازگی قطعی نمی‌دهد.',limit:'cache-aside تک‌کلیدی، بدون eviction و invalidation؛ ثانیه‌ها منطقی‌اند، نه اندازه‌گیری واقعی.',
  run:c=>{
   const ttl=c===0?60:10;let db=50,cache:number|null=null,expires=0,reads=0;const out:Frame[]=[];
   const frame=(cmd:string,note:string,t:number,metric:string)=>out.push(f(cmd,note,['Location','Price','Expires at'],[['Database',db,'—'],['Cache',cache??'—',cache===null?'—':expires]],'t='+t+'; '+metric+'; DB reads='+reads));
   frame('START','کش خالی است.',0,'ready');
   for(const t of [0,20,70]){if(t===70){db=45;frame('UPDATE price=45','در ثانیه ۳۰ دیتابیس عوض می‌شود؛ cache خودکار تغییر نمی‌کند.',30,'database changed');}const hit=cache!==null&&t<expires;if(!hit){reads++;cache=db;expires=t+ttl;}frame('GET price',hit?'HIT: مقدار کش هنوز منقضی نشده.':'MISS: خواندن دیتابیس و پر کردن کش.',t,(hit?'HIT':'MISS')+' '+cache);}return out;
  }},
 'cache-invalidation':{
  title:'مسابقهٔ خواندن قدیمی با نوشتن تازه',problem:'خواننده نسخه ۱ را از DB گرفته، اما هنوز کش را پر نکرده است. نویسنده نسخه ۲ را ثبت و کش را حذف می‌کند.',question:'بعد از حذف، خوانندهٔ قدیمی اجازه پر کردن کش دارد؟',choices:['پر کردن بدون کنترل نسخه','پر کردن با بررسی نسخهٔ اتمیک در مدل'],
  lesson:'حذف کش پس از نوشتن همیشه جلوی race را نمی‌گیرد. نسخه یا سیاست هماهنگی مناسب باید مسیر پر کردن را هم پوشش دهد.',limit:'بررسی نسخه در این مدل اتمیک فرض شده است؛ پیاده‌سازی بین DB و cache به طراحی واقعی و آزمون نیاز دارد.',
  run:c=>{
   let version=1,price=50,cached:string='—';const read={version,price};const out:Frame[]=[];
   const frame=(cmd:string,note:string,metric:string)=>out.push(f(cmd,note,['Place','Value'],[['DB',price+' v'+version],['Reader',read.price+' v'+read.version],['Cache',cached]],metric));
   frame('R: SELECT price, version','خواننده نسخه ۱ را نگه داشته است.','Reader holds v1');price=45;version++;frame('W: COMMIT price=45, version=2','نویسنده تغییر تازه را ثبت می‌کند.','DB v2');cached='—';frame('W: invalidate(key)','کش پاک می‌شود.','Cache empty');
   if(c===0||read.version===version)cached=read.price+' v'+read.version;frame('R: populate cache',c===0?'خواننده مقدار قدیمی را دوباره در کش قرار داد.':'نسخه قدیمی رد شد؛ خواننده باید دوباره بخواند.',cached==='—'?'Rejected stale fill':'STALE '+cached);if(c===1){cached=price+' v'+version;frame('R: retry with current version','خواندن تازه، کش را با نسخه ۲ پر کرد.','FRESH '+cached);}return out;
  }},
 'replication':{
  title:'نوشتن موفق، خواندن کهنه',problem:'Primary و Replica هر دو قیمت ۵۰ دارند. Primary قیمت ۴۵ را ثبت می‌کند؛ Replica هنوز تغییر را اعمال نکرده است.',question:'بلافاصله بعد از ثبت، از کجا بخوانیم؟',choices:['Replica با replication غیرهمگام','Primary در همین مدل'],
  lesson:'در replication غیرهمگام، ACK نوشتن الزاماً به معنی اعمال تغییر روی Replica نیست؛ read-your-writes به سیاست خواندن نیاز دارد.',limit:'Primary سالم و ثبت موفق فرض شده، بدون failover یا شبکه واقعی. خواندن Primary هم به قواعد isolation و معماری واقعی وابسته است.',
  run:c=>{
   let primary=50,replica=50;const out:Frame[]=[];
   const frame=(cmd:string,note:string,metric:string)=>out.push(f(cmd,note,['Node','Price'],[['Primary',primary],['Replica',replica]],metric));
   frame('START','هر دو نسخه هماهنگ‌اند.','Both 50');primary=45;frame('UPDATE price=45; COMMIT;','Primary ثبت کرد؛ Replica هنوز عقب است.','ACK from primary');const value=c===0?replica:primary;frame(c===0?'SELECT FROM replica':'SELECT FROM primary',c===0?'خواندن موفق ولی کهنه است.':'در این مدل مقدار ثبت‌شده تازه خوانده شد.','Read '+value);replica=primary;frame('APPLY replication log','Replica تغییر را اعمال می‌کند.','Both '+replica);return out;
  }},
 'sharding':{
  title:'یک کوئری، چند shard؟',problem:'شش سفارش بر اساس user_id % 3 بین سه shard توزیع شده‌اند. هزینهٔ مسیر query را مقایسه کنید.',question:'چه کوئری اجرا کنیم؟',choices:['سفارش‌های user_id=4','مجموع مبلغ تمام سفارش‌ها'],
  lesson:'وجود shard key در شرط می‌تواند routing را هدفمند کند؛ aggregate سراسری معمولاً باید چند shard را بخواند.',limit:'سه shard ثابت، modulo ساده و داده کم؛ resharding، skew، تراکنش توزیع‌شده و بهینه‌ساز واقعی در این مدل اجرا نمی‌شوند.',
  run:c=>{
   const data=[{user:1,total:10},{user:2,total:20},{user:3,total:30},{user:4,total:40},{user:4,total:15},{user:5,total:50}];
   const buckets=Array.from({length:3},(_,i)=>data.filter(o=>o.user%3===i));const cols=['Shard','User IDs','Sum'];const rows=buckets.map((bucket,i)=>['S'+i,bucket.map(o=>o.user).join(', '),bucket.reduce((n,o)=>n+o.total,0)]);
   const ids=c===0?[4%3]:[0,1,2],out=[f(c===0?'WHERE user_id=4':'SELECT SUM(total) FROM orders','تقسیم‌بندی اولیه بر اساس modulo.',cols,rows,'0 shards contacted')];let sum=0,count=0;
   for(const i of ids){const matched=buckets[i].filter(o=>c===1||o.user===4);sum+=matched.reduce((n,o)=>n+o.total,0);count+=matched.length;out.push(f('QUERY S'+i,'router فقط shardهای مورد نیاز را می‌خواند.',cols,rows,ids.indexOf(i)+1+' shards contacted',[i]));}
   out.push(f('MERGE results','نتیجهٔ جزئی‌ها در router ترکیب می‌شود.',['Matched rows','Sum'],[[count,sum]],'total='+sum+'; '+ids.length+' shards contacted'));return out;
  }}
};
