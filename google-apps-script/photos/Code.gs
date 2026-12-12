/**
 * Use a NEW standalone Apps Script project for photos. Paste this script
 * and its appsscript.json manifest. Run setupPhotos once as the Drive owner.
 * Set PHOTO_CODE in Script Properties if guests need a code (6–32 letters
 * or digits). Deploy a web app executing as the owner, accessible to anyone.
 * Use its /exec URL as the upload endpoint. Never share the Drive folder.
 */
const FOLDER_TYPE = 'application/vnd.google-apps.folder'
const MAX_BYTES = 3 * 1024 * 1024
const MAX_BASE64 = 4 * MAX_BYTES / 3
const MAX_PHOTOS = 1000
const MAX_PER_MINUTE = 60

function setupPhotos() {
  const props = PropertiesService.getScriptProperties()
  if (!props.getProperty('PHOTO_FOLDER_ID')) {
    const folder = Drive.Files.create({ name: '결혼식 하객 사진', mimeType: FOLDER_TYPE }, null, { fields: 'id' })
    props.setProperty('PHOTO_FOLDER_ID', folder.id)
  }
  if (props.getProperty('PHOTO_OPENS_AT') === null) props.setProperty('PHOTO_OPENS_AT', '2027-06-27T14:00:00+09:00')
  if (props.getProperty('PHOTO_CLOSES_AT') === null) props.setProperty('PHOTO_CLOSES_AT', '2027-07-11T14:00:00+09:00')
  const settings = settings_()
  if (!settings || !privateFolder_(settings.folder)) throw new Error('사진 접수 기간, 참여 코드와 폴더의 비공개 설정을 확인해 주세요.')
}

function parseKst_(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+09:00$/.test(value)) return NaN
  const t = Date.parse(value)
  if (!Number.isFinite(t)) return NaN
  // Reject rollover dates such as February 30.
  return new Date(t + 9 * 3600000).toISOString().slice(0, 19) === value.slice(0, 19) ? t : NaN
}

function settings_() {
  const props = PropertiesService.getScriptProperties()
  const folder = props.getProperty('PHOTO_FOLDER_ID')
  const code = props.getProperty('PHOTO_CODE') || ''
  const opensAt = parseKst_(props.getProperty('PHOTO_OPENS_AT'))
  const closesAt = parseKst_(props.getProperty('PHOTO_CLOSES_AT'))
  if (!folder || !(opensAt < closesAt) || (code && !/^[A-Za-z0-9]{6,32}$/.test(code))) return null
  return { folder, code, opensAt, closesAt }
}

function privateFolder_(id) {
  const f = Drive.Files.get(id, { fields: 'mimeType,trashed,shared,ownedByMe' })
  return f.mimeType === FOLDER_TYPE && f.ownedByMe === true && f.shared === false && f.trashed === false
}

function json_(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON)
}

function fail_(error) {
  return { ok: false, error }
}

function doGet(e) {
  try {
    const s = e && e.parameter && e.parameter.action === 'photo.status' && settings_()
    if (s) return json_({ ok: true, opensAt: s.opensAt, closesAt: s.closesAt, now: Date.now(), requiresCode: !!s.code })
  } catch (_) {
    // Do not expose private settings or service exceptions.
  }
  return json_(fail_('unavailable'))
}

function doPost(e) {
  try {
    const post = e && e.postData
    if (!post || !/^text\/plain(?:;|$)/i.test(post.type) || !post.contents || post.contents.length > MAX_BASE64 + 256) {
      return json_(fail_('invalid'))
    }
    let body
    try {
      body = JSON.parse(post.contents)
    } catch (_) {
      return json_(fail_('invalid'))
    }
    return json_(upload_(body))
  } catch (_) {
    return json_(fail_('unavailable'))
  }
}

