import styles from './Button.module.css'

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  onClick,
  disabled = false,
}) {
  const variantClass = styles[variant] ?? styles.primary

  return (
    <button
      className={`${styles.button} ${variantClass}`}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
