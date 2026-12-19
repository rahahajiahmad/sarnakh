import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ChevronLeft, ChevronRight, X} from 'lucide-react'
import './visit.css'

export const booking = '192:9740'
export const review = '192:9538'
export const menu = '192:10044'
export const barrier = '207:14937'
export const sheets: Record<string,string> = {
  [menu]:'گزینه‌های گفتگو', '192:10424':'گزارش گفتگو', '192:10431':'گزارش ثبت شد',
  '192:10036':'افزودن پیوست', '207:14986':'ویرایش پیوست', '209:15173':'ویرایش شرح',
  '192:9959':'یادداشت برای تعمیرکار', [barrier]:'بررسی مانع و ادامه',
  '207:14938':'بازبینی راهنمای همین درخواست', '207:14939':'توضیح مانع نامعلوم',
  '192:10297':'پایان ویزیت'
}
export const initialVisit = {address:'', date:'', time:'', note:'', online:false, onsite:false, booked:false}
type Visit = typeof initialVisit
type Props = {
  id:string
  go:(id:string)=>void
  back:()=>void
  description:string
  attachment:string
  visit:Visit
  update:(patch:Partial<Visit>)=>void
}
const number = (n:number) => n.toLocaleString('fa-IR')
const monthFormat = new Intl.DateTimeFormat('fa-IR',{month:'long',year:'numeric'})
const dayFormat = new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric'})
const today = new Date()
today.setHours(0,0,0,0)
const first = new Date(today)
first.setDate(first.getDate()-Number(dayFormat.format(first))+1)
function monthDays(offset:number) {
  const cursor = new Date(first)
  for(let i=0;i<offset;i++){
    cursor.setDate(cursor.getDate()+32)
    cursor.setDate(cursor.getDate()-Number(dayFormat.format(cursor))+1)
  }
  const days:Date[]=[]
  do {
    days.push(new Date(cursor))
    cursor.setDate(cursor.getDate()+1)
  } while(dayFormat.format(cursor)!=='1')
  return days
}
function Calendar({visit,update}:Pick<Props,'visit'|'update'>){
  const [offset,setOffset]=useState(()=>Math.max(0,[0,1,2].findIndex(i=>visit.date.endsWith(monthFormat.format(monthDays(i)[0])))))
  function changeMonth(next:number) {
    setOffset(next)
    update({date:'',time:''})
  }
  const days=monthDays(offset)
  const month=monthFormat.format(days[0])
  const available=days.filter(day=>day>today && day.getDay()!==5)
  const slots=available.filter((_,i)=>i%3===0)
  return <section>
    <div className="line">
      <button type="button" aria-label="ماه قبل" disabled={!offset} onClick={()=>changeMonth(offset-1)}><ChevronRight/></button>
      <strong>{month}</strong>
      <button type="button" aria-label="ماه بعد" disabled={offset===2} onClick={()=>changeMonth(offset+1)}><ChevronLeft/></button>
    </div>
    <small>{slots.length ? 'روزهای آزاد این ماه '+slots.map(d=>number(days.indexOf(d)+1)).join('، ') : 'برای روزهای آزاد، ماه بعد را ببینید.'}</small>
    <div className="days">
      {['ش','ی','د','س','چ','پ','ج'].map(d=><span key={d}>{d}</span>)}
      {days.map((day,i)=>{
        const date=number(i+1)+' '+month
        return <button type="button" key={date} style={i===0?{gridColumnStart:(day.getDay()+1)%7+1}:undefined}
          disabled={!slots.includes(day)} aria-label={date} aria-pressed={visit.date===date}
          onClick={()=>update({date,time:''})}>{number(i+1)}</button>
      })}
    </div>
    <h3>ساعت بازدید</h3>
    <div className="times">{['۹ تا ۱۲','۱۲ تا ۱۵','۱۵ تا ۱۸','۱۸ تا ۲۱'].map(time=>
      <button type="button" key={time} disabled={!visit.date} aria-pressed={visit.time===time} onClick={()=>update({time})}>{time}</button>)}</div>
    {visit.date && <p>{visit.date} {visit.time}</p>}
  </section>
}

