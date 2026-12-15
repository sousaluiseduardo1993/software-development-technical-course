import styles from './InputField.module.css'

export default function InputField({ label, name, value, onChange, error, ...rest }) {
  const id = `input-${name}`

  return (
    <div className={styles.wrapper}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        className={`${styles.input} ${error ? styles.inputError : ''}`}
        value={value}
        onChange={onChange}
        {...rest}
      />
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  )
}
