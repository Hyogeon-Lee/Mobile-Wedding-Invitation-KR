/** Optional feedback, scoped to the tapped date. Keep the initial invitation free of canvas code. */
export async function celebrateAt(button: HTMLElement) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (reduce.matches) return

  const started = performance.now()
  try {
    const { default: confetti } = await import('canvas-confetti')
    if (!button.isConnected || reduce.matches || performance.now() - started > 800) return
    const { x, y, width, height } = button.getBoundingClientRect()
    const center = { x: (x + width / 2) / innerWidth, y: (y + height / 2) / innerHeight }
    if (center.y < 0 || center.y > 1) return
    await confetti({
      origin: center,
      shapes: ['square'],
      colors: ['#ed637a', '#ffc075', '#ffe6ae', '#f99070'],
      particleCount: 18,
      scalar: 0.65,
      spread: 92,
      ticks: 58,
      startVelocity: 16,
      gravity: 0.75,
      flat: true,
      disableForReducedMotion: true,
    })
  } catch {
    // The in-page celebration still works if the optional chunk fails to load.
  }
}
