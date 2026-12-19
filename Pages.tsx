import React from 'react'
import {ArrowLeft,House,Compass,ClipboardList,UserRound,Video,Refrigerator,WashingMachine,Tv,Plug,ChevronLeft,SlidersHorizontal,MapPin,Search,Plus,Clock} from 'lucide-react'
import './pages.css'

const tabs=[
  ['خانه','192:9286',House],['تعمیرکاران','192:9411',Compass],
  ['درخواست‌ها','192:10050',ClipboardList],['پروفایل','192:9356',UserRound]
] as const
const categories=[['یخچال و فریزر',Refrigerator],['لباسشویی',WashingMachine],['تلویزیون',Tv],['لوازم برقی',Plug]] as const
const requests=[
  ['آب از زیر سینک چکه می‌کند','امیر رضایی','۱۹ آذر','۳۲۰٬۰۰۰','repairer-portrait','192:10086'],
  ['بررسی صدای یخچال','امیر رضایی','۱۸ آذر','۱۸۰٬۰۰۰','repairer-portrait','192:10086'],
  ['بررسی ماشین لباسشویی','مهدی شریفی','۱۶ آذر','۱۶۰٬۰۰۰','mehdi-avatar','192:10166'],
  ['عیب‌یابی تلویزیون','نگار نادری','۱۲ آذر','۱۹۰٬۰۰۰','negar-avatar','192:10184']
]
type Props={id:string;go:(target:string)=>void;back:()=>void;start:()=>void;draft:string;resume:()=>void;save:()=>void;pay:()=>void}
export const pages=['192:9286','192:10050','192:9396','192:9472','192:9485','192:9578','192:9680']
export function Pages({id,go,back,start,draft,resume,save,pay}:Props){
  const home=id===pages[0]
  const list=id===pages[1]
  const profile=id==='192:9485'
  const title=['سرنخ','درخواست‌های من','انتخاب روش کمک','تعمیرکاران آماده','پروفایل تعمیرکار','در انتظار پذیرش','پرداخت ویزیت آنلاین'][pages.indexOf(id)]
  const specialist=<section onClick={profile?undefined:()=>go('192:9485')}>
    <div className="row">
      <img width="56" height="56" src="./repairer-portrait.jpg" alt=""/>
      <div><strong>امیر رضایی</strong><small>تعمیرکار یخچال و فریزر</small></div>
      <em>● آنلاین</em>
    </div>
    <p>⭐ ۴٫۸ ‌ · ‌ ۱۲۶ ویزیت</p>
    <div className="line"><div>ویزیت آنلاین<small>۱۸۰٬۰۰۰ تومان</small></div>
      <button className="solid" onClick={event=>{event.stopPropagation();go(profile?'192:9538':'192:9485')}}><Video size={18}/>{profile?'درخواست ویزیت آنلاین':'شروع ویزیت'}</button>
    </div>
    {profile && <button className="cta" onClick={()=>go('192:9740')}>درخواست بازدید حضوری</button>}
  </section>
  return <article className="visit native">
    <div className="line">
      {home?<img src="./logo.svg" width="89" alt="سرنخ"/>:<h2>{title}</h2>}
      {home && <span><MapPin size={16}/> تهران</span>}
      {home||list||id==='192:9472'?<button className="round" aria-label="فیلتر" onClick={()=>go(list?'192:10073':'192:9459')}><SlidersHorizontal size={20}/></button>:null}
      {!home&&!list && <button className="round" aria-label="بازگشت" onClick={back}><ArrowLeft/></button>}
    </div>
    {home && <>
      <button className="search" onClick={()=>go('192:9411')}><Search size={19}/>وسیله، مشکل یا تعمیرکار</button>
      <div className="banner"><div><strong>از تعمیرکار بپرسید</strong><p>مشکل وسیله را در تماس نشان دهید.</p>
        <button onClick={start}>شروع ویزیت</button></div><Video strokeWidth={1.4} size={72}/></div>
      <div className="line"><h3>دسته‌بندی خدمات</h3><button onClick={()=>go('192:9411')}>مشاهدهٔ همه</button></div>
      <div className="categories">{categories.map(([name,Icon])=><button key={name} onClick={()=>go('192:9411')}><Icon/>{name}<ChevronLeft size={16}/></button>)}</div>
      <div className="line"><h3>آمادهٔ ویزیت</h3><button onClick={()=>go('192:9472')}>مشاهدهٔ همه</button></div>
    </>}
    {(home||profile||id==='192:9472') && specialist}
    {id==='192:9472' && <button onClick={()=>go('192:9699')}>نوبت برای بعد</button>}
    {list && <>
      <div className="switch"><strong>درخواست‌ها</strong><button onClick={()=>go('192:10211')}>گفت‌وگوها</button><button onClick={()=>go('192:10334')}>نوبت‌ها</button></div>
      <button className="cta" onClick={start}><Plus size={18}/>درخواست جدید</button>
      {draft && <button className="request" onClick={resume}>ادامهٔ پیش‌نویس · {draft}</button>}
      {requests.map(([name,person,date,price,photo,target],i)=><button key={name} className="request" onClick={()=>go(target)}>
        <span className="line"><strong>{name}</strong><em>{i?'پایان‌یافته':'در حال بررسی'}</em></span>
        <span className="row"><img src={'./'+photo+'.jpg'} width="32" height="32" alt=""/>{person} · {date}<b>{price} تومان</b></span>
      </button>)}
    </>}
    {id==='192:9396' && <>
      <h3>چطور می‌خواهید ادامه دهید؟</h3>
      <p>شرحی که نوشتید، در هر دو مسیر همراه درخواست می‌ماند.</p>
      <button className="request" onClick={()=>go('192:9472')}>دریافت راهنمایی<small>با راهنمایی آنلاین تعمیرکار، خودتان کار را انجام می‌دهید.</small></button>
      <button className="request" onClick={()=>go('192:9411')}>سپردن کار به متخصص<small>یک تعمیرکار برای بازدید حضوری انتخاب می‌کنید.</small></button>
      <button className="search" onClick={save}>بعداً تصمیم می‌گیرم</button>
    </>}
    {id==='192:9578' && <><section role="status"><Clock/><h3>منتظر پذیرش امیر رضایی</h3>بعد از پذیرش، پرداخت ویزیت فعال می‌شود.</section><button onClick={()=>go('192:9472')}>انتخاب تعمیرکار دیگر</button></>}
    {id==='192:9680' && <><section><strong>امیر رضایی</strong><p>هزینهٔ ویزیت آنلاین</p><h2>۱۸۰٬۰۰۰ تومان</h2><small>پرداخت آزمایشی است.</small></section><button className="cta" onClick={pay}>پرداخت و ورود به گفت‌وگو</button></>}
    {(home||list)&&<nav className="dock">{tabs.map(([name,target,Icon])=><button key={name} aria-current={id===target?'page':undefined} onClick={()=>id!==target&&go(target)}><Icon size={21}/>{name}</button>)}</nav>}
  </article>
}
