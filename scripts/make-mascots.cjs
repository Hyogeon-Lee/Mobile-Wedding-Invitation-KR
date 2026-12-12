// Run with Node and sharp 0.35+ available. The site only needs the exported GIFs.
// Pass a directory to also export larger individual and paired stickers.
const { mkdirSync, readFileSync } = require('node:fs')
const { join } = require('node:path')
const sharp = require('sharp')

const assets = 'src/art'
const out = join(assets, 'poses')
const stickers = process.argv[2]
const read = name => readFileSync(join(assets, name + '.svg'), 'utf8')
const dress = read('dress')
const bouquet = dress.match(/<g id="bouquet">[\s\S]*?<\/g>/)[0]
const noFlowers = dress.replace(bouquet, '')
const tux = read('tuxedo')
const jacket = tux.replace(/<g id="cuffs">[\s\S]*?<\/g>/, '')
const pad = 7
const above = 16

// Draw on the same integer pixel grid as the original SVGs.
async function raster(svg) {
  const { data, info: { width, height } } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => data.readUInt32BE(4 * (y * width + x))))
}
function paint(dst, src, dx = 0, dy = 0) {
  src.forEach((row, y) => row.forEach((color, x) => {
    if (color && dst[y + dy] && x + dx >= 0 && x + dx < dst[0].length) dst[y + dy][x + dx] = color
  }))
}
const blank = (w, h) => Array.from({ length: h }, () => Array(w).fill(0))
function sprite(rows, colors) {
  return rows.split(' ').map(row => [...row].map(c => colors[c] || 0))
}

const ink = 0x332620ff
const heart = sprite('.pp.pp. pwwpppp pprrrrp .prrrp. ..prp.. ...p...', { p: 0xc54962ff, r: 0xff758eff, w: 0xffd9dbff })
const star = sprite('..y.. ..y.. yywyy ..y.. ..y..', { y: 0xf3b940ff, w: 0xfff1afff })

// Paws are redrawn at the shoulder for each angle. The right arm is mirrored.
const paws = [
  '..kkkk.. .khhhhk. .khhhhk. .khhhhk. .khhhhk. .kshhhk. .kssssk. .kwwwwk. .kggggk. .kgggggk ..kggggk ...kkkk.',
  '........ ........ .kkk.... khhhkk.. khhhhhk. khhhhhk. .kshhhk. .kssswk. ..kwwwk. ..kggggk ...kgggk ....kkk.',
  '........ ........ ........ ........ ........ ........ .kkkk... khhhhk.. khhhhhk. kssshswk .kssswgk ..kkkwgk',
]
function arm(frame, seal, left, angle, lift) {
  const colors = seal ? { k: ink, h: 0xceccd8ff, s: 0x9a97a7ff, w: 0xffffffff, g: 0x707070ff }
    : { k: ink, h: 0xffab46ff, s: 0xf08123ff, w: 0xfffdfaff, g: 0xefe6dfff }
  const paw = sprite(paws[angle], colors)
  if (!left) for (const row of paw) row.reverse()
  const x = left ? -4 : (seal ? 26 : 21)
  paint(frame, paw, pad + x, above + (seal ? 10 : 14) - lift)
}

function smile(body, seal, wink) {
  for (const x of seal ? [8, 18] : [6, 16]) {
    if (wink && x > 12) continue
    const y = seal ? 9 : 11
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 4; j++) {
        const px = body[y + i][x + j]
        if (px === 0x1f1a1aff || px === 0xffffffff)
          body[y + i][x + j] = seal ? 0xb8b6c4ff : 0xffefe0ff
      }
    }
    paint(body, sprite('.kk. k..k', { k: ink }), x, y + 2)
  }
}

