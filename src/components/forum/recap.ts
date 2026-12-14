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
    h1sub: 'Как прошёл',
    lead: '9 декабря: 12 спикеров, премия в 8 номинациях и вечер, который собрал архитекторов, девелоперов и бизнес Молдовы.',
    text: 'Говорили о том, как бизнес смотрит на архитектуру, куда движутся рынок жилья и энергетика, какие технологии меняют здания и зачем архитекторам сообщество. Кульминацией вечера стало награждение: международное жюри выбрало лучшие проекты премии Future Architecture 2026.',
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
    lead: '9 decembrie: 12 speakeri, un premiu cu 8 nominalizări și o seară care a adunat arhitecții, dezvoltatorii și oamenii de afaceri din Moldova.',
    text: 'Am vorbit despre cum privesc afacerile arhitectura, încotro merg piața locuințelor și energetica, ce tehnologii schimbă clădirile și de ce arhitecții au nevoie de o comunitate. Momentul culminant al serii a fost decernarea: un juriu internațional a ales cele mai bune proiecte ale premiului Future Architecture 2026.',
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
    h1sub: 'Recap',
    lead: '9 December: 12 speakers, an award in 8 categories and an evening that brought together Moldova’s architects, developers and business.',
    text: 'We talked about how business sees architecture, where housing and energy are heading, which technologies are changing buildings and why architects need a community. The highlight of the evening was the award ceremony: an international jury chose the best projects of the Future Architecture Award 2026.',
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
        { big: 'Нет Ctrl+Z', text: 'В IT ошибку исправляет обновление. На стройке иногда приходится сносить стену.' },
        { big: 'Офлайн ценнее', text: 'Чем больше мы живём в экранах, тем дороже стоят настоящие впечатления.' },
        { big: 'Подпись и печать', text: 'Картинку заказчик теперь нарисует сам с помощью ИИ. От архитектора он ждёт решения лучше своего и ответственности за него.' },
      ],
      ro: [
        { big: 'Fără Ctrl+Z', text: 'În IT greșeala o repară un update. Pe șantier uneori trebuie să dărâmi un perete.' },
        { big: 'Offline-ul valorează mai mult', text: 'Cu cât trăim mai mult în ecrane, cu atât experiențele reale sunt mai prețioase.' },
        { big: 'Semnătura și ștampila', text: 'Imaginea clientul o face acum singur, cu IA. De la arhitect așteaptă o soluție mai bună decât a sa și responsabilitate pentru ea.' },
      ],
      en: [
        { big: 'No Ctrl+Z', text: 'In IT an update fixes a mistake. On a building site you sometimes have to knock down a wall.' },
        { big: 'Offline is worth more', text: 'The more we live in screens, the more real experiences are worth.' },
        { big: 'Signature and stamp', text: 'Clients can now make the pictures themselves with AI. From an architect they expect a better solution than their own, and responsibility for it.' },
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
        { big: 'Четыре взгляда', text: 'Арендатор, оператор, инвестор и собственник смотрят на здание по-разному. Ответить им всем нужно до первого эскиза.' },
        { big: '¼ бюджета', text: 'Столько стоила одна неудачная разгрузочная рампа. Ошибку увидели уже после открытия магазина.' },
        { big: 'Локация не спасёт', text: 'Низкий потолок, узкий вход или неудобная разгрузка, и бизнес откажется от помещения даже в лучшем месте.' },
      ],
      ro: [
        { big: 'Patru priviri', text: 'Chiriașul, operatorul, investitorul și proprietarul văd clădirea diferit. Toți au nevoie de răspunsuri înainte de prima schiță.' },
        { big: '¼ din buget', text: 'Atât a costat o singură rampă de descărcare nereușită. Greșeala s-a văzut abia după deschiderea magazinului.' },
        { big: 'Locația nu salvează', text: 'Tavan jos, intrare îngustă sau descărcare incomodă, și afacerea refuză spațiul chiar și în cel mai bun loc.' },
      ],
      en: [
        { big: 'Four points of view', text: 'The tenant, the operator, the investor and the owner see a building differently. All of them need answers before the first sketch.' },
        { big: '¼ of the budget', text: 'That is what one badly designed loading ramp cost. The mistake showed up only after the store opened.' },
        { big: 'Location won’t save you', text: 'A low ceiling, a narrow entrance or awkward loading, and business will turn the space down even in the best spot.' },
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
        { big: '74%', text: 'британских архитектурных бюро уже работают с ИИ. В 2024 году их было 41%. А где сейчас мы?' },
        { big: '6 лет или 1 год', text: 'Столько уходит на новые навыки: в одиночку или вместе с коллегами.' },
        { big: '1–2%', text: 'архитекторов доходят до своей архитектуры. Мечтаем о пятом этаже, а живём на первом.' },
      ],
      ro: [
        { big: '74%', text: 'dintre birourile de arhitectură britanice lucrează deja cu IA. În 2024 erau 41%. Unde suntem noi?' },
        { big: '6 ani sau 1 an', text: 'Atât durează competențele noi: de unul singur sau împreună cu colegii.' },
        { big: '1–2%', text: 'dintre arhitecți ajung la propria arhitectură. Visăm la etajul cinci, dar trăim la primul.' },
      ],
      en: [
        { big: '74%', text: 'of UK architecture practices already work with AI. In 2024 it was 41%. Where are we?' },
        { big: '6 years or 1', text: 'That is how long new skills take: alone, or together with colleagues.' },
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
        { big: '×2,9', text: 'Во столько выросла стройка в Молдове с 2015 года: до 23,5 млрд леев в год.' },
        { big: '+32%', text: 'Так подорожали квартиры в Кишинёве за 2025 год. Это самый быстрый рост среди столиц Европы.' },
        { big: '1,9 зарплаты', text: 'стоит квадратный метр в Кишинёве. В 2015 году было 2,7: зарплаты растут быстрее цен.' },
      ],
      ro: [
        { big: '×2,9', text: 'De atâtea ori au crescut construcțiile în Moldova din 2015: până la 23,5 mld lei pe an.' },
        { big: '+32%', text: 'Atât s-au scumpit apartamentele din Chișinău în 2025. Este cea mai rapidă creștere dintre capitalele Europei.' },
        { big: '1,9 salarii', text: 'costă un metru pătrat în Chișinău. În 2015 erau 2,7: salariile cresc mai repede decât prețurile.' },
      ],
      en: [
        { big: '×2.9', text: 'That is how much construction in Moldova has grown since 2015: to 23.5 billion lei a year.' },
        { big: '+32%', text: 'The rise in Chișinău apartment prices in 2025. The fastest among European capitals.' },
        { big: '1.9 salaries', text: 'is the price of a square metre in Chișinău. In 2015 it was 2.7: wages are growing faster than prices.' },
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
        { big: '75%', text: 'электричества Молдова покупает за границей. С 2027 года крупный бизнес выходит на свободный рынок.' },
        { big: '0,69 лея', text: 'платит LOCAL за кВт·ч вместо 3,56. Собственная станция экономит сети 1,2 млн € в год.' },
        { big: '700 млн €', text: 'Пока одни сомневаются, другие строят: столько вложено в новую энергетику Молдовы, и 99% этих денег от местных частных инвесторов.' },
      ],
      ro: [
        { big: '75%', text: 'din electricitate Moldova o cumpără din afară. Din 2027 afacerile mari ies pe piața liberă.' },
        { big: '0,69 lei', text: 'plătește LOCAL pe kWh în loc de 3,56. Propria centrală economisește rețelei 1,2 mil. € pe an.' },
        { big: '700 mil. €', text: 'În timp ce unii se îndoiesc, alții construiesc: atât s-a investit în energia nouă a Moldovei, iar 99% sunt bani ai investitorilor privați locali.' },
      ],
      en: [
        { big: '75%', text: 'of Moldova’s electricity is bought abroad. From 2027 big business moves to the free market.' },
        { big: '0.69 lei', text: 'is what LOCAL pays per kWh instead of 3.56. Its own power plant saves the chain €1.2M a year.' },
        { big: '€700M', text: 'While some doubt, others build: that is the investment in Moldova’s new energy, and 99% of it comes from local private investors.' },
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
        { big: 'Статика проигрывает', text: 'Экран в фасаде меняет облик здания без ремонта и монтажа.' },
        { big: '3 в 1', text: 'Экран информирует, создаёт образ здания и приносит доход.' },
        { big: '4–6 месяцев', text: 'Столько окупается умная парковка на 100 мест.' },
      ],
      ro: [
        { big: 'Statica pierde', text: 'Ecranul din fațadă schimbă imaginea clădirii fără renovare și montaj.' },
        { big: '3 în 1', text: 'Ecranul informează, creează imaginea clădirii și aduce venit.' },
        { big: '4–6 luni', text: 'Atât se recuperează o parcare inteligentă cu 100 de locuri.' },
      ],
      en: [
        { big: 'Static loses', text: 'A facade screen changes the building’s look without renovation or installation.' },
        { big: '3 in 1', text: 'The screen informs, shapes the building’s image and earns money.' },
        { big: '4–6 months', text: 'That is the payback of a smart car park for 100 cars.' },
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
        { big: 'Тишина под полом', text: 'От шагов соседей сверху спасает слой под стяжкой. Его кладут до заливки, и жилец его никогда не увидит.' },
        { big: '−24 дБ', text: 'ударного шума убирают 12 мм материала под стяжкой. Так показали испытания в лаборатории Kiwa в Германии.' },
        { big: 'Розетка', text: 'Самое слабое место тихой стены. Подрозетник без обработки ослабляет всю звукоизоляцию.' },
      ],
      ro: [
        { big: 'Liniștea de sub pardoseală', text: 'De pașii vecinilor de sus te salvează stratul de sub șapă. Se pune înainte de turnare, iar locatarul nu îl va vedea niciodată.' },
        { big: '−24 dB', text: 'zgomot de impact elimină 12 mm de material sub șapă. Așa au arătat încercările laboratorului Kiwa din Germania.' },
        { big: 'Priza', text: 'Cel mai slab punct al unui perete liniștit. O doză netratată slăbește toată izolarea fonică.' },
      ],
      en: [
        { big: 'Silence under the floor', text: 'A layer under the screed protects you from footsteps upstairs. It goes in before the pour and residents never see it.' },
        { big: '−24 dB', text: 'of impact noise is removed by 12 mm of material under the screed. That is what tests at the Kiwa lab in Germany showed.' },
        { big: 'The socket', text: 'The weakest point of a quiet wall. An untreated socket box weakens the whole sound insulation.' },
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
        { big: 'Урок Румынии', text: 'Цена метра росла, а жить становилось неудобнее: из планировок исчезли кладовки и прихожие.' },
        { big: 'Ключи, и ты дома', text: 'Квартира с готовым интерьером: въезжаешь в первый день, без ремонта и стресса.' },
      ],
      ro: [
        { big: 'Nu metri, ci viață', text: 'Dezvoltatorul nu vinde metri pătrați, ci felul în care se va trăi în ei.' },
        { big: 'Lecția României', text: 'Prețul metrului creștea, iar viața devenea mai incomodă: din planuri au dispărut cămara și holul.' },
        { big: 'Cheia, și ești acasă', text: 'Apartament cu interior gata: te muți din prima zi, fără renovare și stres.' },
      ],
      en: [
        { big: 'Not metres, but life', text: 'A developer sells not square metres but the way people will live in them.' },
        { big: 'Romania’s lesson', text: 'The price per metre kept rising while life got less comfortable: storage and entrance halls vanished from the plans.' },
        { big: 'Keys, and you’re home', text: 'An apartment with a finished interior: move in on day one, with no renovation and no stress.' },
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
        { big: '×2,3', text: 'Во столько вырос рынок архитектуры и инженерии в Молдове с 2020 года.' },
        { big: '11,2%', text: 'приносят офисы в Кишинёве. Это выше среднего по столицам Центральной Европы.' },
        { big: '0', text: 'новых офисных зданий сдали в 2025 году. Современных офисов, складов и отелей не хватает.' },
      ],
      ro: [
        { big: '×2,3', text: 'De atâtea ori a crescut piața de arhitectură și inginerie din Moldova din 2020.' },
        { big: '11,2%', text: 'aduc birourile din Chișinău. Este peste media capitalelor din Europa Centrală.' },
        { big: '0', text: 'clădiri noi de birouri livrate în 2025. Lipsesc birourile, depozitele și hotelurile moderne.' },
      ],
      en: [
        { big: '×2.3', text: 'That is how much Moldova’s architecture and engineering market has grown since 2020.' },
        { big: '11.2%', text: 'is what offices in Chișinău yield. Above the Central European capitals’ average.' },
        { big: '0', text: 'new office buildings delivered in 2025. Modern offices, warehouses and hotels are in short supply.' },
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
        { big: '48%', text: 'квартиры занимают гостиная и кухня. В привычной планировке около 22%.' },
        { big: '93%', text: 'машин уходят под землю. Дворы и тротуары возвращаются людям.' },
        { big: 'Квартира растёт с семьёй', text: 'Несущий каркас неизменен, а внутренние стены можно переставить.' },
      ],
      ro: [
        { big: '48%', text: 'din apartament revine livingului cu bucătăria. Într-un plan obișnuit, circa 22%.' },
        { big: '93%', text: 'din mașini merg sub pământ. Curțile și trotuarele revin oamenilor.' },
        { big: 'Apartamentul crește cu familia', text: 'Structura portantă rămâne, iar pereții interiori se pot muta.' },
      ],
      en: [
        { big: '48%', text: 'of the apartment is living room and kitchen. In a typical layout, about 22%.' },
        { big: '93%', text: 'of cars go underground. Courtyards and pavements go back to people.' },
        { big: 'A home that grows with the family', text: 'The load-bearing frame stays, while inner walls can move.' },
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
