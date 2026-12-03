import { useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckSquare,
  ListChecks,
  Percent,
  Plus,
  Receipt,
  Trash2,
  Users,
} from 'lucide-react'
import type {
  BillItem,
  CalculationResult,
  EqualBillState,
  Participant,
  SplitMode,
} from '../types/splitly'
import {
  formatNumberInput,
  formatRupiah,
  getAvatarTheme,
  getInitials,
  parseRupiahInput,
} from '../utils/formatters'

interface StepTwoBillProps {
  participants: Participant[]
  mode: SplitMode
  items: BillItem[]
  equal: EqualBillState
  extraFee: number
  discount: number
  calculation: CalculationResult
  onChangeMode: (mode: SplitMode) => void
  onAddItem: (name: string, price: number) => void
  onUpdateItem: (id: string, patch: Partial<Omit<BillItem, 'id'>>) => void
  onRemoveItem: (id: string) => void
  onToggleItemParticipant: (itemId: string, participantId: string) => void
  onToggleItemSelectAll: (itemId: string) => void
  onChangeEqualAmount: (amount: number) => void
  onToggleEqualParticipant: (participantId: string) => void
  onToggleEqualSelectAll: () => void
  onChangeExtraFee: (amount: number) => void
  onChangeDiscount: (amount: number) => void
  onBack: () => void
  onNext: () => void
}

