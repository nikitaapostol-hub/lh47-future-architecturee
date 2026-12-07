/* Голосование жюри — тексты интерфейса.
   RU — из ТЗ и из постановки команды («Сохранить ответы», «Допущен к награде», текст про финал).
   Подписи полей проекта — те же, что в форме заявки (src/i18n/*).
   Приветствие, «Как голосовать» и описания категорий задаются в админке (этап голосования). */

export type JLang = 'ru' | 'ro' | 'en'

function plRu(n: number, f: [string, string, string]) {
  const a = n % 10, b = n % 100
  return f[a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 1 : 2]
}
function plRo(n: number, f: [string, string, string]) {
  return n === 1 ? f[0] : n === 0 || (n % 100 > 0 && n % 100 < 20) ? f[1] : f[2]
}

const RU = {
  photos: (n: number) => `${n} фото`,
  pdfShort: 'PDF',
  zipShort: 'Архив',
  linkShort: 'Ссылка',
  openMaterials: 'Открыть материалы',
  title: 'Голосование жюри · Future Architecture Award 2026',
  code: 'Код',
  signIn: 'Войти',
  codeWrong: (n: number) => `Код не подходит. Осталось попыток: ${n}`,
  locked: 'Слишком много попыток. Попробуйте через 15 минут или напишите info@future-arch.md',
  name: 'Имя и фамилия',
  email: 'Email',
  next: 'Продолжить',
  emailBad: 'Проверьте email',
  hello: (name: string) => `Здравствуйте, ${name}!`,
  lead: (d: string) => `Выберите лучшие проекты в каждой номинации до ${d}`,
  yourTime: 'по вашему времени',
  chisinau: 'Кишинёв',
  howTo: 'Как голосовать',
  final: 'Финал',
  finalStarted: 'Этап финала начался. Проголосуйте.',
  progress: (a: number, b: number) => `Готово ${a} из ${b} номинаций`,
  projects: (n: number) => `${n} ${plRu(n, ['проект', 'проекта', 'проектов'])}`,
  upTo: (k: number) => (k === 1 ? 'выберите 1' : `выберите до ${k}`),
  stNew: 'Не начато',
  stPartial: (a: number, b: number) => `Выбрано ${a} из ${b}`,
  stDone: 'Готово ✓',
  stAbst: 'Воздержались',
  picked: (a: number, b: number) => `Выбрано ${a} из ${b}`,
  fAll: 'Все',
  fPicked: 'Выбранные',
  fUnseen: 'Ещё не просмотренные',
  select: 'Выбрать',
  selected: 'Выбрано',
  quotaFull: (k: number) => `Уже выбрано ${k} из ${k} — снимите выбор с другого проекта`,
  done: 'Готово',
  abstain: 'Воздержаться в этой номинации',
  noFiles: 'Материалы не приложены',
  admitted: 'Допущен к награде',
  notAdmitted: 'Не допущен',
  counter: (a: number, b: number) => `${a} / ${b}`,
  openFull: 'Открыть в полном размере',
  zip: (size: string) => `Архив с материалами · ${size}`,
  download: 'Скачать',
  readMore: 'Читать полностью',
  comment: 'Комментарий для команды (необязательно)',
  save: 'Сохранить ответы',
  missing: (list: string) => `Вы проголосовали не во всех категориях: ${list}`,
  thanks: 'Спасибо! Ваши ответы сохранены. Следующий этап — финал: ждём, пока проголосуют все члены жюри.',
  edit: 'Изменить ответы',
  closed: 'Голосование завершено. Спасибо за участие!',
  opens: (d: string) => `Голосование откроется ${d}`,
  alt: (n: string, i: number, c: number) => `Проект № ${n}, изображение ${i} из ${c}`,
  saveError: 'Не сохранилось, попробуйте ещё раз',
  introDefault: 'Спасибо, что согласились войти в жюри Future Architecture Award 2026. Ниже — номинации премии и студенческого конкурса.',
  howToDefault: [
    'Откройте номинацию и нажмите на карточку проекта — откроются фото, чертежи и описание.',
    'Отметьте звёздочкой лучшие проекты. Сколько можно выбрать, написано под названием номинации.',
    'Если в номинации один проект — откройте его и выберите «Допущен к награде» или «Не допущен».',
    'Нажмите «Готово» внизу экрана и переходите к следующей номинации.',
    'Когда пройдёте все номинации, нажмите «Сохранить ответы». Пока голосование открыто, ответы можно изменить.',
  ],
  at: 'в',
  mb: 'МБ',
  materials: 'Ссылка на материалы',
  f: { project: 'Название проекта', authors: 'Авторы проекта', company: 'Компания', school: 'Учебное заведение', faculty: 'Факультет', nomination: 'Номинация', location: 'Местоположение', year: 'Год реализации', area: 'Площадь', desc: 'Описание проекта' },
}
export type Dict = typeof RU

