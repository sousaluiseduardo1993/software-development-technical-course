const MIN_DESCRIPTION_LENGTH = 3
const MAX_DESCRIPTION_LENGTH = 80
const TRANSACTION_TYPES = new Set(['receita', 'despesa'])
const DATE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDateInput(dateValue) {
  if (!DATE_INPUT_PATTERN.test(dateValue)) {
    return false
  }

  const parsed = new Date(`${dateValue}T00:00:00`)
  return !Number.isNaN(parsed.getTime())
}

export function validateTransactionInput(input) {
  const errors = {}
  const description = String(input?.description ?? '').trim()
  const amount = Number(input?.amount)
  const category = String(input?.category ?? '').trim()
  const type = String(input?.type ?? '').trim()
  const date = String(input?.date ?? '').trim()

  if (!TRANSACTION_TYPES.has(type)) {
    errors.type = 'Selecione um tipo valido.'
  }

  if (description.length < MIN_DESCRIPTION_LENGTH || description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = 'A descricao deve ter entre 3 e 80 caracteres.'
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Informe um valor maior que zero.'
  }

  if (!category) {
    errors.category = 'Selecione uma categoria.'
  }

  if (!isValidDateInput(date)) {
    errors.date = 'Informe uma data valida.'
  }

  return errors
}
