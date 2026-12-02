/** Deterministic teaching models, not database engines or benchmarks. */
export type Input = { label: string; options: readonly number[]; initial: number };
export type Model = { title: string; assumptions: string; inputs: readonly Input[]; outputs: readonly [string, string]; explain: string; calculate: (v: readonly number[]) => readonly [number, number] };
const input = (label: string, options: readonly number[], initial: number): Input => ({label,options,initial});
export const databaseStudyModels: Record<string, Model> = {
  'sql-nosql': {
    title: 'هزینهٔ تکرار داده در مدل سندی',
    assumptions: 'مدل ساده: اطلاعات جاری مشتری در یک رکورد رابطه‌ای یا در هر سند سفارش کپی شده است. فقط تعداد رکوردهای نوشته‌شده برای تغییر نام را می‌شماریم؛ هزینهٔ خواندن، ایندکس و تراکنش در نظر گرفته نشده است. قیمت تاریخی سفارش نباید با این تغییر بازنویسی شود.',
    inputs: [input('تعداد سفارش‌های مشتری', [1,10,100,1000],100)],
    outputs: ['نوشتن در مدل نرمال','نوشتن در اسناد دارای کپی'],
    explain: 'تکرار داده ممکن است خواندن را ساده کند، اما تغییر دادهٔ جاری به هماهنگی چند نسخه نیاز دارد. snapshot تاریخی هدف متفاوتی دارد.',
    calculate: ([orders]) => [1,orders]
  },
  'database-index': {
    title: 'انتخاب‌پذیری و هزینهٔ خواندن صفحات',
    assumptions: 'مدل فرضی: هر صفحهٔ جدول 100 ردیف دارد، ایندکس برای هر ردیف مطابق یک دسترسی تصادفی و سه دسترسی ابتدایی دارد، هزینهٔ هر دسترسی تصادفی چهار برابر صفحهٔ ترتیبی است. کش، هم‌پوشانی صفحات و پوشش ایندکس حذف شده‌اند؛ این EXPLAIN واقعی نیست.',
    inputs: [input('تعداد ردیف‌ها',[10000,100000,1000000],100000),input('درصد ردیف مطابق',[0.01,0.1,1,10,50],1)],
    outputs: ['هزینهٔ فرضی scan','هزینهٔ فرضی index lookup'],
    explain: 'در این مدل ایندکس غیرپوششی برای انتخاب‌پذیری پایین (تعداد زیادی ردیف مطابق) ممکن است گران‌تر شود. برنامهٔ اجرا و صفحات خوانده‌شده را در موتور واقعی اندازه بگیرید.',
    calculate: ([rows,pct]) => [Math.ceil(rows/100),4*(3+Math.ceil(rows*pct/100))]
  },
  'b-tree': {
    title: 'اثر fanout بر عمق جست‌وجو',
    assumptions: 'درخت آموزشی B+ با ظرفیت 100 کلید در هر برگ و fanout ثابت در گره‌های داخلی؛ صفحات تا حد امکان پُر می‌شوند. ارتفاع شامل برگ و ریشه است. اشغال ناقص، split و کش در مدل نیستند.',
    inputs: [input('تعداد کلیدها',[100,10000,1000000,100000000],1000000),input('fanout داخلی',[4,16,64,256],64)],
    outputs: ['تعداد برگ‌ها','صفحات مسیر در مدل پُر'],
    explain: 'fanout بزرگ‌تر ممکن است تعداد صفحات مسیر را کم کند، اما ظرفیت واقعی به اندازهٔ کلید، صفحه و سیاست موتور وابسته است.',
    calculate: ([keys,fanout]) => {const leaves=Math.ceil(keys/100);let height=1,n=leaves;while(n>1){n=Math.ceil(n/fanout);height++;}return [leaves,height];}
  },
  'transactions-acid': {
    title: 'مقایسهٔ برداشت هم‌زمان با شرط اتمیک',
    assumptions: 'دو برداشت برابر از یک حساب با موجودی اولیه. مدل ناامن: هر دو موجودی اولیه را می‌خوانند و سپس هر برداشت مجاز را جداگانه اعمال می‌کنند. مدل شرط اتمیک: هر برداشت فقط اگر موجودی فعلی کافی باشد انجام می‌شود. مدل دوم به اجرای اتمیک شرط و نوشتن نیاز دارد.',
    inputs: [input('موجودی اولیه',[50,100,150,200],100),input('مبلغ هر برداشت',[25,50,75,100,150],75)],
    outputs: ['موجودی با بررسی کهنه','موجودی با شرط اتمیک'],
    explain: 'وجود transaction به تنهایی invariant موجودی را تضمین نمی‌کند. سطح جداسازی، constraint یا شرط اتمیک و نتیجهٔ عملیات را بررسی کنید.',
    calculate: ([balance,amount]) => {const unsafe=balance>=amount?balance-2*amount:balance;let safe=balance;for(let i=0;i<2;i++)if(safe>=amount)safe-=amount;return [unsafe,safe];}
  },
  'database-locking': {
    title: 'چرخهٔ انتظار در قفل دو منبع',
    assumptions: 'A قفل X را دارد. B در حالت ترتیب معکوس ابتدا Y را قفل کرده است؛ هر دو قفل دوم را می‌خواهند. در ترتیب یکسان B ابتدا برای X منتظر می‌ماند و قفل Y را نگه نمی‌دارد. فقط این دو تراکنش و دو قفل بررسی می‌شوند.',
    inputs: [input('ترتیب قفل B (0=یکسان، 1=معکوس)',[0,1],1)],
    outputs: ['تعداد یال‌های انتظار','چرخه وجود دارد (0/1)'],
    explain: 'ترتیب ثابت قفل‌ها چرخهٔ این سناریو را حذف می‌کند، اما همهٔ انواع انتظار یا deadlock در سیستم واقعی را به تنهایی حل نمی‌کند.',
    calculate: ([reverse]) => reverse===1?[2,1]:[1,0]
  },
  'connection-pooling': {
    title: 'بودجهٔ اتصال در زمان استقرار',
    assumptions: 'هر نمونه می‌تواند تا سقف pool اتصال داشته باشد. برای عملیات و مدیریت از سقف DB ذخیره کنار می‌گذاریم. تعداد نمونه شامل هم‌پوشانی deploy است. ظرفیت اتصال معادل throughput query نیست.',
    inputs: [input('حداکثر تعداد نمونه',[2,5,10,20],10),input('سقف pool هر نمونه',[5,10,20,30],20),input('بودجهٔ DB پس از ذخیره',[50,100,150,250],150)],
    outputs: ['سقف نظری اتصال‌ها','حداکثر pool برابر در بودجه'],
    explain: 'اگر حاصل‌ضرب تعداد نمونه و pool از بودجه بیشتر است، اندازهٔ pool را کاهش دهید و زمان انتظار و ظرفیت DB را مستقل اندازه بگیرید.',
    calculate: ([instances,pool,budget]) => [instances*pool,Math.floor(budget/instances)]
  },
  'replication': {
    title: 'رشد backlog همانندسازی',
    assumptions: 'نرخ تولید و اعمال log ثابت‌اند؛ backlog اولیه مشخص است. تعداد تغییرهای اعمال‌نشده نمی‌تواند منفی باشد. این مقدار شاخص سادهٔ عقب‌ماندگی است و معادل دقیق زمان lag یا RPO نیست.',
    inputs: [input('backlog اولیه',[0,100,500],100),input('نرخ تولید تغییر/ثانیه',[10,50,100],100),input('نرخ اعمال تغییر/ثانیه',[10,50,100,200],50),input('مدت ثانیه',[1,10,60],10)],
    outputs: ['backlog نهایی','تعداد تغییرهای اعمال‌شده'],
    explain: 'سلامت replica به معنی تازگی نیست؛ موقعیت log و زمان replay را بررسی کنید. برای read-your-writes موقعیت commit لازم را enforce کنید.',
    calculate: ([initial,produce,apply,seconds]) => {const total=initial+produce*seconds,applied=Math.min(total,apply*seconds);return [total-applied,applied];}
  },
  'sharding': {
    title: 'اثر مشتری داغ بر توزیع بار',
    assumptions: 'تعداد shard ثابت است. درصد مشخصی از بار متعلق به یک مشتری است که روی یک shard قرار دارد. باقی بار کاملاً یکنواخت توزیع می‌شود. این مدل فرضی، skew کلید و هزینهٔ resharding را ساده می‌کند.',
    inputs: [input('تعداد shard',[2,4,8,16],4),input('درصد بار مشتری داغ',[0,10,50,90],50),input('کل درخواست/ثانیه',[100,1000,10000],1000)],
    outputs: ['بار shard داغ','بار هر shard دیگر'],
    explain: 'افزودن shard الزاماً مشکل یک کلید داغ را حل نمی‌کند؛ زیرکلید، الگوی query و هزینهٔ عملیات بین shardها مهم‌اند.',
    calculate: ([shards,pct,total]) => {const hot=total*pct/100,rest=(total-hot)/shards;return [hot+rest,rest];}
  },
  'caching': {
    title: 'hit ratio و بار منبع',
    assumptions: 'نرخ درخواست و نسبت hit ثابت است؛ هر miss یک query به منبع می‌فرستد و هر hit هیچ query ندارد. warmup، stampede، invalidation و خطا لحاظ نشده‌اند.',
    inputs: [input('درخواست/ثانیه',[100,1000,10000],1000),input('درصد hit',[0,50,90,95,99],90)],
    outputs: ['درخواست پاسخ‌داده‌شده از کش','query منبع در ثانیه'],
    explain: 'hit ratio بالا لزوماً latency یا تازگی مطلوب را تضمین نمی‌کند. توزیع کلیدها و هزینهٔ miss را اندازه بگیرید.',
    calculate: ([rate,pct]) => [rate*pct/100,rate*(100-pct)/100]
  },
  'cache-invalidation': {
    title: 'بار بازسازی کلید منقضی‌شده',
    assumptions: 'تمام درخواست‌ها برای یک کلید در یک بازهٔ هم‌زمان miss می‌شوند. حالت مستقل برای هر miss یک query دارد؛ single-flight ایده‌آل یک query مشترک دارد و سایر درخواست‌ها منتظر می‌مانند. شکست و timeout لحاظ نشده‌اند.',
    inputs: [input('درخواست هم‌زمان',[1,10,100,1000],100)],
    outputs: ['query مستقل','query با single-flight موفق'],
    explain: 'single-flight به تنهایی تازگی را تضمین نمی‌کند؛ نسخه، timeout، شکست مالک، سقف صف و رفتار میان نمونه‌ها را مشخص کنید.',
    calculate: ([requests]) => [requests,1]
  }
};
export function evaluateDatabaseStudyModel(slug: string, values: readonly number[]): readonly [number,number] {
  const model = Object.prototype.hasOwnProperty.call(databaseStudyModels,slug) ? databaseStudyModels[slug] : undefined;
  if(!model || values.length!==model.inputs.length || values.some((value,i)=>!model.inputs[i].options.includes(value))) throw new Error('Invalid database study model input: '+slug);
  const results=model.calculate(values);
  if(results.length!==2 || results.some(value=>!Number.isFinite(value))) throw new Error('Invalid database study result: '+slug);
  return results;
}