const RO: Dict = {
  photos: (n) => `${n} foto`,
  pdfShort: 'PDF',
  zipShort: 'Arhivă',
  linkShort: 'Link',
  openMaterials: 'Deschideți materialele',
  title: 'Votul juriului · Future Architecture Award 2026',
  code: 'Cod',
  signIn: 'Intrați',
  codeWrong: (n) => `Codul nu se potrivește. Încercări rămase: ${n}`,
  locked: 'Prea multe încercări. Încercați peste 15 minute sau scrieți la info@future-arch.md',
  name: 'Prenume și nume',
  email: 'E-mail',
  next: 'Continuați',
  emailBad: 'Verificați e-mailul',
  hello: (name) => `Bună ziua, ${name}!`,
  lead: (d) => `Alegeți cele mai bune proiecte din fiecare nominalizare până la ${d}`,
  yourTime: 'ora dvs.',
  chisinau: 'Chișinău',
  howTo: 'Cum se votează',
  final: 'Finala',
  finalStarted: 'Etapa finală a început. Votați.',
  progress: (a, b) => `Gata ${a} din ${b} nominalizări`,
  projects: (n) => `${n} ${plRo(n, ['proiect', 'proiecte', 'de proiecte'])}`,
  upTo: (k) => (k === 1 ? 'alegeți 1' : `alegeți până la ${k}`),
  stNew: 'Neînceput',
  stPartial: (a, b) => `Ales ${a} din ${b}`,
  stDone: 'Gata ✓',
  stAbst: 'Abținere',
  picked: (a, b) => `Ales ${a} din ${b}`,
  fAll: 'Toate',
  fPicked: 'Alese',
  fUnseen: 'Încă nevăzute',
  select: 'Alegeți',
  selected: 'Ales',
  quotaFull: (k) => `Ați ales deja ${k} din ${k} — anulați alegerea altui proiect`,
  done: 'Gata',
  abstain: 'Mă abțin în această nominalizare',
  noFiles: 'Materiale neatașate',
  admitted: 'Admis la premiu',
  notAdmitted: 'Neadmis',
  counter: (a, b) => `${a} / ${b}`,
  openFull: 'Deschideți la dimensiune completă',
  zip: (size) => `Arhivă cu materiale · ${size}`,
  download: 'Descărcați',
  readMore: 'Citiți tot',
  comment: 'Comentariu pentru echipă (opțional)',
  save: 'Salvați răspunsurile',
  missing: (list) => `Nu ați votat în toate categoriile: ${list}`,
  thanks: 'Mulțumim! Răspunsurile au fost salvate. Următoarea etapă este finala: așteptăm să voteze toți membrii juriului.',
  edit: 'Modificați răspunsurile',
  closed: 'Votul s-a încheiat. Mulțumim pentru participare!',
  opens: (d) => `Votul se deschide ${d}`,
  alt: (n, i, c) => `Proiectul nr. ${n}, imaginea ${i} din ${c}`,
  saveError: 'Nu s-a salvat, încercați din nou',
  introDefault: 'Vă mulțumim că ați acceptat să faceți parte din juriul Future Architecture Award 2026. Mai jos sunt nominalizările premiului și concursul studențesc.',
  howToDefault: [
    'Deschideți o nominalizare și apăsați pe cardul proiectului — se deschid fotografiile, desenele și descrierea.',
    'Marcați cu steluță cele mai bune proiecte. Câte puteți alege este scris sub numele nominalizării.',
    'Dacă în nominalizare este un singur proiect, deschideți-l și alegeți «Admis la premiu» sau «Neadmis».',
    'Apăsați «Gata» în partea de jos a ecranului și treceți la nominalizarea următoare.',
    'După ce parcurgeți toate nominalizările, apăsați «Salvați răspunsurile». Cât timp votul este deschis, răspunsurile pot fi modificate.',
  ],
  at: 'la',
  mb: 'MB',
  materials: 'Link la materiale',
  f: { project: 'Denumirea proiectului', authors: 'Autorii proiectului', company: 'Compania', school: 'Instituția de învățământ', faculty: 'Facultatea', nomination: 'Nominalizarea', location: 'Amplasarea', year: 'Anul realizării', area: 'Suprafața', desc: 'Descrierea proiectului' },
}

