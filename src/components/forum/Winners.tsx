/* Общие блоки итогов 2026: заголовок раздела, «Победители» и «До встречи в 2027».
   Используются на /forum (ForumRecap) и /award (AwardPage). */

import type { Lang } from '@/i18n/links'
import { W, no2 } from '../am/ui'
import { RECAP, WINNERS } from './recap'

/** Заголовок раздела: по центру, крупно, капсом. */
export function BigHead({ id, title, label, dark }: { id: string; title: string; label?: string; dark?: boolean }) {
  return (
    <div className={'fr-bh' + (dark ? ' fr-bh--dark' : '')}>
      {label && <div className="fr-bh__label">{label}</div>}
      <h2 id={id} style={{ fontFamily: W }}>
        {title}
      </h2>
    </div>
  )
}

/** Тёмный блок с победителями премии 2026. */
export function WinnersSection({ lang, more }: { lang: Lang; more?: { href: string; label: string } }) {
  const r = RECAP[lang]
  return (
    <section id="winners" aria-labelledby="fr-winners" className="fr-win">
      <div className="fr-wrap" style={{ position: 'relative' }}>
        <div className="fr-win__head">
          <BigHead id="fr-winners" title={r.winnersTitle2} label={r.winnersLabel} dark />
          {more && (
            <a href={more.href} className="fr-win__more" style={{ fontFamily: W }}>
              {more.label} <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
        <ol className="fr-win__grid">
          {WINNERS.map((w, i) => (
            <li key={w.slug} id={'w-' + w.slug} className="fr-win__item">
              <a href={`/img/forum2026/w-${w.slug}-full.jpg`} target="_blank" rel="noopener" aria-label={`${w.project}. ${r.open}`} className="fr-win__img">
                <img src={`/img/forum2026/w-${w.slug}.jpg`} alt={`${w.nomination[lang]}: ${w.project}`} loading="lazy" />
              </a>
              <div className="fr-win__cap">
                <span className="fr-win__no" style={{ fontFamily: W }}>
                  {no2(i)}
                </span>
                <div>
                  <div className="fr-win__nom">{w.nomination[lang]}</div>
                  <h3 style={{ fontFamily: W }}>{w.project}</h3>
                  <p>
                    {w.authors[lang]} · {w.company}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Финальный блок «До встречи в 2027»: большая картинка и крупная типографика. */
export function NextForum({ lang, href, cta, kicker, body }: { lang: Lang; href: string; cta: string; kicker?: string; body?: string }) {
  const r = RECAP[lang]
  // «До встречи в 2027» → «До встречи» / «в» + крупно «2027»
  const m = r.nextBig.match(/^(.*?)\s+(\S+)\s+2027$/)
  const head = m ? m[1] : r.nextBig.replace(/\s*2027$/, '')
  const prep = m ? m[2] : ''
  return (
    <section className="fr-next" aria-labelledby="fr-next">
      <img className="fr-next__img" src="/img/forum2027-next.jpg" alt={r.nextAlt} loading="lazy" />
      <div className="fr-next__body">
        <div className="fr-next__kicker">{kicker || r.nextKicker}</div>
        <h2 id="fr-next" style={{ fontFamily: W }}>
          <span className="fr-next__l1">{head}</span>
          <span className="fr-next__l2">
            {prep && <span className="fr-next__in">{prep}</span>}
            <span className="fr-next__year">2027</span>
          </span>
        </h2>
        <p className="fr-next__text">{body || r.nextBody}</p>
        <a href={href} className="fr-next__btn" style={{ fontFamily: W }}>
          {cta} <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  )
}
