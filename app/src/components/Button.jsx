import './components.css'

export default function Button({ variant = 'default', children, ...rest }) {
  return (
    <button className={`btn t-label${variant === 'accent' ? ' btn-accent' : ''}`} {...rest}>
      {children}
    </button>
  )
}
