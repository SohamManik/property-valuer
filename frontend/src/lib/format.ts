export function formatINR(value: number | null | undefined, maximumFractionDigits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '₹0'
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value)
}

export function formatNumberIN(value: number | null | undefined, maximumFractionDigits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '0'
  }
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits,
  }).format(value)
}

export function formatShortINR(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '₹0'
  }
  const abs = Math.abs(value)
  if (abs >= 1_00_00_000) {
    return `₹${(value / 1_00_00_000).toFixed(2)} Cr`
  }
  if (abs >= 1_00_000) {
    return `₹${(value / 1_00_000).toFixed(2)} L`
  }
  if (abs >= 1_000) {
    return `₹${(value / 1_000).toFixed(1)} K`
  }
  return formatINR(value)
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—'
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const isoDateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim())
  if (isoDateOnly) {
    const year = Number(isoDateOnly[1])
    const monthIdx = Number(isoDateOnly[2]) - 1
    const day = isoDateOnly[3]
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${day} ${months[monthIdx]} ${year}`
    }
  }
  const parsed = new Date(dateString)
  if (Number.isNaN(parsed.getTime())) return '—'
  const day = String(parsed.getDate()).padStart(2, '0')
  const month = months[parsed.getMonth()]
  const year = parsed.getFullYear()
  return `${day} ${month} ${year}`
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]

const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function twoDigitsToWords(n: number): string {
  if (n === 0) return ''
  if (n < 20) return ONES[n]
  const ten = Math.floor(n / 10)
  const unit = n % 10
  return unit > 0 ? `${TENS[ten]} ${ONES[unit]}` : TENS[ten]
}

function threeDigitsToWords(n: number): string {
  if (n === 0) return ''
  const hundred = Math.floor(n / 100)
  const rest = n % 100
  const parts: string[] = []
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`)
  if (rest > 0) parts.push(twoDigitsToWords(rest))
  return parts.join(' ')
}

function integerToIndianWords(num: number): string {
  if (num === 0) return 'Zero'
  const parts: string[] = []
  let remaining = num

  const crore = Math.floor(remaining / 1_00_00_000)
  if (crore > 0) {
    parts.push(`${integerToIndianWords(crore)} Crore`)
    remaining %= 1_00_00_000
  }

  const lakh = Math.floor(remaining / 1_00_000)
  if (lakh > 0) {
    parts.push(`${twoDigitsToWords(lakh)} Lakh`)
    remaining %= 1_00_000
  }

  const thousand = Math.floor(remaining / 1_000)
  if (thousand > 0) {
    parts.push(`${twoDigitsToWords(thousand)} Thousand`)
    remaining %= 1_000
  }

  if (remaining > 0) {
    parts.push(threeDigitsToWords(remaining))
  }

  return parts.join(' ').trim()
}

export function amountInWords(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Rupees Zero Only'
  }
  const rounded = Math.round(amount * 100) / 100
  const rupees = Math.floor(rounded)
  const paise = Math.round((rounded - rupees) * 100)

  const rupeeWords = integerToIndianWords(rupees)
  if (paise > 0) {
    return `Rupees ${rupeeWords} and ${twoDigitsToWords(paise)} Paise Only`
  }
  return `Rupees ${rupeeWords} Only`
}
