export type SplitMode = 'per_item' | 'equal'

export type Step = 1 | 2 | 3

export interface Participant {
  id: string
  name: string
}

export interface BillItem {
  id: string
  name: string
  price: number
  assigneeIds: string[]
}

export interface EqualBillState {
  totalAmount: number
  participantIds: string[]
}

export interface SessionData {
  eventTitle: string
  participants: Participant[]
  payerId: string
  mode: SplitMode
  items: BillItem[]
  equal: EqualBillState
  extraFee: number
  discount: number
  paymentInfo: string
}

export interface ParticipantBreakdown {
  participantId: string
  name: string
  isPayer: boolean
  subtotal: number
  extraFeeShare: number
  discountShare: number
  rawTotal: number
  roundedTotal: number
  roundingAdjustment: number
  finalAmount: number
  owesToPayer: number
}

export interface CalculationResult {
  subtotalTotal: number
  assignedSubtotalTotal: number
  extraFee: number
  discount: number
  finalTotal: number
  roundingDiff: number
  adjustedParticipantId: string | null
  unassignedItemIds: string[]
  isEqualParticipantsEmpty: boolean
  breakdowns: ParticipantBreakdown[]
  transfers: ParticipantBreakdown[]
  payerBreakdown: ParticipantBreakdown | null
}
