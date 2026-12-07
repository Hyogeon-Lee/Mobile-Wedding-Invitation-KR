import { AlertCircle } from 'lucide-react'

interface FieldErrorProps {
  id: string
  message?: string | null
  className?: string
}

export default function FieldError({ id, message, className = 'mt-2' }: FieldErrorProps) {
  if (!message) return null
  return (
    <p id={id} role="alert" className={`${className} flex items-start gap-1.5 px-1 text-subhead text-ink`}>
      <AlertCircle size={16} aria-hidden="true" className="mt-[3px] shrink-0 text-red" />
      <span>{message}</span>
    </p>
  )
}
