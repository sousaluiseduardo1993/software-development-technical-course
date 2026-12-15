import { useState } from 'react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import InputField from '@/components/ui/InputField'
import SelectField from '@/components/ui/SelectField'
import { getTodayDateInput } from '@/utils/dates'
import { validateTransactionInput } from '@/utils/validators'
import styles from './TransactionForm.module.css'

const TYPE_OPTIONS = [
  { value: 'despesa', label: 'Despesa' },
  { value: 'receita', label: 'Receita' },
]

function buildInitialValues(initialData, categories) {
  const fallbackCategory = categories[0]?.value ?? 'outros'

  if (!initialData) {
    return {
      type: 'despesa',
      description: '',
      amount: '',
      category: fallbackCategory,
      date: getTodayDateInput(),
    }
  }

  return {
    type: initialData.type,
    description: initialData.description,
    amount: String(initialData.amount),
    category: initialData.category || fallbackCategory,
    date: initialData.date,
  }
}

export default function TransactionForm({ initialData, onSubmit, onCancelEdit, categories }) {
  const [formValues, setFormValues] = useState(() => buildInitialValues(initialData, categories))
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(initialData)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const payload = {
      type: formValues.type,
      description: formValues.description.trim(),
      amount: Number(formValues.amount),
      category: formValues.category,
      date: formValues.date,
    }

    const validationErrors = validateTransactionInput(payload)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    try {
      onSubmit(payload)
      setErrors({})

      if (!isEditing) {
        setFormValues(buildInitialValues(null, categories))
      }
    } catch (error) {
      setErrors(error?.validationErrors ?? { form: 'Nao foi possivel salvar a transacao.' })
    }
  }

  return (
    <Card>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.formHeader}>
          <h2 className={styles.title}>{isEditing ? 'Editar transacao' : 'Nova transacao'}</h2>
          <p className={styles.description}>
            {isEditing
              ? 'Atualize os dados e salve novamente.'
              : 'Cadastre receitas e despesas para acompanhar o mes atual.'}
          </p>
        </div>

        <div className={styles.row}>
          <SelectField
            label="Tipo"
            name="type"
            value={formValues.type}
            onChange={handleChange}
            options={TYPE_OPTIONS}
            error={errors.type}
          />
          <SelectField
            label="Categoria"
            name="category"
            value={formValues.category}
            onChange={handleChange}
            options={categories}
            error={errors.category}
          />
        </div>

        <InputField
          label="Descricao"
          name="description"
          value={formValues.description}
          onChange={handleChange}
          placeholder="Ex.: Mercado da semana"
          maxLength={80}
          error={errors.description}
        />

        <div className={styles.row}>
          <InputField
            label="Valor (R$)"
            name="amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={formValues.amount}
            onChange={handleChange}
            error={errors.amount}
          />
          <InputField
            label="Data"
            name="date"
            type="date"
            value={formValues.date}
            onChange={handleChange}
            error={errors.date}
          />
        </div>

        {errors.form ? <p className={styles.formError}>{errors.form}</p> : null}

        <div className={styles.actions}>
          {isEditing ? (
            <Button variant="secondary" onClick={onCancelEdit}>
              Cancelar edicao
            </Button>
          ) : null}
          <Button type="submit">{isEditing ? 'Salvar alteracoes' : 'Adicionar transacao'}</Button>
        </div>
      </form>
    </Card>
  )
}
