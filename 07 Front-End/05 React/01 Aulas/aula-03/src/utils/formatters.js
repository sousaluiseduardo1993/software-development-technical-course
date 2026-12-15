const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const dateFormatter = new Intl.DateTimeFormat('pt-BR')
const DATE_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

function toDisplayDate(dateInput) {
  if (typeof dateInput === 'string') {
    const match = dateInput.match(DATE_INPUT_PATTERN)
    if (match) {
      const year = Number(match[1])
      const month = Number(match[2])
      const day = Number(match[3])
      return new Date(year, month - 1, day)
    }
  }

  return new Date(dateInput)
}

export function formatCurrency(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) {
    return currencyFormatter.format(0)
  }

  return currencyFormatter.format(amount)
}

export function formatDisplayDate(dateInput) {
  const parsed = toDisplayDate(dateInput)
  if (Number.isNaN(parsed.getTime())) {
    return 'Data invalida'
  }

  return dateFormatter.format(parsed)
}
