type Props = {
  value: string
  onChange: (v: string) => void
  maxLength: number
  shake?: boolean
  disabled?: boolean
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export function PinPad({ value, onChange, maxLength, shake, disabled }: Props) {
  const press = (d: string) => {
    if (!disabled && value.length < maxLength) onChange(value + d)
  }
  return (
    <div className="pinpad">
      <div className={`dots${shake ? ' shake' : ''}`} role="status" aria-label={`${value.length} digits entered`}>
        {Array.from({ length: maxLength }, (_, i) => (
          <span key={i} className={i < value.length ? 'dot on' : 'dot'} />
        ))}
      </div>
      <div className="keys">
        {KEYS.map((k) => (
          <button key={k} type="button" className="key" disabled={disabled} onClick={() => press(k)}>
            {k}
          </button>
        ))}
        <span />
        <button type="button" className="key" disabled={disabled} onClick={() => press('0')}>
          0
        </button>
        <button
          type="button"
          className="key key-soft"
          aria-label="Delete"
          disabled={disabled || value.length === 0}
          onClick={() => onChange(value.slice(0, -1))}
        >
          ⌫
        </button>
      </div>
    </div>
  )
}
