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
        { big: 'Нет Ctrl+Z', text: 'В IT ошибку исправляют обновлением. В строительстве иногда приходится сносить стену.' },
        { big: 'Офлайн ценнее', text: 'Чем цифровее становится мир, тем ценнее реальные впечатления.' },
        { big: 'Архитектор — не визуализатор', text: 'С ИИ заказчик сам рисует варианты интерьера. От архитектора он ждёт решения лучше своего и ответственности за него.' },
      ],
      ro: [
        { big: 'Fără Ctrl+Z', text: 'În IT o greșeală se corectează cu o actualizare. În construcții uneori trebuie să dărâmi un perete.' },
        { big: 'Offline-ul valorează mai mult', text: 'Cu cât lumea devine mai digitală, cu atât experiențele reale sunt mai valoroase.' },
        { big: 'Arhitectul nu e vizualizator', text: 'Cu IA, clientul își desenează singur variante de interior. De la arhitect așteaptă o soluție mai bună decât a sa și responsabilitate pentru ea.' },
      ],
      en: [
        { big: 'No Ctrl+Z', text: 'In IT you fix a mistake with an update. In construction you sometimes have to knock down a wall.' },
        { big: 'Offline is worth more', text: 'The more digital the world becomes, the more valuable real experiences are.' },
        { big: 'An architect is not a renderer', text: 'With AI the client sketches interior options himself. From the architect he expects a better solution than his own — and responsibility for it.' },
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
        { big: '≈25% бюджета', text: 'стоила одна ошибка в проекте — неудачная разгрузочная рампа в магазине в Чимишлии.' },
        { big: 'Локация не спасёт', text: 'Хорошая локация не компенсирует плохую архитектуру: бизнес отказывается от помещений с низкими потолками, узким входом и неудобной разгрузкой.' },
        { big: '+45% дохода', text: 'сверх плана: правильный вход превратил подвал в востребованное помещение.' },
      ],
      ro: [
        { big: '≈25% din buget', text: 'a costat o singură greșeală de proiect — o rampă de descărcare nereușită la magazinul din Cimișlia.' },
        { big: 'Locația nu salvează', text: 'O locație bună nu compensează o arhitectură proastă: afacerile refuză spațiile cu tavane joase, intrare îngustă și descărcare incomodă.' },
        { big: '+45% venit', text: 'peste plan: intrarea corectă a transformat un subsol într-un spațiu căutat.' },
      ],
      en: [
        { big: '≈25% of the budget', text: 'was the cost of one design mistake — a badly made loading ramp at a store in Cimișlia.' },
        { big: 'Location won’t save you', text: 'A good location does not make up for poor architecture: businesses turn down spaces with low ceilings, a narrow entrance and awkward loading.' },
        { big: '+45% income', text: 'above plan: the right entrance turned a basement into a space in demand.' },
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
        { big: '74%', text: 'британских архитектурных бюро уже работают с ИИ. В 2024 году их было 41%.' },
        { big: '6 лет → 1 год', text: 'Столько занимает освоить новое в одиночку — и если разделить знания с коллегами.' },
        { big: '1–2%', text: 'архитекторов доходят до своей архитектуры. Больше половины работают на выживание: любой заказ и демпинг.' },
      ],
      ro: [
        { big: '74%', text: 'dintre birourile de arhitectură britanice lucrează deja cu IA. În 2024 erau 41%.' },
        { big: '6 ani → 1 an', text: 'Atât durează să înveți ceva nou de unul singur — și dacă împarți cunoștințele cu colegii.' },
        { big: '1–2%', text: 'dintre arhitecți ajung la propria arhitectură. Peste jumătate lucrează pentru supraviețuire: orice comandă și dumping.' },
      ],
      en: [
        { big: '74%', text: 'of UK architecture practices already work with AI. In 2024 it was 41%.' },
        { big: '6 years → 1', text: 'That is how long learning something new takes alone — and when you share knowledge with colleagues.' },
        { big: '1–2%', text: 'of architects reach their own architecture. More than half work to survive: any job, price dumping.' },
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
        { big: '×2,9', text: 'вырос объём строительных работ в Молдове с 2015 года — до 23,5 млрд леев в год.' },
        { big: '+32%', text: 'подорожали квартиры в Кишинёве за 2025 год — самый быстрый рост среди столиц Европы.' },
        { big: '1,9 зарплаты', text: 'стоит квадратный метр в Кишинёве в 2026 году. В 2015-м — 2,7: зарплаты росли быстрее цен.' },
      ],
      ro: [
        { big: '×2,9', text: 'au crescut lucrările de construcție în Moldova față de 2015 — până la 23,5 mld lei pe an.' },
        { big: '+32%', text: 's-au scumpit apartamentele din Chișinău în 2025 — cea mai mare creștere dintre capitalele Europei.' },
        { big: '1,9 salarii', text: 'costă un metru pătrat în Chișinău în 2026. În 2015 — 2,7: salariile au crescut mai repede decât prețurile.' },
      ],
      en: [
        { big: '×2.9', text: 'growth in construction work in Moldova since 2015 — to 23.5 billion lei a year.' },
        { big: '+32%', text: 'rise in Chișinău apartment prices in 2025 — the fastest among European capitals.' },
        { big: '1.9 salaries', text: 'is the price of one square metre in Chișinău in 2026. In 2015 it was 2.7: wages grew faster than prices.' },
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
        { big: '75%', text: 'электроэнергии Молдова импортирует. С 1 января 2027 года крупные потребители выходят на свободный рынок.' },
        { big: '0,69 лея', text: 'за кВт·ч вместо 3,56 платит LOCAL после запуска собственной станции — экономия 1,2 млн € в год.' },
        { big: '1,1 ГВт', text: 'новой энергетики в Молдове — это около 700 млн €, и 99% из них — деньги частных молдавских инвесторов.' },
      ],
      ro: [
        { big: '75%', text: 'din energia electrică Moldova o importă. De la 1 ianuarie 2027 consumatorii mari ies pe piața liberă.' },
        { big: '0,69 lei', text: 'pe kWh în loc de 3,56 plătește LOCAL după lansarea propriei centrale — economie de 1,2 mil. € pe an.' },
        { big: '1,1 GW', text: 'de energie nouă în Moldova înseamnă circa 700 mil. €, iar 99% din ei sunt banii investitorilor privați moldoveni.' },
      ],
      en: [
        { big: '75%', text: 'of its electricity Moldova imports. From 1 January 2027 large consumers move to the free market.' },
        { big: '0.69 lei', text: 'per kWh instead of 3.56 is what LOCAL pays with its own power plant — €1.2M saved a year.' },
        { big: '1.1 GW', text: 'of new energy in Moldova means about €700M, and 99% of it is money from private Moldovan investors.' },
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
        { big: 'Статика проигрывает', text: 'Экран, заложенный в проект здания, меняет облик и рекламу без ремонта и монтажа.' },
        { big: '3 в 1', text: 'Экран на фасаде информирует, создаёт образ здания и приносит доход.' },
        { big: '4–6 месяцев', text: 'окупается умная парковка на 100 мест — при вложениях 850 000 леев.' },
      ],
      ro: [
        { big: 'Statica pierde', text: 'Un ecran prevăzut în proiectul clădirii schimbă imaginea și publicitatea fără renovare și montaj.' },
        { big: '3 în 1', text: 'Ecranul de pe fațadă informează, creează imaginea clădirii și aduce venit.' },
        { big: '4–6 luni', text: 'se recuperează o parcare inteligentă cu 100 de locuri — la o investiție de 850 000 lei.' },
      ],
      en: [
        { big: 'Static loses', text: 'A screen planned into the building changes its look and advertising without renovation or installation work.' },
        { big: '3 in 1', text: 'A facade screen informs, shapes the building’s image and earns money.' },
        { big: '4–6 months', text: 'is the payback of a smart car park for 100 spaces — on an 850,000 lei investment.' },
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
        { big: 'До стяжки', text: 'Шаги соседей сверху гасят слоем под стяжкой, который жилец никогда не увидит, — его закладывают ещё до заливки.' },
        { big: '−24 дБ', text: 'ударного шума даёт слой 12 мм под стяжкой — по испытаниям лаборатории Kiwa в Германии.' },
        { big: '175 леев/м²', text: 'стоит тишина под стяжкой: на 1 000 м² — до 175 000 леев.' },
      ],
      ro: [
        { big: 'Înainte de șapă', text: 'Pașii vecinilor de sus se opresc cu un strat de sub șapă pe care locatarul nu îl va vedea niciodată — se montează înainte de turnare.' },
        { big: '−24 dB', text: 'zgomot de impact reduce un strat de 12 mm sub șapă — conform încercărilor laboratorului Kiwa din Germania.' },
        { big: '175 lei/m²', text: 'costă liniștea sub șapă: la 1 000 m² — până la 175 000 lei.' },
      ],
      en: [
        { big: 'Before the screed', text: 'Footsteps from upstairs are stopped by a layer under the screed that residents never see — it goes in before the pour.' },
        { big: '−24 dB', text: 'of impact noise is cut by a 12 mm layer under the screed — per tests at the Kiwa lab in Germany.' },
        { big: '175 lei/m²', text: 'is the cost of silence under the screed: up to 175,000 lei per 1,000 m².' },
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
        { big: 'Урок Румынии', text: 'Цена за м² выросла, а жить в квартирах стало неудобнее: из планировок исчезли кладовые, прихожие и место для стирки.' },
        { big: 'Заезжай в первый день', text: 'Квартира с готовым интерьером: покупателю — без ремонта и стресса, девелоперу — отличие на рынке и доход с той же квартиры.' },
      ],
      ro: [
        { big: 'Nu metri, ci viață', text: 'Dezvoltatorul nu vinde metri pătrați. Vinde felul în care cineva va trăi în ei.' },
        { big: 'Lecția din România', text: 'Prețul pe m² a crescut, iar standardul de viață în apartament a scăzut: din planuri au dispărut depozitarea, intrarea și locul pentru spălat.' },
        { big: 'Ready to Move-In', text: 'Apartament cu interior gata: cumpărătorul se mută din prima zi, fără șantier, iar dezvoltatorul se diferențiază și câștigă în plus pe aceeași unitate.' },
      ],
      en: [
        { big: 'Not metres, but life', text: 'A developer does not sell square metres. He sells the way someone will live in them.' },
        { big: 'Romania’s lesson', text: 'The price per m² went up while everyday comfort went down: storage, a proper entrance and laundry space vanished from the plans.' },
        { big: 'Ready to move in', text: 'An apartment with a finished interior: the buyer moves in on day one with no renovation, the developer stands out and earns more from the same unit.' },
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
        { big: '×2,3', text: 'выросли продажи услуг архитектуры и инженерии в Молдове с 2020 года.' },
        { big: '11,2%', text: 'доходность офисов в Кишинёве — заметно выше, чем в столицах Центральной и Восточной Европы.' },
        { big: '0', text: 'новых офисных зданий сдано в 2025 году. Спрос на современные офисы, склады и отели опережает предложение.' },
      ],
      ro: [
        { big: '×2,3', text: 'au crescut vânzările serviciilor de arhitectură și inginerie din Moldova față de 2020.' },
        { big: '11,2%', text: 'randamentul birourilor din Chișinău — vizibil peste capitalele din Europa Centrală și de Est.' },
        { big: '0', text: 'clădiri noi de birouri livrate în 2025. Cererea de birouri, depozite și hoteluri moderne depășește oferta.' },
      ],
      en: [
        { big: '×2.3', text: 'growth in sales of architecture and engineering services in Moldova since 2020.' },
        { big: '11.2%', text: 'office yield in Chișinău — well above Central and Eastern European capitals.' },
        { big: '0', text: 'new office buildings delivered in 2025. Demand for modern offices, warehouses and hotels outpaces supply.' },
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
        { big: '48%', text: 'площади квартиры отдано гостиной и кухне. В привычной планировке — около 22%.' },
        { big: '93%', text: 'парковочных мест — под землёй. Кишинёву нужно около 270 000 мест, а есть около 50 000.' },
        { big: 'Каркас навсегда', text: 'Несущие конструкции неизменны, а стены внутри можно переставить — квартира меняется вместе с семьёй.' },
      ],
      ro: [
        { big: '48%', text: 'din suprafața apartamentului revine zonei de zi. În planul obișnuit — circa 22%.' },
        { big: '93%', text: 'din locurile de parcare sunt subterane. Chișinăul are nevoie de circa 270 000 de locuri și are circa 50 000.' },
        { big: 'Structura rămâne', text: 'Structura portantă e fixă, iar pereții interiori se pot muta — apartamentul se schimbă odată cu familia.' },
      ],
      en: [
        { big: '48%', text: 'of the apartment goes to the living room and kitchen. In a typical layout it is about 22%.' },
        { big: '93%', text: 'of parking is underground. Chișinău needs about 270,000 spaces and has about 50,000.' },
        { big: 'A frame for good', text: 'The load-bearing frame stays fixed while inner walls can move — the apartment changes with the family.' },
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
