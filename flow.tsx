import {Filter, Conversation} from './Conversation'
import {VisitPage, Sheet, sheets, booking, review, barrier, initialVisit} from './Visit'
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/vazirmatn'
import './flow.css'
import source from './flow-data.json'

type Action = [string, string | null, string | null]
type Layer = [string, number, number, number, number, [string, number[] | null, Action[]][] | null, string | null]
const frames = source as unknown as Record<string, {name: string; w: number; h: number; items: Layer[]}>
const home = '192:9286'
const form = '192:9316'
const list = '192:10050'
const method = '192:9396'
const editor = '209:15173'
const entry = '211:15595'
const routes: Record<string, Record<string, string>> = {
  [method]: {'دریافت راهنمایی': '192:9472', 'سپردن کار به متخصص': '192:9411'},
  '192:9485': {'درخواست ویزیت آنلاین': '192:9538', 'درخواست بازدید حضوری': '192:9740'},
  '192:9538': {'درخواست ویزیت': '192:9578'},
  '192:9680': {'پرداخت و ورود به گفت‌وگو': '192:9971'},
  '212:16732': {'پرداخت و ورود به گفت‌وگو': '192:9971'},
  '192:9699': {'دیدن نوبت‌های بعدی': '192:10334'},
  '192:9971': {Video: '192:10019'},
  '192:10086': {'گفت‌وگوی ویزیت': '192:9971'},
  '192:10211': {'امیر رضایی · صدای یخچال': '192:9971'},
  '212:16663': {'تلاش دوباره': '192:9578'},
}
const scenarios: Record<string, [string, string][]> = {
  '211:15913': [['نمایش راهنمای دریافتی', '212:15969']],
  '192:9578': [['پذیرش متخصص', '192:9680'], ['رد درخواست', '212:16073'], ['قطع اتصال', '212:16663']],
  '192:9680': [['پرداخت ناموفق', '212:16732']],
  '212:16732': [['تلاش دوباره', '192:9680']],
  [list]: [['فهرست خالی', '212:16106'], ['پاسخ جدید', '212:16137']],
  '192:10211': [['گفت‌وگوهای خالی', '255:4420']],
  '192:10334': [['نوبت‌های خالی', '255:4554']],
  '192:10086': [['بدون خبر تازه', '212:16770'], ['انصراف متخصص', '212:16896']],
}
const scenarioKeys: Record<string, Record<string, string>> = {
  [form]: {h: '211:15723', s: '211:15764'},
  [method]: {v: '212:16040'},
  '211:15913': {g: '212:15969'},
  '192:9578': {d: '212:16073'},
  [list]: {e: '212:16106', r: '212:16137'},
  '192:10211': {e: '255:4420'},
  '192:10334': {e: '255:4554'},
  '192:10086': {n: '212:16770', w: '212:16896', u: '212:16315', p: '212:16245', c: '212:16281'},
}

