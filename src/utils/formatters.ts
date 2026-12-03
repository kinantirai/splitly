const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
})

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0
  if (safe < 0) {
    return `-Rp ${rupiahFormatter.format(Math.abs(safe))}`
  }
  return `Rp ${rupiahFormatter.format(safe)}`
}

export function formatNumberInput(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return ''
  }
  return rupiahFormatter.format(Math.round(amount))
}

export function parseRupiahInput(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  // Cap at 1 billion IDR to avoid UI overflow on accidental key holds
  return Math.min(1_000_000_000, Number.parseInt(digits, 10))
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

const AVATAR_THEMES = [
  'bg-[#E6F4FE] text-[#1D6FA8] ring-[#B8E1FC]',
  'bg-[#EDF7FF] text-[#2878B5] ring-[#C5E7FD]',
  'bg-[#FCECF0] text-[#C84B63] ring-[#F9C6D0]',
  'bg-[#E0F2FE] text-[#0369A1] ring-[#BAE6FD]',
  'bg-[#F0F7FF] text-[#3B82F6] ring-[#DBEAFE]',
  'bg-[#EEF2FF] text-[#4338CA] ring-[#C7D2FE]',
]

export function getAvatarTheme(index: number): string {
  return AVATAR_THEMES[Math.abs(index) % AVATAR_THEMES.length]
}
