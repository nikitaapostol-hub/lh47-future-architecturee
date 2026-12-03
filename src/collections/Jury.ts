/* Голосование жюри — данные. Всё видит и меняет только команда (вошедшие в админку).
   Жюри работает через /api/jury/* — там свои проверки. */
import type { CollectionConfig, Field } from 'payload'
import { APIError } from 'payload'
import { issueCode, showCode, unseal } from '@/jury/crypto'
import { defaultQuota, eligible, nomKeyOfApp, STUDENT_KEY } from '@/jury/rules'
import { nominationList } from '@/lib/nominations'

const GROUP = 'Голосование жюри'
const team = ({ req }: any) => Boolean(req.user)
const teamAccess = { read: team, create: team, update: team, delete: team }

const l3 = (name: string, label: string, area = false): Field => ({
  name,
  type: 'group',
  label,
  fields: (['ru', 'ro', 'en'] as const).map((l) => ({ name: l, type: area ? 'textarea' : 'text', label: l.toUpperCase() }) as Field),
})

/* ——— Раунд ——— */

async function fillNominations(req: any, data: any) {
  if (Array.isArray(data.nominations) && data.nominations.length) return
  const { docs } = await req.payload.find({
    collection: 'award-applications',
    depth: 0,
    limit: 5000,
    pagination: false,
    overrideAccess: true,
    req,
    select: { track: true, nomination: true, status: true, juryEligible: true, finalistRound: true },
  })
  const apps = (docs as any[]).filter(eligible).filter((d) => !data.sourceRound || String(d.finalistRound) === String(data.sourceRound))
  const keys = [...(await nominationList(req.payload)), STUDENT_KEY]
  for (const d of apps) {
    const k = nomKeyOfApp(d)
    if (k && !keys.includes(k)) keys.push(k)
  }
  data.nominations = keys
    .map((key) => ({ key, n: apps.filter((d) => nomKeyOfApp(d) === key).length }))
    .filter((x) => x.n > 0)
    .map(({ key, n }) => {
      const quota = data.sourceRound ? 1 : defaultQuota(n)
      return { key, enabled: true, quota, finalists: quota }
    })
}

/** Номер проекта «№ 07» — внутри номинации, назначается при открытии раунда и дальше не меняется. */
async function assignNumbers(req: any, data: any) {
  const numbers: Record<string, string> = { ...(data.numbers || {}) }
  // в финале у проектов те же номера, что в первом этапе
  if (data.sourceRound) {
    const src: any = await req.payload
      .findByID({ collection: 'jury-rounds', id: typeof data.sourceRound === 'object' ? data.sourceRound.id : data.sourceRound, depth: 0, overrideAccess: true, req })
      .catch(() => null)
    for (const [k, v] of Object.entries(src?.numbers || {})) if (!numbers[k]) numbers[k] = String(v)
  }
  const { docs } = await req.payload.find({
    collection: 'award-applications',
    depth: 0,
    limit: 5000,
    pagination: false,
    overrideAccess: true,
    req,
    sort: 'createdAt',
    select: { track: true, nomination: true, status: true, juryEligible: true, finalistRound: true },
  })
  const apps = (docs as any[]).filter(eligible).filter((d) => !data.sourceRound || String(d.finalistRound) === String(data.sourceRound))
  for (const n of data.nominations || []) {
    const list = apps.filter((d) => nomKeyOfApp(d) === n.key)
    let max = Math.max(0, ...list.map((d) => Number(numbers[d.id]) || 0))
    for (const d of list) if (!numbers[d.id]) numbers[d.id] = String(++max).padStart(2, '0')
  }
  data.numbers = numbers
}

