import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

const script = readFileSync(new URL('./Code.gs', import.meta.url), 'utf8')
const opensAt = Date.parse('2027-06-27T14:00:00+09:00')
const closesAt = Date.parse('2027-07-11T14:00:00+09:00')
const folderType = 'application/vnd.google-apps.folder'

// Marker fixture with an 8-bit grayscale frame, one scan and an end marker.
function jpeg(width = 640, height = 480) {
  return Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0,
    0xff, 0xc0, 0, 11, 8, height >> 8, height, width >> 8, width, 1, 1, 17, 0,
    0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0, 42, 0xff, 0xd9,
  ]).toString('base64')
}

function backend(setup = true) {
  const clock = { now: opensAt }
  const props = {}
  const files = new Map()
  const lock = { tryLock: vi.fn(() => true), releaseLock: vi.fn() }
  const drive = {
    generateIds: vi.fn(() => ({ ids: ['id-' + files.size] })),
    get: vi.fn((id) => {
      if (!files.has(id)) throw new Error('Missing private file ' + id)
      return files.get(id)
    }),
    create: vi.fn((metadata, blob) => {
      const id = metadata.id || 'folder-' + files.size
      if (files.has(id)) throw new Error('Drive ID conflict')
      const file = { ...metadata, id, blob, shared: false, trashed: false, ownedByMe: true }
      files.set(id, file)
      return file
    }),
  }
  const context = {
    Date: class extends Date { static now() { return clock.now } },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => props[k] ?? null,
        setProperty: (k, v) => { props[k] = v },
        setProperties: (v) => Object.assign(props, v),
      }),
    },
    LockService: { getScriptLock: () => lock },
    Drive: { Files: drive },
    Utilities: {
      getUuid: () => 'server-name',
      base64Decode: (data) => new Int8Array(Buffer.from(data, 'base64')),
      base64EncodeWebSafe: (data) => Buffer.from(data).toString('base64url'),
      DigestAlgorithm: { SHA_256: 'sha256' },
      computeDigest: (algorithm, bytes) => createHash(algorithm).update(bytes).digest(),
      newBlob: (bytes, type, name) => ({ bytes, type, name }),
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }),
    },
  }
  runInNewContext(script, context)
  if (setup) context.setupPhotos()
  const status = (action = 'photo.status') => context.doGet({ parameter: { action } })
  const upload = (fields = {}) => context.doPost({
    postData: {
      type: 'text/plain;charset=utf-8',
      contents: JSON.stringify({ action: 'photo.upload', code: '', data: jpeg(), ...fields }),
    },
  })
  return { clock, props, files, drive, lock, context, status, upload }
}

describe('standalone guest photo web app', () => {
  it('requires setup and never exposes a folder or guest code through status', () => {
    const { props, files, context, drive, status, upload } = backend(false)
    expect(status()).toEqual({ ok: false, error: 'unavailable' })
    expect(upload().error).toBe('unavailable')
    context.setupPhotos()
    context.setupPhotos()
    expect(files.size).toBe(1)
    expect(files.get(props.PHOTO_FOLDER_ID).mimeType).toBe(folderType)
    props.PHOTO_CODE = 'secret123'
    drive.get.mockClear()
    expect(status()).toEqual({ ok: true, now: opensAt, opensAt, closesAt, requiresCode: true })
    expect(status('list')).toEqual({ ok: false, error: 'unavailable' })
    expect(drive.get).not.toHaveBeenCalled()
  })

  it('uses server time, including the instant the lock is acquired', () => {
    const { clock, lock, upload } = backend()
    clock.now = opensAt - 1
    expect(upload().error).toBe('closed')
    clock.now = opensAt
    expect(upload()).toEqual({ ok: true })
    clock.now = closesAt - 1
    lock.tryLock.mockImplementationOnce(() => { clock.now = closesAt; return true })
    expect(upload().error).toBe('closed')
    expect(upload().error).toBe('closed')
  })

  it.each([
    ['PHOTO_CODE', '123'], ['PHOTO_OPENS_AT', '2027-02-30T14:00:00+09:00'],
    ['PHOTO_CLOSES_AT', 'bad date'], ['PHOTO_CLOSES_AT', '2027-06-27T14:00:00+09:00'],
  ])('fails closed with invalid %s', (key, value) => {
    const { props, status, upload } = backend()
    props[key] = value
    expect(status().error).toBe('unavailable')
    expect(upload().error).toBe('unavailable')
  })

  it('requires an exact code match when configured and ignores client names and destinations', () => {
    const { props, files, upload } = backend()
    props.PHOTO_CODE = 'Guest42'
    expect(upload().error).toBe('code')
    expect(upload({ code: 'guest42' }).error).toBe('code')
    expect(upload({ code: 'Guest42', name: 'original.jpg', folder: 'other' })).toEqual({ ok: true })
    expect(files.get('id-1')).toMatchObject({
      name: 'photo-server-name.jpg', mimeType: 'image/jpeg', parents: [props.PHOTO_FOLDER_ID],
      blob: { type: 'image/jpeg', name: 'photo-server-name.jpg' },
    })
  })

  it.each([{ shared: true }, { trashed: true }, { ownedByMe: false }, { mimeType: 'text/plain' }])(
    'does not write if the folder is no longer safe (%o)', (changes) => {
      const { files, props, upload } = backend()
      Object.assign(files.get(props.PHOTO_FOLDER_ID), changes)
      expect(upload().error).toBe('unavailable')
      expect(files.size).toBe(1)
    },
  )

  it('rejects invalid JSON, actions, base64, oversized bodies, and malformed or oversized JPEGs', () => {
    const { context, lock, upload } = backend()
    expect(context.doPost({ postData: { type: 'text/plain', contents: '{' } }).error).toBe('invalid')
    expect(upload({ action: 'list' }).error).toBe('invalid')
    for (const data of ['////', '????', 'A'.repeat(4 * 1024 * 1024 + 4), jpeg(0), jpeg(4097), jpeg(600, 5000), jpeg().slice(0, -4)]) {
      expect(upload({ data }).error).toBe('invalid')
    }
    expect(lock.tryLock).not.toHaveBeenCalled()
  })

  it('keeps a single reservation even when the first Drive write fails or a response is lost', () => {
    const { drive, files, props, upload } = backend()
    drive.create.mockImplementationOnce(() => { throw new Error('Do not expose a Drive error') })
    expect(upload()).toEqual({ ok: false, error: 'unavailable' })
    expect(upload()).toEqual({ ok: true })
    expect(upload()).toEqual({ ok: true })
    expect(drive.generateIds).toHaveBeenCalledOnce()
    expect(files.size).toBe(2)
    expect(props.PHOTO_TOTAL).toBe('1')
  })

  it('honors lock contention, the rolling request limit and the lifetime reservation limit', () => {
    const { clock, lock, props, upload } = backend()
    lock.tryLock.mockReturnValueOnce(false)
    expect(upload().error).toBe('busy')
    expect(lock.releaseLock).not.toHaveBeenCalled()
    props.PHOTO_RECENT = JSON.stringify(Array(60).fill(clock.now))
    expect(upload().error).toBe('busy')
    clock.now += 60000
    props.PHOTO_TOTAL = '999'
    expect(upload().ok).toBe(true)
    expect(upload({ data: jpeg(641) }).error).toBe('full')
    expect(upload().ok).toBe(true)
  })
})