const EN: Dict = {
  photos: (n) => `${n} ${n === 1 ? 'photo' : 'photos'}`,
  pdfShort: 'PDF',
  zipShort: 'Archive',
  linkShort: 'Link',
  openMaterials: 'Open materials',
  title: 'Jury voting · Future Architecture Award 2026',
  code: 'Code',
  signIn: 'Sign in',
  codeWrong: (n) => `The code doesn't match. Attempts left: ${n}`,
  locked: 'Too many attempts. Try again in 15 minutes or write to info@future-arch.md',
  name: 'First and last name',
  email: 'Email',
  next: 'Continue',
  emailBad: 'Check the email address',
  hello: (name) => `Hello, ${name}!`,
  lead: (d) => `Choose the best projects in each category by ${d}`,
  yourTime: 'your time',
  chisinau: 'Chișinău',
  howTo: 'How to vote',
  final: 'Final',
  finalStarted: 'The final stage has started. Please vote.',
  progress: (a, b) => `${a} of ${b} categories done`,
  projects: (n) => `${n} ${n === 1 ? 'project' : 'projects'}`,
  upTo: (k) => (k === 1 ? 'choose 1' : `choose up to ${k}`),
  stNew: 'Not started',
  stPartial: (a, b) => `${a} of ${b} chosen`,
  stDone: 'Done ✓',
  stAbst: 'Abstained',
  picked: (a, b) => `${a} of ${b} chosen`,
  fAll: 'All',
  fPicked: 'Chosen',
  fUnseen: 'Not viewed yet',
  select: 'Choose',
  selected: 'Chosen',
  quotaFull: (k) => `${k} of ${k} already chosen — remove another project first`,
  done: 'Done',
  abstain: 'Abstain in this category',
  noFiles: 'No materials attached',
  admitted: 'Admitted to the award',
  notAdmitted: 'Not admitted',
  counter: (a, b) => `${a} / ${b}`,
  openFull: 'Open full size',
  zip: (size) => `Archive with materials · ${size}`,
  download: 'Download',
  readMore: 'Read more',
  comment: 'Comment for the team (optional)',
  save: 'Save answers',
  missing: (list) => `You haven't voted in every category yet: ${list}`,
  thanks: 'Thank you! Your answers are saved. The next stage is the final: we are waiting for all jury members to vote.',
  edit: 'Change answers',
  closed: 'Voting has closed. Thank you for taking part!',
  opens: (d) => `Voting opens ${d}`,
  alt: (n, i, c) => `Project No. ${n}, image ${i} of ${c}`,
  saveError: 'Not saved, please try again',
  introDefault: 'Thank you for joining the jury of Future Architecture Award 2026. Below are the award categories and the student competition.',
  howToDefault: [
    'Open a category and tap a project card to see its images, drawings and description.',
    'Mark the best projects with a star. How many you can choose is shown under the category name.',
    'If a category has a single project, open it and choose «Admitted to the award» or «Not admitted».',
    'Tap «Done» at the bottom of the screen and move on to the next category.',
    'When you have gone through all categories, tap «Save answers». While voting is open, you can change your answers.',
  ],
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
