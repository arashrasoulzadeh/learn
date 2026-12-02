export type NetworkExperiment = {title:string;intro:string;labels:string[];inputs:number[];min?:number[];max:number[];unit:string;cases:[string,string];formula:string;diagnostic:string};
export const networkExperiments:Record<string,NetworkExperiment>={
  "http-request": {
    "title": "هزینهٔ اتصال سرد و گرم",
    "intro": "در این مدل آموزشی زمان هر فاز را جمع می‌کنیم. DNS، اتصال TCP و دست‌دهی TLS در یک مسیر سرد ترتیبی‌اند؛ مسیر گرم اتصال موجود را دوباره استفاده می‌کند. در مرورگر واقعی هم‌پوشانی، کش و پروتکل متفاوت ممکن است نتیجه را تغییر دهد.",
    "labels": [
      "DNS (ms)",
      "TCP (ms)",
      "TLS (ms)",
      "انتظار پاسخ (ms)"
    ],
    "inputs": [
      30,
      40,
      40,
      120
    ],
    "max": [
      200,
      200,
      200,
      500
    ],
    "unit": "ms",
    "cases": [
      "اتصال سرد",
      "اتصال گرم"
    ],
    "formula": "cold = dns + tcp + tls + wait; warm = wait",
    "diagnostic": "در Network مرورگر Timing را مقایسه کنید. TTFB شامل عوامل مختلف است؛ بالا بودن آن به‌تنهایی دلیل کندی DB نیست."
  },
  "dns": {
    "title": "محاسبهٔ عمر کش DNS",
    "intro": "resolver در این مدل پاسخ مثبت را تا TTL نگه می‌دارد. تغییر رکورد در authoritative به معنی پاک شدن فوری کش دیگر resolverها نیست. مدل سادهٔ یک رکورد است و serve-stale و prefetch را لحاظ نمی‌کند.",
    "labels": [
      "TTL اولیه (s)",
      "زمان گذشته (s)"
    ],
    "inputs": [
      120,
      45
    ],
    "max": [
      600,
      600
    ],
    "unit": "s",
    "cases": [
      "TTL باقی‌مانده",
      "زمان سپری‌شده پس از انقضا"
    ],
    "formula": "remaining = max(0, ttl - elapsed); overdue = max(0, elapsed - ttl)",
    "diagnostic": "رکورد A و AAAA آدرس و CNAME نام دیگری را نشان می‌دهد. برای تشخیص دادهٔ کهنه TTL و پاسخ resolver و authoritative را مقایسه کنید."
  },
  "ip-port": {
    "title": "زیرشبکه و ظرفیت آدرس IPv4",
    "intro": "طول prefix تعداد بیت‌های شبکه را مشخص می‌کند. این مدل زیرشبکهٔ معمول IPv4 با prefix از 16 تا 30 را حساب می‌کند؛ /31 و /32 قواعد ویژه دارند. تعداد آدرس قابل استفاده با رزروهای ارائه‌دهندهٔ ابری ممکن است کمتر باشد.",
    "labels": [
      "Prefix length"
    ],
    "inputs": [
      24
    ],
    "min": [
      16
    ],
    "max": [
      30
    ],
    "unit": "addresses",
    "cases": [
      "کل آدرس‌ها",
      "آدرس میزبان معمول"
    ],
    "formula": "total = 2 ** (32 - prefix); usable = total - 2",
    "diagnostic": "دو اتصال به پورت یکسان سرور ممکن است پورت مبدأ متفاوت داشته باشند؛ NAT نیز می‌تواند نشانی و پورت مبدأ را تغییر دهد."
  },
  "tcp": {
    "title": "شمارهٔ توالی و ACK تجمعی",
    "intro": "در این مدل یک جریان TCP برقرار است و همهٔ بایت‌های یک قطعه به ترتیب می‌رسند. SYN و FIN در محاسبه نیستند و wraparound شمارهٔ 32 بیتی را لحاظ نمی‌کنیم. ACK پذیرش بایت‌ها در لایهٔ انتقال است، نه موفقیت منطق برنامه.",
    "labels": [
      "اولین شمارهٔ توالی",
      "تعداد بایت‌ها"
    ],
    "inputs": [
      1000,
      120
    ],
    "min": [
      0,
      1
    ],
    "max": [
      10000,
      1500
    ],
    "unit": "",
    "cases": [
      "آخرین شمارهٔ بایت",
      "ACK بعدی"
    ],
    "formula": "last = seq + bytes - 1; ack = seq + bytes",
    "diagnostic": "پنجرهٔ دریافت ظرفیت گیرنده و پنجرهٔ ازدحام ظرفیت برآوردی مسیر را محدود می‌کنند؛ هر دو با ACK تفاوت دارند."
  },
  "udp": {
    "title": "نرخ دریافت دیتاگرام‌ها",
    "intro": "در این مدل N دیتاگرام ارسال شده و L دیتاگرام گم شده‌اند. عدد از دست‌رفته را حداکثر برابر N می‌گیریم؛ این مدل ترتیب، jitter و تکرار را حساب نمی‌کند. UDP خودش ارسال مجدد تضمین‌شده ندارد.",
    "labels": [
      "تعداد ارسال",
      "تعداد ازدست‌رفته"
    ],
    "inputs": [
      100,
      5
    ],
    "min": [
      1,
      0
    ],
    "max": [
      1000,
      1000
    ],
    "unit": "%",
    "cases": [
      "نرخ دریافت",
      "نرخ افت"
    ],
    "formula": "loss = min(sent, lost) / sent * 100; received = 100 - loss",
    "diagnostic": "در پخش زنده مهلت پخش و زمان رسیدن مهم است؛ افت کم لزوماً به معنی کیفیت خوب نیست. برنامه باید jitter buffer و سیاست دادهٔ دیررس را تعیین کند."
  },
  "tls-https": {
    "title": "اعتبارسنجی هویت سرور",
    "intro": "دو شرط سادهٔ اعتبارسنجی را جداگانه بررسی کنید: زنجیرهٔ اعتماد و تطابق هویت سرویس. این نمایش یک مدل منطقی است، نه پیاده‌سازی TLS؛ تاریخ، محدودیت‌های گواهی و سیاست‌های دیگر نیز در اعتبارسنجی واقعی دخیل‌اند.",
    "labels": [
      "زنجیرهٔ اعتماد معتبر (0/1)",
      "هویت سرویس مطابق (0/1)"
    ],
    "inputs": [
      1,
      1
    ],
    "max": [
      1,
      1
    ],
    "unit": "",
    "cases": [
      "بررسی اعتماد",
      "بررسی هویت"
    ],
    "formula": "acceptable = trusted && matches",
    "diagnostic": "در خطای گواهی، نام سرویس درخواستی، زنجیره و تاریخ را بررسی کنید. رمزنگاری بدون هویت معتبر کافی نیست؛ هشدار را دور نزنید."
  },
  "http-methods": {
    "title": "تلاش دوباره و اثر عملیات",
    "intro": "یک مدل سادهٔ شمارش اثر عملیات: GET منبع را تغییر نمی‌دهد، PUT مقدار هدف را تنظیم می‌کند و POST نمونهٔ تازه می‌سازد. POST با قرارداد idempotency key می‌تواند اثر تکراری را حذف کند. هزینهٔ لاگ و پاسخ‌های متفاوت را در مدل نمی‌شماریم.",
    "labels": [
      "تعداد درخواست یکسان",
      "حالت عملیات (0=GET, 1=PUT, 2=POST, 3=POST + key)"
    ],
    "inputs": [
      3,
      2
    ],
    "min": [
      1,
      0
    ],
    "max": [
      10,
      3
    ],
    "unit": "",
    "cases": [
      "تعداد تغییر حالت منطقی",
      "تعداد درخواست"
    ],
    "formula": "changes = mode === 0 ? 0 : mode === 2 ? attempts : 1",
    "diagnostic": "در retry بعد از timeout ممکن است عملیات اول موفق شده باشد. key باید سمت سرور با اثر عملیات هماهنگ و اتمیک ثبت شود."
  },
  "http-status-codes": {
    "title": "تفکیک خانواده‌های کد وضعیت",
    "intro": "عدد سه‌رقمی وضعیت را وارد کنید. خانوادهٔ کد به تفسیر اولیه کمک می‌کند، اما معنای کد مشخص، سرآیند و قرارداد سرویس را نیز باید خواند. عدد ممکن است در IANA ثبت نشده باشد.",
    "labels": [
      "HTTP status"
    ],
    "inputs": [
      429
    ],
    "min": [
      100
    ],
    "max": [
      599
    ],
    "unit": "",
    "cases": [
      "خانوادهٔ وضعیت",
      "نمونهٔ کد"
    ],
    "formula": "class = floor(status / 100)",
    "diagnostic": "401 به اعتبار احراز هویت، 403 به امتناع و 429 به محدودیت نرخ مربوط است؛ برای 429، Retry-After را در صورت وجود بررسی کنید."
  },
  "cookies-sessions": {
    "title": "اعتبار کوکی و نشست سرور",
    "intro": "در مدل نشست سروری، کوکی معتبر از نظر عمر مرورگر فقط شناسه‌ای برای جست‌وجوی نشست است. اگر نشست باطل شده باشد، ارسال شناسه اجازهٔ دسترسی ایجاد نمی‌کند. فرض می‌کنیم قواعد دامنه، مسیر و SameSite اجازهٔ ارسال می‌دهند.",
    "labels": [
      "کوکی قابل ارسال (0/1)",
      "نشست سرور معتبر (0/1)"
    ],
    "inputs": [
      1,
      1
    ],
    "max": [
      1,
      1
    ],
    "unit": "",
    "cases": [
      "شناسه ارسال می‌شود",
      "نشست پذیرفته می‌شود"
    ],
    "formula": "accepted = cookie && session",
    "diagnostic": "Secure ارسال را محدود می‌کند، HttpOnly دسترسی اسکریپت را محدود می‌کند و SameSite در قواعد ارسال بین سایت‌ها دخیل است؛ هیچ‌کدام به تنهایی جایگزین مجوز سرور نیست."
  },
  "websocket": {
    "title": "رشد صف پیام و backpressure",
    "intro": "در یک مدل جریان ثابت، فرستنده در هر ثانیه P پیام تولید می‌کند و مصرف‌کننده C پیام پردازش می‌کند. صف اولیه صفر است. ظرفیت بافر، تغییر نرخ، افت و زمان‌بندی دقیق شبکه را لحاظ نمی‌کنیم.",
    "labels": [
      "تولید پیام در ثانیه",
      "مصرف پیام در ثانیه",
      "مدت (s)"
    ],
    "inputs": [
      120,
      80,
      10
    ],
    "max": [
      500,
      500,
      60
    ],
    "unit": "messages",
    "cases": [
      "پیام‌های تولیدشده",
      "پیام‌های باقی‌مانده"
    ],
    "formula": "produced = p * t; backlog = max(0, (p - c) * t)",
    "diagnostic": "اگر تولید از مصرف بیشتر باشد صف رشد می‌کند. محدودیت صف، سیاست حذف یا کاهش نرخ و بازیابی بر اساس شناسهٔ پیام را طراحی کنید."
  }
};
export function evaluateNetworkExperiment(slug:string,v:readonly number[]):[number,number]{
  const [a,b,c]=v;
  const model=networkExperiments[slug];
  if(!model||v.length!==model.inputs.length||v.some((n,i)=>!Number.isInteger(n)||n<(model.min?.[i]??0)||n>model.max[i]))throw new Error('Invalid experiment input: '+slug);
  switch(slug){
    case 'http-request': return [a+b+c+v[3],v[3]];
    case 'dns': return [Math.max(0,a-b),Math.max(0,b-a)];
    case 'ip-port': return [2**(32-a),2**(32-a)-2];
    case 'tcp': return [a+b-1,a+b];
    case 'udp': {const loss=Math.min(a,b)/a*100;return [100-loss,loss];}
    case 'tls-https':return [a,b];
    case 'http-methods':return [b===0?0:b===2?a:1,a];
    case 'http-status-codes':return [Math.floor(a/100),a];
    case 'cookies-sessions':return [a,a&&b?1:0];
    case 'websocket':return [a*c,Math.max(0,(a-b)*c)];
    default:throw new Error('Unknown network experiment: '+slug);
  }
}
export function networkInterpretation(slug:string,v:readonly number[]):string{
  const [a,b]=v;
  if(slug==='tls-https')return a&&b?'هر دو شرط مدل برقرار است؛ بررسی‌های دیگر TLS همچنان لازم‌اند.':'حداقل یکی از شرط‌های اعتبارسنجی مدل برقرار نیست؛ اتصال را معتبر ندانید.';
  if(slug==='http-status-codes')return (['اطلاعاتی','موفقیت','تغییر مسیر','خطای کلاینت','خطای سرور'][Math.floor(a/100)-1]+'؛ معنای کد مشخص را نیز بررسی کنید.');
  if(slug==='udp'&&b>a)return 'تعداد ازدست‌رفته در مدل به تعداد ارسال محدود شد.';
  if(slug==='http-methods')return ['GET: خواندن','PUT: تنظیم حالت هدف از یک حالت اولیهٔ متفاوت','POST: ایجاد مستقل','POST + key: یک اثر در مدل قرارداد سمت سرور'][b];
  return '';
}
