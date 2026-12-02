/* Голосование жюри — тексты интерфейса.
   RU — дословно из ТЗ. Подписи полей проекта — те же, что в форме заявки (src/i18n/*).
   Приветствие, «Как голосовать», описания номинаций и текст приглашения задаются
   в админке (раунд голосования), здесь их нет. */

export type JLang = 'ru' | 'ro' | 'en'

function plRu(n: number, f: [string, string, string]) {
  const a = n % 10, b = n % 100
  return f[a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 1 : 2]
}
function plRo(n: number, f: [string, string, string]) {
  return n === 1 ? f[0] : n === 0 || (n % 100 > 0 && n % 100 < 20) ? f[1] : f[2]
}

const RU = {
  title: 'Голосование жюри · Future Architecture Award 2026',
  signIn: 'Войти',
  codeLabel: 'Код из письма',
  codeWrong: (n: number) => `Код не подходит. Осталось попыток: ${n}`,
  locked: 'Слишком много попыток. Попробуйте через 15 минут или напишите info@future-arch.md',
  hello: (name: string) => `Здравствуйте, ${name}!`,
  lead: (d: string) => `Выберите лучшие проекты в каждой номинации до ${d}`,
  yourTime: 'по вашему времени',
  chisinau: 'Кишинёв',
  howTo: 'Как голосовать',
  progress: (a: number, b: number) => `Готово ${a} из ${b} номинаций`,
  projects: (n: number) => `${n} ${plRu(n, ['проект', 'проекта', 'проектов'])}`,
  upTo: (k: number) => `выберите до ${k}`,
  stNew: 'Не начато',
  stPartial: (a: number, b: number) => `Выбрано ${a} из ${b}`,
  stDone: 'Готово ✓',
  stAbst: 'Воздержались',
  reviewSend: 'Проверить и отправить',
  picked: (a: number, b: number) => `Выбрано ${a} из ${b}`,
  fAll: 'Все',
  fPicked: 'Выбранные',
  fUnseen: 'Ещё не просмотренные',
  select: 'Выбрать',
  selected: 'Выбрано ✓',
  quotaFull: (k: number) => `Уже выбрано ${k} из ${k} — снимите выбор с другого проекта`,
  done: 'Готово',
  abstain: 'Воздержаться в этой номинации',
  noFiles: 'Материалы не приложены',
  worthy: 'Достоин финала',
  notChoose: 'Не выбирать',
  counter: (a: number, b: number) => `${a} / ${b}`,
  openFull: 'Открыть в полном размере',
  zip: (size: string) => `Архив с материалами · ${size}`,
  download: 'Скачать',
  readMore: 'Читать полностью',
  selectBig: 'Выбрать в лучшие',
  selectedBig: 'Выбрано ✓ · снять',
  comment: 'Комментарий для команды (необязательно)',
  conflict: 'Я знаком с автором (конфликт интересов)',
  prev: '← Предыдущий',
  next: 'Следующий →',
  backNom: 'Назад к номинации',
  review: 'Проверка',
  change: 'Изменить',
  need: 'Нужно выбрать',
  submit: 'Отправить голос',
  thanks: (sent: string, until: string) => `Спасибо! Голос отправлен ${sent}. До ${until} его можно изменить.`,
  closed: 'Голосование завершено. Спасибо за участие!',
  opens: (d: string) => `Голосование откроется ${d}`,
  alt: (n: string, i: number, c: number) => `Проект № ${n}, изображение ${i} из ${c}`,
  saveError: 'Не сохранилось, попробуйте ещё раз',
  at: 'в',
  mb: 'МБ',
  materials: 'Ссылка на материалы',
  f: { project: 'Название проекта', authors: 'Авторы проекта', company: 'Компания', school: 'Учебное заведение', faculty: 'Факультет', nomination: 'Номинация', location: 'Местоположение', year: 'Год реализации', area: 'Площадь', desc: 'Описание проекта' },
}
export type Dict = typeof RU

const RO: Dict = {
  title: 'Votul juriului · Future Architecture Award 2026',
  signIn: 'Intrați',
  codeLabel: 'Codul din e-mail',
  codeWrong: (n) => `Codul nu se potrivește. Încercări rămase: ${n}`,
  locked: 'Prea multe încercări. Încercați peste 15 minute sau scrieți la info@future-arch.md',
  hello: (name) => `Bună ziua, ${name}!`,
  lead: (d) => `Alegeți cele mai bune proiecte din fiecare nominalizare până la ${d}`,
  yourTime: 'ora dvs.',
  chisinau: 'Chișinău',
  howTo: 'Cum se votează',
  progress: (a, b) => `Gata ${a} din ${b} nominalizări`,
  projects: (n) => `${n} ${plRo(n, ['proiect', 'proiecte', 'de proiecte'])}`,
  upTo: (k) => `alegeți până la ${k}`,
  stNew: 'Neînceput',
  stPartial: (a, b) => `Ales ${a} din ${b}`,
  stDone: 'Gata ✓',
  stAbst: 'Abținere',
  reviewSend: 'Verificați și trimiteți',
  picked: (a, b) => `Ales ${a} din ${b}`,
  fAll: 'Toate',
  fPicked: 'Alese',
  fUnseen: 'Încă nevăzute',
  select: 'Alegeți',
  selected: 'Ales ✓',
  quotaFull: (k) => `Ați ales deja ${k} din ${k} — anulați alegerea altui proiect`,
  done: 'Gata',
  abstain: 'Mă abțin în această nominalizare',
  noFiles: 'Materiale neatașate',
  worthy: 'Merită finala',
  notChoose: 'Nu aleg',
  counter: (a, b) => `${a} / ${b}`,
  openFull: 'Deschideți la dimensiune completă',
  zip: (size) => `Arhivă cu materiale · ${size}`,
  download: 'Descărcați',
  readMore: 'Citiți tot',
  selectBig: 'Alegeți printre cele mai bune',
  selectedBig: 'Ales ✓ · anulați',
  comment: 'Comentariu pentru echipă (opțional)',
  conflict: 'Îl cunosc pe autor (conflict de interese)',
  prev: '← Anteriorul',
  next: 'Următorul →',
  backNom: 'Înapoi la nominalizare',
  review: 'Verificare',
  change: 'Modificați',
  need: 'Trebuie să alegeți',
  submit: 'Trimiteți votul',
  thanks: (sent, until) => `Mulțumim! Votul a fost trimis ${sent}. Până la ${until} îl puteți modifica.`,
  closed: 'Votul s-a încheiat. Mulțumim pentru participare!',
  opens: (d) => `Votul se deschide ${d}`,
  alt: (n, i, c) => `Proiectul nr. ${n}, imaginea ${i} din ${c}`,
  saveError: 'Nu s-a salvat, încercați din nou',
  at: 'la',
  mb: 'MB',
  materials: 'Link la materiale',
  f: { project: 'Denumirea proiectului', authors: 'Autorii proiectului', company: 'Compania', school: 'Instituția de învățământ', faculty: 'Facultatea', nomination: 'Nominalizarea', location: 'Amplasarea', year: 'Anul realizării', area: 'Suprafața', desc: 'Descrierea proiectului' },
}

