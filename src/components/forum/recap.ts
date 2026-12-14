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
  points: Record<Lang, string[]>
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
    text: 'Форум сразу получился международным: спикеры из разных стран и сфер и международное жюри, которое выбрало победителей премии Future Architecture 2026. Каждый ушёл с форума с чем-то своим — идеями, знакомствами и ответами на свои вопросы.',
    toWinners: 'Победители премии',
    toTalks: 'О чём говорили',
    heroAlt: 'Иллюстрация: навес и площадь',
    mission: 'Для этого мы и создаём сообщество архитекторов и дизайнеров — чтобы конечному клиенту было легче реализовать свою мечту.',
    statSpeakers: 'спикеров',
    statNoms: 'номинаций премии',
    statPartners: 'партнёров форума',
    speakersTitle: 'Спикеры форума',
    speakersText: 'Девелоперы, архитекторы, предприниматели и эксперты — люди, которые строят Молдову сегодня.',
    talksTitle: 'О чём говорили',
    talksText: 'Главные мысли выступлений — коротко и по делу.',
    winnersLabel: 'Премия Future Architecture 2026',
    winnersTitle: 'Победители премии',
    winnersText: 'Восемь номинаций, международное жюри и проекты, которыми гордится профессиональное сообщество. Награды вручили прямо на форуме.',
    winnersMore: 'О премии',
    open: 'Открыть в полном размере',
    by: 'Авторы',
    soon: 'Скоро',
    videoTitle: 'Видео с форума',
    videoText: 'Монтируем ролики о форуме: выступления, награждение и атмосферу вечера. Скоро они появятся здесь.',
    video1: 'Фильм о форуме',
    video2: 'Награждение победителей',
    video3: 'Выступления спикеров',
    galleryTitle: 'Фотоотчёт',
    galleryText: 'Отбираем лучшие кадры с форума. Совсем скоро здесь можно будет найти себя и поделиться фото.',
    instagram: 'Следить в Instagram',
    partnersThanks: 'Спасибо партнёрам, благодаря которым форум состоялся.',
    nextLabel: 'Форум 2027',
    nextTitle: 'Увидимся на следующем форуме',
    nextText: 'Участники сообщества Future Architecture первыми узнают дату и программу форума 2027 года и получают приглашения на встречи в течение года.',
  },
  ro: {
    cta: 'Alătură-te comunității',
    mb: 'MB',
    deck: 'Descarcă prezentarea',
    ctaMenu: 'Alătură-te Future Architecture',
    label: 'Rezultatele forumului',
    h1sub: 'Cum a fost',
    lead: 'Pe 9 decembrie, arhitecții, designerii, dezvoltatorii și oamenii de afaceri din Moldova s-au reunit la primul Future Architecture Forum.',
    text: 'Forumul a fost internațional din prima ediție: speakeri din diferite țări și domenii și un juriu internațional care a ales câștigătorii premiului Future Architecture 2026. Fiecare a plecat cu ceva al său — idei, cunoștințe noi și răspunsuri la propriile întrebări.',
    toWinners: 'Câștigătorii premiului',
    toTalks: 'Despre ce s-a vorbit',
    heroAlt: 'Ilustrație: copertină și piață',
    mission: 'Pentru asta creăm comunitatea arhitecților și designerilor — ca beneficiarul final să-și realizeze visul mai ușor.',
    statSpeakers: 'speakeri',
    statNoms: 'nominalizări ale premiului',
    statPartners: 'parteneri ai forumului',
    speakersTitle: 'Speakerii forumului',
    speakersText: 'Dezvoltatori, arhitecți, antreprenori și experți — oamenii care construiesc Moldova astăzi.',
    talksTitle: 'Despre ce s-a vorbit',
    talksText: 'Ideile principale ale prezentărilor — pe scurt și la obiect.',
    winnersLabel: 'Premiul Future Architecture 2026',
    winnersTitle: 'Câștigătorii premiului',
    winnersText: 'Opt nominalizări, un juriu internațional și proiecte de care comunitatea profesională este mândră. Premiile au fost înmânate chiar la forum.',
    winnersMore: 'Despre premiu',
    open: 'Deschide în mărime completă',
    by: 'Autori',
    soon: 'În curând',
    videoTitle: 'Video de la forum',
    videoText: 'Montăm filmele despre forum: prezentările, decernarea premiilor și atmosfera serii. În curând le veți vedea aici.',
    video1: 'Filmul forumului',
    video2: 'Decernarea premiilor',
    video3: 'Prezentările speakerilor',
    galleryTitle: 'Reportaj foto',
    galleryText: 'Selectăm cele mai bune cadre de la forum. Foarte curând vă veți putea găsi aici și distribui fotografiile.',
    instagram: 'Urmăriți pe Instagram',
    partnersThanks: 'Mulțumim partenerilor datorită cărora forumul a avut loc.',
    nextLabel: 'Forumul 2027',
    nextTitle: 'Ne vedem la următorul forum',
    nextText: 'Membrii comunității Future Architecture află primii data și programul forumului din 2027 și primesc invitații la întâlniri pe tot parcursul anului.',
  },
  en: {
    cta: 'Join the community',
    mb: 'MB',
    deck: 'Download the slides',
    ctaMenu: 'Join Future Architecture',
    label: 'Forum recap',
    h1sub: 'How it went',
    lead: 'On 9 December, architects, designers, developers and businesses of Moldova came together at the first Future Architecture Forum.',
    text: 'The forum was international from day one: speakers from different countries and fields, and an international jury that chose the winners of the Future Architecture Award 2026. Everyone left with something of their own — ideas, new contacts and answers to their questions.',
    toWinners: 'Award winners',
    toTalks: 'What the talks were about',
    heroAlt: 'Illustration: canopy and square',
    mission: 'That is why we are building a community of architects and designers — so that the end client can make their dream real more easily.',
    statSpeakers: 'speakers',
    statNoms: 'award categories',
    statPartners: 'forum partners',
    speakersTitle: 'Forum speakers',
    speakersText: 'Developers, architects, entrepreneurs and experts — the people building Moldova today.',
    talksTitle: 'What the talks were about',
    talksText: 'The key ideas of each talk — short and to the point.',
    winnersLabel: 'Future Architecture Award 2026',
    winnersTitle: 'Award winners',
    winnersText: 'Eight categories, an international jury and projects the professional community is proud of. The awards were presented at the forum.',
    winnersMore: 'About the award',
    open: 'Open full size',
    by: 'Authors',
    soon: 'Coming soon',
    videoTitle: 'Forum videos',
    videoText: 'We are editing the forum videos: the talks, the award ceremony and the atmosphere of the evening. They will appear here soon.',
    video1: 'The forum film',
    video2: 'Award ceremony',
    video3: 'Speaker talks',
    galleryTitle: 'Photo report',
    galleryText: 'We are picking the best shots from the forum. Very soon you will be able to find yourself here and share the photos.',
    instagram: 'Follow on Instagram',
    partnersThanks: 'Thank you to the partners who made the forum happen.',
    nextLabel: 'Forum 2027',
    nextTitle: 'See you at the next forum',
    nextText: 'Members of the Future Architecture community are the first to learn the date and programme of the 2027 forum and get invitations to meetings throughout the year.',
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
        'В IT ошибку исправляют обновлением, а в строительстве нет Ctrl+Z. Зато чем цифровее становится мир, тем ценнее реальные впечатления.',
        'Логика IT работает и в здании: UX — это планировка, UI — дизайн интерьера, backend — инженерия, регистрация — рецепция.',
        'Впервые публично показал новый городской проект — Woloshin Bathhouse.',
        'С ИИ он сам быстро перебирает варианты интерьера, поэтому от архитектора ждёт не визуализаций, а решения лучше своего и профессиональной ответственности.',
      ],
      ro: [
        'În IT o greșeală se corectează cu o actualizare, în construcții nu există Ctrl+Z. Dar cu cât lumea devine mai digitală, cu atât experiențele reale sunt mai valoroase.',
        'Logica IT funcționează și în clădire: UX este planificarea, UI — designul interior, backend-ul — ingineria, înregistrarea — recepția.',
        'A prezentat public pentru prima dată noul proiect urban — Woloshin Bathhouse.',
        'Cu IA, el singur încearcă rapid variante de interior, așa că de la arhitect așteaptă nu vizualizări, ci o soluție mai bună decât a sa și responsabilitate profesională.',
      ],
      en: [
        'In IT a mistake is fixed with an update; in construction there is no Ctrl+Z. But the more digital the world becomes, the more valuable real experiences are.',
        'IT logic works in a building too: UX is the floor plan, UI is the interior design, the backend is the engineering, sign-up is the reception desk.',
        'He showed his new urban project, Woloshin Bathhouse, in public for the first time.',
        'With AI he tries interior options quickly himself, so what he expects from an architect is not renders but a better solution than his own and professional responsibility.',
      ],
    },
    quote: {
      ru: 'Я не ушёл из технологий. Я использую технологии, чтобы создавать места, где люди могут отдыхать от технологий.',
      ro: 'Nu am plecat din tehnologii. Folosesc tehnologiile ca să creez locuri unde oamenii se pot odihni de tehnologii.',
      en: 'I have not left technology. I use technology to create places where people can rest from technology.',
    },
    deck: { file: 'voloshin-ot-pikselei-k-kirpicham.pdf', mb: 7.4, lang: 'RU' },
  },
  {
    match: [/мырза|mîrza|mirza|myrza|mârza/i],
    company: 'LH47 ARCH',
    deck: { file: 'myrza-rupor.pdf', mb: 1.6, lang: 'RU' },
    title: {
      ru: 'Рупор: почему сильные голоса архитекторов в Молдове звучат тихо',
      ro: 'Portavocea: de ce vocile puternice ale arhitecților din Moldova se aud încet',
      en: 'The megaphone: why strong voices of Moldovan architects sound quiet',
    },
    points: {
      ru: [
        'Сообщество не делает голос умнее — оно делает его слышнее.',
        'Искать выход в одиночку можно год. Спросить того, кто уже прошёл этот путь, — один звонок и один день.',
        'ИИ уже используют 74% британских бюро (в 2024 году — 41%). Осваивать всё самому — около 6 лет, разделить знания между людьми — около года.',
        'Мировое признание не получают в одиночку — его достигают цехом.',
      ],
      ro: [
        'Comunitatea nu face vocea mai deșteaptă — o face mai bine auzită.',
        'Poți căuta singur o ieșire un an întreg. Sau poți întreba pe cineva care a trecut deja prin asta — un apel și o zi.',
        '74% dintre birourile britanice folosesc deja IA (41% în 2024). Să înveți totul singur durează circa 6 ani, să împarți cunoștințele între oameni — circa un an.',
        'Recunoașterea mondială nu se obține de unul singur — se obține împreună, ca breaslă.',
      ],
      en: [
        'A community does not make a voice smarter — it makes it louder.',
        'You can spend a year looking for a way out alone. Or ask someone who has already been there — one call, one day.',
        '74% of UK practices already use AI (41% in 2024). Learning it all alone takes about 6 years; sharing knowledge between people takes about one.',
        'Global recognition is never achieved alone — it is achieved together, as a profession.',
      ],
    },
    quote: {
      ru: 'Каждый из нас звучит тонко. Вместе — это уже мелодия.',
      ro: 'Fiecare dintre noi sună subțire. Împreună e deja o melodie.',
      en: 'Each of us sounds thin. Together it is already a melody.',
    },
  },
  {
    match: [/разлога|razloga/i],
    company: 'Imensitate · Tarol DD · EcoPuls',
    deck: { file: 'razloga-arhitektura-glazami-biznesa.pdf', mb: 4, lang: 'RU' },
    title: {
      ru: 'Архитектура глазами бизнеса',
      ro: 'Arhitectura prin ochii afacerilor',
      en: 'Architecture through the eyes of business',
    },
    points: {
      ru: [
        'На одно здание смотрят четверо: арендатор, оператор, инвестор и собственник — у каждого свой вопрос. Ответить на них нужно до начала проектирования.',
        'Одна неудачная разгрузочная рампа в Чимишлии стоила около 25% первоначального бюджета здания.',
        'Грамотная планировка решает: на Петрикань в 720 м² поместилось столько же стеллажей, сколько в Дурлештах на 1 150 м².',
        'Чем раньше инвестор, архитектор, инженер, строитель, оператор и арендаторы сядут за один стол, тем лучше получится здание.',
      ],
      ro: [
        'La o clădire se uită patru: chiriașul, operatorul, investitorul și proprietarul — fiecare cu întrebarea sa. Răspunsurile trebuie găsite înainte de proiectare.',
        'O singură rampă de descărcare nereușită la Cimișlia a costat circa 25% din bugetul inițial al clădirii.',
        'Planificarea corectă decide: pe Petricani, în 720 m² au încăput tot atâtea rafturi cât la Durlești în 1 150 m².',
        'Cu cât investitorul, arhitectul, inginerul, constructorul, operatorul și chiriașii se așază mai devreme la aceeași masă, cu atât clădirea iese mai bună.',
      ],
      en: [
        'Four people look at one building: the tenant, the operator, the investor and the owner — each with their own question. They need answers before design starts.',
        'One badly designed loading ramp in Cimișlia cost about 25% of the building’s original budget.',
        'Good planning decides everything: the Petricani store fits as many shelves into 720 m² as the Durlești store does into 1,150 m².',
        'The earlier the investor, architect, engineer, builder, operator and tenants sit at one table, the better the building turns out.',
      ],
    },
    quote: {
      ru: 'Открытие здания — не завершение проекта, а начало проверки всех решений, принятых при его создании.',
      ro: 'Deschiderea clădirii nu este finalul proiectului, ci începutul verificării tuturor deciziilor luate la crearea ei.',
      en: 'Opening a building is not the end of the project but the start of testing every decision made while creating it.',
    },
  },
  {
    match: [/соломон|solomon/i, /бивол|bivol/i],
    company: 'Solomon',
    deck: { file: 'solomon-5-decizii.pdf', mb: 4.9, lang: 'RO' },
    title: {
      ru: '5 решений, которые меняют город',
      ro: '5 decizii care remodelează orașul',
      en: '5 decisions that reshape the city',
    },
    points: {
      ru: [
        '10 лет в Кишинёве: 12 жилых комплексов и более 2 891 квартиры.',
        'Этажность — под контекст: от 14 этажей у Дендрария до 7 этажей в квартале Solomon. Вентилируемый фасад — стандарт в каждом проекте.',
        'Дневная зона — центр квартиры: 48% площади вместо привычных ~22%. Каркас неизменен, внутренние стены можно переставлять, потолки — 2,80 м.',
        '93% парковочных мест — под землёй. В Кишинёве около 50 000 обустроенных мест при потребности около 270 000.',
      ],
      ro: [
        '10 ani în Chișinău: 12 complexe rezidențiale și peste 2 891 de apartamente.',
        'Regimul de înălțime — adaptat contextului: de la 14 etaje lângă Dendrariu la 7 etaje în Cartierul Solomon. Fațada ventilată — standard în fiecare proiect.',
        'Zona de zi devine centrul apartamentului: 48% din suprafață în loc de ~22% obișnuite. Structura rămâne fixă, pereții interiori se pot muta, înălțimea liberă — 2,80 m.',
        '93% din locurile de parcare sunt subterane. Chișinăul are circa 50 000 de locuri amenajate la circa 270 000 necesare.',
      ],
      en: [
        '10 years in Chișinău: 12 residential complexes and more than 2,891 apartments.',
        'Height follows context: from 14 floors by the Dendrarium to 7 floors in the Solomon district. A ventilated facade is standard in every project.',
        'The living area becomes the heart of the apartment: 48% of the floor area instead of the usual ~22%. The frame stays fixed, inner walls can move, ceilings are 2.80 m.',
        '93% of parking spaces are underground. Chișinău has about 50,000 parking spaces against an estimated need of 270,000.',
      ],
    },
    quote: {
      ru: 'Приходите посмотреть, что мы построили, и выберите, что мы построим.',
      ro: 'Vino să vezi ce am construit și alege ce construim.',
      en: 'Come and see what we have built — and choose what we build next.',
    },
  },
  {
    match: [/бурунчук|burunciuc/i],
    company: 'Invest Moldova',
    deck: { file: 'invest-moldova-burunciuc.pdf', mb: 2.8, lang: 'RO' },
    title: {
      ru: 'Инвестиции в промышленную и туристическую недвижимость',
      ro: 'Investiții în imobiliare industriale și turistice',
      en: 'Investing in industrial and tourism real estate',
    },
    points: {
      ru: [
        'Продажи услуг архитектуры и инженерии в Молдове выросли в 2,3 раза с 2020 года, на рынке около 500 компаний.',
        'Доходность недвижимости в Кишинёве — до ~5 п.п. выше, чем в столицах Центральной и Восточной Европы: офисы — около 11,2%.',
        'Современных объектов не хватает: в 2025 году не сдано ни одного нового офисного здания, на всю страну — два современных ТЦ, а туристов в гостиницах становится больше на 10%+ в год.',
        'IT-парк MITP с единым налогом 7% подходит для цифровой части работы студии — дизайна интерьера, BIM-плагинов, AR/VR и анимации, но не для самого архитектурного проектирования.',
      ],
      ro: [
        'Vânzările serviciilor de arhitectură și inginerie din Moldova au crescut de 2,3 ori față de 2020; pe piață activează circa 500 de companii.',
        'Randamentele imobiliare din Chișinău depășesc cu până la ~5 p.p. capitalele din Europa Centrală și de Est: birourile — circa 11,2%.',
        'Lipsesc spațiile moderne: în 2025 nu a fost livrată nicio clădire nouă de birouri, în toată țara sunt doar două centre comerciale moderne, iar numărul turiștilor cazați crește cu peste 10% pe an.',
        'Parcul IT MITP, cu impozit unic de 7%, poate acoperi partea digitală a muncii unui studio — design interior, plug-in-uri BIM, AR/VR și animație, dar nu proiectarea de arhitectură ca atare.',
      ],
      en: [
        'Sales of architecture and engineering services in Moldova have grown 2.3 times since 2020; about 500 companies work in the market.',
        'Real estate yields in Chișinău are up to ~5 p.p. higher than in Central and Eastern European capitals: offices yield about 11.2%.',
        'Modern space is scarce: not a single new office building was delivered in 2025, the whole country has only two modern malls, and hotel guests grow by 10%+ a year.',
        'The MITP IT park with its 7% single tax can cover the digital side of a studio’s work — interior design, BIM plug-ins, AR/VR and animation — but not architectural design itself.',
      ],
    },
  },
  {
    match: [/папанаг|papanag/i],
    company: 'QGroup',
    deck: { file: 'qgroup-papanaga-energia.pdf', mb: 3.9, lang: 'RU' },
    title: {
      ru: 'Энергия как бизнес',
      ro: 'Energia ca afacere',
      en: 'Energy as a business',
    },
    points: {
      ru: [
        'За первый год QGroup: 28 МВт солнечной генерации, 163 МВт·ч систем хранения и 79 МВт под управлением — около 6% потребностей Молдовы.',
        'Молдова импортирует около 75% электроэнергии, а с 1 января 2027 года крупные потребители переходят на свободный рынок.',
        'Кейс LOCAL: собственная станция снизила цену киловатт-часа с 3,56 до 0,69 лея — экономия 1,2 млн € в год, окупаемость 4,5 года.',
        'Солнечный парк может быть бизнесом «без сотрудников» — по этой модели уже работают 17 парков.',
      ],
      ro: [
        'În primul an, QGroup: 28 MW de generare solară, 163 MWh de stocare și 79 MW în administrare — circa 6% din necesarul Moldovei.',
        'Moldova importă circa 75% din energia electrică, iar de la 1 ianuarie 2027 consumatorii mari trec pe piața liberă.',
        'Cazul LOCAL: propria centrală a redus prețul kilowatt-orei de la 3,56 la 0,69 lei — economie de 1,2 mil. € pe an, recuperare în 4,5 ani.',
        'Un parc solar poate fi o afacere „fără angajați” — 17 parcuri funcționează deja după acest model.',
      ],
      en: [
        'In its first year QGroup reached 28 MW of solar generation, 163 MWh of storage and 79 MW under management — about 6% of Moldova’s needs.',
        'Moldova imports about 75% of its electricity, and from 1 January 2027 large consumers move to the free market.',
        'The LOCAL case: its own power plant cut the price of a kilowatt-hour from 3.56 to 0.69 lei — €1.2M saved a year, with a 4.5-year payback.',
        'A solar park can be a business “without employees” — 17 parks already run on this model.',
      ],
    },
    quote: {
      ru: 'Вопрос уже не в том, изменится ли энергетика. Вопрос в том, где будете вы, когда это случится.',
      ro: 'Întrebarea nu mai este dacă energetica se va schimba. Întrebarea este unde veți fi voi când se va întâmpla.',
      en: 'The question is no longer whether energy will change. The question is where you will be when it does.',
    },
  },
  {
    match: [/стоянов|stoianov|stoyanov/i],
    company: 'QGROUP Technologies',
    deck: { file: 'qgroup-stoianov-led.pdf', mb: 3.4, lang: 'RU' },
    title: {
      ru: 'LED-экран как часть архитектуры',
      ro: 'Ecranul LED ca parte a arhitecturii',
      en: 'The LED screen as part of architecture',
    },
    points: {
      ru: [
        'Статика проигрывает динамике: экран, заложенный в проект здания, меняет оформление, рекламу и атмосферу без ремонта и монтажа.',
        'У экрана три функции: он информирует, формирует образ здания и приносит доход.',
        'Отдача — четырьмя способами: продажа рекламы, продвижение арендаторов, экономия на печати и коммерческие интеграции. AI-видеоаналитика показывает, сколько людей пришло и кто они.',
        'Опыт QGROUP в Молдове — более 2 000 м² установленных экранов и 400+ проектов.',
      ],
      ro: [
        'Statica pierde în fața dinamicii: un ecran prevăzut în proiectul clădirii schimbă designul, publicitatea și atmosfera fără renovare și montaj.',
        'Ecranul are trei funcții: informează, creează imaginea clădirii și aduce venit.',
        'Patru căi de recuperare: vânzarea publicității, promovarea chiriașilor, economii la tipar și integrări comerciale. Videoanaliza cu IA arată câți oameni au venit și cine sunt.',
        'Experiența QGROUP în Moldova — peste 2 000 m² de ecrane instalate și peste 400 de proiecte.',
      ],
      en: [
        'Static loses to dynamic: a screen planned into the building design changes the look, advertising and atmosphere without renovation or installation work.',
        'A screen does three jobs: it informs, shapes the building’s image and earns money.',
        'It pays back in four ways: ad sales, tenant promotion, savings on print and commercial integrations. AI video analytics shows how many people came and who they are.',
        'QGROUP’s track record in Moldova: more than 2,000 m² of installed screens and 400+ projects.',
      ],
    },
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