export const JuryRounds: CollectionConfig = {
  slug: 'jury-rounds',
  labels: { singular: 'Этап голосования', plural: 'Этапы голосования' },
  admin: {
    group: GROUP,
    // в меню не показываем: этапы ведутся кнопками на странице итогов («Перейти в финал», «Завершить голосование»)
    hidden: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'opensAt', 'closesAt'],
    hideAPIURL: true,
    description: 'Этап голосования. Открыт может быть только один. Категории и квоты заполняются сами при создании; финал создаётся кнопкой на странице итогов.',
  },
  access: teamAccess,
  hooks: {
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        if (data.status === 'open') {
          const { docs } = await req.payload.find({
            collection: 'jury-rounds',
            where: { status: { equals: 'open' } },
            depth: 0,
            limit: 5,
            overrideAccess: true,
            req,
          })
          if (docs.some((d: any) => String(d.id) !== String(originalDoc?.id))) {
            throw new APIError('Одновременно открыт только один раунд. Сначала закройте открытый.', 400, undefined, true)
          }
        }
        await fillNominations(req, data)
        if (data.status && data.status !== 'draft') await assignNumbers(req, data)
        return data
      },
    ],
  },
  fields: [
    { type: 'ui', name: 'resultsLink', admin: { components: { Field: '/components/admin/JuryAdmin#RoundLinks' } } },
    { name: 'title', type: 'text', label: 'Название', required: true },
    {
      name: 'status',
      type: 'select',
      label: 'Статус',
      defaultValue: 'draft',
      required: true,
      options: [
        { label: 'Черновик', value: 'draft' },
        { label: 'Открыт', value: 'open' },
        { label: 'Закрыт', value: 'closed' },
        { label: 'Итоги утверждены', value: 'final' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        { name: 'opensAt', type: 'date', label: 'Открытие (необязательно, время Кишинёва)', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'closesAt', type: 'date', label: 'Закрытие (необязательно, время Кишинёва)', admin: { date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'showAuthors', type: 'checkbox', label: 'Показывать авторов', defaultValue: true },
        { name: 'allowComments', type: 'checkbox', label: 'Комментарии жюри', defaultValue: true },
      ],
    },
    l3('intro', 'Приветствие (одна строка под «Здравствуйте, …!»)', true),
    { ...l3('howTo', '«Как голосовать» — по пункту в строке', true) },
    {
      name: 'nominations',
      type: 'array',
      label: 'Номинации раунда',
      labels: { singular: 'Номинация', plural: 'Номинации' },
      admin: { description: 'K — сколько проектов выбирает член жюри (при одной заявке — «Допущен / Не допущен»). «student» — студенческий конкурс.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'key', type: 'text', label: 'Номинация (как в заявке)', required: true, admin: { width: '50%' } },
            { name: 'enabled', type: 'checkbox', label: 'Включена', defaultValue: true, admin: { width: '14%' } },
            { name: 'quota', type: 'number', label: 'K', min: 1, required: true, admin: { width: '14%' } },
            { name: 'finalists', type: 'number', label: 'Финалистов', min: 1, admin: { width: '14%' } },
          ],
        },
        l3('description', 'Короткое описание для жюри'),
      ],
    },
    {
      name: 'sourceRound',
      type: 'relationship',
      relationTo: 'jury-rounds',
      label: 'Финал этапа',
      admin: { position: 'sidebar', description: 'Для финала: берутся только финалисты указанного этапа, по одному выбору в категории.' },
    },
    { name: 'numbers', type: 'json', label: 'Номера проектов', admin: { readOnly: true, hidden: true } },
  ],
}

/* ——— Члены жюри ———
   Команда создаёт коды («Создать коды» над списком), член жюри вводит код на /jury
   и один раз регистрируется: имя и фамилия, email по желанию. */

/** Статус члена жюри в админке: отключён / код не использован / голосует / сохранил ответы. */
async function statusOf(data: any, req: any): Promise<string> {
  if (data.active === false) return 'Отключён'
  if (!data.registeredAt) return 'Код не использован'
  try {
    const { docs: rounds } = await req.payload.find({ collection: 'jury-rounds', where: { status: { not_equals: 'draft' } }, sort: '-createdAt', limit: 1, depth: 0, overrideAccess: true, req })
    const round: any = rounds[0]
    if (round) {
      const { docs: b } = await req.payload.find({ collection: 'jury-ballots', where: { and: [{ round: { equals: round.id } }, { member: { equals: data.id } }] }, limit: 1, depth: 0, overrideAccess: true, req })
      const ballot: any = b[0]
      if (ballot?.status === 'submitted') {
        const d = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Chisinau', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(ballot.submittedAt))
        return `Сохранил ответы (${d})`
      }
      const noms = (round.nominations || []).filter((n: any) => n.enabled !== false)
      const { docs: marks } = await req.payload.find({ collection: 'jury-marks', where: { and: [{ round: { equals: round.id } }, { member: { equals: data.id } }, { kind: { equals: 'pick' } }] }, limit: 1000, depth: 0, overrideAccess: true, req, select: { nominationKey: true } })
      const ab: string[] = Array.isArray(ballot?.abstained) ? ballot.abstained : []
      const done = noms.filter((n: any) => ab.includes(n.key) || (marks as any[]).some((m) => m.nominationKey === n.key)).length
      if (done) return `Голосует (${done}/${noms.length})`
    }
  } catch {}
  return 'Зарегистрирован'
}

