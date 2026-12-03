import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Car,
  Coffee,
  Compass,
  Crown,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react'
import type { Participant } from '../types/splitly'
import { getAvatarTheme, getInitials } from '../utils/formatters'

interface StepOneSessionProps {
  eventTitle: string
  participants: Participant[]
  payerId: string
  onChangeEventTitle: (title: string) => void
  onAddParticipant: (name: string) => { ok: boolean; error?: string }
  onRemoveParticipant: (id: string) => void
  onSelectPayer: (id: string) => void
  onLoadDemo: () => void
  onNext: () => void
}

const QUICK_TITLES = [
  { label: 'Makan Siang', icon: Utensils },
  { label: 'Ngopi Sore', icon: Coffee },
  { label: 'Grab / Gojek', icon: Car },
  { label: 'Trip Weekend', icon: Compass },
] as const

export function StepOneSession({
  eventTitle,
  participants,
  payerId,
  onChangeEventTitle,
  onAddParticipant,
  onRemoveParticipant,
  onSelectPayer,
  onLoadDemo,
  onNext,
}: StepOneSessionProps) {
  const [nameInput, setNameInput] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [shake, setShake] = useState(false)

  const triggerError = (msg: string) => {
    setErrorMsg(msg)
    setShake(true)
    window.setTimeout(() => setShake(false), 300)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const res = onAddParticipant(nameInput)
    if (!res.ok) {
      triggerError(res.error ?? 'Nama tidak valid.')
      return
    }
    setNameInput('')
    setErrorMsg(null)
  }

  const canProceed = participants.length >= 2 && Boolean(payerId)
  const remainingNeeded = Math.max(0, 2 - participants.length)

  return (
    <div className="animate-step-enter space-y-4">
      {/* Card 1: Judul Acara */}
      <section className="rounded-3xl border border-[#DCEEFB] bg-white p-4 sm:p-5 shadow-[0_8px_28px_-12px_rgba(59,154,225,0.16)]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-slate-900">
              Judul Acara
            </h2>
            <p className="text-xs text-slate-400">
              Opsional — biar gampang diingat di grup chat
            </p>
          </div>
          {participants.length === 0 && (
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1 rounded-full border border-[#CBE7FC] bg-[#F4FAFF] px-2.5 py-1 text-[11px] font-semibold text-[#2B82C9] transition-colors hover:bg-[#E6F4FE]"
            >
              <Sparkles className="h-3 w-3 text-[#FB929E]" />
              Coba Contoh
            </button>
          )}
        </div>

        <input
          type="text"
          value={eventTitle}
          onChange={(e) => onChangeEventTitle(e.target.value)}
          placeholder="Contoh: Makan malam bareng tim..."
          maxLength={60}
          className="mt-3 w-full rounded-2xl border border-[#DCEEFB] bg-[#F8FCFF] px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-[#3B9AE1] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#AEDEFC]/45 transition-all"
        />

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {QUICK_TITLES.map(({ label, icon: Icon }) => {
            const active = eventTitle.trim().toLowerCase() === label.toLowerCase()
            return (
              <button
                key={label}
                type="button"
                onClick={() => onChangeEventTitle(active ? '' : label)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#3B9AE1] text-white shadow-sm'
                    : 'border border-[#DCEEFB] bg-[#F4FAFF] text-slate-600 hover:border-[#AEDEFC] hover:bg-[#EAF6FF] hover:text-[#1F6CA8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            )
          })}
        </div>
      </section>

      {/* Card 2: Peserta Patungan */}
      <section className="rounded-3xl border border-[#DCEEFB] bg-white p-4 sm:p-5 shadow-[0_8px_28px_-12px_rgba(59,154,225,0.16)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF6FF] text-[#3B9AE1]">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">
                Peserta Patungan
              </h2>
              <p className="text-xs text-slate-400">
                Masukkan minimal 2 orang
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums ${
              participants.length >= 2
                ? 'bg-[#EAF6FF] text-[#1D6FA8]'
                : 'bg-[#FFF3F5] text-[#D64B66]'
            }`}
          >
            {participants.length} orang
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-3.5">
          <div className={`flex gap-2 ${shake ? 'animate-shake' : ''}`}>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value)
                if (errorMsg) setErrorMsg(null)
              }}
              placeholder="Nama peserta (misal: Budi)..."
              maxLength={28}
              aria-label="Nama peserta baru"
              className={`min-w-0 flex-1 rounded-2xl border px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-3 transition-all ${
                errorMsg
                  ? 'border-[#FB929E] bg-[#FFF8F9] focus:border-[#F46B84] focus:ring-[#FB929E]/30'
                  : 'border-[#DCEEFB] bg-[#F8FCFF] focus:border-[#3B9AE1] focus:ring-[#AEDEFC]/45'
              }`}
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-[#3B9AE1] px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,154,225,0.6)] transition-all hover:bg-[#2E89CE] active:scale-[0.97]"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Tambah
            </button>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="mt-2 text-xs font-semibold text-[#D64B66]"
            >
              {errorMsg}
            </p>
          )}
        </form>

        {participants.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#CBE7FC] bg-[#F8FCFF] px-4 py-6 text-center">
            <p className="text-sm font-semibold text-slate-600">
              Belum ada peserta
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Ketik nama teman lalu tekan <span className="font-semibold text-[#3B9AE1]">Enter</span> atau tombol Tambah.
            </p>
          </div>
        ) : (
          <ul className="mt-3.5 space-y-2">
            {participants.map((person, index) => {
              const isPayer = person.id === payerId
              return (
                <li
                  key={person.id}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2 transition-all ${
                    isPayer
                      ? 'border-[#AEDEFC] bg-[#F4FAFF]'
                      : 'border-slate-100 bg-slate-50/60 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ${getAvatarTheme(index)}`}
                    >
                      {getInitials(person.name)}
                    </span>
                    <span className="truncate text-sm font-semibold text-slate-800">
                      {person.name}
                    </span>
                    {isPayer && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#3B9AE1]/12 px-2 py-0.5 text-[10px] font-bold text-[#1D6FA8]">
                        <Crown className="h-2.5 w-2.5" />
                        Pembayar
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveParticipant(person.id)}
                    className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-[#FFF0F3] hover:text-[#E3536E]"
                    aria-label={`Hapus ${person.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Card 3: Pembayar Utama */}
      <section className="rounded-3xl border border-[#DCEEFB] bg-white p-4 sm:p-5 shadow-[0_8px_28px_-12px_rgba(59,154,225,0.16)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF6FF] text-[#3B9AE1]">
            <Wallet className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-[15px] font-bold text-slate-900">
              Pembayar Utama
            </h2>
            <p className="text-xs text-slate-400">
              Siapa yang menalangi tagihan di awal?
            </p>
          </div>
        </div>

        {participants.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            Tambahkan peserta terlebih dahulu untuk memilih pembayar utama.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {participants.map((person, index) => {
              const selected = person.id === payerId
              return (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => onSelectPayer(person.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-bold transition-all ${
                    selected
                      ? 'bg-[#3B9AE1] text-white shadow-[0_4px_14px_-4px_rgba(59,154,225,0.65)] ring-2 ring-[#AEDEFC]'
                      : 'border border-[#DCEEFB] bg-[#F8FCFF] text-slate-700 hover:border-[#AEDEFC] hover:bg-[#EAF6FF]'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                      selected
                        ? 'bg-white/25 text-white'
                        : getAvatarTheme(index)
                    }`}
                  >
                    {getInitials(person.name)}
                  </span>
                  <span>{person.name}</span>
                  {selected && <Crown className="h-3.5 w-3.5 text-white" />}
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Action Footer */}
      <div className="pt-1">
        <button
          type="button"
          disabled={!canProceed}
          onClick={onNext}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold transition-all ${
            canProceed
              ? 'bg-[#3B9AE1] text-white shadow-[0_10px_24px_-8px_rgba(59,154,225,0.75)] hover:bg-[#2D8AD0] active:scale-[0.99]'
              : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
          }`}
        >
          <span>
            {canProceed
              ? 'Lanjut Input Tagihan'
              : `Tambah ${remainingNeeded} peserta lagi untuk lanjut`}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
