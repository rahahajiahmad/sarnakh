import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, Check, Send, Pause} from 'lucide-react'
import {menu} from './Visit'

export function Filter({ready, apply, back}:{ready:boolean;apply:(value:boolean)=>void;back:()=>void}){
  const [onlyReady,setOnlyReady]=useState(ready)
  return <div className="screen filterFrame">
    <img src="./flow/192-9459.png" alt="فیلتر تعمیرکاران"/>
    <button className="hotspot" style={{inset:'8% 85% 87% 4%'}} aria-label="بازگشت" onClick={back}/>
    <button className="hotspot" style={{inset:'15% 80% 80% 4%'}} aria-label="پاک کردن" onClick={()=>setOnlyReady(false)}/>
    {['همهٔ تعمیرکاران','فقط آمادهٔ پذیرش'].map((name,index)=>
      <label key={name} className="choice" style={{position:'absolute',right:'4%',width:'92%',height:'6.4%',top:(186+index*68)/8.74+'%',fontSize:'3.6cqw'}}>
        <input type="radio" name="availability" checked={onlyReady===(index===1)} onChange={()=>setOnlyReady(index===1)}/>
        {name}<span>{onlyReady===(index===1)&&<Check size={16}/>}</span>
      </label>)}
    <button className="hotspot" style={{inset:'90.5% 4% 4%'}} aria-label="نمایش نتایج فیلتر" onClick={()=>apply(onlyReady)}/>
  </div>
}

type Props={id:string;request?:string;go:(target:string)=>void;back:()=>void;messages:string[];send:(message:string)=>void}
export function Conversation({id,request,go,back,messages,send}:Props){
  const [draft,setDraft]=useState('')
  const [calling,setCalling]=useState(false)
  const [mic,setMic]=useState(true)
  const [front,setFront]=useState(false)
  const [playing,setPlaying]=useState(false)
  const [seconds,setSeconds]=useState(0)
  const log=useRef<HTMLDivElement>(null)
  const amir=id==='192:9994'
  useEffect(()=>{
    if(log.current) log.current.scrollTop=log.current.scrollHeight
  },[messages,calling])
  useEffect(()=>{
    if(!playing)return
    if(seconds>=18){setPlaying(false);setSeconds(0);return}
    const timer=setTimeout(()=>setSeconds(seconds+1),1000)
    return ()=>clearTimeout(timer)
  },[playing,seconds])
  if(calling)return <div className="screen thread">
    <img src="./flow/192-10019.png" alt="تماس تصویری"/>
    <button className="hotspot hang" aria-label="پایان تماس" onClick={()=>setCalling(false)}/>
    <button className="hotspot microphone" aria-label="میکروفن" aria-pressed={!mic} onClick={()=>setMic(!mic)}/>
    <button className="hotspot flip" aria-label="تغییر دوربین" aria-pressed={front} onClick={()=>setFront(!front)}/>
  </div>
  return <div className="screen thread">
    <img src={'./flow/'+id.replace(':','-')+'.png'} alt={amir?'گفت‌وگوی امیر رضایی':'گفت‌وگوی مهدی شریفی'}/>
    <button className="hotspot chatBack" aria-label="بازگشت" onClick={back}/>
    <button className="hotspot video" aria-label="تماس تصویری" onClick={()=>{setPlaying(false);setCalling(true)}}/>
    <button className="hotspot more" aria-label="گزینه‌های گفتگو" onClick={()=>go(menu)}/>
    {amir && <button className="hotspot voice" aria-label="پیام صوتی" aria-pressed={playing} onClick={()=>setPlaying(!playing)}>
      {playing && <Pause size={16}/>}
    </button>}
    {seconds>0 && <progress className="elapsed" value={seconds} max={18}/>}
    <div role="log" ref={log} className={'threadLog '+(amir?'cooler':'')}>
      {request && <p>{request}</p>}
      {messages.map((message,index)=><p key={index}>{message}</p>)}
    </div>
    <form onSubmit={event=>{event.preventDefault();if(draft.trim()){send(draft.trim());setDraft('')}}}>
      <button type="button" className="hotspot clip" aria-label="پیوست" onClick={()=>go('192:10036')}/>
      <input className="compose" aria-label="پیام" placeholder="پیام بنویسید" value={draft} onChange={event=>setDraft(event.target.value)}/>
      <button className="hotspot transmit" aria-label="ارسال پیام" disabled={!draft.trim()}>{draft.trim()&&<Send size={20}/>}</button>
      {amir && <button type="button" className="hotspot camera" aria-label="گرفتن عکس" onClick={()=>go('192:10036')}/>}
    </form>
  </div>
}