export function VisitPage({id,go,back,visit,update,description,attachment}:Props){
  const onsite=id===booking
  const confirmed=id==='192:10392'
  const ready=onsite ? visit.address.trim() && visit.date && visit.time && visit.onsite : visit.online
  const title=confirmed?'نوبت بازدید حضوری':onsite?'مرور و ثبت بازدید حضوری':'بررسی ویزیت'
  if(id===review) return <div className="screen reviewFrame">
    <img src="./flow/192-9538.png" alt="بررسی ویزیت"/>
    <button className="hotspot return" aria-label="بازگشت" onClick={back}/>
    <div className="reviewText">{description||'می‌توانید مشکل را در گفت‌وگو توضیح دهید.'}</div>
    <button className="hotspot editText" aria-label="ویرایش شرح" onClick={()=>go('209:15173')}/>
    <button className="hotspot editFile" aria-label="ویرایش پیوست" onClick={()=>go('207:14986')}/>
    {attachment && <span className="filename">{attachment}</span>}
    <button className="hotspot editMethod" aria-label="ویرایش روش" onClick={()=>go('192:9396')}/>
    <label className="agreement"><input type="checkbox" aria-label="پذیرش قوانین و مقررات" checked={visit.online} onChange={event=>update({online:event.target.checked})}/></label>
    <button className="on-frame primary submitVisit" disabled={!visit.online} onClick={()=>go('192:9578')}>درخواست ویزیت آنلاین</button>
  </div>
  return <article className="visit">
    <div className="line"><h2>{title}</h2><button className="round" aria-label="بازگشت" onClick={back}><ArrowLeft/></button></div>
    <section>
      <div className="line"><strong>امیر رضایی</strong><small>تعمیرکار یخچال و فریزر</small></div>
      <div className="line"><span>{onsite||confirmed?'هزینهٔ بازدید':'هزینهٔ ویزیت آنلاین'}</span><strong>{onsite||confirmed?'۳۲۰٬۰۰۰':'۱۸۰٬۰۰۰'} تومان</strong></div>
      {onsite && <small>هزینهٔ تعمیر جدا حساب می‌شود.</small>}
    </section>
    {confirmed ? <section><h3>نوبت ثبت شد</h3><p>{visit.date}، ساعت {visit.time}</p><p>{visit.address}</p><p>{visit.note}</p>
      <button onClick={()=>go('192:10334')}>نوبت‌های من</button></section> : <>
      {onsite ? <>
        <section><label>نشانی محل بازدید<textarea value={visit.address} onChange={e=>update({address:e.target.value})} placeholder="خیابان، کوچه، پلاک و واحد"/></label></section>
        <h3>روزهای قابل رزرو</h3><Calendar visit={visit} update={update}/>
        <section><label>یادداشت برای تعمیرکار (اختیاری)
          <textarea rows={3} placeholder="مثلاً لطفاً پیش از رسیدن تماس بگیرید." value={visit.note} onChange={event=>update({note:event.target.value})}/>
        </label></section>
      </> : <section>
        <div className="line"><strong>شرح درخواست</strong><button onClick={()=>go('209:15173')}>{description?'ویرایش شرح':'افزودن شرح'}</button></div>
        <p>{description || 'می‌توانید مشکل را در گفت‌وگو توضیح دهید.'}</p>
        <div className="line"><span>{attachment || 'پیوست اختیاری'}</span><button onClick={()=>go('207:14986')}>ویرایش پیوست</button></div>
        <div className="line"><span>دریافت راهنمایی</span><button onClick={()=>go('192:9396')}>ویرایش روش</button></div>
      </section>}
      <label className="terms"><input type="checkbox" checked={onsite?visit.onsite:visit.online} onChange={e=>update(onsite?{onsite:e.target.checked}:{online:e.target.checked})}/>قوانین و مقررات ویزیت را می‌پذیرم</label>
      <button className="cta" disabled={!ready} onClick={()=>{
        if(onsite) update({booked:true})
        go(onsite?'192:10392':'192:9578')
      }}>{onsite?'ثبت بازدید حضوری':'درخواست ویزیت آنلاین'}</button>
    </>}
  </article>
}

