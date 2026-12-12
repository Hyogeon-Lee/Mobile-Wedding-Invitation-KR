const endpoint = (import.meta.env.VITE_PHOTO_UPLOAD_URL ?? '').trim()
export const demo = import.meta.env.MODE === 'photo-demo'

export function validEndpoint(url: string) {
  return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)
}

export const configured = demo || validEndpoint(endpoint)

export interface PhotoWindow {
  opensAt: number
  closesAt: number
  now: number
  requiresCode: boolean
}

export function parseWindow(data: unknown): PhotoWindow {
  const { ok, opensAt, closesAt, now, requiresCode } = (data ?? {}) as Record<string, unknown>
  const validTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(new Date(v).getTime())
  if (ok !== true || !validTime(opensAt) || !validTime(closesAt) || !validTime(now) ||
    opensAt >= closesAt || typeof requiresCode !== 'boolean') throw new Error('Invalid photo schedule')
  return { opensAt, closesAt, now, requiresCode }
}

export function phaseAt(schedule: PhotoWindow, now: number) {
  if (now < schedule.opensAt) return 'before'
  return now < schedule.closesAt ? 'open' : 'closed'
}

// Apps Script redirects to googleusercontent.com. A simple POST avoids a CORS preflight.
async function request(url: string, timeout: number, options?: RequestInit): Promise<unknown> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(url, {
      ...options, signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
    })
    if (!response.ok) throw new Error('Photo service unavailable')
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}

export async function getWindow(): Promise<PhotoWindow> {
  if (demo) {
    const now = Date.now()
    return { now, opensAt: now, closesAt: now + 14 * 86400000, requiresCode: false }
  }
  if (!configured) throw new Error('Missing photo service')
  return parseWindow(await request(endpoint + '?action=photo.status', 15000))
}

const messages = {
  closed: '사진을 받을 수 있는 시간이 아니에요.',
  code: '전달받은 사진 코드를 다시 확인해 주세요.',
  full: '받을 수 있는 사진 수를 채웠어요. 신랑·신부에게 알려 주세요.',
  busy: '지금 여러 분이 보내고 계세요. 잠시 후에 다시 시도해 주세요.',
  invalid: '이 사진을 저장할 수 없어요. 사진을 바꾸고 다시 시도해 주세요.',
  unavailable: '저장 여부를 확인하지 못했어요. 잠시 후에 다시 시도해 주세요.',
}

export function uploadError(result: unknown): string | null {
  const { ok, error } = (result ?? {}) as Record<string, unknown>
  if (ok === true) return null
  return typeof error === 'string' && Object.hasOwn(messages, error)
    ? messages[error as keyof typeof messages]
    : messages.unavailable
}

function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.readAsDataURL(blob)
  })
}

export async function sendPhoto(jpeg: Blob, code: string): Promise<string | null> {
  if (demo) {
    await new Promise((resolve) => setTimeout(resolve, 600))
    return null
  }
  if (!configured) return messages.unavailable
  try {
    const result = await request(endpoint, 60000, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'photo.upload', data: await base64(jpeg), code }),
    })
    return uploadError(result)
  } catch {
    return messages.unavailable
  }
}
