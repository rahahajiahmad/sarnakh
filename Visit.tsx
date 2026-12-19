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
    {confirmed ? <div className="line"><h2>{title}</h2><button className="round" aria-label="بازگشت" onClick={back}><ArrowLeft/></button></div> :
      <div className="bookingHeader"><img src="./flow/192-9740.png" alt="مرور و ثبت بازدید حضوری، امیر رضایی، هزینهٔ بازدید ۳۲۰٬۰۰۰ تومان"/><button className="hotspot" style={{inset:'25% 85% 58% 4%'}} aria-label="بازگشت" onClick={back}/></div>}
    {confirmed ? <section><h3>نوبت ثبت شد</h3><p>{visit.date}، ساعت {visit.time}</p><p>{visit.address}</p><p>{visit.note}</p>
      <button onClick={()=>go('192:10334')}>نوبت‌های من</button></section> : <>
      <section><label>نشانی محل بازدید<textarea value={visit.address} onChange={e=>update({address:e.target.value})} placeholder="نشانی کامل محل بازدید را وارد کنید"/></label><small>خیابان، کوچه، پلاک و واحد را بنویسید.</small></section>
      <h3>روزهای قابل رزرو</h3><Calendar visit={visit} update={update}/>
      <section><label>یادداشت برای تعمیرکار (اختیاری)
        <textarea rows={3} placeholder="مثلاً لطفاً پیش از رسیدن تماس بگیرید." value={visit.note} onChange={event=>update({note:event.target.value})}/>
      </label></section>
      <label className="terms"><input type="checkbox" checked={onsite?visit.onsite:visit.online} onChange={e=>update(onsite?{onsite:e.target.checked}:{online:e.target.checked})}/>قوانین و مقررات ویزیت را می‌پذیرم</label>
      <button className="cta" disabled={!ready} onClick={()=>{
        if(onsite) update({booked:true})
        go(onsite?'192:10392':'192:9578')
      }}>{onsite?'ثبت بازدید حضوری':'درخواست ویزیت آنلاین'}</button>
    </>}
  </article>
}