async function character(seal) {
  const base = await raster(read(seal ? 'seal' : 'squirrel'))
  const clothes = await raster(seal ? tux : noFlowers)
  const open = seal ? await raster(jacket) : clothes
  const flowers = seal ? null : await raster(dress.slice(0, dress.indexOf('>') + 1) + bouquet + '</svg>')
  const w = base[0].length, h = base.length
  return function frame({ wave, lift = 0, dip = 0, eyes, cheer, toss = 0, love = 0 }) {
    const body = base.map(row => [...row])
    paint(body, cheer ? open : clothes)
    if (eyes) smile(body, seal, eyes === 'wink')
    if (wave !== undefined || cheer) {
      if (seal) {
        // Clear the folded cuff on the side with the waving flipper.
        for (let y = 22; y < 31; y++) {
          for (let x = 18; x <= 29; x++) if (open[y][x]) body[y][x] = open[y][x]
        }
      } else {
        for (let y = 24; y <= 28; y++) {
          body[y].fill(0xfffefaff, 4, 11)
          if (cheer) body[y].fill(0xfffefaff, 15, 22)
        }
      }
    }
    const result = blank(w + pad * 2, h + above)
    // The head and shoulders dip first. The feet remain planted during a bow.
    body.forEach((row, y) => {
      const depth = Math.min(1, (h - 1 - y) / 15)
      const lower = Math.round(dip * depth)
      paint(result, [row], pad, above + y + lower - lift)
    })
    if (wave !== undefined) {
      arm(result, seal, !seal, wave, lift)
      if (wave === 0) paint(result, star, pad + (seal ? 31 : -6), above + (seal ? 4 : 8))
    }
    if (cheer) {
      for (const left of [false, true]) arm(result, seal, left, lift > 3 ? 0 : 1, lift)
      if (lift > 3) {
        paint(result, star, pad - 4, above + 5 - lift)
        paint(result, star, pad + w - 10, above - lift - 2)
      }
    }
    if (flowers) {
      const dx = toss ? Math.min(21, Math.round(toss * 1.8)) : 0
      paint(result, flowers, pad + dx, above - lift + Math.round(dip * .83) - toss)
    }
    if (love) paint(result, heart, pad + (seal ? 15 : 10), above - 4 - love)
    return result
  }
}

// Milliseconds per pose, with a quiet rest between gestures.
const actions = {
  wave: [
    [1200, {}], [160, { wave: 2 }], [200, { wave: 1 }], [210, { wave: 0, eyes: 'wink' }],
    [200, { wave: 1, eyes: 'wink' }], [210, { wave: 0 }], [200, { wave: 1 }],
    [180, { wave: 2 }], [1500, {}], [130, { eyes: 'happy' }], [900, {}],
  ],
  cheer: [
    [1700, {}], [160, { dip: 2 }], [120, { lift: 2, cheer: true, toss: 3 }],
    [120, { lift: 5, cheer: true, eyes: 'happy', toss: 11 }],
    [160, { lift: 6, cheer: true, eyes: 'happy', toss: 17 }],
    [130, { lift: 5, cheer: true, eyes: 'happy', toss: 21 }],
    [110, { lift: 2, cheer: true, toss: 18 }], [120, { dip: 1, toss: 12 }],
    [120, { toss: 4 }], [160, { dip: 1 }], [2100, {}],
  ],
  bow: [
    [1150, {}], [150, { dip: 1 }], [160, { dip: 3, eyes: 'happy' }],
    [190, { dip: 5, eyes: 'happy', love: 1 }], [280, { dip: 6, eyes: 'happy', love: 3 }],
    [200, { dip: 5, eyes: 'happy', love: 5 }], [160, { dip: 3, eyes: 'happy', love: 7 }],
    [140, { dip: 1, eyes: 'happy', love: 9 }], [220, { love: 11 }], [2100, {}],
  ],
}

async function encode(frames, delays, scale, file) {
  const width = frames[0][0].length * scale
  const pageHeight = frames[0].length * scale
  const height = pageHeight * frames.length
  const pixels = Buffer.alloc(width * height * 4)
  let offset = 0
  for (const frame of frames) for (const row of frame) {
    for (let y = 0; y < scale; y++) for (const color of row) {
      for (let x = 0; x < scale; x++) {
        pixels.writeUInt32BE(color, offset)
        offset += 4
      }
    }
  }
  await sharp(pixels, { raw: { width, height, channels: 4, pageHeight } })
    .gif({ loop: 0, delay: delays, dither: 0, keepDuplicateFrames: true }).toFile(file)
}

async function build() {
  mkdirSync(out, { recursive: true })
  if (stickers) mkdirSync(stickers, { recursive: true })
  const seal = await character(true)
  const squirrel = await character(false)
  for (const [action, steps] of Object.entries(actions)) {
    const delay = steps.map(([ms]) => ms)
    const left = steps.map(([, pose]) => seal(pose))
    const right = steps.map(([, pose]) => squirrel(pose))
    await encode(left, delay, 3, join(out, 'seal-' + action + '.gif'))
    await encode(right, delay, 3, join(out, 'squirrel-' + action + '.gif'))
    if (stickers) {
      await encode(left, delay, 6, join(stickers, 'seal-' + action + '.gif'))
      await encode(right, delay, 6, join(stickers, 'squirrel-' + action + '.gif'))
      const pairs = left.map((frame, i) => {
        const pair = blank(98, 58)
        paint(pair, frame, 0, 1)
        paint(pair, right[i], 49, 0)
        return pair
      })
      await encode(pairs, delay, 6, join(stickers, action + '.gif'))
    }
  }
}

build().catch(error => {
  console.error(error)
  process.exitCode = 1
})
