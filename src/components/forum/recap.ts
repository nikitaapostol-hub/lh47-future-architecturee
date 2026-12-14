/* Итоги Future Architecture Forum 2026 (страница /forum после 9 декабря 2026).
   Тексты — по презентациям спикеров и ролику с форума. Три языка.
   Спикеры (фото, имя, должность) — из админки «Настройки → Форум», здесь только
   то, о чём они говорили: выступление привязывается к спикеру по фамилии. */
import type { Lang } from '@/i18n/links'

type L3 = Record<Lang, string>

export type Talk = {
  /** фамилии спикеров (как в speakers.ts) — для фото и подписи */
  match: RegExp[]
  company: string
  title: L3
  /** 3 инсайта: крупная цифра/слово + короткая строка */
  points: Record<Lang, { big: string; text: string }[]>
  quote?: L3
  /** презентация в public/docs/forum2026: файл, размер в МБ, язык слайдов */
  deck?: { file: string; mb: number; lang: 'RU' | 'RO' | 'EN' }
}

export type Winner = {
  slug: string
  nomination: L3
  project: string
  authors: L3
  company: string
}

export const RECAP: Record<Lang, Record<string, string>> = {
  ru: {
    cta: 'Вступить в сообщество',
    mb: 'МБ',
    deck: 'Скачать презентацию',
    ctaMenu: 'Вступить в Future Architecture',
    label: 'Итоги форума',
    h1sub: 'Как это было',
    lead: '9 декабря архитекторы, дизайнеры, девелоперы и бизнес Молдовы собрались на первом Future Architecture Forum.',
    text: 'Форум получился международным: международные спикеры и международное жюри, которое выбрало победителей премии Future Architecture 2026. Каждый ушёл с форума с чем-то для себя.',
    toWinners: 'Победители премии',
    toTalks: 'О чём говорили',
    heroAlt: 'Иллюстрация: навес и площадь',
    mission: 'Для этого мы и создаём сообщество архитекторов и дизайнеров — чтобы конечному клиенту было легче реализовать свою мечту.',
    statSpeakers: 'спикеров',
    statNoms: 'номинаций премии',
    statPartners: 'партнёров форума',
    speakersTitle: 'Спикеры',
    speakersText: '',
    talksTitle: 'О чём говорили',
    talksText: 'Главные мысли выступлений',
    winnersLabel: 'Премия Future Architecture 2026',
    winnersTitle: 'Победители премии',
    winnersText: 'Восемь номинаций и международное жюри. Награды вручили на форуме.',
    winnersMore: 'О премии',
    open: 'Открыть в полном размере',
    by: 'Авторы',
    soon: 'Скоро',
    winnersTitle2: 'Победители',
    winnersMeta: '8 номинаций · международное жюри · награды вручены на форуме',
    mediaTitle: 'Фото и видео',
    mediaText: 'Скоро опубликуем здесь.',
    photo: 'Фото',
    video: 'Видео',
    prev: 'Предыдущее выступление',
    next: 'Следующее выступление',
    videoTitle: 'Видео с форума',
    videoText: 'Видеоматериалы с форума скоро появятся здесь.',
    galleryTitle: 'Фотоотчёт',
    galleryText: 'Фото с форума скоро появятся здесь.',
    partnersThanks: 'Спасибо партнёрам, благодаря которым форум состоялся.',
    nextLabel: 'Форум 2027',
    nextTitle: 'Увидимся на следующем форуме',
    nextText: 'Вступайте в сообщество Future Architecture, чтобы первыми узнать о следующем форуме.',
  },
  ro: {
    cta: 'Alătură-te comunității',
    mb: 'MB',
    deck: 'Descarcă prezentarea',
    ctaMenu: 'Alătură-te Future Architecture',
    label: 'Rezultatele forumului',
    h1sub: 'Cum a fost',
    lead: 'Pe 9 decembrie, arhitecții, designerii, dezvoltatorii și oamenii de afaceri din Moldova s-au reunit la primul Future Architecture Forum.',
    text: 'Forumul a fost internațional: speakeri internaționali și un juriu internațional care a ales câștigătorii premiului Future Architecture 2026. Fiecare a plecat de la forum cu ceva pentru sine.',
    toWinners: 'Câștigătorii premiului',
    toTalks: 'Despre ce s-a vorbit',
    heroAlt: 'Ilustrație: copertină și piață',
    mission: 'Pentru asta creăm comunitatea arhitecților și designerilor — ca beneficiarul final să-și realizeze visul mai ușor.',
    statSpeakers: 'speakeri',
    statNoms: 'nominalizări ale premiului',
    statPartners: 'parteneri ai forumului',
    speakersTitle: 'Speakeri',
    speakersText: '',
    talksTitle: 'Despre ce s-a vorbit',
    talksText: 'Ideile principale ale prezentărilor',
    winnersLabel: 'Premiul Future Architecture 2026',
    winnersTitle: 'Câștigătorii premiului',
    winnersText: 'Opt nominalizări și un juriu internațional. Premiile au fost înmânate la forum.',
    winnersMore: 'Despre premiu',
    open: 'Deschide în mărime completă',
    by: 'Autori',
    soon: 'În curând',
    winnersTitle2: 'Câștigătorii',
    winnersMeta: '8 nominalizări · juriu internațional · premiile au fost înmânate la forum',
    mediaTitle: 'Foto și video',
    mediaText: 'În curând le publicăm aici.',
    photo: 'Foto',
    video: 'Video',
    prev: 'Prezentarea anterioară',
    next: 'Prezentarea următoare',
    videoTitle: 'Video de la forum',
    videoText: 'Materialele video de la forum vor apărea aici în curând.',
    galleryTitle: 'Reportaj foto',
    galleryText: 'Fotografiile de la forum vor apărea aici în curând.',
    partnersThanks: 'Mulțumim partenerilor datorită cărora forumul a avut loc.',
    nextLabel: 'Forumul 2027',
    nextTitle: 'Ne vedem la următorul forum',
    nextText: 'Alătură-te comunității Future Architecture ca să afli primul despre următorul forum.',
  },
  en: {
    cta: 'Join the community',
    mb: 'MB',
    deck: 'Download the slides',
    ctaMenu: 'Join Future Architecture',
    label: 'Forum recap',
    h1sub: 'How it went',
    lead: 'On 9 December, architects, designers, developers and businesses of Moldova came together at the first Future Architecture Forum.',
    text: 'The forum was international: international speakers and an international jury that chose the winners of the Future Architecture Award 2026. Everyone left the forum with something for themselves.',
    toWinners: 'Award winners',
    toTalks: 'What the talks were about',
    heroAlt: 'Illustration: canopy and square',
    mission: 'That is why we are building a community of architects and designers — so that the end client can make their dream real more easily.',
    statSpeakers: 'speakers',
    statNoms: 'award categories',
    statPartners: 'forum partners',
    speakersTitle: 'Speakers',
    speakersText: '',
    talksTitle: 'The talks',
    talksText: 'Key ideas from each talk',
    winnersLabel: 'Future Architecture Award 2026',
    winnersTitle: 'Award winners',
    winnersText: 'Eight categories and an international jury. The awards were presented at the forum.',
    winnersMore: 'About the award',
    open: 'Open full size',
    by: 'Authors',
    soon: 'Coming soon',
    winnersTitle2: 'The winners',
    winnersMeta: '8 categories · international jury · awards presented at the forum',
    mediaTitle: 'Photos & videos',
    mediaText: 'Coming here soon.',
    photo: 'Photos',
    video: 'Videos',
    prev: 'Previous talk',
    next: 'Next talk',
    videoTitle: 'Forum videos',
    videoText: 'Videos from the forum will appear here soon.',
    galleryTitle: 'Photo report',
    galleryText: 'Photos from the forum will appear here soon.',
    partnersThanks: 'Thank you to the partners who made the forum happen.',
    nextLabel: 'Forum 2027',
    nextTitle: 'See you at the next forum',
    nextText: 'Join the Future Architecture community to be the first to hear about the next forum.',
  },
}