export function StepTwoBill({
  participants,
  mode,
  items,
  equal,
  extraFee,
  discount,
  calculation,
  onChangeMode,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
  onToggleItemParticipant,
  onToggleItemSelectAll,
  onChangeEqualAmount,
  onToggleEqualParticipant,
  onToggleEqualSelectAll,
  onChangeExtraFee,
  onChangeDiscount,
  onBack,
  onNext,
}: StepTwoBillProps) {
  const [newItemName, setNewItemName] = useState('')
  const [newItemPrice, setNewItemPrice] = useState(0)
  const [validationMsg, setValidationMsg] = useState<string | null>(null)
  const itemNameInputRef = useRef<HTMLInputElement>(null)

  const handleAddItemSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = newItemName.trim()
    if (!trimmed && newItemPrice <= 0) {
      setValidationMsg('Isi nama menu atau harga item terlebih dahulu.')
      itemNameInputRef.current?.focus()
      return
    }
    onAddItem(trimmed || `Item ${items.length + 1}`, newItemPrice)
    setNewItemName('')
    setNewItemPrice(0)
    setValidationMsg(null)
    itemNameInputRef.current?.focus()
  }

  const handleProceed = () => {
    if (mode === 'per_item') {
      if (items.length === 0) {
        setValidationMsg('Tambahkan minimal 1 item tagihan sebelum melihat hasil.')
        itemNameInputRef.current?.focus()
        return
      }
      if (calculation.unassignedItemIds.length > 0) {
        setValidationMsg(
          `Ada ${calculation.unassignedItemIds.length} item yang belum dipilih pesertanya. Ketuk nama peserta pada item bertanda pink.`,
        )
        const firstUnassignedEl = document.getElementById(
          `bill-item-${calculation.unassignedItemIds[0]}`,
        )
        firstUnassignedEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }
      if (calculation.subtotalTotal === 0 && extraFee === 0) {
        setValidationMsg('Masukkan harga minimal pada salah satu item tagihan.')
        return
      }
    } else {
      if (equal.participantIds.length === 0) {
        setValidationMsg('Pilih minimal 1 peserta yang ikut patungan.')
        return
      }
      if (equal.totalAmount === 0 && extraFee === 0) {
        setValidationMsg('Masukkan nominal total tagihan terlebih dahulu.')
        return
      }
    }

    setValidationMsg(null)
    onNext()
  }

  const allEqualSelected =
    participants.length > 0 &&
    participants.every((p) => equal.participantIds.includes(p.id))

  const equalEstimate =
    equal.participantIds.length > 0
      ? Math.round(calculation.finalTotal / equal.participantIds.length)
      : 0

  return (
    <div className="animate-step-enter space-y-4 pb-28">
      {/* Mode Switcher */}
      <section className="rounded-3xl border border-[#DCEEFB] bg-white p-1.5 shadow-[0_8px_24px_-12px_rgba(59,154,225,0.16)]">
        <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Mode pembagian">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'per_item'}
            onClick={() => {
              setValidationMsg(null)
              onChangeMode('per_item')
            }}
            className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-bold transition-all ${
              mode === 'per_item'
                ? 'bg-[#3B9AE1] text-white shadow-[0_4px_14px_-4px_rgba(59,154,225,0.65)]'
                : 'text-slate-600 hover:bg-[#F4FAFF] hover:text-[#1D6FA8]'
            }`}
          >
            <ListChecks className="h-4 w-4" />
            <span>Per Item</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'equal'}
            onClick={() => {
              setValidationMsg(null)
              onChangeMode('equal')
            }}
            className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-bold transition-all ${
              mode === 'equal'
                ? 'bg-[#3B9AE1] text-white shadow-[0_4px_14px_-4px_rgba(59,154,225,0.65)]'
                : 'text-slate-600 hover:bg-[#F4FAFF] hover:text-[#1D6FA8]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Bagi Rata</span>
          </button>
        </div>
      </section>

      {validationMsg && (
        <div
          role="alert"
          className="animate-shake flex items-start gap-2.5 rounded-2xl border border-[#FB929E] bg-[#FFF5F7] px-3.5 py-3 text-xs font-semibold text-[#C83E59]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F46B84]" />
          <span>{validationMsg}</span>
        </div>
      )}

      {mode === 'per_item' ? (
        <div className="space-y-3.5">
          {/* Quick Add Item Form */}
          <section className="rounded-3xl border border-[#DCEEFB] bg-white p-4 shadow-[0_8px_28px_-12px_rgba(59,154,225,0.16)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#EAF6FF] text-[#3B9AE1]">
                  <Receipt className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">
                  Tambah Item Menu
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {items.length} item
              </span>
            </div>

            <form onSubmit={handleAddItemSubmit} className="mt-3 space-y-2.5">
              <div className="grid grid-cols-12 gap-2">
                <input
                  ref={itemNameInputRef}
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Nama item (misal: Es Kopi Susu)"
                  maxLength={45}
                  className="col-span-7 rounded-2xl border border-[#DCEEFB] bg-[#F8FCFF] px-3 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-[#3B9AE1] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#AEDEFC]/45"
                />
                <div className="relative col-span-5">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatNumberInput(newItemPrice)}
                    onChange={(e) =>
                      setNewItemPrice(parseRupiahInput(e.target.value))
                    }
                    placeholder="0"
                    aria-label="Harga item baru"
                    className="tabular-nums w-full rounded-2xl border border-[#DCEEFB] bg-[#F8FCFF] py-2.5 pl-8 pr-3 text-right text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:border-[#3B9AE1] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#AEDEFC]/45"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#EAF6FF] px-4 py-2.5 text-sm font-bold text-[#1D6FA8] ring-1 ring-[#B8E1FC] transition-all hover:bg-[#DCEFFE] active:scale-[0.99]"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Tambah ke Daftar
              </button>
            </form>
          </section>

          {/* Item List */}
          {items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#CBE7FC] bg-white/80 px-5 py-8 text-center">
              <p className="text-sm font-bold text-slate-600">
                Belum ada item tagihan
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Masukkan nama menu dan harganya di atas, lalu tap siapa saja yang ikut memesan.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item, idx) => {
                const validCount = item.assigneeIds.filter((id) =>
                  participants.some((p) => p.id === id),
                ).length
                const isUnassigned = validCount === 0
                const allSelected =
                  participants.length > 0 && validCount === participants.length
                const perPersonShare =
                  validCount > 0 ? Math.round(item.price / validCount) : 0

                return (
                  <article
                    key={item.id}
                    id={`bill-item-${item.id}`}
                    className={`rounded-3xl border p-4 transition-all ${
                      isUnassigned
                        ? 'border-[#FB929E] bg-[#FFF8F9] shadow-[0_6px_20px_-10px_rgba(244,107,132,0.3)]'
                        : 'border-[#DCEEFB] bg-white shadow-[0_8px_24px_-12px_rgba(59,154,225,0.14)]'
                    }`}
                  >
                    {/* Top row: editable name, price, delete */}
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F4FAFF] text-[11px] font-bold text-[#2B82C9] tabular-nums">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          onUpdateItem(item.id, { name: e.target.value })
                        }
                        aria-label={`Nama item ${idx + 1}`}
                        className="min-w-0 flex-1 rounded-xl border border-transparent bg-transparent px-2 py-1 text-sm font-bold text-slate-800 hover:border-[#DCEEFB] focus:border-[#3B9AE1] focus:bg-white focus:outline-none"
                      />
                      <div className="relative w-32 shrink-0">
                        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                          Rp
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={formatNumberInput(item.price)}
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              price: parseRupiahInput(e.target.value),
                            })
                          }
                          placeholder="0"
                          aria-label={`Harga ${item.name}`}
                          className="tabular-nums w-full rounded-xl border border-[#DCEEFB] bg-[#F8FCFF] py-1.5 pl-7 pr-2.5 text-right text-sm font-bold text-slate-800 focus:border-[#3B9AE1] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="shrink-0 rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-[#FFF0F3] hover:text-[#E3536E]"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Sub-row: select all + status */}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      {isUnassigned ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFE8EC] px-2.5 py-0.5 text-[11px] font-bold text-[#D64B66]">
                          <AlertCircle className="h-3 w-3" />
                          0 peserta — pilih penanggung
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                          {validCount} orang •{' '}
                          <span className="text-[#1D6FA8]">
                            {formatRupiah(perPersonShare)}/orang
                          </span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleItemSelectAll(item.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          allSelected
                            ? 'bg-[#3B9AE1]/12 text-[#1D6FA8]'
                            : 'bg-[#F4FAFF] text-slate-600 hover:bg-[#E6F4FE] hover:text-[#1D6FA8]'
                        }`}
                      >
                        <CheckSquare className="h-3 w-3" />
                        {allSelected ? 'Batal Semua' : 'Pilih Semua'}
                      </button>
                    </div>

                    {/* Participant chips */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {participants.map((person, pIdx) => {
                        const selected = item.assigneeIds.includes(person.id)
                        return (
                          <button
                            key={person.id}
                            type="button"
                            onClick={() =>
                              onToggleItemParticipant(item.id, person.id)
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                              selected
                                ? 'bg-[#3B9AE1] text-white shadow-xs'
                                : 'border border-[#DCEEFB] bg-white text-slate-600 hover:border-[#AEDEFC] hover:bg-[#F4FAFF]'
                            }`}
                          >
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-extrabold ${
                                selected
                                  ? 'bg-white/25 text-white'
                                  : getAvatarTheme(pIdx)
                              }`}
                            >
                              {selected ? (
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              ) : (
                                getInitials(person.name)
                              )}
                            </span>
                            <span>{person.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        /* Mode Bagi Rata */
        <section className="rounded-3xl border border-[#DCEEFB] bg-white p-4 sm:p-5 shadow-[0_8px_28px_-12px_rgba(59,154,225,0.16)] space-y-4">
          <div>
            <label
              htmlFor="equal-total-input"
              className="block text-sm font-bold text-slate-900"
            >
              Total Tagihan Utama
            </label>
            <p className="text-xs text-slate-400">
              Nominal sebelum pajak, ongkir, atau diskon tambahan
            </p>
            <div className="relative mt-2.5">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-slate-400">
                Rp
              </span>
              <input
                id="equal-total-input"
                type="text"
                inputMode="numeric"
                value={formatNumberInput(equal.totalAmount)}
                onChange={(e) =>
                  onChangeEqualAmount(parseRupiahInput(e.target.value))
                }
                placeholder="0"
                className="tabular-nums w-full rounded-2xl border border-[#DCEEFB] bg-[#F8FCFF] py-3.5 pl-12 pr-4 text-right text-2xl font-extrabold text-slate-900 placeholder:text-slate-300 focus:border-[#3B9AE1] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#AEDEFC]/45"
              />
            </div>
          </div>

          <div
            className={`rounded-2xl border p-3.5 transition-colors ${
              calculation.isEqualParticipantsEmpty
                ? 'border-[#FB929E] bg-[#FFF8F9]'
                : 'border-[#E6F4FE] bg-[#F8FCFF]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">
                Ikut Patungan ({equal.participantIds.length}/{participants.length})
              </span>
              <button
                type="button"
                onClick={onToggleEqualSelectAll}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#1D6FA8] ring-1 ring-[#CBE7FC] hover:bg-[#EAF6FF]"
              >
                <CheckSquare className="h-3 w-3" />
                {allEqualSelected ? 'Batal Semua' : 'Pilih Semua'}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {participants.map((person, idx) => {
                const selected = equal.participantIds.includes(person.id)
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => onToggleEqualParticipant(person.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                      selected
                        ? 'bg-[#3B9AE1] text-white shadow-xs'
                        : 'border border-[#DCEEFB] bg-white text-slate-600 hover:border-[#AEDEFC]'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-extrabold ${
                        selected
                          ? 'bg-white/25 text-white'
                          : getAvatarTheme(idx)
                      }`}
                    >
                      {selected ? (
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      ) : (
                        getInitials(person.name)
                      )}
                    </span>
                    <span>{person.name}</span>
                  </button>
                )
              })}
            </div>

            {calculation.isEqualParticipantsEmpty && (
              <p className="mt-2.5 flex items-center gap-1 text-[11px] font-bold text-[#D64B66]">
                <AlertCircle className="h-3.5 w-3.5" />
                Pilih minimal 1 peserta untuk membagi tagihan.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#EAF6FF] px-4 py-3">
            <span className="text-xs font-semibold text-[#1D6FA8]">
              Estimasi per orang
            </span>
            <span className="tabular-nums text-base font-extrabold text-[#175A8C]">
              {equal.participantIds.length > 0
                ? formatRupiah(equalEstimate)
                : '—'}
            </span>
          </div>
        </section>
      )}

      {/* Pajak, Biaya Layanan & Diskon */}
      <section className="rounded-3xl border border-[#DCEEFB] bg-white p-4 sm:p-5 shadow-[0_8px_28px_-12px_rgba(59,154,225,0.16)]">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#EAF6FF] text-[#3B9AE1]">
            <Percent className="h-3.5 w-3.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Pajak, Biaya Layanan &amp; Diskon
            </h2>
            <p className="text-[11px] text-slate-400">
              {mode === 'per_item'
                ? 'Opsional • dibagi proporsional sesuai belanja tiap orang'
                : 'Opsional • dibagi rata ke peserta terpilih'}
            </p>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="extra-fee-input"
              className="block text-xs font-semibold text-slate-600"
            >
              Pajak / Servis / Ongkir (+)
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                Rp
              </span>
              <input
                id="extra-fee-input"
                type="text"
                inputMode="numeric"
                value={formatNumberInput(extraFee)}
                onChange={(e) =>
                  onChangeExtraFee(parseRupiahInput(e.target.value))
                }
                placeholder="0"
                className="tabular-nums w-full rounded-2xl border border-[#DCEEFB] bg-[#F8FCFF] py-2.5 pl-8 pr-3 text-right text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:border-[#3B9AE1] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#AEDEFC]/45"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="discount-input"
              className="block text-xs font-semibold text-slate-600"
            >
              Diskon / Promo (-)
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                Rp
              </span>
              <input
                id="discount-input"
                type="text"
                inputMode="numeric"
                value={formatNumberInput(discount)}
                onChange={(e) =>
                  onChangeDiscount(parseRupiahInput(e.target.value))
                }
                placeholder="0"
                className="tabular-nums w-full rounded-2xl border border-[#DCEEFB] bg-[#F8FCFF] py-2.5 pl-8 pr-3 text-right text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:border-[#3B9AE1] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#AEDEFC]/45"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCEEFB] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[500px] items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold text-slate-400">
              Total Akhir
            </span>
            <span className="tabular-nums block truncate text-lg font-extrabold text-slate-900">
              {formatRupiah(calculation.finalTotal)}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DCEEFB] bg-[#F8FCFF] text-slate-600 transition-colors hover:bg-[#EAF6FF] hover:text-[#1D6FA8]"
              aria-label="Kembali ke Langkah 1"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleProceed}
              className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-[#3B9AE1] px-4 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(59,154,225,0.75)] transition-all hover:bg-[#2E89CE] active:scale-[0.98]"
            >
              <span>Lihat Hasil</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
