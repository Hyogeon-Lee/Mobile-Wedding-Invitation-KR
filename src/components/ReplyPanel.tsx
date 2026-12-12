import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { haptic } from '@/lib/haptic'
import Button from './Button'

interface ReplyPanelProps {
  label: string
  icon: string
  children: ReactNode
}

/** Leave the form mounted so guests can close it without losing a draft. */
export default function ReplyPanel({ label, icon, children }: ReplyPanelProps) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <>
      <Button
        variant="primary"
        className="w-full"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          haptic()
          setOpen(!open)
        }}
      >
        <img src={icon} width="20" alt="" />
        {open ? '입력창 접기' : label}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`motion-safe:transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </Button>
      <div
        id={id}
        inert={!open}
        className={`grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-400 motion-safe:ease-out ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-clip [overflow-clip-margin:6px]">
          <div className="pt-7">{children}</div>
        </div>
      </div>
    </>
  )
}
