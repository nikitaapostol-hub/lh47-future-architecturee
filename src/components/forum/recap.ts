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
    speakersTitle: 'Спикеры форума',
    speakersText: '',
    talksTitle: 'О чём говорили',
    talksText: 'Главные мысли выступлений.',
    winnersLabel: 'Премия Future Architecture 2026',
    winnersTitle: 'Победители премии',
    winnersText: 'Восемь номинаций и международное жюри. Награды вручили на форуме.',
    winnersMore: 'О премии',
    open: 'Открыть в полном размере',
    by: 'Авторы',
    soon: 'Скоро',
    winnersTitle2: 'Победители',
    winnersMeta: '8 номинаций · международное жюри · награды вручены на форуме',
    mediaTitle: 'Фото и видео с форума',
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
    speakersTitle: 'Speakerii forumului',
    speakersText: '',
    talksTitle: 'Despre ce s-a vorbit',
    talksText: 'Ideile principale ale prezentărilor.',
    winnersLabel: 'Premiul Future Architecture 2026',
    winnersTitle: 'Câștigătorii premiului',
    winnersText: 'Opt nominalizări și un juriu internațional. Premiile au fost înmânate la forum.',
    winnersMore: 'Despre premiu',
    open: 'Deschide în mărime completă',
    by: 'Autori',
    soon: 'În curând',
    winnersTitle2: 'Câștigătorii',
    winnersMeta: '8 nominalizări · juriu internațional · premiile au fost înmânate la forum',
    mediaTitle: 'Foto și video de la forum',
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
    speakersTitle: 'Forum speakers',
    speakersText: '',
    talksTitle: 'What the talks were about',
    talksText: 'The key ideas of each talk.',
    winnersLabel: 'Future Architecture Award 2026',
    winnersTitle: 'Award winners',
    winnersText: 'Eight categories and an international jury. The awards were presented at the forum.',
    winnersMore: 'About the award',
    open: 'Open full size',
    by: 'Authors',
    soon: 'Coming soon',
    winnersTitle2: 'The winners',
    winnersMeta: '8 categories · international jury · awards presented at the forum',
    mediaTitle: 'Forum photos and videos',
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
        { big: 'Ctrl+Z', text: 'В IT ошибку исправляют обновлением. В стройке иногда приходится сносить стену.' },
        { big: 'UX = план', text: 'Здание устроено как сайт: интерфейс — это интерьер, backend — инженерия, регистрация — рецепция.' },
        { big: 'Премьера', text: 'Впервые публично показал Woloshin Bathhouse — городскую баню из кирпича в викторианском стиле.' },
      ],
      ro: [
        { big: 'Ctrl+Z', text: 'În IT o greșeală se corectează cu o actualizare. Pe șantier uneori trebuie să dărâmi un perete.' },
        { big: 'UX = plan', text: 'O clădire e construită ca un site: interfața e interiorul, backend-ul — ingineria, înregistrarea — recepția.' },
        { big: 'Premieră', text: 'A prezentat public pentru prima dată Woloshin Bathhouse — o baie urbană din cărămidă în stil victorian.' },
      ],
      en: [
        { big: 'Ctrl+Z', text: 'In IT you fix a mistake with an update. On a building site you sometimes have to knock down a wall.' },
        { big: 'UX = plan', text: 'A building works like a website: the interface is the interior, the backend is engineering, sign-up is the reception.' },
        { big: 'Premiere', text: 'He showed Woloshin Bathhouse in public for the first time — a Victorian-style brick bathhouse in the city.' },
      ],
    },
    quote: {
      ru: 'Я использую технологии, чтобы создавать места, где люди могут отдыхать от технологий.',
      ro: 'Folosesc tehnologiile ca să creez locuri unde oamenii se pot odihni de tehnologii.',
      en: 'I use technology to create places where people can rest from technology.',
    },
    deck: { file: 'voloshin-ot-pikselei-k-kirpicham.pdf', mb: 7.4, lang: 'RU' },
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
        { big: '74%', text: 'британских бюро уже работают с ИИ. В 2024 году их было 41%.' },
        { big: '6 лет → 1 год', text: 'Столько уходит на новые навыки в одиночку — и вместе с сообществом.' },
        { big: '1–2%', text: 'архитекторов доходят до своей архитектуры. 55% живут на «первом этаже» — любой заказ и демпинг.' },
      ],
      ro: [
        { big: '74%', text: 'dintre birourile britanice lucrează deja cu IA. În 2024 erau 41%.' },
        { big: '6 ani → 1 an', text: 'Atât durează competențele noi de unul singur — și împreună cu comunitatea.' },
        { big: '1–2%', text: 'dintre arhitecți ajung la propria arhitectură. 55% trăiesc la „primul etaj” — orice comandă și dumping.' },
      ],
      en: [
        { big: '74%', text: 'of UK practices already work with AI. In 2024 it was 41%.' },
        { big: '6 years → 1', text: 'That is how long new skills take alone — and together with a community.' },
        { big: '1–2%', text: 'of architects reach their own architecture. 55% live on the “ground floor” — any job, price dumping.' },
      ],
    },
    quote: {
      ru: 'Мировое признание не получают в одиночку. Его достигают цехом.',
      ro: 'Recunoașterea mondială nu se obține de unul singur. Se obține ca breaslă.',
      en: 'Global recognition is never earned alone. It is earned as a profession.',
    },
    deck: { file: 'myrza-rupor.pdf', mb: 1.6, lang: 'RU' },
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
        { big: '≈25%', text: 'бюджета здания стоила одна неудачная разгрузочная рампа в Чимишлии.' },
        { big: '+60%', text: 'площади при том же числе стеллажей — цена неудачной планировки магазина.' },
        { big: '+45%', text: 'дохода сверх плана: в OZON на Чеканах подвал с правильным входом стал востребованным.' },
      ],
      ro: [
        { big: '≈25%', text: 'din bugetul clădirii a costat o singură rampă de descărcare nereușită la Cimișlia.' },
        { big: '+60%', text: 'suprafață pentru același număr de rafturi — prețul unei planificări nereușite.' },
        { big: '+45%', text: 'venit peste plan: la OZON pe Ciocana, subsolul cu intrarea corectă a devenit căutat.' },
      ],
      en: [
        { big: '≈25%', text: 'of a building’s budget — the cost of one badly designed loading ramp in Cimișlia.' },
        { big: '+60%', text: 'more floor area for the same number of shelves — the price of poor store planning.' },
        { big: '+45%', text: 'income above plan: at OZON on Ciocana a basement with the right entrance became popular.' },
      ],
    },
    quote: {
      ru: 'Открытие здания — не завершение проекта, а начало проверки всех решений.',
      ro: 'Deschiderea clădirii nu este finalul proiectului, ci începutul verificării tuturor deciziilor.',
      en: 'Opening a building is not the end of the project but the start of testing every decision.',
    },
    deck: { file: 'razloga-arhitektura-glazami-biznesa.pdf', mb: 4, lang: 'RU' },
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
        { big: '48%', text: 'площади квартиры отдано дневной зоне. В классической планировке — около 22%.' },
        { big: '93%', text: 'парковочных мест — под землёй. Кишинёву нужно ~270 000 мест, а есть ~50 000.' },
        { big: '14 → 7', text: 'этажей: высота под контекст — от Дендрария до квартала Solomon.' },
      ],
      ro: [
        { big: '48%', text: 'din suprafața apartamentului revine zonei de zi. În planul clasic — circa 22%.' },
        { big: '93%', text: 'din locurile de parcare sunt subterane. Chișinăul are nevoie de ~270 000 de locuri și are ~50 000.' },
        { big: '14 → 7', text: 'etaje: înălțimea adaptată contextului — de la Dendrariu la Cartierul Solomon.' },
      ],
      en: [
        { big: '48%', text: 'of the apartment goes to the living area. In a classic layout it is about 22%.' },
        { big: '93%', text: 'of parking is underground. Chișinău needs ~270,000 spaces and has ~50,000.' },
        { big: '14 → 7', text: 'floors: height follows context — from the Dendrarium to the Solomon district.' },
      ],
    },
    quote: {
      ru: 'Приходите посмотреть, что мы построили, и выберите, что мы построим.',
      ro: 'Vino să vezi ce am construit și alege ce construim.',
      en: 'Come and see what we have built — and choose what we build next.',
    },
    deck: { file: 'solomon-5-decizii.pdf', mb: 4.9, lang: 'RO' },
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
        { big: '×2,3', text: 'выросли продажи услуг архитектуры и инженерии в Молдове с 2020 года.' },
        { big: '11,2%', text: 'доходность офисов в Кишинёве — до ~5 п.п. выше, чем в столицах Центральной и Восточной Европы.' },
        { big: '0', text: 'новых офисных зданий сдано в 2025 году. Современных ТЦ на всю страну — два.' },
      ],
      ro: [
        { big: '×2,3', text: 'au crescut vânzările serviciilor de arhitectură și inginerie din Moldova față de 2020.' },
        { big: '11,2%', text: 'randamentul birourilor din Chișinău — cu până la ~5 p.p. peste capitalele din Europa Centrală și de Est.' },
        { big: '0', text: 'clădiri noi de birouri livrate în 2025. Centre comerciale moderne în toată țara — două.' },
      ],
      en: [
        { big: '×2.3', text: 'growth in sales of architecture and engineering services in Moldova since 2020.' },
        { big: '11.2%', text: 'office yield in Chișinău — up to ~5 p.p. above Central and Eastern European capitals.' },
        { big: '0', text: 'new office buildings delivered in 2025. Modern malls in the whole country — two.' },
      ],
    },
    deck: { file: 'invest-moldova-burunciuc.pdf', mb: 2.8, lang: 'RO' },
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
        { big: '0,69 лея', text: 'за кВт·ч вместо 3,56 — у LOCAL после собственной станции. Экономия 1,2 млн € в год.' },
        { big: '75%', text: 'электроэнергии Молдова импортирует. С 1 января 2027 крупные потребители — на свободном рынке.' },
        { big: '6%', text: 'потребностей Молдовы — под управлением QGroup уже через год работы.' },
      ],
      ro: [
        { big: '0,69 lei', text: 'pe kWh în loc de 3,56 — la LOCAL, după propria centrală. Economie de 1,2 mil. € pe an.' },
        { big: '75%', text: 'din energia electrică Moldova o importă. De la 1 ianuarie 2027 consumatorii mari trec pe piața liberă.' },
        { big: '6%', text: 'din necesarul Moldovei — în administrarea QGroup după primul an de activitate.' },
      ],
      en: [
        { big: '0.69 lei', text: 'per kWh instead of 3.56 — at LOCAL with its own power plant. €1.2M saved a year.' },
        { big: '75%', text: 'of its electricity Moldova imports. From 1 January 2027 large consumers go to the free market.' },
        { big: '6%', text: 'of Moldova’s needs — under QGroup management after its first year.' },
      ],
    },
    quote: {
      ru: 'Вопрос не в том, изменится ли энергетика, а в том, где будете вы, когда это случится.',
      ro: 'Întrebarea nu este dacă energetica se va schimba, ci unde veți fi voi când se va întâmpla.',
      en: 'The question is not whether energy will change, but where you will be when it does.',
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
        { big: '3 в 1', text: 'Экран в фасаде информирует, создаёт образ здания и приносит доход.' },
        { big: '4–6 мес', text: 'окупаемость умной парковки на 100 мест при вложениях 850 000 леев.' },
        { big: '400+', text: 'LED-проектов QGROUP в Молдове — больше 2 000 м² экранов.' },
      ],
      ro: [
        { big: '3 în 1', text: 'Ecranul din fațadă informează, creează imaginea clădirii și aduce venit.' },
        { big: '4–6 luni', text: 'recuperarea unei parcări inteligente cu 100 de locuri la o investiție de 850 000 lei.' },
        { big: '400+', text: 'proiecte LED QGROUP în Moldova — peste 2 000 m² de ecrane.' },
      ],
      en: [
        { big: '3 in 1', text: 'A facade screen informs, shapes the building’s image and earns money.' },
        { big: '4–6 mo', text: 'payback of a smart car park for 100 spaces with an 850,000 lei investment.' },
        { big: '400+', text: 'QGROUP LED projects in Moldova — more than 2,000 m² of screens.' },
      ],
    },
    quote: {
      ru: 'Статика проигрывает динамике.',
      ro: 'Statica pierde în fața dinamicii.',
      en: 'Static loses to dynamic.',
    },
    deck: { file: 'qgroup-stoianov-led.pdf', mb: 3.4, lang: 'RU' },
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
