import type {
  CalculationResult,
  ParticipantBreakdown,
  SessionData,
} from '../types/splitly'
import { formatRupiah } from './formatters'

/**
 * Menghitung pembagian tagihan sesuai aturan PRD Splitly:
 * - Mode Per Item: harga item dibagi rata ke peserta terpilih, lalu extraFee & discount dibagi proporsional.
 * - Mode Bagi Rata: nominal dibagi rata ke peserta terpilih, begitu pula extraFee & discount.
 * - Pembulatan Rupiah terdekat (Math.round) dan selisih kecil direkonsiliasi ke pembayar utama.
 */
export function calculateSplit(session: SessionData): CalculationResult {
  const participantMap = new Map(session.participants.map((p) => [p.id, p]))
  const subtotalMap = new Map<string, number>(
    session.participants.map((p) => [p.id, 0]),
  )

  const extraFee = Math.max(0, Math.round(session.extraFee || 0))
  const discount = Math.max(0, Math.round(session.discount || 0))

  let subtotalTotal = 0
  let assignedSubtotalTotal = 0
  const unassignedItemIds: string[] = []
  let isEqualParticipantsEmpty = false

  if (session.mode === 'per_item') {
    for (const item of session.items) {
      const price = Math.max(0, Math.round(item.price || 0))
      subtotalTotal += price

      const validAssignees = item.assigneeIds.filter((id) =>
        participantMap.has(id),
      )

      if (validAssignees.length === 0) {
        unassignedItemIds.push(item.id)
        continue
      }

      const share = price / validAssignees.length
      assignedSubtotalTotal += price
      for (const assigneeId of validAssignees) {
        subtotalMap.set(assigneeId, (subtotalMap.get(assigneeId) ?? 0) + share)
      }
    }
  } else {
    const totalAmount = Math.max(0, Math.round(session.equal.totalAmount || 0))
    subtotalTotal = totalAmount

    const validEqualIds = session.equal.participantIds.filter((id) =>
      participantMap.has(id),
    )

    if (validEqualIds.length === 0) {
      isEqualParticipantsEmpty = true
    } else {
      const perPerson = totalAmount / validEqualIds.length
      assignedSubtotalTotal = totalAmount
      for (const pid of validEqualIds) {
        subtotalMap.set(pid, perPerson)
      }
    }
  }

  const finalTotal = Math.round(
    Math.max(0, subtotalTotal + extraFee - discount),
  )

  const validEqualIds =
    session.mode === 'equal'
      ? session.equal.participantIds.filter((id) => participantMap.has(id))
      : []

  const rawBreakdowns: ParticipantBreakdown[] = session.participants.map((p) => {
    const subtotal = subtotalMap.get(p.id) ?? 0
    let extraFeeShare = 0
    let discountShare = 0

    if (assignedSubtotalTotal > 0) {
      const ratio = subtotal / assignedSubtotalTotal
      extraFeeShare = extraFee * ratio
      discountShare = discount * ratio
    } else if (
      session.mode === 'equal' &&
      validEqualIds.length > 0 &&
      validEqualIds.includes(p.id)
    ) {
      extraFeeShare = extraFee / validEqualIds.length
      discountShare = discount / validEqualIds.length
    }

    const rawTotal = Math.max(0, subtotal + extraFeeShare - discountShare)
    const roundedTotal = Math.round(rawTotal)

    return {
      participantId: p.id,
      name: p.name,
      isPayer: p.id === session.payerId,
      subtotal,
      extraFeeShare,
      discountShare,
      rawTotal,
      roundedTotal,
      roundingAdjustment: 0,
      finalAmount: roundedTotal,
      owesToPayer: 0,
    }
  })

  // Rekonsiliasi selisih pembulatan agar total pembagian selalu sama dengan finalTotal
  const hasCompleteAssignment =
    (session.mode === 'per_item' && unassignedItemIds.length === 0) ||
    (session.mode === 'equal' && !isEqualParticipantsEmpty)

  let roundingDiff = 0
  let adjustedParticipantId: string | null = null

  if (hasCompleteAssignment && rawBreakdowns.length > 0) {
    const sumRounded = rawBreakdowns.reduce((acc, b) => acc + b.roundedTotal, 0)
    roundingDiff = finalTotal - sumRounded

    if (roundingDiff !== 0) {
      const payerIndex = rawBreakdowns.findIndex((b) => b.isPayer)
      let targetIndex = payerIndex

      // Jaga agar tidak menjadi negatif bila pembayar utama tidak memiliki porsi dan selisih negatif
      if (
        targetIndex === -1 ||
        rawBreakdowns[targetIndex].roundedTotal + roundingDiff < 0
      ) {
        let bestIndex = -1
        let maxAmount = -1
        rawBreakdowns.forEach((b, idx) => {
          if (b.roundedTotal + roundingDiff >= 0 && b.roundedTotal > maxAmount) {
            maxAmount = b.roundedTotal
            bestIndex = idx
          }
        })
        targetIndex = bestIndex
      }

      if (targetIndex !== -1) {
        rawBreakdowns[targetIndex].roundingAdjustment = roundingDiff
        rawBreakdowns[targetIndex].finalAmount = Math.max(
          0,
          rawBreakdowns[targetIndex].roundedTotal + roundingDiff,
        )
        adjustedParticipantId = rawBreakdowns[targetIndex].participantId
      }
    }
  }

  for (const b of rawBreakdowns) {
    b.owesToPayer = b.isPayer ? 0 : b.finalAmount
  }

  const payerBreakdown = rawBreakdowns.find((b) => b.isPayer) ?? null
  const transfers = rawBreakdowns.filter((b) => !b.isPayer)

  return {
    subtotalTotal,
    assignedSubtotalTotal,
    extraFee,
    discount,
    finalTotal,
    roundingDiff,
    adjustedParticipantId,
    unassignedItemIds,
    isEqualParticipantsEmpty,
    breakdowns: rawBreakdowns,
    transfers,
    payerBreakdown,
  }
}

