import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { inputClass } from './inputClass'

interface FieldProps {
  label: string
  id: string
  error?: string | null
  hint?: ReactNode
  children: ReactNode
}

export function Field({ label, id, error, hint, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}

export function Input({ invalid, className = '', ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input {...rest} aria-invalid={invalid || undefined} className={`w-full ${inputClass(invalid)} ${className}`} />
}

export function Select({ invalid, className = '', children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select {...rest} aria-invalid={invalid || undefined} className={`w-full ${inputClass(invalid)} ${className}`}>
      {children}
    </select>
  )
}
