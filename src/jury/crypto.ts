/* Голосование жюри: ссылки, коды и сессии.

   Токен ссылки — 32 случайных байта (base64url), код — 6 цифр.
   В базе для проверки лежат только хэши: SHA-256 токена и scrypt кода.
   Чтобы команда могла показать ссылку и код в админке и отправить напоминание,
   рядом хранится их зашифрованная копия (AES-256-GCM, ключ — из PAYLOAD_SECRET).
   Сессия жюри — подписанная cookie на 30 дней. «Выпустить новую ссылку» меняет
   хэш токена, и старые ссылки и сессии перестают работать. */
import crypto from 'crypto'

const secret = () => {
  const s = process.env.PAYLOAD_SECRET || ''
  if (!s) throw new Error('PAYLOAD_SECRET is not set')
  return s
}
const key = (purpose: string) => crypto.createHash('sha256').update(purpose + ':' + secret()).digest()

export const sha256 = (v: string) => crypto.createHash('sha256').update(v).digest('hex')

export function newToken() {
  return crypto.randomBytes(32).toString('base64url')
}
export function newCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
}

export function hashCode(code: string) {
  const salt = crypto.randomBytes(16).toString('hex')
  const h = crypto.scryptSync(code, salt, 32).toString('hex')
  return `${salt}:${h}`
}
export function checkCode(code: string, stored: string | null | undefined) {
  if (!stored || !/^\d{6}$/.test(code)) return false
  const [salt, h] = stored.split(':')
  if (!salt || !h) return false
  const a = Buffer.from(h, 'hex')
  const b = crypto.scryptSync(code, salt, 32)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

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

/** Новая пара «ссылка + код» для члена жюри: поля для записи в базу и открытые значения. */
export function issueAccess() {
  const token = newToken()
  const code = newCode()
  return {
    token,
    code,
    fields: { tokenHash: sha256(token), codeHash: hashCode(code), accessSealed: seal({ token, code }), failedAttempts: 0, lockedUntil: null },
  }
}

/* ——— Сессия ——— */
export const SESSION_COOKIE = 'fa_jury'
export const SESSION_DAYS = 30

const sign = (v: string) => crypto.createHmac('sha256', key('jury-session')).update(v).digest('base64url')

/** tv — начало хэша токена: после выпуска новой ссылки старые сессии не проходят. */
export function makeSession(memberId: number | string, tokenHash: string) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400
  const body = `${memberId}.${exp}.${String(tokenHash).slice(0, 12)}`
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
