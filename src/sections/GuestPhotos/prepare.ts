export const MAX_BATCH = 5
export const MAX_INPUT = 25 * 1024 * 1024
export const MAX_JPEG = 3 * 1024 * 1024
const formats = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
export const accept = formats.join(',')

export function inputError(file: Pick<File, 'type' | 'name' | 'size'>) {
  if (!file.size) return '비어 있는 파일은 보낼 수 없어요.'
  if (file.size > MAX_INPUT) return '한 장에 25MB 이하인 사진을 선택해 주세요.'
  if (file.type ? !formats.includes(file.type) : !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) {
    return 'JPG, PNG, WebP 또는 HEIC 사진을 선택해 주세요.'
  }
  return null
}

export function fit(width: number, height: number, maxSide = 2560) {
  const scale = Math.min(1, maxSide / Math.max(width, height))
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))]
}

function encode(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
}

// Draw pixels only. Original file names and EXIF (including GPS) stay on the device.
export async function preparePhoto(file: File) {
  const source = URL.createObjectURL(file)
  const image = new Image()
  const canvas = document.createElement('canvas')
  try {
    image.src = source
    await image.decode()
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx || !image.naturalWidth || !image.naturalHeight) return null
    const draw = (side: number) => {
      const [w, h] = fit(image.naturalWidth, image.naturalHeight, side)
      canvas.width = w
      canvas.height = h
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(image, 0, 0, w, h)
    }
    draw(2560)
    for (const quality of [0.92, 0.84, 0.74]) {
      const jpeg = await encode(canvas, quality)
      if (jpeg?.type === 'image/jpeg' && jpeg.size > 0 && jpeg.size <= MAX_JPEG) {
        draw(280)
        return { jpeg, thumb: canvas.toDataURL('image/jpeg', 0.82) }
      }
    }
    return null
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(source)
    canvas.width = canvas.height = 0
  }
}