type SheetProps = Props & {
  activeChat:boolean
  close:()=>void
  saveText:(value:string)=>void
  saveFile:(name:string)=>void
  muted:boolean
  toggleMute:()=>void
}
export function Sheet({id,go,close,visit,description,attachment,saveText,saveFile,muted,toggleMute,activeChat}:SheetProps){
  const dialog=useRef<HTMLDialogElement>(null)
  const [value,setValue]=useState(id==='209:15173'?description:id==='192:9959'?visit.note:'')
  const [file,setFile]=useState(attachment)
  useEffect(()=>{
    const node=dialog.current!
    node.showModal()
    return ()=>node.close()
  },[])
  const editingFile=['207:14986','192:10036'].includes(id)
  const editingText=['209:15173','192:9959','207:14938','207:14939'].includes(id)
  return <dialog ref={dialog} className={'sheet '+(id===menu?'popup':'')} aria-label={sheets[id]} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
    <div>
      {id!==menu && <div className="line"><strong>{sheets[id]}</strong><button aria-label="بستن" onClick={close}><X size={19}/></button></div>}
      {id===menu && <>
        {activeChat && <button onClick={()=>go(barrier)}>بررسی مانع و ادامه</button>}
        {activeChat && <button onClick={()=>go('192:10297')}>پایان ویزیت</button>}
        <button onClick={()=>go('192:10424')}>گزارش گفتگو</button>
        <button onClick={toggleMute}>{muted?'فعال کردن صدا':'بی‌صدا کردن'}</button>
        <button onClick={()=>go('192:10086')}>اطلاعات درخواست</button>
      </>}
      {editingText && <>
        <textarea aria-label={sheets[id]} placeholder={id==='207:14938'?'کدام بخش راهنما روشن نبود؟':id==='207:14939'?'چه تغییر تازه‌ای دیدید؟':'اینجا بنویسید…'} value={value} onChange={e=>setValue(e.target.value)}/>
        <button className="cta" disabled={id!=='192:9959'&&!value.trim()} onClick={()=>saveText(value.trim())}>{id==='209:15173'?'ذخیرهٔ شرح':id==='192:9959'?'ذخیرهٔ یادداشت':'ارسال توضیح'}</button>
      </>}
      {editingFile && <>
        <label>عکس یا ویدئو<input type="file" accept="image/*,video/*" onChange={e=>setFile(e.target.files?.[0]?.name??file)}/></label>
        {file && <button onClick={()=>setFile('')}>حذف · {file}</button>}
        <button className="cta" onClick={()=>saveFile(file)}>ذخیرهٔ پیوست</button>
      </>}
      {id===barrier && <>
        <button onClick={()=>go('207:14938')}>راهنما مبهم است یا به وسیلهٔ من نمی‌خورد</button>
        <button onClick={()=>go(booking)}>ابزار یا امکان انجام این قدم را ندارم</button>
        <button onClick={()=>go('207:14939')}>هنوز مانع را نمی‌دانم</button>
      </>}
      {id==='192:10424' && <button onClick={()=>go('192:10431')}>ثبت گزارش نمونه</button>}
      {id==='192:10431' && <button onClick={close}>بازگشت به گفت‌وگو</button>}
      {id==='192:10297' && <><button onClick={()=>go('192:10305')}>پایان ویزیت</button><button onClick={close}>ادامهٔ ویزیت</button></>}
    </div>
  </dialog>
}
