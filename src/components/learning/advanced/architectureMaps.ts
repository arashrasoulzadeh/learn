// These diagrams express the particular workshop's responsibility or call relationship,
// not a universal UML diagram. The label states what the arrow represents.
export const architectureMaps:Record<string,{before:string[][];after:string[][];relation:string}>={
 'solid:srp':{before:[['Invoice','total + PDF']],after:[['Invoice','total'],['Renderer','Invoice.total()']],relation:'مسئولیت و خواندن مبلغ'},
 'solid:ocp':{before:[['Checkout','VIP branch']],after:[['Checkout','Discount contract'],['Student policy','Discount contract']],relation:'فراخوانی قرارداد / پیاده‌سازی'},
 'solid:lsp':{before:[['Locked account','Account.withdraw()']],after:[['Locked account','Readable'],['Eligible account','Withdrawable']],relation:'قرارداد قابلیت؛ نه ارث‌بری اجباری'},
 'solid:isp':{before:[['Report','Store: read / save / delete']],after:[['Report','Reader'],['Writer','save(version)']],relation:'وابستگی مصرف‌کننده به قابلیت'},
 'solid:dip':{before:[['Checkout','Vendor SDK']],after:[['Checkout','Payment port'],['Fake adapter','Payment port']],relation:'وابستگی به قرارداد'},
 singleton:{before:[['Consumer A','Instance A'],['Consumer B','Instance B']],after:[['Consumer A','Shared instance'],['Consumer B','Shared instance']],relation:'ارجاع به نمونه؛ در یک فرایند'},
 factory:{before:[['Report','new PdfExporter']],after:[['Report','Factory','Pdf / Csv exporter']],relation:'مسیر ساخت شیء'},
 strategy:{before:[['Checkout','Fixed shipping']],after:[['Checkout','Shipping contract'],['Express','Shipping contract']],relation:'انتخاب سیاست محاسبه'},
 observer:{before:[['Cart','Badge'],['Cart','Analytics']],after:[['Cart','Listeners','Badge'],['Analytics','Unsubscribed']],relation:'مسیر اعلان و وضعیت اشتراک'},
 'dependency-injection':{before:[['Checkout','new RealGateway']],after:[['Composition / test','Checkout'],['Checkout','Injected Gateway']],relation:'ساخت و تامین وابستگی'},
 'repository-pattern':{before:[['Order service','SQL / DB']],after:[['Order service','Orders port'],['Fake repository','Orders port']],relation:'وابستگی به قرارداد'},
 'clean-architecture':{before:[['Use case','ORM model']],after:[['Use case','Order + Orders port'],['ORM adapter','Orders port']],relation:'جهت وابستگی کد'},
 'monolith-microservices':{before:[['Order + Stock','One DB transaction']],after:[['Order service','Stock service'],['Failure','Compensating release']],relation:'مرز اجرا و هماهنگی؛ جبران تضمین‌شده نیست'},
 'event-driven-architecture':{before:[['e42 + e42','Counter: 2']],after:[['e42 + e42','Dedup by ID','Counter: 1']],relation:'مسیر رویداد و اثر کسب‌وکار'}
};
