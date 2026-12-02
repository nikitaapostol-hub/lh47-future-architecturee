/* Голосование жюри: коды и сессии.

   Код члена жюри — 8 знаков из букв и цифр без похожих (0/O, 1/I/L), показывается как K7M4-Q9TX.
   Для поиска в базе хранится HMAC-SHA256 кода (ключ — из PAYLOAD_SECRET), для показа команде —
   зашифрованная копия (AES-256-GCM). Сессия жюри — подписанная cookie на 30 дней;
   «Выпустить новый код» меняет хэш, и старый код и сессии перестают работать. */
import crypto from 'crypto'

const secret = () => {
  const s = process.env.PAYLOAD_SECRET || ''
  if (!s) throw new Error('PAYLOAD_SECRET is not set')
  return s
}
const key = (purpose: string) => crypto.createHash('sha256').update(purpose + ':' + secret()).digest()

export const sha256 = (v: string) => crypto.createHash('sha256').update(v).digest('hex')

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

/** «k7m4 q9tx», «K7M4-Q9TX» → «K7M4Q9TX». */
export const normCode = (v: string) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
export const showCode = (v: string) => normCode(v).replace(/^(.{4})(.{4})$/, '$1-$2')

export function newCode() {
  let s = ''
  for (let i = 0; i < 8; i++) s += ALPHABET[crypto.randomInt(0, ALPHABET.length)]
  return s
}
export const codeHashOf = (code: string) => crypto.createHmac('sha256', key('jury-code')).update(normCode(code)).digest('hex')

export function seal(data: object) {
  const iv = crypto.randomBytes(12)
  const c = crypto.createCipheriv('aes-256-gcm', key('jury-seal'), iv)
  const enc = Buffer.concat([c.update(JSON.stringify(data), 'utf8'), c.final()])
  return [iv, c.getAuthTag(), enc].map((b) => b.toString('base64url')).join('.')
}
export function unseal<T = any>(v: string | null | undefined): T | null {
  if (!v) return null
  try {
    const [iv, tag, enc] = v.split('.').map((s) => Buffer.from(s, 'base64url'))
    const d = crypto.createDecipheriv('aes-256-gcm', key('jury-seal'), iv)
    d.setAuthTag(tag)
    return JSON.parse(Buffer.concat([d.update(enc), d.final()]).toString('utf8')) as T
  } catch {
    return null
  }
}

/** Новый код: поля для записи в базу и сам код. */
export function issueCode() {
  const code = newCode()
  return { code, fields: { codeHash: codeHashOf(code), codeSealed: seal({ code }) } }
}

/* ——— Сессия ——— */
export const SESSION_COOKIE = 'fa_jury'
export const SESSION_DAYS = 30

const sign = (v: string) => crypto.createHmac('sha256', key('jury-session')).update(v).digest('base64url')

/** tv — начало хэша кода: после выпуска нового кода старые сессии не проходят. */
export function makeSession(memberId: number | string, codeHash: string) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400
  const body = `${memberId}.${exp}.${String(codeHash).slice(0, 12)}`
  return `${body}.${sign(body)}`
}
export function readSession(v: string | undefined | null): { memberId: string; tv: string } | null {
  if (!v) return null
  const parts = v.split('.')
  if (parts.length !== 4) return null
  const [id, exp, tv, sig] = parts
  const body = `${id}.${exp}.${tv}`
  const good = sign(body)
  if (good.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return null
  if (Number(exp) * 1000 < Date.now()) return null
  return { memberId: id, tv }
}

/** Короткий id файла: настоящий путь в хранилище в браузер не уходит. */
export const fileIdOf = (path: string) => sha256('file:' + path).slice(0, 16)