export function buildWhatsAppSummary(
  session: SessionData,
  result: CalculationResult,
): string {
  const title = session.eventTitle.trim() || 'Patungan Bersama'
  const modeLabel = session.mode === 'per_item' ? 'Per Item' : 'Bagi Rata'
  const payerName = result.payerBreakdown?.name || 'Pembayar Utama'

  const lines: string[] = [
    `*Splitly — ${title}*`,
    `Mode: ${modeLabel}`,
    `Total Tagihan: *${formatRupiah(result.finalTotal)}*`,
  ]

  if (result.extraFee > 0 || result.discount > 0) {
    const details: string[] = [`Subtotal ${formatRupiah(result.subtotalTotal)}`]
    if (result.extraFee > 0) {
      details.push(`Biaya Tambahan +${formatRupiah(result.extraFee)}`)
    }
    if (result.discount > 0) {
      details.push(`Diskon -${formatRupiah(result.discount)}`)
    }
    lines.push(`(${details.join(' • ')})`)
  }

  lines.push(`Dibayar dulu oleh: *${payerName}*`)
  lines.push('')
  lines.push('*Rincian Transfer:*')

  for (const item of result.transfers) {
    lines.push(`• ${item.name} → ${payerName}: *${formatRupiah(item.owesToPayer)}*`)
  }

  if (result.payerBreakdown) {
    lines.push(
      `• ${result.payerBreakdown.name} (Pembayar Utama): ${formatRupiah(result.payerBreakdown.finalAmount)} _(sudah talangi)_`,
    )
  }

  if (session.paymentInfo.trim()) {
    lines.push('')
    lines.push('*Info Pembayaran:*')
    lines.push(session.paymentInfo.trim())
  }

  lines.push('')
  lines.push('_Dihitung pakai Splitly_')

  return lines.join('\n')
}
