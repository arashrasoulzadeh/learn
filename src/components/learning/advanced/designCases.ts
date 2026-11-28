// Deterministic design estimates, not real load tests, protocol implementations or SLAs.
export type Metric={label:string;value:string;amount?:number;max?:number};
export type Policy={name:string;path:string;metrics:Metric[];observation:string};
export type DesignCase={title:string;context:string;control:string;min:number;max:number;step:number;initial:number;unit:string;fault:string;initialFault:boolean;decision:string;diagnose:string;limits:string;evaluate:(n:number,fault:boolean)=>[Policy,Policy]};
const count=(label:string,n:number,max:number):Metric=>({label,value:String(n),amount:n,max});
const text=(label:string,value:string):Metric=>({label,value});
const policy=(name:string,path:string,metrics:Metric[],observation:string):Policy=>({name,path,metrics,observation});
export const designs:Record<string,DesignCase>={
 'reverse-proxy':{
  title:'دروازهٔ فروشگاه زیر فشار',context:'تمام درخواست‌ها از reverse proxy به یک origin می‌رسند. یک‌چهارم پاسخ‌ها ۲۴۰ میلی‌ثانیه و بقیه ۸۰ میلی‌ثانیه طول می‌کشند.',
  control:'تعداد درخواست در یک دسته',min:20,max:100,step:20,initial:40,unit:'request',fault:'origin اتصال را رد کند',initialFault:false,
  decision:'timeout کوتاه منابع را زود آزاد می‌کند، اما درخواست سالمِ کند را هم رد می‌کند. timeout بلندتر به معنای انتظار بیشتر است؛ هیچ‌کدام خرابی origin را تعمیر نمی‌کند.',
  diagnose:'در access log و upstream log کد وضعیت، upstream response time، connect error و timeout را جدا کنید.',
  limits:'همهٔ درخواست‌ها مستقل‌اند؛ proxy سالم است، صف و retry نداریم. در این مدل رد اتصال به origin برابر 502 و عبور از timeout برابر 504 است؛ نگاشت واقعی به تنظیمات proxy بستگی دارد.',
  evaluate:(n,failed)=>{
   const slow=n/4;
   return [100,300].map(timeout=>{
    const bad=failed?n:0,late=failed?0:timeout<240?slow:0,ok=n-bad-late;
    return policy('Timeout '+timeout+' ms','Client → Reverse proxy → Origin',[count('200 OK',ok,n),count('504 Timeout',late,n),count('502 Bad Gateway',bad,n),text('حد انتظار پاسخ',timeout+' ms')],failed?'اتصال upstream برقرار نشد؛ تغییر timeout مشکل را حل نمی‌کند.':late?'درخواست‌های کند پیش از تکمیل قطع می‌شوند.':'پاسخ‌های کند نیز در محدوده زمان مجاز هستند.');
   }) as [Policy,Policy];
  }},
 'load-balancing':{
  title:'توزیع ترافیک بین سرورهای ناهمسان',context:'سرور A در هر ثانیه حداکثر ۶۰ و B حداکثر ۳۰ درخواست را پاسخ می‌دهد. بار را افزایش دهید یا B را از مدار خارج کنید.',
  control:'بار ورودی',min:30,max:120,step:15,initial:90,unit:'req/s',fault:'سرور B ناسالم باشد',initialFault:false,
  decision:'توزیع برابر برای ظرفیت برابر مناسب است. وزن‌دهی متناسب با ظرفیت همراه health check در این مدل اتلاف را کمتر می‌کند؛ افزایش ظرفیت A/B همچنان محدودیت دارد.',
  diagnose:'در داشبورد هر upstream، نرخ درخواست، ظرفیت، خطا و health status را جداگانه اندازه بگیرید.',
  limits:'یک پنجره یک‌ثانیه‌ای، درخواست‌های هم‌هزینه و سقف سخت ظرفیت؛ صف و retry وجود ندارد. سیاست اول static round-robin بدون حذف گره ناسالم است، نه همهٔ پیاده‌سازی‌های round-robin.',
  evaluate:(n,failed)=>[false,true].map(weighted=>{
   const a=weighted?(failed?n:Math.ceil(n*2/3)):Math.ceil(n/2),b=n-a,servedA=Math.min(a,60),servedB=failed?0:Math.min(b,30),ok=servedA+servedB;
   return policy(weighted?'Weighted + health check':'Static round-robin','Client → LB → A / B',[count('درخواست به A',a,n),count('درخواست به B',b,n),count('پاسخ موفق',ok,n),count('رد یا خطا',n-ok,n)],weighted&&failed?'B از routing حذف شد؛ فقط ظرفیت A باقی مانده.':'هر سرور حداکثر تا ظرفیت خود پاسخ می‌دهد.');
  }) as [Policy,Policy]},
 scaling:{
  title:'افزایش ظرفیت یا رفع گلوگاه؟',context:'یک API زیر بار فروش ویژه است. ارتقای یک سرور ظرفیت ۱۵۰ و دو replica ظرفیت مجموع ۲۰۰ درخواست بر ثانیه دارند. دیتابیس مشترک حداکثر ۱۸۰ درخواست را پشتیبانی می‌کند.',
  control:'بار ورودی',min:60,max:240,step:30,initial:180,unit:'req/s',fault:'ظرفیت دیتابیس به ۹۰ کاهش یابد',initialFault:false,
  decision:'افزودن replica ظرفیت API را زیاد می‌کند، اما ظرفیت کل با کندترین جزء محدود می‌شود. قبل از خرید ماشین، bottleneck را پیدا کنید.',
  diagnose:'در تست واقعی CPU، pool wait، latency توزیعی و ظرفیت DB را با بار افزایشی بررسی کنید.',
  limits:'هر درخواست یک واحد ظرفیت API و DB مصرف می‌کند؛ مدل بدون overhead توزیع، صف، retry و cache است. واحد هزینه فرضی است و قیمت سرویس ابری نیست.',
  evaluate:(n,fault)=>[150,200].map((cap,i)=>{
   const db=fault?90:180,served=Math.min(n,cap,db);
   return policy(i===0?'Vertical: 1 × 150':'Horizontal: 2 × 100',i===0?'Client → API → DB':'Client → LB → API A/B → DB',[count('ظرفیت API',cap,240),count('ظرفیت DB',db,240),count('پاسخ موفق / ثانیه',served,n),count('بار پاسخ‌داده‌نشده',n-served,n),text('هزینه نسبی API',i===0?'1.5 units':'2 units')],served===n?'ظرفیت برای این بار کافی است.':db<=cap?'دیتابیس گلوگاه است.':'ظرفیت API گلوگاه است.');
  }) as [Policy,Policy]},
 cdn:{
  title:'انتقال بار از origin به edge',context:'کاربران فایل‌های عمومی یک سایت آموزشی را درخواست می‌کنند. در کش گرم ۸۰٪ درخواست‌ها hit هستند؛ پاسخ edge برابر ۲۰ و origin برابر ۱۵۰ میلی‌ثانیه فرض می‌شود.',
  control:'تعداد درخواست فایل',min:20,max:100,step:20,initial:100,unit:'request',fault:'کش سرد باشد (صفر hit در دسته)',initialFault:false,
  decision:'CDN برای فایل‌های عمومی تکراری بار origin و زمان پاسخ را کم می‌کند. درخواست‌های شخصی و cache key نامناسب می‌توانند خطر نشت داده ایجاد کنند.',
  diagnose:'Cache-Control، cache key، Age، hit ratio و origin request count را برای محتوای عمومی و خصوصی جداگانه بررسی کنید.',
  limits:'دسته مستقل و نسبت hit فرضی ثابت است. miss در این مدل ۱۵۰ میلی‌ثانیه است؛ هزینه اضافه edge، پر شدن تدریجی کش و tail latency محاسبه نمی‌شوند.',
  evaluate:(n,cold)=>[false,true].map(cdn=>{
   const hits=cdn&&!cold?n*0.8:0,origin=n-hits,avg=(hits*20+origin*150)/n;
   return policy(cdn?'CDN edge cache':'Direct origin',cdn?'Client → Edge → Origin on miss':'Client → Origin',[count('Cache hits',hits,n),count('Origin requests',origin,n),text('میانگین زمان فرضی',avg+' ms')],cdn&&cold?'در این دسته همه درخواست‌ها miss هستند.':hits?'بیشتر فایل‌ها بدون تماس با origin پاسخ داده شدند.':'تمام درخواست‌ها به origin رسیدند.');
  }) as [Policy,Policy]},
 'message-queue':{
  title:'جذب جهش بار با صف محدود',context:'در هر یک از سه بازه، تعدادی job وارد می‌شود. worker در هر بازه ظرفیت ۴۰ job دارد؛ در سیاست صف حداکثر ۱۰۰ job می‌تواند منتظر بماند.',
  control:'ورودی در هر بازه',min:20,max:100,step:20,initial:60,unit:'jobs/tick',fault:'worker در بازه دوم از کار بیفتد',initialFault:false,
  decision:'صف فشار لحظه‌ای را جذب می‌کند، اما ظرفیت پردازش را بالا نمی‌برد. backlog و latency افزایش می‌یابند؛ با پر شدن صف باید backpressure داشته باشید.',
  diagnose:'queue depth، oldest message age، consumer throughput، rejected jobs و retry/DLQ را رصد کنید.',
  limits:'سه بازه منطقی؛ ابتدا ورود سپس پردازش تا ظرفیت انجام می‌شود. در سیاست صف، ظرفیت ۱۰۰ شامل jobهای آماده پردازش همان بازه است؛ ACK، دوام و retry واقعی مدل نمی‌شوند.',
  evaluate:(n,outage)=>[false,true].map(buffer=>{
   let done=0,backlog=0,rejected=0;const ticks:string[]=[];
   for(let t=1;t<=3;t++){const cap=outage&&t===2?0:40;if(buffer){const accepted=Math.min(n,100-backlog);rejected+=n-accepted;backlog+=accepted;const work=Math.min(backlog,cap);done+=work;backlog-=work;}else{const work=Math.min(n,cap);done+=work;rejected+=n-work;}ticks.push('t'+t+': '+backlog);}
   return policy(buffer?'Bounded queue + worker':'Direct synchronous worker',buffer?'Producer → Queue → Worker':'Producer → Worker',[count('پردازش شده',done,n*3),count('در صف باقی‌مانده',backlog,n*3),count('رد شده',rejected,n*3),text('Backlog per tick',ticks.join(' | '))],buffer?'پذیرش job به معنای پایان پردازش نیست.':'مازاد ظرفیت بدون صف رد می‌شود.');
  }) as [Policy,Policy]},
 'rate-limiting':{
  title:'سقف درخواست در چند replica',context:'یک کاربر در یک burst به API درخواست می‌دهد. هدف سیاست، حداکثر ۳۰ درخواست مجاز برای کل کاربر در یک بازه است.',
  control:'اندازه burst',min:10,max:100,step:10,initial:80,unit:'request',fault:'ترافیک بین دو replica پخش شود',initialFault:true,
  decision:'محدودکننده محلی سریع و مستقل است، اما ممکن است سقف سراسری را نقض کند. شمارنده مشترک نیازمند هماهنگی اتمیک و سیاست خرابی است.',
  diagnose:'تعداد accepted و 429 را بر اساس کلید کاربر و تمام replicaها جمع بزنید؛ شمارنده هر process به تنهایی کافی نیست.',
  limits:'یک بازه ثابت بدون refill؛ توزیع برابر میان دو replica؛ شمارنده سراسری اتمیک و سالم فرض شده است. این مدل الگوریتم token bucket نیست.',
  evaluate:(n,two)=>[false,true].map(shared=>{
   const a=two?Math.ceil(n/2):n,b=n-a,ok=shared?Math.min(n,30):Math.min(a,30)+Math.min(b,30);
   return policy(shared?'Atomic global counter':'Per-replica counter',shared?'API A/B → Shared counter':'API A / B → Local counters',[count('مجاز',ok,n),count('429 Too Many Requests',n-ok,n),text('عبور از سقف سراسری',String(Math.max(0,ok-30)))],ok>30?'سقف ۳۰ در سطح کل کاربر شکسته شد.':'در این دسته سقف رعایت شده است.');
  }) as [Policy,Policy]},
 'circuit-breaker':{
  title:'قطع زنجیرهٔ شکست',context:'یک API به سرویس پرداخت وابسته است. درخواست‌ها در یک دسته می‌رسند؛ breaker پس از ۳ خطای پیاپی باز می‌شود.',
  control:'تعداد درخواست API',min:5,max:30,step:5,initial:20,unit:'request',fault:'سرویس پرداخت در این دسته خراب باشد',initialFault:true,
  decision:'Circuit breaker تعداد تماس‌های محکوم به شکست را محدود می‌کند، ولی موفقیت درخواست را تضمین نمی‌کند. fallback باید معنای درست کسب‌وکار داشته باشد.',
  diagnose:'نرخ خطای dependency، وضعیت breaker، short-circuit count و زمان timeout را با هم رصد کنید.',
  limits:'درخواست‌ها سریالی‌اند و breaker ابتدا closed است؛ همه پاسخ‌ها یا سالم یا خطا هستند. half-open و cooldown در trace تکمیلی‌اند؛ fallback در این مدل خطای سریع است، نه پرداخت موفق.',
  evaluate:(n,failed)=>[false,true].map(breaker=>{
   let calls=0,errors=0,short=0,ok=0,open=false;
   for(let i=0;i<n;i++){if(open){short++;continue;}calls++;if(failed){errors++;if(breaker&&errors===3)open=true;}else{ok++;errors=0;}}
   return policy(breaker?'Breaker: threshold 3':'No breaker','API → Payment service',[count('تماس با dependency',calls,n),count('موفق',ok,n),count('خطای dependency',errors,n),count('رد سریع',short,n),text('وضعیت نهایی',breaker?(open?'OPEN':'CLOSED'):'No breaker')],open?'بعد از سه خطا، درخواست‌های بعدی بدون تماس بیرونی رد شدند.':'درخواست‌ها به سرویس وابسته رسیدند.');
  }) as [Policy,Policy]},
 'distributed-lock':{
  title:'قفل منقضی‌شده و نویسنده قدیمی',context:'A یک lease پنج‌ثانیه‌ای با token=1 دارد و پیش از نوشتن متوقف می‌شود. در صورت انقضا، B می‌تواند lease تازه با token=2 بگیرد و بنویسد.',
  control:'مدت توقف A',min:1,max:10,step:1,initial:8,unit:'s',fault:'نویسنده B پس از انقضا فعال باشد',initialFault:true,
  decision:'lease به تنهایی مانع نوشتن دیرهنگام A نیست. fencing token باید به صورت اتمیک در خود منبع بررسی شود؛ راه‌اندازی درست سرویس قفل نیز ضروری است.',
  diagnose:'token هر write، زمان انقضا، زمان توقف process و آخرین token پذیرفته‌شده منبع را ثبت کنید.',
  limits:'lease در t=5 منقضی می‌شود. B در صورت فعال بودن در همان زمان می‌نویسد و پیش از بازگشت A در t≥5 جلوتر است. fencing فقط نوشتن با token قدیمی‌تر از token پذیرفته‌شده را رد می‌کند؛ جایگزین همه تضمین‌های lease نیست.',
  evaluate:(n,competitor)=>[false,true].map(fenced=>{
   const b=competitor&&n>=5;let value='initial',lastToken=0;if(b){value='B: fresh';lastToken=2;}
   const accepted=!fenced||1>=lastToken;if(accepted){value='A: old';lastToken=Math.max(lastToken,1);}
   return policy(fenced?'Lease + fencing at storage':'Lease only','Writer A/B → Storage',[text('B موفق به نوشتن شد',b?'Yes':'No'),text('نوشتن دیرهنگام A',accepted?'Accepted':'Rejected'),text('مقدار نهایی',value),text('آخرین token پذیرفته‌شده',String(lastToken))],b&&accepted?'نوشتن قدیمی A نتیجه تازه B را بازنویسی کرد.':b?'منبع نوشتن با token=1 را پس از token=2 رد کرد.':'رقیب تازه‌ای ننوشته است؛ fencing به تنهایی انقضای lease را تشخیص نمی‌دهد.');
  }) as [Policy,Policy]},
 'cap-theorem':{
  title:'تصمیم محصول هنگام قطع ارتباط',context:'A مقدار x=1 را ثبت و ACK کرده است. سپس چند خواننده از B درخواست می‌کنند. در حالت partition، B هنوز x=0 دارد.',
  control:'تعداد خواندن از B پس از ACK',min:1,max:10,step:1,initial:5,unit:'reads',fault:'ارتباط A و B قطع باشد',initialFault:true,
  decision:'در partition، پاسخ موفق از گره جداشده می‌تواند linearizability را نقض کند؛ رد درخواست به معنی نقض availability در تعریف CAP است. تصمیم ممکن است برای عملیات مختلف متفاوت باشد.',
  diagnose:'history عملیات با زمان ACK، مقدار read و failure را ثبت کنید؛ درصد uptime به تنهایی معیار availability در CAP نیست.',
  limits:'A تنها نویسنده مجاز مدل است؛ پس از قطع ارتباط B از write کامل‌شده خبر ندارد. حالت سالم فرض می‌کند B پیش از خواندن به‌روز شده است. این یک execution نمونه است، نه اثبات کامل CAP.',
  evaluate:(n,partition)=>[false,true].map(serve=>{
   const rejected=partition&&!serve?n:0,stale=partition&&serve?n:0,fresh=partition?0:n;
   return policy(serve?'Serve local value (AP behavior)':'Reject uncertain read (CP behavior)','Client → Replica B | A',[count('خواندن تازه',fresh,n),count('خواندن کهنه',stale,n),count('رد شده',rejected,n),text('مقدار پاسخ',rejected?'Unavailable':stale?'x=0':'x=1')],stale?'خواندن پس از write کامل‌شده مقدار قدیمی داد.':rejected?'پاسخ موفق برای گره سالم تضمین نشد.':'هر خواننده مقدار تازه را دید.');
  }) as [Policy,Policy]},
 raft:{
  title:'اکثریت برای ثبت در Raft',context:'دو کلاستر با ۳ و ۵ عضو رأی‌دهنده داریم. تعدادی follower از دسترس خارج می‌شوند. اگر رهبر هم قطع شود، امکان تشکیل اکثریت را بررسی کنید.',
  control:'تعداد followerهای خارج از دسترس',min:0,max:2,step:1,initial:1,unit:'nodes',fault:'رهبر نیز خارج از دسترس باشد',initialFault:false,
  decision:'اکثریت از تعداد کل اعضای رأی‌دهنده محاسبه می‌شود، نه تعداد اعضای باقی‌مانده. کلاستر پنج‌عضوی خرابی دو عضو را تحمل می‌کند، اما replication و هزینه عملیاتی بیشتر دارد.',
  diagnose:'term، leader، matchIndex، commitIndex و تعداد replicaهای قابل دسترس را بررسی کنید؛ صرف زنده بودن یک گره به معنی امکان commit نیست.',
  limits:'عضویت ثابت، اعضای باقیمانده متصل به هم و یک entry تازه در term جاری فرض شده‌اند. وجود اکثریت شرط لازم است؛ انتخاب رهبر واجد شرایط و replication موفق نیز لازم‌اند. این مدل الگوریتم کامل Raft نیست.',
  evaluate:(n,leaderLost)=>[3,5].map(total=>{
   const unavailable=n+(leaderLost?1:0),live=total-unavailable,quorum=Math.floor(total/2)+1,possible=live>=quorum;
   return policy(total+' voting members','Client → Leader → Followers',[count('گره در دسترس',live,total),count('گره خارج از دسترس',unavailable,total),text('اکثریت لازم',String(quorum)),text('امکان اکثریت',possible?'Yes':'No'),text('ثبت entry تازه',!possible?'Blocked':leaderLost?'Election required':'Possible after replication')],!possible?'اکثریت نداریم؛ write جدید نباید تأیید شود.':leaderLost?'اکثریت موجود است؛ ابتدا رهبر واجد شرایط باید انتخاب شود.':'با replication موفق روی اکثریت، entry تازه می‌تواند commit شود.');
  }) as [Policy,Policy]}
};
