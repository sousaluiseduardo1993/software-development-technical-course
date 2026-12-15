const DATE_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

function toValidDate(dateInput) {
  if (typeof dateInput === 'string') {
    const match = dateInput.match(DATE_INPUT_PATTERN)
    if (match) {
      const year = Number(match[1])
      const month = Number(match[2])
      const day = Number(match[3])
      const parsed = new Date(year, month - 1, day)

      if (
        parsed.getFullYear() !== year ||
        parsed.getMonth() !== month - 1 ||
        parsed.getDate() !== day
      ) {
        return null
      }

      return parsed
    }
  }

  const parsed = new Date(dateInput)
  if (Number.isNaN(parsed.getTime())) {
    return null
  }

  return parsed
}

export function getMonthKey(dateInput) {
  const date = toValidDate(dateInput)
  if (!date) {
    return ''
  }

  const year = String(date.getFullYear())
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function isDateInCurrentMonth(dateInput, referenceDate = new Date()) {
  return getMonthKey(dateInput) === getMonthKey(referenceDate)
}

export function getTodayDateInput(referenceDate = new Date()) {
  const year = referenceDate.getFullYear()
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0')
  const day = String(referenceDate.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