function upload_(body) {
  if (!body || body.action !== 'photo.upload' || typeof body.data !== 'string') return fail_('invalid')
  const s = settings_()
  if (!s) return fail_('unavailable')
  const now = Date.now()
  if (now < s.opensAt || now >= s.closesAt) return fail_('closed')
  if (s.code && body.code !== s.code) return fail_('code')
  if (body.data.length > MAX_BASE64 || body.data.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.data)) return fail_('invalid')

  let bytes
  try {
    bytes = Utilities.base64Decode(body.data)
  } catch (_) {
    return fail_('invalid')
  }
  if (!isJpeg_(bytes)) return fail_('invalid')
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes)
  const ticket = reserve_(s, Utilities.base64EncodeWebSafe(digest))
  if (ticket.error) return ticket
  if (!privateFolder_(s.folder)) return fail_('unavailable')
  if (Date.now() >= s.closesAt) return fail_('closed')

  if (ticket.retry) {
    try {
      const existing = Drive.Files.get(ticket.id, { fields: 'trashed,parents' })
      return existing.trashed === false && existing.parents && existing.parents.includes(s.folder)
        ? { ok: true } : fail_('unavailable')
    } catch (_) {
      // If the first write never reached Drive, reuse its reserved ID below.
    }
  }
  const name = 'photo-' + Utilities.getUuid() + '.jpg'
  const file = Drive.Files.create(
    { id: ticket.id, name, mimeType: 'image/jpeg', parents: [s.folder] },
    Utilities.newBlob(bytes, 'image/jpeg', name),
    { fields: 'id' }
  )
  return file.id === ticket.id ? { ok: true } : fail_('unavailable')
}

// Reserve one immutable Drive ID per JPEG before releasing the lock. Drive
// rejects a second create with the same ID even if a response was lost.
function reserve_(s, digest) {
  const lock = LockService.getScriptLock()
  if (!lock.tryLock(5000)) return fail_('busy')
  try {
    const now = Date.now()
    if (now < s.opensAt || now >= s.closesAt) return fail_('closed')
    const props = PropertiesService.getScriptProperties()
    const recent = JSON.parse(props.getProperty('PHOTO_RECENT') || '[]').filter(t => t > now - 60000)
    if (recent.length >= MAX_PER_MINUTE) return fail_('busy')
    const key = 'PHOTO_FILE_' + digest
    const existing = props.getProperty(key)
    const total = Number(props.getProperty('PHOTO_TOTAL') || '0')
    if (!Number.isSafeInteger(total) || total < 0) return fail_('unavailable')
    if (!existing && total >= MAX_PHOTOS) return fail_('full')
    recent.push(now)
    const updates = { PHOTO_RECENT: JSON.stringify(recent) }
    const id = existing || Drive.Files.generateIds({ count: 1, space: 'drive' }).ids[0]
    if (!id) return fail_('unavailable')
    if (!existing) {
      updates[key] = id
      updates.PHOTO_TOTAL = String(total + 1)
    }
    props.setProperties(updates)
    return { id, retry: !!existing }
  } finally {
    lock.releaseLock()
  }
}

// Apps Script uses signed bytes. Inspect marker lengths and frame dimensions
// up to the first scan. This checks the header, it does not decode pixels.
function isJpeg_(bytes) {
  const n = bytes.length
  const word = i => ((bytes[i] & 255) << 8) | (bytes[i + 1] & 255)
  if (n < 32 || n > MAX_BYTES || word(0) !== 0xffd8 || word(n - 2) !== 0xffd9) return false
  let frame = false
  let i = 2
  for (let markers = 0; markers < 256 && i + 4 < n - 2; markers++) {
    if ((bytes[i++] & 255) !== 0xff) return false
    const marker = bytes[i++] & 255
    const length = word(i)
    if (length < 2 || i + length >= n - 2) return false
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      const height = word(i + 3)
      const width = word(i + 5)
      const channels = bytes[i + 7]
      if (frame || bytes[i + 2] !== 8 || (channels !== 1 && channels !== 3) || length !== 8 + 3 * channels) return false
      if (!width || !height || width > 4096 || height > 4096) return false
      frame = true
    } else if (marker === 0xda) {
      return frame && length >= 8
    }
    i += length
  }
  return false
}
