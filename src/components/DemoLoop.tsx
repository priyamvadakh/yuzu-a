import { useEffect, useState } from 'react'
import { Hash, Mic, Sparkles, CheckCircle2 } from 'lucide-react'

type Item =
  | { kind: 'msg'; from: string; initials: string; color: string; text: string; out?: boolean }
  | { kind: 'voice'; from: string; initials: string; color: string; transcript: string }
  | { kind: 'ai'; text: string }
  | { kind: 'task'; text: string }

const SCRIPT: Item[] = [
  { kind: 'msg', from: 'Sarah J.', initials: 'SJ', color: 'bg-blue-500', text: 'Customer in Dubai Mall is asking about the delivery 📦' },
  { kind: 'msg', from: 'You', initials: 'ME', color: 'bg-yuzu-400', text: 'On it — checking with the field team now', out: true },
  { kind: 'voice', from: 'Ravi K.', initials: 'RK', color: 'bg-stem-500', transcript: 'Van is 10 minutes away, will reach by 4:30.' },
  { kind: 'ai', text: 'Summary: delivery ETA 4:30 PM — customer notified.' },
  { kind: 'task', text: 'Task created · Confirm delivery with customer' },
]

const STEP_MS = 1600
const HOLD_STEPS = 3

export default function DemoLoop() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % (SCRIPT.length + HOLD_STEPS)), STEP_MS)
    return () => clearInterval(id)
  }, [])

  const visible = SCRIPT.slice(0, Math.min(step + 1, SCRIPT.length))
  const fading = step === SCRIPT.length + HOLD_STEPS - 1
  const typing = step < SCRIPT.length - 1

  return (
    <div className="w-full max-w-md mx-auto rounded-2xl border border-brand-border bg-white shadow-md overflow-hidden text-left">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-brand-border">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-300" />
          <span className="w-2.5 h-2.5 rounded-full bg-yuzu-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-stem-500" />
        </div>
        <div className="flex items-center gap-1 ml-2 text-sm font-semibold text-brand-text">
          <Hash className="w-3.5 h-3.5 text-brand-text-secondary" />
          deliveries
        </div>
        <span className="ml-auto text-xs text-brand-text-secondary">4 online</span>
      </div>

      <div
        className={`h-72 px-4 py-4 flex flex-col justify-end gap-3 transition-opacity duration-500 ${fading ? 'opacity-0' : 'opacity-100'}`}
      >
        {visible.map((item, i) => (
          <DemoItem key={i} item={item} />
        ))}
        {typing && (
          <div className="flex gap-1 pl-10" aria-hidden>
            {[0, 150, 300].map((d) => (
              <span key={d} className="w-1.5 h-1.5 rounded-full bg-neutral-300 animate-bounce" style={{ animationDelay: `${d}ms` }} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function DemoItem({ item }: { item: Item }) {
  const enter = 'animate-[demoIn_0.35s_ease-out]'

  if (item.kind === 'ai') {
    return (
      <div className={`${enter} flex items-start gap-2 rounded-xl bg-yuzu-50 border border-yuzu-300/40 px-3 py-2 text-sm text-yuzu-900`}>
        <Sparkles className="w-4 h-4 mt-0.5 shrink-0" />
        {item.text}
      </div>
    )
  }
  if (item.kind === 'task') {
    return (
      <div className={`${enter} flex items-center gap-2 rounded-xl border border-brand-border px-3 py-2 text-sm text-brand-text`}>
        <CheckCircle2 className="w-4 h-4 text-stem-500 shrink-0" />
        {item.text}
      </div>
    )
  }

  const out = item.kind === 'msg' && item.out
  return (
    <div className={`${enter} flex items-end gap-2 ${out ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full ${item.color} text-white text-[11px] font-semibold flex items-center justify-center shrink-0`}>
        {item.initials}
      </div>
      <div className={`max-w-[75%] ${out ? 'items-end' : 'items-start'} flex flex-col`}>
        <span className="text-[11px] text-brand-text-secondary mb-0.5">{item.from}</span>
        {item.kind === 'msg' ? (
          <div className={`rounded-2xl px-3 py-2 text-sm ${out ? 'bg-yuzu-400 text-white rounded-br-sm' : 'bg-neutral-100 text-brand-text rounded-bl-sm'}`}>
            {item.text}
          </div>
        ) : (
          <div className="rounded-2xl rounded-bl-sm bg-neutral-100 px-3 py-2">
            <div className="flex items-center gap-2">
              <Mic className="w-3.5 h-3.5 text-brand-text-secondary" />
              <div className="flex items-center gap-0.5 h-4">
                {[6, 12, 9, 15, 10, 14, 7, 11, 8].map((h, i) => (
                  <span key={i} className="w-0.5 rounded-full bg-neutral-400" style={{ height: h }} />
                ))}
              </div>
              <span className="text-[11px] text-brand-text-secondary">0:06</span>
            </div>
            <p className="mt-1 text-xs italic text-brand-text-secondary">“{item.transcript}”</p>
          </div>
        )}
      </div>
    </div>
  )
}
