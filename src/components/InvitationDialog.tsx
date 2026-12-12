import type { ReactNode, RefObject } from 'react'
import ThemeIcon from '@/components/ThemeIcon'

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
        <ThemeIcon name="close" size={22} strokeWidth={1.5} />
      </button>
      {children}
    </dialog>
  )
}