/* Порядок — как спикеры в админке. Каждый инсайт сверен со слайдами презентации. */
export const TALKS: Talk[] = [
  {
    match: [/волошин|voloshin|woloshin|voloșin/i],
    company: 'Simpals · Woloshin Banya',
    title: {
      ru: 'От пикселей к кирпичам: почему я инвестирую в офлайн',
      ro: 'De la pixeli la cărămizi: de ce investesc în offline',
      en: 'From pixels to bricks: why I invest in offline',
    },
    points: {
      ru: [
        { big: 'Нет Ctrl+Z', text: 'В IT ошибку лечит обновление. На стройке — снос стены.' },
        { big: 'Офлайн ценнее', text: 'Чем больше жизни в экранах, тем дороже настоящие впечатления.' },
        { big: 'Не визуализатор', text: 'Картинку заказчик нарисует сам с ИИ. От архитектора он ждёт решения лучше своего.' },
      ],
      ro: [
        { big: 'Fără Ctrl+Z', text: 'În IT greșeala se repară cu un update. Pe șantier — dărâmi peretele.' },
        { big: 'Offline-ul valorează', text: 'Cu cât trăim mai mult în ecrane, cu atât experiențele reale valorează mai mult.' },
        { big: 'Nu vizualizator', text: 'Imaginea clientul o face singur cu IA. De la arhitect așteaptă o soluție mai bună decât a lui.' },
      ],
      en: [
        { big: 'No Ctrl+Z', text: 'In IT an update fixes a mistake. On site, you knock down a wall.' },
        { big: 'Offline matters more', text: 'The more we live in screens, the more real experiences are worth.' },
        { big: 'Not a renderer', text: 'Clients make the pictures themselves with AI. From an architect they want a better solution.' },
      ],
    },
    deck: { file: 'voloshin-ot-pikselei-k-kirpicham.pdf', mb: 7.4, lang: 'RU' },
  },
  {
    match: [/разлога|razloga/i],
    company: 'Imensitate · Tarol DD · EcoPuls',
    title: {
      ru: 'Архитектура глазами бизнеса',
      ro: 'Arhitectura prin ochii afacerilor',
      en: 'Architecture through the eyes of business',
    },
    points: {
      ru: [
        { big: '¼ бюджета', text: 'Одна неудачная рампа — и четверть стоимости здания уходит на исправления.' },
        { big: 'Локация не спасёт', text: 'Низкий потолок или узкий вход — и бизнес не придёт даже в лучшее место.' },
        { big: '+45%', text: 'Правильный вход — и подвал приносит почти в полтора раза больше плана.' },
      ],
      ro: [
        { big: '¼ din buget', text: 'O singură rampă nereușită — și un sfert din costul clădirii merge pe corecturi.' },
        { big: 'Locația nu salvează', text: 'Tavan jos sau intrare îngustă — și afacerea nu vine nici în cel mai bun loc.' },
        { big: '+45%', text: 'Intrarea corectă — și subsolul aduce aproape de o dată și jumătate mai mult decât planul.' },
      ],
      en: [
        { big: '¼ of the budget', text: 'One bad loading ramp — and a quarter of the building’s cost goes on fixes.' },
        { big: 'Location won’t save you', text: 'A low ceiling or a narrow entrance — and business won’t come even to the best spot.' },
        { big: '+45%', text: 'The right entrance — and a basement earns almost half as much again as planned.' },
      ],
    },
    deck: { file: 'razloga-arhitektura-glazami-biznesa.pdf', mb: 4, lang: 'RU' },
  },
  {
    match: [/мырза|mîrza|mirza|myrza|mârza/i],
    company: 'LH47 ARCH',
    title: {
      ru: 'Рупор: почему сильные голоса архитекторов звучат тихо',
      ro: 'Portavocea: de ce vocile puternice ale arhitecților se aud încet',
      en: 'The megaphone: why strong architects’ voices sound quiet',
    },
    points: {
      ru: [
        { big: '74%', text: 'британских бюро уже работают с ИИ. А мы?' },
        { big: '6 лет → 1 год', text: 'Учиться в одиночку — шесть лет. Вместе с коллегами — один год.' },
        { big: '1–2%', text: 'архитекторов доходят до своей архитектуры. Мечтаем о пятом этаже, а живём на первом.' },
      ],
      ro: [
        { big: '74%', text: 'dintre birourile britanice lucrează deja cu IA. Și noi?' },
        { big: '6 ani → 1 an', text: 'Singur înveți șase ani. Împreună cu colegii — un an.' },
        { big: '1–2%', text: 'dintre arhitecți ajung la propria arhitectură. Visăm la etajul cinci, dar trăim la primul.' },
      ],
      en: [
        { big: '74%', text: 'of UK practices already work with AI. And us?' },
        { big: '6 years → 1', text: 'Learning alone takes six years. With colleagues — one.' },
        { big: '1–2%', text: 'of architects reach their own architecture. We dream of the fifth floor but live on the first.' },
      ],
    },
    deck: { file: 'myrza-rupor.pdf', mb: 1.6, lang: 'RU' },
  },
  {
    match: [/ионицэ|ионица|ioniță|ionita|ionitsa|ionitse/i],
    company: 'IDIS Viitorul',
    title: {
      ru: 'Строительство в Молдове: оживление после 2022 года',
      ro: 'Construcțiile în Moldova: înviorare după 2022',
      en: 'Construction in Moldova: recovery after 2022',
    },
    points: {
      ru: [
        { big: '×2,9', text: 'Стройка в Молдове выросла почти втрое с 2015 года.' },
        { big: '+32%', text: 'за год подорожали квартиры в Кишинёве — быстрее, чем в любой столице Европы.' },
        { big: '1,9 зарплаты', text: 'за квадратный метр в Кишинёве. В 2015-м было 2,7 — жильё стало доступнее.' },
      ],
      ro: [
        { big: '×2,9', text: 'Construcțiile din Moldova aproape s-au triplat din 2015.' },
        { big: '+32%', text: 's-au scumpit într-un an apartamentele din Chișinău — mai repede decât în orice capitală a Europei.' },
        { big: '1,9 salarii', text: 'pentru un metru pătrat în Chișinău. În 2015 erau 2,7 — locuința a devenit mai accesibilă.' },
      ],
      en: [
        { big: '×2.9', text: 'Construction in Moldova has nearly tripled since 2015.' },
        { big: '+32%', text: 'in one year for Chișinău apartments — faster than any capital in Europe.' },
        { big: '1.9 salaries', text: 'for a square metre in Chișinău. In 2015 it was 2.7 — housing got more affordable.' },
      ],
    },
    deck: { file: 'ionita-constructii-moldova.pdf', mb: 0.4, lang: 'RO' },
  },
  {
    match: [/папанаг|papanag/i],
    company: 'QGroup',
    title: {
      ru: 'Энергия как бизнес',
      ro: 'Energia ca afacere',
      en: 'Energy as a business',
    },
    points: {
      ru: [
        { big: '75%', text: 'электричества Молдова покупает за границей. С 2027-го крупный бизнес — на свободном рынке.' },
        { big: '0,69 лея', text: 'вместо 3,56 за кВт·ч. Своя станция экономит LOCAL 1,2 млн € в год.' },
        { big: '1,1 ГВт', text: 'новой энергетики на 700 млн € — и 99% этих денег молдавские.' },
      ],
      ro: [
        { big: '75%', text: 'din electricitate Moldova o cumpără din afară. Din 2027 afacerile mari ies pe piața liberă.' },
        { big: '0,69 lei', text: 'în loc de 3,56 pe kWh. Propria centrală economisește pentru LOCAL 1,2 mil. € pe an.' },
        { big: '1,1 GW', text: 'de energie nouă pentru 700 mil. € — și 99% din acești bani sunt moldovenești.' },
      ],
      en: [
        { big: '75%', text: 'of Moldova’s electricity is bought abroad. From 2027 big business goes to the free market.' },
        { big: '0.69 lei', text: 'instead of 3.56 per kWh. Its own plant saves LOCAL €1.2M a year.' },
        { big: '1.1 GW', text: 'of new energy for €700M — and 99% of that money is Moldovan.' },
      ],
    },
    deck: { file: 'qgroup-papanaga-energia.pdf', mb: 3.9, lang: 'RU' },
  },
  {
    match: [/стоянов|stoianov|stoyanov/i],
    company: 'QGROUP Technologies',
    title: {
      ru: 'LED-экран как часть архитектуры',
      ro: 'Ecranul LED ca parte a arhitecturii',
      en: 'The LED screen as part of architecture',
    },
    points: {
      ru: [
        { big: 'Живой фасад', text: 'Здание меняет облик без ремонта — экран заложен прямо в проект.' },
        { big: '3 в 1', text: 'Экран информирует, создаёт образ здания и зарабатывает.' },
        { big: '4–6 месяцев', text: '— и умная парковка на 100 мест уже окупилась.' },
      ],
      ro: [
        { big: 'Fațadă vie', text: 'Clădirea își schimbă imaginea fără renovare — ecranul e prevăzut din proiect.' },
        { big: '3 în 1', text: 'Ecranul informează, creează imaginea clădirii și aduce bani.' },
        { big: '4–6 luni', text: '— și o parcare inteligentă cu 100 de locuri s-a recuperat.' },
      ],
      en: [
        { big: 'A living facade', text: 'The building changes its look without renovation — the screen is in the design.' },
        { big: '3 in 1', text: 'The screen informs, shapes the building’s image and makes money.' },
        { big: '4–6 months', text: '— and a smart car park for 100 cars has paid for itself.' },
      ],
    },
    deck: { file: 'qgroup-stoianov-led.pdf', mb: 3.4, lang: 'RU' },
  },
  {
    match: [/гроян|groian/i],
    company: 'DJOFRA-M · SONOTIZ',
    title: {
      ru: 'Три места, где решается тишина в доме',
      ro: 'Trei locuri în care se decide liniștea',
      en: 'Three places where a home’s silence is decided',
    },
    points: {
      ru: [
        { big: 'До заливки пола', text: 'Тишину от соседей сверху закладывают ещё до стяжки — слоем, которого жилец никогда не увидит.' },
        { big: '−24 дБ', text: 'ударного шума — всего 12 мм материала под полом.' },
        { big: '175 леев/м²', text: '— столько стоит тишина в квартире.' },
      ],
      ro: [
        { big: 'Înainte de șapă', text: 'Liniștea față de vecinii de sus se pune înainte de șapă — un strat pe care locatarul nu îl va vedea niciodată.' },
        { big: '−24 dB', text: 'zgomot de impact — doar 12 mm de material sub pardoseală.' },
        { big: '175 lei/m²', text: '— atât costă liniștea în apartament.' },
      ],
      en: [
        { big: 'Before the floor', text: 'Silence from the neighbours upstairs goes in before the screed — a layer residents never see.' },
        { big: '−24 dB', text: 'of impact noise — just 12 mm of material under the floor.' },
        { big: '175 lei/m²', text: '— the price of silence in an apartment.' },
      ],
    },
    deck: { file: 'djofra-sonotiz-groian.pdf', mb: 3.9, lang: 'RO' },
  },
  {
    match: [/гросу|гроссу|grosu/i],
    company: 'Hype Project',
    title: {
      ru: 'Не просто м²: что на самом деле продаёт девелопер',
      ro: 'Nu doar M²: ce vinde, de fapt, un dezvoltator',
      en: 'Not just m²: what a developer really sells',
    },
    points: {
      ru: [
        { big: 'Не метры, а жизнь', text: 'Девелопер продаёт не квадратные метры, а то, как в них будут жить.' },
        { big: 'Урок Румынии', text: 'Метр дорожал, а жить становилось теснее: из квартир исчезли кладовки и прихожие.' },
        { big: 'Ключи — и ты дома', text: 'Квартира с готовым интерьером: въезжаешь в первый день, без ремонта и стресса.' },
      ],
      ro: [
        { big: 'Nu metri, ci viață', text: 'Dezvoltatorul nu vinde metri pătrați, ci felul în care se va trăi în ei.' },
        { big: 'Lecția României', text: 'Metrul se scumpea, iar viața devenea mai înghesuită: din apartamente au dispărut cămara și holul.' },
        { big: 'Cheia — și ești acasă', text: 'Apartament cu interior gata: te muți din prima zi, fără renovare și stres.' },
      ],
      en: [
        { big: 'Not metres, but life', text: 'A developer sells not square metres but the way people will live in them.' },
        { big: 'Romania’s lesson', text: 'Metres got pricier while homes got more cramped: storage and entrance halls disappeared.' },
        { big: 'Keys — and you’re home', text: 'An apartment with a finished interior: move in on day one, no renovation, no stress.' },
      ],
    },
    deck: { file: 'grosu-nu-doar-m2.pdf', mb: 4.3, lang: 'RO' },
  },
  {
    match: [/бурунчук|burunciuc/i],
    company: 'Invest Moldova',
    title: {
      ru: 'Инвестиции в промышленную и туристическую недвижимость',
      ro: 'Investiții în imobiliare industriale și turistice',
      en: 'Investing in industrial and tourism real estate',
    },
    points: {
      ru: [
        { big: '×2,3', text: 'вырос рынок архитектуры и инженерии в Молдове с 2020 года.' },
        { big: '11,2%', text: 'приносят офисы в Кишинёве — больше, чем в среднем в столицах Центральной Европы.' },
        { big: '0', text: 'новых офисных зданий в 2025-м. Рынок ждёт новые проекты.' },
      ],
      ro: [
        { big: '×2,3', text: 'a crescut piața de arhitectură și inginerie din Moldova din 2020.' },
        { big: '11,2%', text: 'aduc birourile din Chișinău — mai mult decât media capitalelor din Europa Centrală.' },
        { big: '0', text: 'clădiri noi de birouri în 2025. Piața așteaptă proiecte noi.' },
      ],
      en: [
        { big: '×2.3', text: 'growth of Moldova’s architecture and engineering market since 2020.' },
        { big: '11.2%', text: 'is what offices in Chișinău yield — more than the Central European capitals’ average.' },
        { big: '0', text: 'new office buildings in 2025. The market is waiting for new projects.' },
      ],
    },
    deck: { file: 'invest-moldova-burunciuc.pdf', mb: 2.8, lang: 'RO' },
  },
  {
    match: [/соломон|solomon/i, /бивол|bivol/i],
    company: 'Solomon',
    title: {
      ru: '5 решений, которые меняют город',
      ro: '5 decizii care remodelează orașul',
      en: '5 decisions that reshape the city',
    },
    points: {
      ru: [
        { big: '48%', text: 'квартиры — гостиная с кухней. Обычно — около 22%.' },
        { big: '93%', text: 'машин — под землёй. Дворы и тротуары возвращаются людям.' },
        { big: 'Квартира растёт с семьёй', text: 'Каркас неизменен, а стены внутри можно переставить.' },
      ],
      ro: [
        { big: '48%', text: 'din apartament — living cu bucătărie. De obicei — circa 22%.' },
        { big: '93%', text: 'din mașini — sub pământ. Curțile și trotuarele revin oamenilor.' },
        { big: 'Apartamentul crește cu familia', text: 'Structura rămâne, iar pereții interiori se pot muta.' },
      ],
      en: [
        { big: '48%', text: 'of the apartment is living room and kitchen. Usually about 22%.' },
        { big: '93%', text: 'of cars go underground. Courtyards and pavements go back to people.' },
        { big: 'A home that grows with you', text: 'The frame stays, while inner walls can move.' },
      ],
    },
    deck: { file: 'solomon-5-decizii.pdf', mb: 4.9, lang: 'RO' },
  },
]

