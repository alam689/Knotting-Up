import { useId } from 'react'

export interface RadioOption<V extends string> {
  value: V
  label: string
  description?: string
}

interface Props<V extends string> {
  legend: string
  hint?: string
  name: string
  value: V
  options: RadioOption<V>[]
  onChange: (value: V) => void
}

/** Native radio group styled as selectable cards (keyboard arrows work out of the box). */
export default function RadioCards<V extends string>({ legend, hint, name, value, options, onChange }: Props<V>) {
  const id = useId()
  return (
    <fieldset className="py-4">
      <legend className="text-sm font-medium text-slate-900">{legend}</legend>
      {hint && <p className="mt-0.5 text-sm text-slate-600">{hint}</p>}
      <div className="mt-3 grid gap-2">
        {options.map((o) => {
          const checked = o.value === value
          const optId = `${id}-${o.value}`
          return (
            <label
              key={o.value}
              htmlFor={optId}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100 ${
                checked ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                id={optId}
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="mt-0.5 h-4 w-4 accent-brand-600"
              />
              <span>
                <span className="block text-sm font-medium text-slate-900">{o.label}</span>
                {o.description && <span className="mt-0.5 block text-sm text-slate-600">{o.description}</span>}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