const EN: Dict = {
  title: 'Jury voting · Future Architecture Award 2026',
  signIn: 'Sign in',
  codeLabel: 'Code from the email',
  codeWrong: (n) => `The code doesn't match. Attempts left: ${n}`,
  locked: 'Too many attempts. Try again in 15 minutes or write to info@future-arch.md',
  hello: (name) => `Hello, ${name}!`,
  lead: (d) => `Choose the best projects in each category by ${d}`,
  yourTime: 'your time',
  chisinau: 'Chișinău',
  howTo: 'How to vote',
  progress: (a, b) => `${a} of ${b} categories done`,
  projects: (n) => `${n} ${n === 1 ? 'project' : 'projects'}`,
  upTo: (k) => `choose up to ${k}`,
  stNew: 'Not started',
  stPartial: (a, b) => `${a} of ${b} chosen`,
  stDone: 'Done ✓',
  stAbst: 'Abstained',
  reviewSend: 'Review and submit',
  picked: (a, b) => `${a} of ${b} chosen`,
  fAll: 'All',
  fPicked: 'Chosen',
  fUnseen: 'Not viewed yet',
  select: 'Choose',
  selected: 'Chosen ✓',
  quotaFull: (k) => `${k} of ${k} already chosen — remove another project first`,
  done: 'Done',
  abstain: 'Abstain in this category',
  noFiles: 'No materials attached',
  worthy: 'Worthy of the final',
  notChoose: 'Not chosen',
  counter: (a, b) => `${a} / ${b}`,
  openFull: 'Open full size',
  zip: (size) => `Archive with materials · ${size}`,
  download: 'Download',
  readMore: 'Read more',
  selectBig: 'Choose as one of the best',
  selectedBig: 'Chosen ✓ · remove',
  comment: 'Comment for the team (optional)',
  conflict: 'I know the author (conflict of interest)',
  prev: '← Previous',
  next: 'Next →',
  backNom: 'Back to category',
  review: 'Review',
  change: 'Change',
  need: 'Choice needed',
  submit: 'Submit vote',
  thanks: (sent, until) => `Thank you! Your vote was submitted ${sent}. You can change it until ${until}.`,
  closed: 'Voting has closed. Thank you for taking part!',
  opens: (d) => `Voting opens ${d}`,
  alt: (n, i, c) => `Project No. ${n}, image ${i} of ${c}`,
  saveError: "Not saved, please try again",
  at: 'at',
  mb: 'MB',
  materials: 'Link to materials',
  f: { project: 'Project name', authors: 'Project authors', company: 'Company', school: 'School or university', faculty: 'Faculty', nomination: 'Category', location: 'Location', year: 'Year completed', area: 'Area', desc: 'Project description' },
}

export const DICTS: Record<JLang, Dict> = { ru: RU, ro: RO, en: EN }

const LOC: Record<JLang, string> = { ru: 'ru-RU', ro: 'ro-RO', en: 'en-GB' }
export const TZ = 'Europe/Chisinau'

export function fmtDay(d: Date | string, lang: JLang, tz: string) {
  return new Intl.DateTimeFormat(LOC[lang], { day: 'numeric', month: 'long', timeZone: tz }).format(new Date(d))
}
export function fmtTime(d: Date | string, lang: JLang, tz: string) {
  return new Intl.DateTimeFormat(LOC[lang], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(new Date(d))
}
/** «8 декабря в 14:32» */
export const fmtWhen = (d: Date | string, lang: JLang, tz: string) => `${fmtDay(d, lang, tz)} ${DICTS[lang].at} ${fmtTime(d, lang, tz)}`
/** «10 декабря, 23:59 по вашему времени (Кишинёв 23:59)» */
export function fmtDeadline(d: Date | string, lang: JLang, tz: string) {
  const t = DICTS[lang]
  const local = `${fmtDay(d, lang, tz)}, ${fmtTime(d, lang, tz)}`
  if (tz === TZ) return `${local} (${t.chisinau})`
  return `${local} ${t.yourTime} (${t.chisinau} ${fmtTime(d, lang, TZ)})`
}
