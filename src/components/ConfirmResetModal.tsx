import { RotateCcw, X } from 'lucide-react'

interface ConfirmResetModalProps {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmResetModal({
  open,
  onCancel,
  onConfirm,
}: ConfirmResetModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/35 p-4 backdrop-blur-[2px] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-dialog-title"
    >
      <div className="animate-step-enter w-full max-w-sm rounded-3xl border border-[#DCEEFB] bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF2F4] text-[#E3536E]">
            <RotateCcw className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="reset-dialog-title"
          className="mt-3 text-base font-bold text-slate-900"
        >
          Mulai sesi patungan baru?
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          Semua peserta, daftar tagihan, dan rincian sesi ini akan dihapus agar
          kamu bisa mulai menghitung tagihan baru.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-2xl bg-[#3B9AE1] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#2E89CE] active:scale-[0.98]"
          >
            Ya, Mulai Baru
          </button>
        </div>
      </div>
    </div>
  )
}
