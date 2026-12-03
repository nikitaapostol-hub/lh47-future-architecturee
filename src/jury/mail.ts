/* Голосование жюри — письма: подтверждение сохранённых ответов и напоминание (адрес страницы и код).
   Только тем, кто указал email при регистрации. Оформление — общий шаблон писем сайта. */
import type { Payload } from 'payload'
import { autoreplyHtml, sendSafe } from '@/lib/mail'
import { DICTS, type JLang } from './texts'
import { showCode } from './crypto'
import type { Member } from './server'

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://future-arch.md').replace(/\/$/, '')
const langOf = (v: unknown) => (['ru', 'ro', 'en'].includes(String(v)) ? v : 'ru') as JLang

export async function sendReminder(payload: Payload, m: { email: string; lang?: string | null }, code: string) {
  const lang = langOf(m.lang)
  const t = DICTS[lang]
  const text = `${site()}/jury?code=${showCode(code)}\n${showCode(code)}`
  await sendSafe(payload, { to: m.email, subject: t.title, html: autoreplyHtml({ lang, section: 'award', kicker: t.title, text }), text, replyTo: 'info@future-arch.md' })
}

export async function sendConfirmation(payload: Payload, member: Member, lang: JLang, v: any, _at: Date) {
  const t = DICTS[lang]
  const blocks = v.noms.map((n: any) => {
    const lines = n.abstained ? [n.single ? t.notAdmitted : t.stAbst] : n.picks.map((p: any) => (n.single ? `${t.admitted}: ` : '★ ') + `№ ${p.num} ${p.title}${p.authors ? ' — ' + p.authors : ''}`)
    return `${n.title}\n${lines.join('\n')}`
  })
  const text = [t.thanks, ...blocks].join('\n\n')
  await sendSafe(payload, { to: member.email, subject: t.title, html: autoreplyHtml({ lang, section: 'award', kicker: t.title, text }), text, replyTo: 'info@future-arch.md' })
}