function App() {
  const [path, setPath] = useState([frames[location.hash.slice(1)] ? location.hash.slice(1) : home])
  const [description, setDescription] = useState('')
  const [draft, setDraft] = useState('')
  const [optional, setOptional] = useState(false)
  const [attempt, setAttempt] = useState('')
  const [result, setResult] = useState('')
  const [attachment, setAttachment] = useState('')
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [outcome, setOutcome] = useState('')
  const [threads,setThreads]=useState<Record<string,string[]>>({})
  const [sessionNumber,setSessionNumber]=useState(0)
  const [visit,setVisit] = useState(initialVisit)
  const [muted,setMuted] = useState(false)
  const update = (patch:Partial<typeof initialVisit>) => setVisit(current=>({...current,...patch}))
  const current = path.at(-1)!
  const sheet = sheets[current] ? current : ''
  const id = [...path].reverse().find(key=>!sheets[key]) ?? (current==='207:14986'||current===editor ? review : '192:9971')
  const frame = frames[id]
  const activeChat = ['192:9971','192:9994'].includes(id)
  const newVisit = activeChat && ['192:9680','212:16732'].includes(path.at(path.lastIndexOf(id)-1) ?? '') && path.lastIndexOf(id)>0
  const threadKey = newVisit ? 'visit-'+sessionNumber : id
  const go = (target:string) => setPath(previous => [...previous.filter(key=>!sheets[key]), target])
  const back = () => setPath(previous => previous.length > 1 ? previous.slice(0,-1) : [home])
  const start = () => { setVisit(initialVisit); setOutcome(''); setDescription(''); setOptional(false); setAttempt(''); setResult(''); setAttachment(''); setNotes({}); go(form) }
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])
  useEffect(() => {
    if (id === form && optional) document.getElementById('previous-attempt')?.scrollIntoView({block: 'nearest'})
  }, [id, optional])
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.target as HTMLElement)?.closest('input, textarea, select, [contenteditable]') || event.ctrlKey || event.altKey || event.metaKey) return
      const target = scenarioKeys[id]?.[event.key.toLowerCase()]
      if (target && frames[target]) setPath(previous => [...previous, target])
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [id])
  useEffect(() => {
    const loading: Record<string, string> = {'192:10231': '192:10211', '192:10350': '192:10334'}
    if (!loading[id]) return
    const timer = window.setTimeout(() => setPath(previous => [...previous.slice(0, -1), loading[id]]), 650)
    return () => window.clearTimeout(timer)
  }, [id])

  function follow(label: string, actions: Action[]) {
    if (['192:9680','212:16732'].includes(id) && label==='پرداخت و ورود به گفت‌وگو') {
      setSessionNumber(previous=>previous+1)
      return go('192:9994')
    }
    if (label === 'درخواست جدید' || (id === home && ['شروع ویزیت', 'ویزیت آنلاین'].includes(label))) return start()
    if (label === 'رد کردن این بخش') { setOptional(false); return go(form) }
    if (id === '192:10019' && label === 'پایان تماس') return back()
    if (label.includes('ادامهٔ پیش‌نویس')) { setDescription(draft || 'از دیشب ماشین لباس‌شویی صدای زیادی می‌دهد.'); return go(form) }
    if (id === '192:10305') {
      if (label === 'ثبت نتیجه') {
        if (outcome) go(outcome === 'مشکل کاملاً حل شد' ? '212:16281' : outcome === 'هنوز نمی‌دانم' ? '212:16315' : '212:16245')
        return
      }
      if (['مشکل کاملاً حل شد', 'بهتر شد ولی هنوز مشکل دارد', 'تغییری نکرد', 'هنوز نمی‌دانم'].includes(label)) return setOutcome(label)
    }
    const override = routes[id]?.[label]
    if (override && frames[override]) return go(override)
    const action = actions.find(([kind, target]) => kind === 'BACK' || kind === 'CLOSE' || (target && frames[target]))
    if (action?.[0] === 'NODE' && action[1]) go(action[1])
    else if (action) back()
  }

  const props={id,go,back,description,attachment,visit,update}
  const custom = id===booking || id===review || (id==='192:10392' && visit.booked)
  return <main>
    {sheet && <Sheet activeChat={activeChat} key={sheet} {...props} id={sheet} close={back} muted={muted}
      toggleMute={()=>{setMuted(!muted);back()}}
      saveFile={name=>{setAttachment(name);back()}}
      saveText={value=>{
        if(sheet===editor) setDescription(value)
        else if(sheet==='192:9959') update({note:value})
        else {setNotes({...notes,[sheet]:value});go('211:15913');return}
        back()
      }}/>}
    {id==='192:9459' ? <Filter ready={path.at(-2)==='192:9472'} back={back} apply={ready=>{
      const target=ready?'192:9472':'192:9411'
      setPath(stack=>{
        const previous=stack.slice(0,-1)
        if(['192:9411','192:9472'].includes(previous.at(-1)??''))previous.pop()
        return [...previous,target]
      })
    }}/> : activeChat ? <Conversation key={threadKey} id={id} go={go} request={newVisit?description:undefined}
      back={()=>!newVisit&&path.length>1?back():go('192:10211')} messages={threads[threadKey]??[]}
      send={message=>setThreads(previous=>({...previous,[threadKey]:[...(previous[threadKey]??[]),message]}))}/>
    : custom ? <VisitPage {...props}/> : <>
    <div className="screen" style={{aspectRatio: frame.w + '/' + frame.h}}>
      <img src={import.meta.env.BASE_URL + 'flow/' + id.replace(':', '-') + '.png'} alt={frame.name}/>
      {frame.items.map(([label, x, y, w, h, reactions], index) => {
        const actions = reactions?.find(([trigger]) => trigger === 'ON_CLICK' || trigger === 'ON_TAP')?.[2]
        const explicitAction = routes[id]?.[label] ||
          (id === '192:10305' && ['ثبت نتیجه', 'مشکل کاملاً حل شد', 'بهتر شد ولی هنوز مشکل دارد', 'تغییری نکرد', 'هنوز نمی‌دانم'].includes(label))
        if ((!explicitAction && !actions?.some(([kind, target]) => kind !== 'NODE' || (target && frames[target]))) || w < 8 || h < 8) return null
        const position = {left: x / frame.w * 100 + '%', top: y / frame.h * 100 + '%', width: w / frame.w * 100 + '%', height: h / frame.h * 100 + '%'}
        const tab = label === 'Tab Item' ? ({'192:9356': 'پروفایل', '192:10050': 'درخواست‌ها', '192:9286': 'خانه', '192:9411': 'تعمیرکاران'} as Record<string, string>)[actions?.[0]?.[1] ?? ''] : label
        const selected = (outcome === label && id === '192:10305')
        return <button key={index} type="button" className={'hotspot' + (selected ? ' selected' : '')} style={position} aria-label={tab ?? label} title={tab ?? label} onClick={() => follow(label, actions ?? [])}/>
      })}
      {id === form && <>
        <textarea className="on-frame" style={{inset: '21.3% 8% auto', width: '84%', height: '16%'}} aria-label="شرح درخواست" placeholder="مثلاً از دیشب یخچال صدا می‌دهد." value={description} onChange={event => setDescription(event.target.value)}/>
        <input className="frame-file" style={{inset: '42.4% auto auto 53.5%', width: '38.6%', height: '4.2%'}} type="file" aria-label="افزودن عکس" accept="image/*,video/*" onChange={event => setAttachment(event.target.files?.[0]?.name ?? '')}/>
        <button className="hotspot" style={{inset: '54% 4% auto', height: '6%'}} aria-label="تلاش قبلی (اختیاری)" aria-expanded={optional} onClick={() => setOptional(!optional)}/>
        <button className="on-frame primary" style={{inset: '90.5% 4% auto', height: '6%'}} disabled={!description.trim()} onClick={() => go(method)}>ادامه</button>
      </>}
      {id === '211:15723' && <>
        <textarea className="on-frame" style={{inset: '27.5% 4% auto', width: '92%', height: '19.5%'}} aria-label="آخرین کاری که کردید" value={attempt} onChange={event => setAttempt(event.target.value)}/>
        <textarea className="on-frame" style={{inset: '52.2% 4% auto', width: '92%', height: '19.5%'}} aria-label="نتیجه چه شد؟" value={result} onChange={event => setResult(event.target.value)}/>
      </>}
      {['211:15837', '211:15764', '211:15875'].includes(id) && <textarea className="on-frame" style={{inset: (id === '211:15875' ? '38.7%' : '35.5%') + ' 4% auto', width: '92%', height: '19.5%'}} aria-label="توضیح اختیاری" value={notes[id] ?? ''} onChange={event => setNotes({...notes, [id]: event.target.value})}/>}
      {['211:15802', '211:15837', '211:15875'].includes(id) && <button className="hotspot" style={{inset: (id === '211:15802' ? '46%' : '92.7%') + ' 4% auto', height: '5.5%'}} aria-label="رد کردن این بخش" onClick={() => {setOptional(false);go(form)}}/>}
      {['211:15837', '211:15764'].includes(id) && <button className="hotspot" style={{inset: '85.8% 4% auto', height: '5.5%'}} aria-label={id === '211:15837' ? 'درخواست راهنمایی' : 'روش ادامه را انتخاب کنید'} onClick={() => go(method)}/>}
      {id === method && <button className="hotspot" style={{inset: '47.4% 4% auto', height: '5.5%'}} aria-label="بعداً تصمیم می‌گیرم" onClick={() => {setDraft(description);go(list)}}/>}
    </div>
    {id === form ? <section className="controls" aria-label="شرح درخواست">
      <>
        {attachment && <button onClick={() => setAttachment('')}>حذف پیوست · {attachment}</button>}
        {optional && <>
          <label id="previous-attempt">چه کاری امتحان کردید؟<textarea value={attempt} onChange={event => setAttempt(event.target.value)}/></label>
          <label>چه شد؟<textarea value={result} onChange={event => setResult(event.target.value)}/></label>
          <button onClick={() => go('211:15723')}>گزارش تلاش</button>
          <button onClick={() => go('211:15764')}>هنوز کاری نکرده‌ام</button>
          <button onClick={() => setOptional(false)}>یادم نیست</button>
          <button onClick={() => {setAttempt(''); setResult(''); setOptional(false)}}>رد کردن این بخش</button>
        </>}
      </>
    </section> : null}
    {id === list && draft && <section className="controls"><button onClick={() => {setDescription(draft);go(form)}}>ادامهٔ پیش‌نویس · {draft}</button></section>}
    {id === '192:10305' && <section className="controls"><label>توضیح اختیاری<textarea value={notes[id] ?? ''} onChange={event => setNotes({...notes, [id]: event.target.value})}/></label></section>}
    {scenarios[id] && <details className="controls"><summary>حالت‌های تست</summary>{scenarios[id].filter(([, target]) => frames[target]).map(([label, target]) => <button key={target} onClick={() => go(target)}>{label}</button>)}</details>}
    {['192:10086','212:16173'].includes(id) && <section className="controls">
      <button onClick={()=>go(barrier)}>بررسی مانع و ادامه</button>
    </section>}
    {id==='192:10334' && visit.booked && <section className="controls"><button onClick={()=>go('192:10392')}>{visit.date} · {visit.time} · {visit.address}</button></section>}
    <nav aria-label="کنترل‌های تست">
      {path.length > 1 && <button onClick={back}>بازگشت</button>}
      {id === home && <button onClick={() => go(draft ? '211:15626' : entry)}>درخواست کمک</button>}
      {id === list && <button onClick={start}>درخواست جدید</button>}
    </nav>
    </>}
    {new URLSearchParams(location.search).has('review') && <section className="controls">
      <label>بازبینی فریم‌های Flow
        <select value={current} onChange={event => go(event.target.value)}>
          {Object.entries(frames).map(([key, value]) => <option key={key} value={key}>{value.name}</option>)}
        </select>
      </label>
    </section>}
  </main>
}

createRoot(document.getElementById('root')!).render(<App/>)
