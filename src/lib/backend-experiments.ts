export type DecisionControl=readonly [label:string,options:readonly string[],initial:string];
export type DecisionExperiment={title:string;intro:string;controls:readonly DecisionControl[];results:readonly [string,string];diagnostic:string};
export const backendExperiments:Record<string,DecisionExperiment>={
  "process-thread": {
    "title": "برآورد ظرفیت کارهای CPU و I/O",
    "intro": "در مدل ساده هر کار یک بخش CPU و یک انتظار I/O مستقل دارد. worker در مدت انتظار اشغال می‌ماند؛ هسته‌ها می‌توانند کار CPU را موازی اجرا کنند. مدل سقف ایده‌آل است، نه benchmark یا تضمین زمان پاسخ.",
    "controls": [
      [
        "تعداد worker",
        [
          "1",
          "2",
          "4",
          "8",
          "16"
        ],
        "4"
      ],
      [
        "هستهٔ قابل استفاده",
        [
          "1",
          "2",
          "4",
          "8"
        ],
        "2"
      ],
      [
        "زمان CPU هر کار (ms)",
        [
          "5",
          "10",
          "20",
          "50"
        ],
        "10"
      ],
      [
        "انتظار I/O هر کار (ms)",
        [
          "0",
          "10",
          "40",
          "90"
        ],
        "40"
      ]
    ],
    "results": [
      "سقف worker (کار/ثانیه)",
      "سقف ایده‌آل کل (کار/ثانیه)"
    ],
    "diagnostic": "افزایش worker پس از اشباع CPU الزاماً throughput را بالا نمی‌برد. زمان صف، context switching، محدودیت runtime و ظرفیت وابستگی‌ها را جدا اندازه بگیرید."
  },
  "stack-heap": {
    "title": "بودجهٔ حافظهٔ cache و عمر اشیا",
    "intro": "هر درخواست یک شیء هم‌اندازه تولید می‌کند. در حالت نگهداری محدود تنها آخرین N شیء از راه cache قابل دسترسی باقی می‌مانند. فرض می‌کنیم ارجاع دیگری وجود ندارد؛ GC واقعی زمان و سربار جداگانه دارد.",
    "controls": [
      [
        "تعداد درخواست",
        [
          "100",
          "1000",
          "10000"
        ],
        "1000"
      ],
      [
        "حجم تقریبی هر شیء (KiB)",
        [
          "1",
          "8",
          "64"
        ],
        "8"
      ],
      [
        "حداکثر تعداد اشیای cache",
        [
          "10",
          "100",
          "1000",
          "unbounded"
        ],
        "100"
      ]
    ],
    "results": [
      "اشیای باقی‌مانده در دسترس",
      "حجم تقریبی داده (KiB)"
    ],
    "diagnostic": "حذف ارجاع از cache شیء را در صورت نبود مسیر دیگر واجد شرایط بازیابی می‌کند؛ کاهش فوری RSS یا اجرای فوری GC تضمین نیست."
  },
  "event-loop": {
    "title": "تاخیر timer زیر بار synchronous",
    "intro": "در مدل مرورگر در زمان صفر یک timer ثبت می‌شود. کار synchronous و سپس یک دستهٔ microtask روی همان نخ اجرا می‌شوند. فرض می‌کنیم کار دیگری نیست؛ زمان نتیجه فقط کران پایین اجرای callback است.",
    "controls": [
      [
        "مهلت timer (ms)",
        [
          "0",
          "10",
          "50",
          "100"
        ],
        "10"
      ],
      [
        "زمان کار synchronous (ms)",
        [
          "0",
          "20",
          "100",
          "500"
        ],
        "100"
      ],
      [
        "زمان microtaskها (ms)",
        [
          "0",
          "10",
          "40",
          "100"
        ],
        "40"
      ]
    ],
    "results": [
      "اولین زمان ممکن callback (ms)",
      "تاخیر اضافه نسبت به مهلت (ms)"
    ],
    "diagnostic": "setTimeout زمان دقیق اجرا را تضمین نمی‌کند. clamp، scheduling مرورگر، rendering و کارهای دیگر می‌توانند تاخیر را بیشتر کنند."
  },
  "async-await": {
    "title": "هم‌زمانی محدود در I/O",
    "intro": "چند کار مستقل و هم‌اندازه داریم. یک صف ساده در هر موج حداکثر به تعداد worker کار آغاز می‌کند و پیش از موج بعدی منتظر پایان آن‌ها می‌ماند. زمان شروع، خطا و سربار صفر فرض شده‌اند.",
    "controls": [
      [
        "تعداد کارها",
        [
          "1",
          "4",
          "10",
          "20"
        ],
        "10"
      ],
      [
        "سقف هم‌زمانی",
        [
          "1",
          "2",
          "4",
          "8"
        ],
        "2"
      ],
      [
        "مدت هر کار (ms)",
        [
          "50",
          "100",
          "200",
          "500"
        ],
        "100"
      ]
    ],
    "results": [
      "تعداد موج‌های لازم",
      "زمان پایان مدل (ms)"
    ],
    "diagnostic": "Promise.all به تنهایی سقف هم‌زمانی یا لغو عملیات دیگر را فراهم نمی‌کند. انتخاب سقف باید با ظرفیت سرویس و backpressure متناسب باشد."
  },
  "middleware": {
    "title": "کنترل دسترسی پیش از تغییر حالت",
    "intro": "این pipeline آموزشی ابتدا دو مرحلهٔ احراز هویت و handler را طبق ترتیب انتخابی اجرا می‌کند. handler یک تغییر برگشت‌ناپذیر آزمایشی دارد. پاسخ رد دیرهنگام اثر انجام‌شده را خودکار برنمی‌گرداند.",
    "controls": [
      [
        "ترتیب مراحل",
        [
          "auth-first",
          "handler-first"
        ],
        "auth-first"
      ],
      [
        "اعتبار نشست",
        [
          "valid",
          "invalid"
        ],
        "invalid"
      ]
    ],
    "results": [
      "پاسخ نهایی مدل",
      "تعداد تغییر حالت"
    ],
    "diagnostic": "حتی اگر پاسخ نهایی 401 باشد، ترتیب اشتباه ممکن است تغییر غیرمجاز ایجاد کرده باشد. علاوه بر status، عدم اثر را در تست بررسی کنید."
  },
  "api-routing": {
    "title": "اولویت route ثابت و پارامتری",
    "intro": "در router ساده، مسیرهای /products/latest و /products/:id با ترتیب ثبت بررسی می‌شوند. اولین path منطبق انتخاب می‌شود؛ هر دو فقط GET دارند. این رفتار مدل است و قواعد frameworkها یکسان نیست.",
    "controls": [
      [
        "ترتیب ثبت",
        [
          "static-first",
          "parameter-first"
        ],
        "parameter-first"
      ],
      [
        "محدودیت پارامتر",
        [
          "any",
          "numeric"
        ],
        "any"
      ],
      [
        "درخواست",
        [
          "GET latest",
          "GET 42",
          "GET unknown",
          "DELETE latest"
        ],
        "GET latest"
      ]
    ],
    "results": [
      "status مدل",
      "handler یا علت عدم اجرا"
    ],
    "diagnostic": "مسیر ثابت و مسیر پارامتری را با ورودی‌های هم‌پوشان، شناسهٔ نامعتبر و متد نامجاز تست کنید. در 405 مدل واقعی باید Allow نیز ارائه کند."
  },
  "rest-api": {
    "title": "Pagination هنگام ورود رکورد تازه",
    "intro": "در صفحهٔ اول فهرست سفارش‌ها بر اساس شناسهٔ یکتای نزولی مرتب است (20 تا 1). سپس رکوردهای جدید با شناسهٔ بزرگ‌تر اضافه می‌شوند. صفحهٔ دوم با offset ثابت یا cursor آخرین شناسهٔ قبلی خوانده می‌شود؛ حذف و به‌روزرسانی در مدل نیست.",
    "controls": [
      [
        "اندازهٔ صفحه",
        [
          "3",
          "5",
          "10"
        ],
        "5"
      ],
      [
        "رکورد جدید پیش از صفحهٔ دوم",
        [
          "0",
          "1",
          "3",
          "5"
        ],
        "3"
      ],
      [
        "سیاست ادامهٔ خواندن",
        [
          "offset",
          "cursor"
        ],
        "offset"
      ]
    ],
    "results": [
      "شناسه‌های صفحهٔ دوم",
      "تعداد تکرار از صفحهٔ اول"
    ],
    "diagnostic": "cursor با ترتیب پایدار و کلید یکتا از این نوع جابه‌جایی offset جلوگیری می‌کند؛ snapshot کامل یا سازگاری در برابر همهٔ تغییرات را تضمین نمی‌کند."
  },
  "authentication": {
    "title": "گیت‌های ورود و MFA",
    "intro": "این مدل آموزشی رمز عبور را اجرا یا ذخیره نمی‌کند؛ فقط نتیجهٔ بررسی‌ها را دریافت می‌کند. نشست تنها پس از عبور از سیاست محدودیت تلاش، بررسی رمز و MFA موردنیاز صادر می‌شود.",
    "controls": [
      [
        "محدودیت تلاش فعال",
        [
          "no",
          "yes"
        ],
        "no"
      ],
      [
        "نتیجهٔ بررسی گذرواژه",
        [
          "valid",
          "invalid"
        ],
        "valid"
      ],
      [
        "MFA در سیاست لازم است",
        [
          "yes",
          "no"
        ],
        "yes"
      ],
      [
        "نتیجهٔ عامل دوم",
        [
          "valid",
          "invalid",
          "missing"
        ],
        "missing"
      ]
    ],
    "results": [
      "نتیجهٔ ورود",
      "نشست صادر شد؟"
    ],
    "diagnostic": "برای حساب واقعی پاسخ‌های بیرونی را طوری طراحی کنید که وجود حساب یا جزئیات حساس افشا نشود. گذرواژه، عامل دوم و توکن را log نکنید."
  },
  "authorization": {
    "title": "ترکیب نقش و مالکیت منبع",
    "intro": "سیاست فرضی سفارش: نشست معتبر لازم است؛ admin خواندن و حذف همهٔ سفارش‌ها را دارد؛ editor فقط سفارش خودش را می‌خواند و حذف می‌کند؛ viewer فقط سفارش خودش را می‌خواند. سایر حالت‌ها رد می‌شوند.",
    "controls": [
      [
        "نشست",
        [
          "valid",
          "invalid"
        ],
        "valid"
      ],
      [
        "نقش",
        [
          "admin",
          "editor",
          "viewer"
        ],
        "editor"
      ],
      [
        "مالک سفارش",
        [
          "self",
          "other"
        ],
        "other"
      ],
      [
        "عملیات",
        [
          "read",
          "delete"
        ],
        "delete"
      ]
    ],
    "results": [
      "تصمیم سیاست",
      "دلیل تصمیم"
    ],
    "diagnostic": "کنترل مجوز در سمت سرور و برای همان منبع لازم است. پنهان کردن دکمه، پیش‌بینی UI یا JWT معتبر به تنهایی مجوز نیست."
  },
  "jwt": {
    "title": "زنجیرهٔ بررسی JWT",
    "intro": "در این مدل برای access token سفارش، کلید و الگوریتم از پیش مجازند و نتیجهٔ verify از کتابخانهٔ فرضی آمده است. iss و aud باید مطابق باشند، nbf نباید در آینده و exp باید بزرگ‌تر از اکنون باشد. skew و مجوز منبع در مدل نیستند.",
    "controls": [
      [
        "نتیجهٔ verify امضا",
        [
          "valid",
          "invalid"
        ],
        "valid"
      ],
      [
        "issuer مطابق",
        [
          "yes",
          "no"
        ],
        "yes"
      ],
      [
        "audience مطابق",
        [
          "yes",
          "no"
        ],
        "yes"
      ],
      [
        "زمان اعتبار",
        [
          "active",
          "expired",
          "not-yet-valid"
        ],
        "active"
      ]
    ],
    "results": [
      "نتیجهٔ اعتبارسنجی توکن",
      "کنترل بعدی یا علت رد"
    ],
    "diagnostic": "این فقط جدول تصمیم است و رمزنگاری یا توکن واقعی تولید نمی‌کند. در تولید از کتابخانهٔ معتبر، allowlist الگوریتم، کلید معتبر و سیاست مجوز مستقل استفاده کنید."
  }
};
const fmt=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:2});
export function evaluateBackendExperiment(slug:string,v:readonly string[]):[string,string]{
 const model=backendExperiments[slug];
 if(!model||v.length!==model.controls.length||v.some((x,i)=>!model.controls[i][1].includes(x)))throw new Error('Invalid backend experiment: '+slug);
 const [a,b,c,d]=v;
 switch(slug){
  case 'process-thread':{
   const workers=Number(a),cores=Number(b),cpu=Number(c),io=Number(d);
   const capacity=1000*workers/(cpu+io);return [fmt(capacity),fmt(Math.min(capacity,1000*cores/cpu))];
  }
  case 'stack-heap':{
   const retained=Math.min(Number(a),c==='unbounded'?Number(a):Number(c));return [fmt(retained),fmt(retained*Number(b))];
  }
  case 'event-loop':{const first=Math.max(Number(a),Number(b)+Number(c));return [fmt(first),fmt(first-Number(a))];}
  case 'async-await':{const waves=Math.ceil(Number(a)/Number(b));return [fmt(waves),fmt(waves*Number(c))];}
  case 'middleware':return [b==='valid'?'200':'401',a==='handler-first'||b==='valid'?'1':'0'];
  case 'api-routing':{
   const [method,path]=c.split(' '),param=b==='any'||/^\d+$/.test(path),fixed=path==='latest';
   const handler=a==='static-first'?(fixed?'latest':param?'byId':''):(param?'byId':fixed?'latest':'');
   return !handler?['404','No route']:method!=='GET'?['405','Allow: GET']:['200',handler];
  }
  case 'rest-api':{
   const size=Number(a),added=Number(b),first=Array.from({length:size},(_,i)=>20-i);
   const second=c==='cursor'?Array.from({length:size},(_,i)=>20-size-i):Array.from({length:size},(_,i)=>20+added-size-i);
   return [second.join(', '),fmt(second.filter(id=>first.includes(id)).length)];
  }
  case 'authentication':{
   if(a==='yes')return ['Rate limited','No'];
   if(b!=='valid')return ['Denied','No'];
   if(c==='yes'&&d!=='valid')return [d==='missing'?'MFA required':'Denied','No'];
   return ['Authenticated','Yes'];
  }
  case 'authorization':{
   if(a!=='valid')return ['401','Authentication required'];
   if(b==='admin')return ['Allowed','Admin policy'];
   if(c!=='self')return ['403','Ownership required'];
   return d==='delete'&&b==='viewer'?['403','Role prohibits delete']:['Allowed','Owner and role permitted'];
  }
  case 'jwt':{
   if(a!=='valid')return ['Reject','Signature'];
   if(b!=='yes')return ['Reject','Issuer'];
   if(c!=='yes')return ['Reject','Audience'];
   if(d!=='active')return ['Reject',d==='expired'?'exp':'nbf'];
   return ['Valid in model','Check resource permission'];
  }
  default:throw new Error('Unknown backend experiment: '+slug);
 }
}