/** Порядок — как номинации премии. Картинки: public/img/forum2026/w-<slug>.jpg и w-<slug>-full.jpg */
export const WINNERS: Winner[] = [
  {
    slug: 'aurum-villa',
    nomination: { ru: 'Архитектура частного дома', ro: 'Arhitectura casei private', en: 'Private house architecture' },
    project: 'Aurum Villa',
    authors: { ru: 'Алексей Гуртовой', ro: 'Alexei Gurtovoi', en: 'Alexei Gurtovoi' },
    company: 'Gurt House',
  },
  {
    slug: 'bloc-locativ-calarasi',
    nomination: { ru: 'Архитектура жилого комплекса', ro: 'Arhitectura complexului rezidențial', en: 'Residential complex architecture' },
    project: 'Bloc Locativ Călărași',
    authors: { ru: 'Victor Burminschii, Sergiu Samosin, Catalin Saitan', ro: 'Victor Burminschii, Sergiu Samosin, Catalin Saitan', en: 'Victor Burminschii, Sergiu Samosin, Catalin Saitan' },
    company: 'VISARH Birou',
  },
  {
    slug: 'natural-harmony',
    nomination: { ru: 'Интерьер жилого пространства', ro: 'Interiorul spațiului rezidențial', en: 'Residential interior' },
    project: 'Natural Harmony',
    authors: { ru: 'Диана Семенюк', ro: 'Diana Semeniuk', en: 'Diana Semeniuk' },
    company: 'Hot Space Interior Studio',
  },
  {
    slug: 'renee-urban',
    nomination: { ru: 'Интерьер коммерческого пространства', ro: 'Interiorul spațiului comercial', en: 'Commercial interior' },
    project: 'Renee Urban',
    authors: { ru: 'Natalia Dulghier', ro: 'Natalia Dulghier', en: 'Natalia Dulghier' },
    company: 'Art Büro Architecture & Interior Design',
  },
  {
    slug: 'coexistence-garden',
    nomination: { ru: 'Общественные пространства', ro: 'Spații publice', en: 'Public spaces' },
    project: 'Coexistence Garden',
    authors: { ru: 'Dmytro Aranchii, Anhelina Hladushevska, Bohdan Hadzhylov', ro: 'Dmytro Aranchii, Anhelina Hladushevska, Bohdan Hadzhylov', en: 'Dmytro Aranchii, Anhelina Hladushevska, Bohdan Hadzhylov' },
    company: 'Aranchii Architects',
  },
  {
    slug: 'mediacenter-pin',
    nomination: { ru: 'Умный дом', ro: 'Smart Home – Locuință inteligentă', en: 'Smart Home' },
    project: 'Mediacenter PIN',
    authors: { ru: 'Irina Cozlova, Vadim Dumbrava', ro: 'Irina Cozlova, Vadim Dumbrava', en: 'Irina Cozlova, Vadim Dumbrava' },
    company: 'Lascont',
  },
  {
    slug: 'norway-ski-house',
    nomination: {
      ru: 'Устойчивое жильё с использованием экологичных материалов',
      ro: 'Locuință sustenabilă din materiale ecologice',
      en: 'Sustainable housing with eco-friendly materials',
    },
    project: 'Norway Residential Ski House',
    authors: { ru: 'Sorin Olteanu, Alexandr Selemet', ro: 'Sorin Olteanu, Alexandr Selemet', en: 'Sorin Olteanu, Alexandr Selemet' },
    company: 'SOBA',
  },
  {
    slug: 'tekwill',
    nomination: { ru: 'Студенческий конкурс', ro: 'Concursul studențesc', en: 'Student competition' },
    project: 'Revitalizarea Centrului IT Multifuncțional Tekwill',
    authors: { ru: 'Anastasia Cojocari-Goncear', ro: 'Anastasia Cojocari-Goncear', en: 'Anastasia Cojocari-Goncear' },
    company: 'UTM',
  },
]
