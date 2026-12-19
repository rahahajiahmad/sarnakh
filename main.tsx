import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, Check, CircleCheck, MessagesSquare, Wrench, Paperclip } from 'lucide-react'
import '@fontsource-variable/vazirmatn'
import './style.css'

const steps = ['شرح درخواست', 'روش کمک', 'مرور و ارسال']
const actions = ['انتخاب روش کمک', 'مرور درخواست', 'ارسال آزمایشی']
const methods = [
  { title: 'دریافت راهنمایی', detail: 'خودتان کار را انجام می‌دهید', Icon: MessagesSquare },
  { title: 'سپردن کار به متخصص', detail: 'برای انجام کار، متخصص انتخاب می‌کنید', Icon: Wrench },
]

function App() {
  const [step, setStep] = useState(0)
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File>()
  const [method, setMethod] = useState<number>()
  const ready = description.trim() && (step === 0 || method !== undefined)

  return <>
    <header><img src="./logo.svg" alt="سرنخ" /><span>درخواست جدید</span></header>
    <main>
      <ol>{steps.map((label, index) =>
        <li key={label} className={index <= step ? 'active' : ''} aria-current={index === step ? 'step' : undefined}>
          <b>{index < step ? <Check size={17}/> : '۱۲۳'[index]}</b>{label}
        </li>
      )}</ol>
      <section aria-live="polite">
        {step === 0 && <>
          <h1><label htmlFor="description">چه اتفاقی افتاد؟</label></h1>
          <textarea id="description" value={description} onChange={event => setDescription(event.target.value)}
            placeholder="مثلاً از دیشب یخچال صدای تق‌تق می‌دهد." />
          {file ? <button onClick={() => setFile(undefined)}>حذف پیوست · {file.name}</button> :
            <label className="attach"><Paperclip size={19}/>افزودن عکس یا ویدئو
              <input type="file" accept="image/*,video/*" onChange={event => setFile(event.target.files?.[0])}/>
            </label>}
        </>}
        {step === 1 && <>
          <h1>چطور می‌خواهید ادامه دهید؟</h1>
          {methods.map(({title, detail, Icon}, index) =>
            <button className="option" key={title} aria-pressed={method === index} onClick={() => setMethod(index)}>
              <Icon/><span>{title}<small>{detail}</small></span>{method === index && <Check/>}
            </button>)}
        </>}
        {step === 2 && method !== undefined && <>
          <h1>مرور درخواست</h1>
          <p>{description}</p>
          {file && <p>پیوست · {file.name}</p>}
          <button onClick={() => setStep(0)}>ویرایش شرح</button>
          <p>{methods[method].title}</p>
          <small>در این نسخهٔ آزمایشی اطلاعات فقط در همین صفحه می‌ماند.</small>
        </>}
        {step === 3 ? <>
          <CircleCheck size={44}/><h1>درخواست آزمایشی ثبت شد</h1>
          <button onClick={() => location.reload()}>درخواست جدید</button>
        </> : <footer>
          {step > 0 && <button onClick={() => setStep(step - 1)}>بازگشت</button>}
          <button className="next" disabled={!ready} onClick={() => setStep(step + 1)}>{actions[step]}<ArrowLeft size={19}/></button>
        </footer>}
      </section>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
