import { useMemo, useState } from 'react'
import { ConfirmResetModal } from './components/ConfirmResetModal'
import { HeaderStepper } from './components/HeaderStepper'
import { StepOneSession } from './components/StepOneSession'
import { StepThreeSummary } from './components/StepThreeSummary'
import { StepTwoBill } from './components/StepTwoBill'
import type { BillItem, SessionData, SplitMode, Step } from './types/splitly'
import { calculateSplit } from './utils/calculator'

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

function createInitialSession(): SessionData {
  return {
    eventTitle: '',
    participants: [],
    payerId: '',
    mode: 'per_item',
    items: [],
    equal: {
      totalAmount: 0,
      participantIds: [],
    },
    extraFee: 0,
    discount: 0,
    paymentInfo: '',
  }
}

export function App() {
  const [step, setStep] = useState<Step>(1)
  const [session, setSession] = useState<SessionData>(createInitialSession)
  const [resetModalOpen, setResetModalOpen] = useState(false)

  const calculation = useMemo(() => calculateSplit(session), [session])

  const canGoToStep2 =
    session.participants.length >= 2 && Boolean(session.payerId)

  const canGoToStep3 = useMemo(() => {
    if (!canGoToStep2) return false
    if (session.mode === 'per_item') {
      return (
        session.items.length > 0 &&
        calculation.unassignedItemIds.length === 0 &&
        (calculation.subtotalTotal > 0 || session.extraFee > 0)
      )
    }
    return (
      !calculation.isEqualParticipantsEmpty &&
      (session.equal.totalAmount > 0 || session.extraFee > 0)
    )
  }, [canGoToStep2, session, calculation])

  const handleStepSelect = (targetStep: Step) => {
    setStep(targetStep)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddParticipant = (
    rawName: string,
  ): { ok: boolean; error?: string } => {
    const trimmed = rawName.trim().replace(/\s+/g, ' ')
    if (!trimmed) {
      return { ok: false, error: 'Nama peserta tidak boleh kosong.' }
    }

    const exists = session.participants.some(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase(),
    )
    if (exists) {
      return { ok: false, error: `Nama "${trimmed}" sudah ada di daftar.` }
    }

    const newId = createId('p')
    setSession((prev) => ({
      ...prev,
      participants: [...prev.participants, { id: newId, name: trimmed }],
      payerId: prev.payerId || newId,
      equal: {
        ...prev.equal,
        participantIds: [...prev.equal.participantIds, newId],
      },
    }))
    return { ok: true }
  }

  const handleRemoveParticipant = (id: string) => {
    setSession((prev) => {
      const remaining = prev.participants.filter((p) => p.id !== id)
      const nextPayerId =
        prev.payerId === id ? (remaining[0]?.id ?? '') : prev.payerId

      return {
        ...prev,
        participants: remaining,
        payerId: nextPayerId,
        items: prev.items.map((item) => ({
          ...item,
          assigneeIds: item.assigneeIds.filter((aid) => aid !== id),
        })),
        equal: {
          ...prev.equal,
          participantIds: prev.equal.participantIds.filter((pid) => pid !== id),
        },
      }
    })
  }

  const handleLoadDemo = () => {
    const p1 = createId('p')
    const p2 = createId('p')
    const p3 = createId('p')
    const p4 = createId('p')

    setSession({
      eventTitle: 'Ngopi Sore',
      participants: [
        { id: p1, name: 'Budi' },
        { id: p2, name: 'Ani' },
        { id: p3, name: 'Citra' },
        { id: p4, name: 'Dimas' },
      ],
      payerId: p1,
      mode: 'per_item',
      items: [
        {
          id: createId('i'),
          name: 'Kopi Susu Gula Aren',
          price: 32000,
          assigneeIds: [p1],
        },
        {
          id: createId('i'),
          name: 'Matcha Latte',
          price: 38000,
          assigneeIds: [p2],
        },
        {
          id: createId('i'),
          name: 'Croissant Butter',
          price: 45000,
          assigneeIds: [p3, p4],
        },
        {
          id: createId('i'),
          name: 'Truffle Fries (Sharing)',
          price: 55000,
          assigneeIds: [p1, p2, p3, p4],
        },
      ],
      equal: {
        totalAmount: 170000,
        participantIds: [p1, p2, p3, p4],
      },
      extraFee: 17000,
      discount: 15000,
      paymentInfo: 'BCA 1234567890 a.n. Budi',
    })
  }

  const handleAddItem = (name: string, price: number) => {
    const newItem: BillItem = {
      id: createId('i'),
      name,
      price,
      assigneeIds: [],
    }
    setSession((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }))
  }

  const handleUpdateItem = (
    id: string,
    patch: Partial<Omit<BillItem, 'id'>>,
  ) => {
    setSession((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }))
  }

  const handleRemoveItem = (id: string) => {
    setSession((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }))
  }

  const handleToggleItemParticipant = (itemId: string, participantId: string) => {
    setSession((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item
        const exists = item.assigneeIds.includes(participantId)
        return {
          ...item,
          assigneeIds: exists
            ? item.assigneeIds.filter((id) => id !== participantId)
            : [...item.assigneeIds, participantId],
        }
      }),
    }))
  }

  const handleToggleItemSelectAll = (itemId: string) => {
    setSession((prev) => {
      const allIds = prev.participants.map((p) => p.id)
      return {
        ...prev,
        items: prev.items.map((item) => {
          if (item.id !== itemId) return item
          const allSelected =
            allIds.length > 0 &&
            allIds.every((id) => item.assigneeIds.includes(id))
          return {
            ...item,
            assigneeIds: allSelected ? [] : allIds,
          }
        }),
      }
    })
  }

  const handleToggleEqualParticipant = (participantId: string) => {
    setSession((prev) => {
      const exists = prev.equal.participantIds.includes(participantId)
      return {
        ...prev,
        equal: {
          ...prev.equal,
          participantIds: exists
            ? prev.equal.participantIds.filter((id) => id !== participantId)
            : [...prev.equal.participantIds, participantId],
        },
      }
    })
  }

  const handleToggleEqualSelectAll = () => {
    setSession((prev) => {
      const allIds = prev.participants.map((p) => p.id)
      const allSelected =
        allIds.length > 0 &&
        allIds.every((id) => prev.equal.participantIds.includes(id))
      return {
        ...prev,
        equal: {
          ...prev.equal,
          participantIds: allSelected ? [] : allIds,
        },
      }
    })
  }

  const handleConfirmReset = () => {
    setSession(createInitialSession())
    setResetModalOpen(false)
    handleStepSelect(1)
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <HeaderStepper
        currentStep={step}
        canGoToStep2={canGoToStep2}
        canGoToStep3={canGoToStep3}
        onStepSelect={handleStepSelect}
      />

      <main className="mx-auto w-full max-w-[500px] flex-1 px-4 pt-4 pb-8">
        {step === 1 && (
          <StepOneSession
            eventTitle={session.eventTitle}
            participants={session.participants}
            payerId={session.payerId}
            onChangeEventTitle={(eventTitle) =>
              setSession((prev) => ({ ...prev, eventTitle }))
            }
            onAddParticipant={handleAddParticipant}
            onRemoveParticipant={handleRemoveParticipant}
            onSelectPayer={(payerId) =>
              setSession((prev) => ({ ...prev, payerId }))
            }
            onLoadDemo={handleLoadDemo}
            onNext={() => handleStepSelect(2)}
          />
        )}

        {step === 2 && (
          <StepTwoBill
            participants={session.participants}
            mode={session.mode}
            items={session.items}
            equal={session.equal}
            extraFee={session.extraFee}
            discount={session.discount}
            calculation={calculation}
            onChangeMode={(mode: SplitMode) =>
              setSession((prev) => ({ ...prev, mode }))
            }
            onAddItem={handleAddItem}
            onUpdateItem={handleUpdateItem}
            onRemoveItem={handleRemoveItem}
            onToggleItemParticipant={handleToggleItemParticipant}
            onToggleItemSelectAll={handleToggleItemSelectAll}
            onChangeEqualAmount={(totalAmount) =>
              setSession((prev) => ({
                ...prev,
                equal: { ...prev.equal, totalAmount },
              }))
            }
            onToggleEqualParticipant={handleToggleEqualParticipant}
            onToggleEqualSelectAll={handleToggleEqualSelectAll}
            onChangeExtraFee={(extraFee) =>
              setSession((prev) => ({ ...prev, extraFee }))
            }
            onChangeDiscount={(discount) =>
              setSession((prev) => ({ ...prev, discount }))
            }
            onBack={() => handleStepSelect(1)}
            onNext={() => handleStepSelect(3)}
          />
        )}

        {step === 3 && (
          <StepThreeSummary
            session={session}
            participants={session.participants}
            calculation={calculation}
            onChangePaymentInfo={(paymentInfo) =>
              setSession((prev) => ({ ...prev, paymentInfo }))
            }
            onEditBill={() => handleStepSelect(2)}
            onRequestReset={() => setResetModalOpen(true)}
          />
        )}
      </main>

      <ConfirmResetModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  )
}

export default App
