import type { ReactNode, RefObject } from 'react'
import { X } from 'lucide-react'

interface Props {
  ref: RefObject<HTMLDialogElement | null>
  label: string
  className: string
  onClose?: () => void
  children: ReactNode
}

export default function InvitationDialog({ ref, label, className, onClose, children }: Props) {
  return (
    <dialog
      ref={ref}
      className={`invitation-dialog ${className}`}
      data-lenis-prevent
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <button
        type="button"
        className="absolute top-2 right-2 z-10 grid size-11 place-items-center"
        aria-label={`${label} 닫기`}
        onClick={() => ref.current?.close()}
      >
        <X size={22} strokeWidth={1.5} aria-hidden="true" />
      </button>
      {children}
    </dialog>
  )
}