export const JuryMembers: CollectionConfig = {
  slug: 'jury-members',
  labels: { singular: 'Член жюри', plural: 'Члены жюри и коды' },
  admin: {
    group: GROUP,
    useAsTitle: 'name',
    defaultColumns: ['codeShown', 'name', 'juryStatus', 'lastSeenAt'],
    hideAPIURL: true,
    components: { beforeListTable: ['/components/admin/JuryAdmin#CreateCodes'] },
  },
  // создание — только кнопкой «Создать код» (API создаёт с overrideAccess), чтобы в списке не было второй кнопки «Создать»
  access: { ...teamAccess, create: () => false },
  defaultSort: 'createdAt',
  hooks: {
    beforeChange: [
      ({ data, operation, originalDoc }) => {
        if (operation === 'create' && !originalDoc?.codeHash && !data.codeHash) Object.assign(data, issueCode().fields)
        return data
      },
    ],
    // Удаление кода: сначала его бюллетени и отметки (у них член жюри обязателен, база иначе не даёт удалить),
    // записи журнала остаются без привязки к члену жюри.
    beforeDelete: [
      async ({ id, req }) => {
        const pool = (req.payload.db as any).pool
        await pool.query('DELETE FROM jury_marks WHERE member_id = $1', [id])
        await pool.query('DELETE FROM jury_ballots WHERE member_id = $1', [id])
        await pool.query('UPDATE jury_log SET member_id = NULL WHERE member_id = $1', [id])
      },
    ],
  },
  fields: [
    { type: 'ui', name: 'actions', admin: { components: { Field: '/components/admin/JuryAdmin#MemberActions' } } },
    {
      name: 'codeShown',
      type: 'text',
      label: 'Код',
      virtual: true,
      admin: { readOnly: true },
      hooks: { afterRead: [({ data }) => showCode(unseal<{ code: string }>(data?.codeSealed)?.code || '')] },
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', label: 'Имя и фамилия', admin: { components: { Cell: '/components/admin/JuryAdmin#NameCell' } } },
        { name: 'email', type: 'email', label: 'Email' },
      ],
    },
    {
      name: 'lang',
      type: 'select',
      label: 'Язык интерфейса',
      defaultValue: 'ru',
      options: [
        { label: 'RU', value: 'ru' },
        { label: 'RO', value: 'ro' },
        { label: 'EN', value: 'en' },
      ],
    },
    { name: 'note', type: 'textarea', label: 'Заметка' },
    { name: 'active', type: 'checkbox', label: 'Активен', defaultValue: true, admin: { position: 'sidebar', description: 'Снимите, чтобы код перестал работать.' } },
    { name: 'test', type: 'checkbox', label: 'Тестовый', defaultValue: false, admin: { position: 'sidebar', description: 'Ответы этого кода не учитываются в итогах.' } },
    {
      name: 'juryStatus',
      type: 'text',
      label: 'Статус',
      virtual: true,
      admin: { readOnly: true, position: 'sidebar' },
      hooks: {
        afterRead: [
          async ({ data, req }) => {
            if (!data?.id) return ''
            const st = await statusOf(data, req)
            return data.test ? `Тест · ${st}` : st
          },
        ],
      },
    },
    { name: 'registeredAt', type: 'date', label: 'Зарегистрирован', admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'lastSeenAt', type: 'date', label: 'Последний вход', admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'codeHash', type: 'text', unique: true, index: true, admin: { hidden: true } },
    { name: 'codeSealed', type: 'text', admin: { hidden: true } },
  ],
}

/* ——— Бюллетени, отметки, журнал ——— */

const readOnlyAdmin = { read: team, create: () => false, update: () => false, delete: team }

