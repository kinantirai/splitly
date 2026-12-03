import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  Crown,
  MessageCircle,
  RotateCcw,
} from 'lucide-react'
import type {
  CalculationResult,
  Participant,
  SessionData,
} from '../types/splitly'
import { buildWhatsAppSummary } from '../utils/calculator'
import { formatRupiah, getAvatarTheme, getInitials } from '../utils/formatters'

interface StepThreeSummaryProps {
  session: SessionData
  participants: Participant[]
  calculation: CalculationResult
  onChangePaymentInfo: (value: string) => void
  onEditBill: () => void
  onRequestReset: () => void
}

export function StepThreeSummary({
  session,
  participants,
  calculation,
  onChangePaymentInfo,
  onEditBill,
  onRequestReset,
}: StepThreeSummaryProps) {
  const [showDetails, setShowDetails] = useState(false)
  const [copied, setCopied] = useState(false)

  const title = session.eventTitle.trim() || 'Patungan Bersama'
  const modeLabel = session.mode === 'per_item' ? 'Per Item' : 'Bagi Rata'
  const payerName = calculation.payerBreakdown?.name || 'Pembayar Utama'
  const whatsAppText = buildWhatsAppSummary(session, calculation)

  const totalToCollect = calculation.transfers.reduce(
    (sum, item) => sum + item.owesToPayer,
    0,
  )

  const getParticipantIndex = (id: string) =>
    Math.max(
      0,
      participants.findIndex((p) => p.id === id),
    )

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(whatsAppText)
      } else {
        throw new Error('Clipboard API unavailable')
      }
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = whatsAppText
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }

    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }

  return (
    <div className="animate-step-enter space-y-4 pb-8">
      {/* Hero Summary Receipt Card */}
      <section className="overflow-hidden rounded-3xl border border-[#DCEEFB] bg-white shadow-[0_12px_32px_-14px_rgba(59,154,225,0.22)]">
        <div
          className="px-5 pt-5 pb-4"
          style={{
            background:
              'linear-gradient(155deg, #EAF6FF 0%, #F4FAFF 58%, #FFFFFF 100%)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#1D6FA8] ring-1 ring-[#CBE7FC]">
              {modeLabel} • {participants.length} peserta
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#3B9AE1]/12 px-2.5 py-1 text-[11px] font-bold text-[#1D6FA8]">
              <Crown className="h-3 w-3" />
              Ditalangi {payerName}
            </span>
          </div>

          <h2 className="mt-3 text-lg font-extrabold tracking-tight text-slate-900">
            {title}
          </h2>

          <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-[#DCEEFB] pt-3">
            <span className="text-xs font-semibold text-slate-500">
              Total Akhir Tagihan
            </span>
            <span className="tabular-nums text-2xl font-extrabold text-slate-900">
              {formatRupiah(calculation.finalTotal)}
            </span>
          </div>

          {(calculation.extraFee > 0 || calculation.discount > 0) && (
            <div className="mt-1.5 flex flex-wrap justify-end gap-x-3 gap-y-1 text-[11px] font-medium text-slate-500 tabular-nums">
              <span>Subtotal {formatRupiah(calculation.subtotalTotal)}</span>
              {calculation.extraFee > 0 && (
                <span>+ Biaya {formatRupiah(calculation.extraFee)}</span>
              )}
              {calculation.discount > 0 && (
                <span className="text-[#D64B66]">
                  - Diskon {formatRupiah(calculation.discount)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Reconciliation Note */}
        {calculation.roundingDiff !== 0 && (
          <div className="border-t border-[#E6F4FE] bg-[#F8FCFF] px-5 py-2.5 text-[11px] font-medium text-slate-500">
            Penyesuaian pembulatan{' '}
            <span className="font-bold text-[#1D6FA8] tabular-nums">
              {calculation.roundingDiff > 0 ? '+' : ''}
              {formatRupiah(calculation.roundingDiff)}
            </span>{' '}
            diterapkan ke pembayar utama agar total pembagian tepat sama.
          </div>
        )}
      </section>

      {/* Daftar Transfer */}
      <section className="rounded-3xl border border-[#DCEEFB] bg-white p-4 sm:p-5 shadow-[0_8px_28px_-12px_rgba(59,154,225,0.16)]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900">
              Daftar Transfer
            </h3>
            <p className="text-xs text-slate-400">
              Total diterima {payerName}:{' '}
              <span className="font-bold text-[#1D6FA8] tabular-nums">
                {formatRupiah(totalToCollect)}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-[#DCEEFB] bg-[#F8FCFF] px-3 py-1.5 text-[11px] font-bold text-[#1D6FA8] transition-colors hover:bg-[#EAF6FF]"
          >
            <span>{showDetails ? 'Tutup Rincian' : 'Lihat Rincian'}</span>
            {showDetails ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <ul className="mt-3.5 space-y-2.5">
          {calculation.transfers.map((item) => {
            const pIdx = getParticipantIndex(item.participantId)
            return (
              <li
                key={item.participantId}
                className="rounded-2xl border border-[#E6F4FE] bg-[#FBFDFF] px-3.5 py-3 transition-colors hover:border-[#CBE7FC]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ${getAvatarTheme(pIdx)}`}
                    >
                      {getInitials(item.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-800">
                        {item.name}
                      </p>
                      <p className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                        <span>Transfer ke</span>
                        <ArrowRight className="h-2.5 w-2.5 text-[#3B9AE1]" />
                        <span className="font-semibold text-slate-600">
                          {payerName}
                        </span>
                      </p>
                    </div>
                  </div>

                  <span className="tabular-nums shrink-0 text-base font-extrabold text-[#175A8C]">
                    {formatRupiah(item.owesToPayer)}
                  </span>
                </div>

                {showDetails && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2 text-[11px] font-medium text-slate-500 tabular-nums">
                    <span>Subtotal: {formatRupiah(item.subtotal)}</span>
                    {item.extraFeeShare > 0 && (
                      <span>+ Biaya: {formatRupiah(item.extraFeeShare)}</span>
                    )}
                    {item.discountShare > 0 && (
                      <span className="text-[#D64B66]">
                        - Diskon: {formatRupiah(item.discountShare)}
                      </span>
                    )}
                  </div>
                )}
              </li>
            )
          })}

          {/* Primary Payer Highlight Row */}
          {calculation.payerBreakdown && (
            <li className="rounded-2xl border border-[#AEDEFC] bg-[#F4FAFF] px-3.5 py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ${getAvatarTheme(getParticipantIndex(calculation.payerBreakdown.participantId))}`}
                  >
                    {getInitials(calculation.payerBreakdown.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {calculation.payerBreakdown.name}
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#3B9AE1] px-2 py-0.5 text-[10px] font-bold text-white">
                        <Crown className="h-2.5 w-2.5" />
                        Pembayar Utama
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-[#1D6FA8]">
                      Sudah menalangi tagihan • Porsi sendiri
                    </p>
                  </div>
                </div>

                <span className="tabular-nums shrink-0 text-sm font-extrabold text-slate-700">
                  {formatRupiah(calculation.payerBreakdown.finalAmount)}
                </span>
              </div>

              {showDetails && (
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#DCEEFB] pt-2 text-[11px] font-medium text-slate-500 tabular-nums">
                  <span>
                    Subtotal: {formatRupiah(calculation.payerBreakdown.subtotal)}
                  </span>
                  {calculation.payerBreakdown.extraFeeShare > 0 && (
                    <span>
                      + Biaya:{' '}
                      {formatRupiah(calculation.payerBreakdown.extraFeeShare)}
                    </span>
                  )}
                  {calculation.payerBreakdown.discountShare > 0 && (
                    <span className="text-[#D64B66]">
                      - Diskon:{' '}
                      {formatRupiah(calculation.payerBreakdown.discountShare)}
                    </span>
                  )}
                  {calculation.payerBreakdown.roundingAdjustment !== 0 && (
                    <span className="text-[#1D6FA8]">
                      Rekonsiliasi:{' '}
                      {calculation.payerBreakdown.roundingAdjustment > 0
                        ? '+'
                        : ''}
                      {formatRupiah(
                        calculation.payerBreakdown.roundingAdjustment,
                      )}
                    </span>
                  )}
                </div>
              )}
            </li>
          )}
        </ul>
      </section>

      {/* Info Rekening & Salin WhatsApp */}
      <section className="rounded-3xl border border-[#DCEEFB] bg-white p-4 sm:p-5 shadow-[0_8px_28px_-12px_rgba(59,154,225,0.16)] space-y-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF6FF] text-[#3B9AE1]">
            <CreditCard className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-[15px] font-bold text-slate-900">
              Bagikan ke Grup Chat
            </h3>
            <p className="text-xs text-slate-400">
              Tambahkan info rekening / e-wallet lalu salin teksnya
            </p>
          </div>
        </div>

        <input
          type="text"
          value={session.paymentInfo}
          onChange={(e) => onChangePaymentInfo(e.target.value)}
          placeholder="Rekening / E-Wallet (opsional, misal: BCA 123456 a.n. Budi)"
          maxLength={100}
          aria-label="Info rekening atau e-wallet"
          className="w-full rounded-2xl border border-[#DCEEFB] bg-[#F8FCFF] px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-[#3B9AE1] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#AEDEFC]/45"
        />

        <div className="rounded-2xl border border-[#E6F4FE] bg-[#F8FCFF] p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1D6FA8]">
              <MessageCircle className="h-3.5 w-3.5" />
              Pratinjau Teks WhatsApp
            </span>
          </div>
          <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-slate-700">
            {whatsAppText}
          </pre>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-white transition-all active:scale-[0.99] ${
            copied
              ? 'bg-emerald-500 shadow-[0_8px_20px_-6px_rgba(16,185,129,0.65)]'
              : 'bg-[#3B9AE1] shadow-[0_10px_24px_-8px_rgba(59,154,225,0.75)] hover:bg-[#2E89CE]'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 stroke-[2.8]" />
              <span>Tersalin ke Clipboard!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Salin Teks</span>
            </>
          )}
        </button>
      </section>

      {/* Bottom Secondary Actions */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onEditBill}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#CBE7FC] bg-white px-4 py-3 text-sm font-bold text-[#1D6FA8] transition-colors hover:bg-[#F4FAFF]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ubah Tagihan</span>
        </button>
        <button
          type="button"
          onClick={onRequestReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#F9CBD2] bg-white px-4 py-3 text-sm font-bold text-[#D64B66] transition-colors hover:bg-[#FFF5F7]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Mulai Sesi Baru</span>
        </button>
      </div>
    </div>
  )
}
