import { describe, expect, it } from 'vitest'
import type { SessionData } from '../types/splitly'
import { buildWhatsAppSummary, calculateSplit } from './calculator'

function makeBaseSession(overrides: Partial<SessionData> = {}): SessionData {
  return {
    eventTitle: 'Ngopi Sore',
    participants: [
      { id: 'p1', name: 'Budi' },
      { id: 'p2', name: 'Ani' },
      { id: 'p3', name: 'Citra' },
    ],
    payerId: 'p1',
    mode: 'per_item',
    items: [],
    equal: {
      totalAmount: 0,
      participantIds: ['p1', 'p2', 'p3'],
    },
    extraFee: 0,
    discount: 0,
    paymentInfo: '',
    ...overrides,
  }
}

describe('calculateSplit', () => {
  it('splits evenly in Bagi Rata mode and reconciles odd Rupiah onto primary payer', () => {
    const session = makeBaseSession({
      mode: 'equal',
      equal: {
        totalAmount: 100000,
        participantIds: ['p1', 'p2', 'p3'],
      },
    })

    const result = calculateSplit(session)
    expect(result.finalTotal).toBe(100000)

    const p1 = result.breakdowns.find((b) => b.participantId === 'p1')!
    const p2 = result.breakdowns.find((b) => b.participantId === 'p2')!
    const p3 = result.breakdowns.find((b) => b.participantId === 'p3')!

    expect(p2.finalAmount).toBe(33333)
    expect(p3.finalAmount).toBe(33333)
    expect(p1.finalAmount).toBe(33334)
    expect(p1.roundingAdjustment).toBe(1)
    expect(p1.owesToPayer).toBe(0)
    expect(p2.owesToPayer).toBe(33333)
    expect(p3.owesToPayer).toBe(33333)
    expect(p1.finalAmount + p2.finalAmount + p3.finalAmount).toBe(
      result.finalTotal,
    )
  })

  it('distributes extraFee and discount proportionally in Per Item mode', () => {
    const session = makeBaseSession({
      mode: 'per_item',
      items: [
        { id: 'i1', name: 'Kopi', price: 30000, assigneeIds: ['p1'] },
        { id: 'i2', name: 'Pasta', price: 60000, assigneeIds: ['p2'] },
        { id: 'i3', name: 'Kentang', price: 30000, assigneeIds: ['p1', 'p3'] },
      ],
      // Subtotals: p1 = 30k + 15k = 45k (37.5%), p2 = 60k (50%), p3 = 15k (12.5%)
      // Total subtotal = 120.000
      extraFee: 12000, // +10%: p1=+4500, p2=+6000, p3=+1500
      discount: 24000, // -20%: p1=-9000, p2=-12000, p3=-3000
    })

    const result = calculateSplit(session)
    expect(result.subtotalTotal).toBe(120000)
    expect(result.finalTotal).toBe(108000)

    const p1 = result.breakdowns.find((b) => b.participantId === 'p1')!
    const p2 = result.breakdowns.find((b) => b.participantId === 'p2')!
    const p3 = result.breakdowns.find((b) => b.participantId === 'p3')!

    expect(p1.finalAmount).toBe(40500)
    expect(p2.finalAmount).toBe(54000)
    expect(p3.finalAmount).toBe(13500)
    expect(p1.finalAmount + p2.finalAmount + p3.finalAmount).toBe(108000)
  })

  it('clamps participant bills at 0 when discount exceeds subtotal + extraFee', () => {
    const session = makeBaseSession({
      mode: 'equal',
      equal: {
        totalAmount: 50000,
        participantIds: ['p1', 'p2'],
      },
      extraFee: 5000,
      discount: 80000,
    })

    const result = calculateSplit(session)
    expect(result.finalTotal).toBe(0)
    for (const b of result.breakdowns) {
      expect(b.finalAmount).toBe(0)
      expect(b.owesToPayer).toBe(0)
    }
  })

  it('tracks unassigned items without crashing', () => {
    const session = makeBaseSession({
      mode: 'per_item',
      items: [
        { id: 'i1', name: 'Matcha', price: 35000, assigneeIds: [] },
        { id: 'i2', name: 'Americano', price: 25000, assigneeIds: ['p2'] },
      ],
    })

    const result = calculateSplit(session)
    expect(result.unassignedItemIds).toEqual(['i1'])
    expect(result.subtotalTotal).toBe(60000)
    expect(result.assignedSubtotalTotal).toBe(25000)
  })

  it('handles zero-subtotal equal split with only extraFee', () => {
    const session = makeBaseSession({
      mode: 'equal',
      equal: {
        totalAmount: 0,
        participantIds: ['p1', 'p2'],
      },
      extraFee: 15000,
    })

    const result = calculateSplit(session)
    expect(result.finalTotal).toBe(15000)
    expect(result.breakdowns.find((b) => b.participantId === 'p1')!.finalAmount).toBe(7500)
    expect(result.breakdowns.find((b) => b.participantId === 'p2')!.finalAmount).toBe(7500)
    expect(result.breakdowns.find((b) => b.participantId === 'p3')!.finalAmount).toBe(0)
  })

  it('generates clean WhatsApp summary with payment info', () => {
    const session = makeBaseSession({
      mode: 'equal',
      equal: {
        totalAmount: 90000,
        participantIds: ['p1', 'p2', 'p3'],
      },
      paymentInfo: 'BCA 1234567890 a.n. Budi',
    })

    const result = calculateSplit(session)
    const text = buildWhatsAppSummary(session, result)

    expect(text).toContain('*Splitly — Ngopi Sore*')
    expect(text).toContain('Total Tagihan: *Rp 90.000*')
    expect(text).toContain('Ani → Budi: *Rp 30.000*')
    expect(text).toContain('Citra → Budi: *Rp 30.000*')
    expect(text).toContain('BCA 1234567890 a.n. Budi')
  })
})