type SheetProps = Props & {
  infoTarget:string
  close:()=>void
  saveText:(value:string)=>void
  saveFile:(name:string)=>void
  muted:boolean
  toggleMute:()=>void
}
export function Sheet({id,go,close,visit,description,attachment,saveText,saveFile,muted,toggleMute,infoTarget}:SheetProps){
  const dialog=useRef<HTMLDialogElement>(null)
  const [value,setValue]=useState(id==='209:15173'?description:id==='192:9959'?visit.note:'')

  useEffect(()=>{
    const node=dialog.current!
    node.showModal()
    return ()=>node.close()
  },[])
  const editingFile=['207:14986','192:10036'].includes(id)
  const editingText=['209:15173','192:9959','207:14938','207:14939'].includes(id)
  if([menu,'192:10036','192:10297','192:10424','192:10431'].includes(id)){
    return <dialog ref={dialog} className={'frameDialog '+(id===menu?'options':'full')} aria-label={sheets[id]}
      onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
      <div className="screen">
        <img src={'./flow/'+id.replace(':','-')+'.png'} alt={sheets[id]}/>
        {id===menu && <>
          <button className="hotspot" aria-label="گزارش گفتگو" onClick={()=>go('192:10424')}/>
          <button className="hotspot" aria-label="بی‌صدا کردن" aria-pressed={muted} onClick={toggleMute}/>
          <button className="hotspot" aria-label="اطلاعات درخواست" onClick={()=>go(infoTarget)}/>
        </>}
        {id==='192:10036' && <>
          <button className="hotspot" style={{inset:'0 0 30%'}} aria-label="بستن" onClick={close}/>
          {['گرفتن عکس','انتخاب از گالری','انتخاب فایل'].map((name,index)=>
            <input key={name} aria-label={name} type="file" capture={index===0?'environment':undefined}
              accept={index===2?undefined:'image/*'} style={{position:'absolute',top:(642+index*56)/8.74+'%',right:'4%',width:'92%',height:'5.5%',opacity:0}}
              onChange={event=>{const item=event.target.files?.[0];if(item)saveFile(item.name)}}/>)}
          <button className="hotspot" style={{inset:'92% 0 0'}} aria-label="انصراف" onClick={close}/>
        </>}
        {id==='192:10297' && <>
          <button className="hotspot" style={{inset:'92% 50% 0 0'}} aria-label="پایان ویزیت" onClick={()=>go('192:10305')}/>
          <button className="hotspot" style={{inset:'92% 0 0 50%'}} aria-label="ادامهٔ ویزیت" onClick={close}/>
        </>}
        {id==='192:10424' && <>
          <button className="hotspot" style={{inset:'48% 12% 46%'}} aria-label="ثبت گزارش نمونه" onClick={()=>go('192:10431')}/>
          <button className="hotspot" style={{inset:'55% 12% 39%'}} aria-label="انصراف" onClick={close}/>
        </>}
        {id==='192:10431' && <button className="hotspot" style={{inset:'48% 12% 46%'}} aria-label="بازگشت به گفت‌وگو" onClick={close}/>}
      </div>
    </dialog>
  }
  const editor=id==='209:15173'
  const note=id==='192:9959'
  return <dialog ref={dialog} className={'frameDialog '+(note?'full':'compact')} aria-label={sheets[id]}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
    <div className="screen">
      <img src={'./flow/'+id.replace(':','-')+'.png'} alt={sheets[id]}/>
      {id===barrier && ['207:14938',booking,'207:14939'].map((target,index)=>
        <button key={target} aria-label={sheets[target]??'بازدید حضوری'} className="hotspot" style={{top:(56+60*index)/3+'%',height:'16%',width:'92%',right:'4%'}} onClick={()=>go(target)}/>)}
      {editingFile && <input type="file" aria-label="افزودن عکس" accept="image/*,video/*" style={{position:'absolute',inset:'31% 4% auto',height:'27%',width:'92%',opacity:0}} onChange={e=>{const item=e.target.files?.[0];if(item)saveFile(item.name)}}/>}
      {editingText && <textarea aria-label={sheets[id]} placeholder=" " className="frameInput" value={value} onChange={e=>setValue(e.target.value)}
        style={{top:editor?'11%':note?'25%':'15.5%',height:editor?'19%':note?'19.5%':'47%'}}/>}
      {editingText && <button className="hotspot" aria-label="ذخیره" style={{top:editor?'62%':note?'89%':'65%',height:editor?'23%':note?'6%':'14%',width:'92%',right:'4%'}} disabled={!note&&!value.trim()} onClick={()=>saveText(value.trim())}/>}
      {editor && <div className="keys">{['حخهعغفقثصض','کمنتالبیسش','گوپدذرزطظ','ژچجآ'].map(row=><div key={row}>{[...row].map(key=><button key={key} aria-label={key} onClick={()=>setValue(value+key)}/>)}{row==='ژچجآ'&&<><button aria-label="فاصله" onClick={()=>setValue(value+' ')}/><button aria-label="پاک کردن" onClick={()=>setValue(value.slice(0,-1))}/></>}</div>)}</div>}
      {note && <><button className="hotspot" style={{inset:'52% 4% 43% 30%'}} aria-label="متن پیشنهادی" onClick={()=>setValue('لطفاً پیش از رسیدن تماس بگیرید.')}/><button className="hotspot" style={{inset:'52% 73% 43% 4%'}} aria-label="پاک کردن" onClick={()=>setValue('')}/></>}
      <button className="hotspot" aria-label="بازگشت" style={note?{inset:'8% 85% 87% 4%'}:{bottom:'3%',height:editor?'10%':editingFile?'30%':'15%',width:'92%',right:'4%'}} onClick={close}/>
    </div>
  </dialog>
}
