import { Check } from 'lucide-react'
import type { Step } from '../types/splitly'

interface HeaderStepperProps {
  currentStep: Step
  canGoToStep2: boolean
  canGoToStep3: boolean
  onStepSelect: (step: Step) => void
}

const STEPS: { step: Step; label: string }[] = [
  { step: 1, label: 'Mulai Sesi' },
  { step: 2, label: 'Tagihan' },
  { step: 3, label: 'Hasil' },
]

export function HeaderStepper({
  currentStep,
  canGoToStep2,
  canGoToStep3,
  onStepSelect,
}: HeaderStepperProps) {
  const isStepClickable = (step: Step) => {
    if (step === currentStep) return false
    if (step === 1) return true
    if (step === 2) return canGoToStep2
    if (step === 3) return canGoToStep2 && canGoToStep3
    return false
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[#DCEEFB] bg-white/88 backdrop-blur-md">
      <div className="mx-auto max-w-[500px] px-4 pt-3.5 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl shadow-sm"
              style={{
                background:
                  'linear-gradient(135deg, #FB929E 0%, #5BB5F0 55%, #3B9AE1 100%)',
              }}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 3h12a1 1 0 0 1 1 1v16l-3-2-2 2-2-2-2 2-2-2-3 2V4a1 1 0 0 1 1-1Z" />
                <path d="M9 8h6" />
                <path d="M9 12h4" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight leading-none">
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      'linear-gradient(95deg, #FB929E 0%, #5BB5F0 45%, #2B82C9 100%)',
                  }}
                >
                  Splitly
                </span>
              </h1>
              <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                Patungan cepat, adil &amp; presisi
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F9CBD2] bg-[#FFF5F7] px-2.5 py-1 text-[11px] font-semibold text-[#D64B66]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FB929E]" />
            Langkah {currentStep}/3
          </span>
        </div>

        <nav aria-label="Tahapan Splitly" className="mt-3.5">
          <ol className="grid grid-cols-3 gap-2">
            {STEPS.map(({ step, label }) => {
              const isActive = step === currentStep
              const isCompleted = step < currentStep
              const clickable = isStepClickable(step)

              return (
                <li key={step}>
                  <button
                    type="button"
                    disabled={!clickable}
                    onClick={() => clickable && onStepSelect(step)}
                    className={`group flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-all ${
                      isActive
                        ? 'bg-[#EAF6FF] ring-1 ring-[#3B9AE1]/40 shadow-[0_2px_10px_-4px_rgba(59,154,225,0.3)]'
                        : isCompleted
                          ? 'bg-[#F4FAFF] hover:bg-[#E7F4FE] cursor-pointer'
                          : 'bg-slate-50/70 opacity-65 cursor-default'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                        isActive
                          ? 'bg-[#3B9AE1] text-white'
                          : isCompleted
                            ? 'bg-[#AEDEFC] text-[#176299]'
                            : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-3 w-3 stroke-[2.8]" />
                      ) : (
                        step
                      )}
                    </span>
                    <span
                      className={`truncate text-xs font-semibold ${
                        isActive
                          ? 'text-[#1B6CA8]'
                          : isCompleted
                            ? 'text-slate-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </div>
    </header>
  )
}
