/* Голосование жюри — письма: приглашение (оно же напоминание) и подтверждение голоса.
   Текст приглашения пишет команда в раунде голосования; ссылка и код добавляются сами.
   Оформление — общий шаблон писем сайта. */
import type { Payload } from 'payload'
import { autoreplyHtml, sendSafe } from '@/lib/mail'
import { DICTS, TZ, fmtWhen, type JLang } from './texts'
import type { Member } from './server'

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://future-arch.md').replace(/\/$/, '')
export const juryLink = (token: string) => `${site()}/jury/${token}`

export async function sendInvite(payload: Payload, m: { email: string; lang?: string | null }, round: any, token: string, code: string) {
  const lang = (['ru', 'ro', 'en'].includes(String(m.lang)) ? m.lang : 'ru') as JLang
  const t = DICTS[lang]
  const intro = String(round?.invite?.[lang] || round?.invite?.ru || '').trim()
  const text = [intro, `${juryLink(token)}\n${code.replace(/(\d{3})(\d{3})/, '$1 $2')}`].filter(Boolean).join('\n\n')
  await sendSafe(payload, {
    to: m.email,
    subject: t.title,
    html: autoreplyHtml({ lang, section: 'award', kicker: t.title, text }),
    text,
    replyTo: 'info@future-arch.md',
  })
}

export async function sendConfirmation(payload: Payload, member: Member, lang: JLang, v: any, at: Date) {
  const t = DICTS[lang]
  const thanks = t.thanks(fmtWhen(at, lang, TZ), fmtWhen(v.deadline, lang, TZ))
  const blocks = v.noms.map((n: any) => {
    const lines = n.abstained ? [n.single ? t.notChoose : t.stAbst] : n.picks.map((p: any) => `№ ${p.num} ${p.title}${p.authors ? ' — ' + p.authors : ''}${p.org ? ' · ' + p.org : ''}`)
    return `${n.title}\n${lines.join('\n')}`
  })
  const text = [thanks, ...blocks].join('\n\n')
  await sendSafe(payload, {
    to: member.email,
    subject: t.title,
    html: autoreplyHtml({ lang, section: 'award', kicker: t.title, text }),
    text,
    replyTo: 'info@future-arch.md',
  })
}
