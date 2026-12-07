import { useState, type FormEvent } from 'react'

export type FormErrors<T> = Partial<Record<keyof T & string, string>>

/**
 * Local draft + inline validation for one profile-builder section.
 * Field inputs should use the id `pe-<key>` so the first invalid one can be focused.
 */
export function useSectionForm<T extends object>(initial: () => T, validate: (d: T) => FormErrors<T>) {
  const [draft, setDraft] = useState<T>(initial)
  const [errors, setErrors] = useState<FormErrors<T>>({})

  const set = <K extends keyof T & string>(key: K, value: T[K]) => {
    setDraft((d) => ({ ...d, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }

  const handleSubmit = (onValid: (d: T) => void) => (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(draft)
    const bad = (Object.keys(errs) as (keyof T & string)[]).filter((k) => errs[k])
    setErrors(errs)
    if (bad.length) {
      document.getElementById(`pe-${bad[0]}`)?.focus()
      return
    }
    onValid(draft)
  }

  return { draft, set, setDraft, errors, handleSubmit }
}
