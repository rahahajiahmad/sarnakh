import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, Check, Paperclip, Send, PhoneOff, Mic, MicOff, Video, VideoOff} from 'lucide-react'
import {menu} from './Visit'

export function Filter({ready, apply, back}:{ready:boolean;apply:(value:boolean)=>void;back:()=>void}){
  const [onlyReady,setOnlyReady]=useState(ready)
  return <article className="visit filter">
    <div className="line"><h2>فیلتر تعمیرکاران</h2><button className="round" aria-label="بازگشت" onClick={back}><ArrowLeft/></button></div>
    <div className="line"><h3>آمادگی برای پذیرش</h3><button onClick={()=>setOnlyReady(false)}>پاک کردن</button></div>
    {['همهٔ تعمیرکاران','فقط آمادهٔ پذیرش'].map((name,index)=>{
      const selected=onlyReady===(index===1)
      return <label key={name} className="choice">
        <input type="radio" name="availability" checked={selected} onChange={()=>setOnlyReady(index===1)}/>
        {name}<span>{selected && <Check size={16}/>}</span>
      </label>
    })}
    <button className="cta" onClick={()=>apply(onlyReady)}>نمایش نتایج فیلتر</button>
  </article>
}

type Props={id:string;request?:string;go:(target:string)=>void;back:()=>void;messages:string[];send:(message:string)=>void}
export function Conversation({id,request,go,back,messages,send}:Props){
  const [draft,setDraft]=useState('')
  const [calling,setCalling]=useState(false)
  const [mic,setMic]=useState(true)
  const [camera,setCamera]=useState(true)
  const log=useRef<HTMLDivElement>(null)
  const file=useRef<HTMLInputElement>(null)
  const [pending,setPending]=useState('')
  const washer=id==='192:9971'
  useEffect(()=>{
    if(log.current) log.current.scrollTop=log.current.scrollHeight
  },[messages])
  return <article className="conversation">
    <div className="chatBar">
      <button aria-label="گزینه‌های گفتگو" onClick={()=>go(menu)}>⋮</button>
      <img src={washer?'./mehdi-avatar.jpg':'./repairer-portrait.jpg'} width="40" height="40" alt=""/>
      <strong>{washer?'مهدی شریفی':'امیر رضایی'}</strong>
      <button aria-label="تماس تصویری" onClick={()=>setCalling(true)}><Video size={20}/></button>
      <button aria-label="بازگشت" onClick={back}><ArrowLeft size={20}/></button>
    </div>
    {washer && <aside><strong>قدم پیشنهادی</strong><br/>مشخص کنید لرزش در کدام برنامه بیشتر است و از همین گفت‌وگو خبر بدهید.</aside>}
    <div ref={log} role="log">
      <small>ویزیت شما شروع شد</small>
      {request===undefined ? <>
        <p className="mine">{washer?'ماشین در دور آخر خیلی می‌لرزد.':'کولر روشن می‌شود ولی باد خنک نیست.'}</p>
        <p>{washer?'لرزش در کدام برنامه بیشتر است؟':'تنظیم دما و حالت دستگاه را چک کنید.'}</p>
      </> : request && <p className="mine">{request}</p>}
      {messages.map((message,i)=><p key={i} className="mine">{message}</p>)}
    </div>
    {pending && <button onClick={()=>setPending('')}>حذف پیوست · {pending}</button>}
    <form onSubmit={e=>{
      e.preventDefault()
      const message=[pending,draft.trim()].filter(Boolean).join(' · ')
      if(message){send(message);setDraft('');setPending('')}
    }}>
      <input hidden type="file" ref={file} onChange={e=>{setPending(e.target.files?.[0]?.name??'');e.target.value=''}}/>
      <button type="button" aria-label="پیوست" onClick={()=>file.current?.click()}><Paperclip size={20}/></button>
      <input aria-label="پیام" placeholder="پیام بنویسید…" value={draft} onChange={e=>setDraft(e.target.value)}/>
      <button aria-label="ارسال پیام" disabled={!draft.trim()&&!pending}><Send size={21}/></button>
    </form>
    {calling && <div className="call" role="dialog" aria-label="تماس تصویری">
      <strong>{washer?'مهدی شریفی':'امیر رضایی'}</strong>
      <small>تماس تصویری آزمایشی</small>
      <div>
        <button aria-label="دوربین" aria-pressed={camera} onClick={()=>setCamera(!camera)}>{camera?<Video/>:<VideoOff/>}</button>
        <button aria-label="میکروفون" aria-pressed={mic} onClick={()=>setMic(!mic)}>{mic?<Mic/>:<MicOff/>}</button>
        <button aria-label="پایان تماس" onClick={()=>setCalling(false)}><PhoneOff/></button>
      </div>
    </div>}
  </article>
}
