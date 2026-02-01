// components/debounced-input.tsx
'use client'

import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"

interface DebouncedInputProps {
  value: string
  onChange: (value: string) => void
  debounce?: number
  placeholder?: string
}

export function DebouncedInput({
  value: initialValue,
  onChange,
  debounce = 500,
  placeholder
}: DebouncedInputProps) {
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)
    return () => clearTimeout(timeout)
  }, [value, debounce, onChange])

  return (
    <Input
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder={placeholder}
    />
  )
}
