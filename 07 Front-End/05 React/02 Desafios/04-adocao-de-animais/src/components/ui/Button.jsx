import './Button.css';

const Button = ({
  children,
  variant = 'primary',
  fullWidth = false,
  href,
  onClick,
  type = 'button',
}) => {
  const className = `btn btn-${variant} ${fullWidth ? 'btn-full' : ''}`.trim();

  if (href) {
    return (
      <a className={className} href={href}>
        {children}
      </a>
    );
  }

  return (
    <button className={className} type={type} onClick={onClick}>
      {children}
    </button>
  );
};

export default Button;