export const JuryBallots: CollectionConfig = {
  slug: 'jury-ballots',
  labels: { singular: 'Бюллетень', plural: 'Бюллетени' },
  admin: { group: GROUP, defaultColumns: ['member', 'round', 'status', 'submittedAt'], hideAPIURL: true, hidden: true },
  access: readOnlyAdmin,
  indexes: [{ fields: ['round', 'member'], unique: true }],
  fields: [
    { name: 'round', type: 'relationship', relationTo: 'jury-rounds', required: true, label: 'Раунд' },
    { name: 'member', type: 'relationship', relationTo: 'jury-members', required: true, label: 'Член жюри' },
    {
      name: 'status',
      type: 'select',
      label: 'Статус',
      defaultValue: 'draft',
      options: [
        { label: 'Не отправлен', value: 'draft' },
        { label: 'Отправлен', value: 'submitted' },
      ],
    },
    { name: 'submittedAt', type: 'date', label: 'Отправлен', admin: { date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'abstained', type: 'json', label: 'Воздержался в номинациях' },
  ],
}

export const JuryMarks: CollectionConfig = {
  slug: 'jury-marks',
  labels: { singular: 'Отметка жюри', plural: 'Отметки жюри' },
  admin: { group: GROUP, defaultColumns: ['member', 'application', 'nominationKey', 'kind', 'updatedAt'], hideAPIURL: true, hidden: true },
  access: readOnlyAdmin,
  indexes: [{ fields: ['round', 'member', 'application'], unique: true }],
  fields: [
    { name: 'round', type: 'relationship', relationTo: 'jury-rounds', required: true, label: 'Раунд' },
    { name: 'member', type: 'relationship', relationTo: 'jury-members', required: true, label: 'Член жюри' },
    { name: 'application', type: 'relationship', relationTo: 'award-applications', required: true, label: 'Заявка' },
    { name: 'nominationKey', type: 'text', label: 'Номинация', required: true, index: true },
    {
      name: 'kind',
      type: 'select',
      label: 'Отметка',
      required: true,
      options: [
        { label: 'Выбран', value: 'pick' },
        { label: 'Конфликт интересов', value: 'conflict' },
      ],
    },
    { name: 'comment', type: 'textarea', label: 'Комментарий', maxLength: 500 },
  ],
}

export const JuryLog: CollectionConfig = {
  slug: 'jury-log',
  labels: { singular: 'Запись журнала', plural: 'Журнал жюри' },
  admin: { group: GROUP, defaultColumns: ['at', 'member', 'action', 'applicationId', 'ip'], hideAPIURL: true, hidden: true },
  access: { read: team, create: () => false, update: () => false, delete: () => false },
  defaultSort: '-at',
  fields: [
    { name: 'member', type: 'relationship', relationTo: 'jury-members', label: 'Член жюри' },
    { name: 'round', type: 'relationship', relationTo: 'jury-rounds', label: 'Раунд' },
    {
      name: 'action',
      type: 'select',
      label: 'Действие',
      required: true,
      options: ['login', 'fail', 'pick', 'unpick', 'conflict', 'unconflict', 'abstain', 'submit'].map((v) => ({ label: v, value: v })),
    },
    { name: 'applicationId', type: 'number', label: 'Заявка' },
    { name: 'ip', type: 'text', label: 'IP' },
    { name: 'at', type: 'date', label: 'Время', required: true, index: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
  ],
}

/* ——— Поля заявки «Для жюри» ——— */

export const applicationJuryFields: Field[] = [
  {
    type: 'collapsible',
    label: 'Для жюри',
    admin: { initCollapsed: true },
    fields: [
      { type: 'ui', name: 'juryFilesUi', admin: { components: { Field: '/components/admin/JuryFiles#JuryFiles' } } },
      { name: 'juryEligible', type: 'checkbox', label: 'Допущена к голосованию', defaultValue: true },
      {
        name: 'juryDesc',
        type: 'textarea',
        label: 'Описание для жюри',
        maxLength: 5000,
        admin: { description: 'Пусто — жюри видит описание заявки, из которого убраны email, телефоны и ссылки на соцсети.' },
      },
      { name: 'juryCover', type: 'text', admin: { hidden: true } },
      { name: 'juryHiddenFiles', type: 'json', admin: { hidden: true } },
      // PDF и архивы, разложенные на картинки для жюри (кнопка «Подготовить PDF и архивы» в итогах)
      { name: 'juryDerived', type: 'json', admin: { hidden: true } },
      { name: 'juryDerivedFailed', type: 'json', admin: { hidden: true } },
      { name: 'finalistRound', type: 'relationship', relationTo: 'jury-rounds', label: 'Финалист раунда' },
    ],
  },
]
