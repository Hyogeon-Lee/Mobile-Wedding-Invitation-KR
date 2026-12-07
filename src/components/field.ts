export const FIELD_SURFACE = 'bg-field'
export const FIELD_INVALID_RING = 'shadow-[inset_0_0_0_1.5px_var(--color-red)]'
// 17px text: iOS Safari zooms into inputs under 16px
export const FIELD =
  'w-full rounded-[12px] border-0 px-4 text-body text-ink placeholder:text-ink-muted caret-accent-fill ' +
  FIELD_SURFACE +
  ' transition-[box-shadow] duration-150 ease-out focus:shadow-[inset_0_0_0_2px_var(--color-accent-fill)] focus:outline-none aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-red)] disabled:opacity-50'
