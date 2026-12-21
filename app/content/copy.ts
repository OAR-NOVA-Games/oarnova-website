// Localized site copy. `fa` must match the shape of `en` exactly (enforced by the type
// and by tests/unit/copy.test.ts). Game facts and URLs live in ./games.ts and ./products.ts.
import type { GameSlug, Locale } from './games'

interface Chapter {
  tagline: string
  body: string
}

interface GameStory {
  lead: string
  story: string[]
  howLabel: string
  how: string[]
  note: string
}

const en = {
  langName: 'English',
  switchTo: 'فارسی',
  // Both written in the target language, because the link carries that language's `lang`.
  switchLabel: 'خواندن این صفحه به فارسی',
  skip: 'Skip to content',
  nav: { games: 'Games', tabletop: 'Board Games', about: 'Studio', news: 'News', contact: 'Contact' },
  navLabel: 'Main',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  menu: 'Menu',
  status: { 'in-development': 'In development', released: 'Released' },
  officialSite: 'Official site',
  opensNewTab: 'opens in a new tab',
  spark: 'Different worlds. One spark.',
  group: 'Part of OAR NOVA GROUP',
  footer: {
    headline: 'Every world begins with a spark.',
    intro: 'A games studio. Strategy, wonder and playful learning, one idea at a time.',
    legal: 'Legal',
    privacy: 'Privacy at the studio',
    yarizanLegal: 'YariZan terms and privacy',
    social: 'Follow us',
    games: 'Games',
    platform: 'Platform',
    studio: 'Studio',
    group: 'Our group',
    write: 'Get in touch',
    rights: 'OAR NOVA Games Studio',
    top: 'Back to top',
  },

  home: {
    heroLabel: 'Worlds in motion.',
    lead: 'Strategy, wonder and playful learning. We build games around one idea each, and give every idea a world of its own.',
    explore: 'Explore the games',
    chapters: {
      dooma: {
        tagline: 'Every answer claims the board.',
        body: 'A head-to-head contest where knowledge and position collide. Answer well to take a cell; complete a line to win. The answer is only half the move.',
      },
      chista: {
        tagline: 'Wonder, under pressure.',
        body: 'A Persian-first mind game of short, sharp rounds — speed, memory, precision and nerve, set inside a night-lit world of its own.',
      },
      yarizan: {
        tagline: 'Curiosity has no age.',
        body: 'Educational mini-games for primary school children, arranged grade by grade like the pages of a book. Small discoveries, lasting confidence.',
      },
    } satisfies Record<GameSlug, Chapter>,
    journey: {
      orbit: 'Chapters',
      origin: 'Origin',
      nova: 'Nova',
      skip: 'Skip to studio',
      play: 'Play the journey',
      stop: 'Pause the journey',
      replay: 'Replay the journey',
      still: 'Pause effects',
      move: 'Resume effects',
      novaTitle: 'One spark',
      novaLead: 'Choose a world to revisit.',
      meet: 'Meet the studio',
    },
    meepluna: {
      name: 'Meepluna',
      tagline: 'One table, wherever you are.',
      body: 'We’re building a place to play board games and party games online with friends.',
    },
    discover: 'Discover',
    actions: {
      learn: 'Learn more',
      website: 'Visit website',
      get: 'Get YariZan',
      download: 'Download',
      support: 'YariZan support',
      explore: 'Explore Meepluna',
      enter: 'Enter Meepluna',
    },
    // Shown on links whose destination exists in Persian only.
    persian: { get: 'Persian storefront', download: 'Download page in Persian', other: 'Page in Persian' },
    studio: {
      title: 'Behind the worlds',
      lead: 'Every game starts with one decision that shapes all the others.',
      body: 'In YariZan, that decision was the book. The Grade 1 collection opens as two facing pages, and each game sits on a picture of a textbook page. A child turns pages and picks a picture, instead of reading through a menu.',
      caption: 'One line: a board, a star, a book and a seat at the table.',
      link: 'About the studio',
    },
    latest: { title: 'Latest', all: 'All stories' },
    contact: {
      title: 'Start a conversation',
      body: 'Two ways to reach us. Choose the one that fits.',
      business: 'Business & press',
      businessBody: 'Collaboration, publishing, press and questions about the studio.',
      support: 'Game support',
      supportBody: 'Help with installing, activating or playing one of our games.',
    },
  },

  games: {
    title: 'Games, each in its own world',
    intro: 'One studio makes them, and none of them looks like the next. Here is what each game is about and where it stands today.',
    platformLabel: 'Also in the making: a platform',
  },

  game: {
    all: 'All games',
    journey: 'See it in the journey',
    factsTitle: 'At a glance',
    statusTitle: 'Where it stands',
    newsTitle: 'From the game',
    next: 'Next project',
    stories: {
      dooma: {
        lead: 'Tic-tac-toe, rewired by knowledge. In Dooma every cell has to be earned with a correct answer before it can be claimed.',
        story: [
          'Two players face the same board and the same clock. A question appears; the player who answers well earns the right to place a mark. Complete a row, a column or a diagonal and the match is yours.',
          'Strategy lives in the space between questions: which cell to take, which line to block, when to risk a bold move. Knowing the answer is not enough — you also need to know where to put it.',
        ],
        howLabel: 'How a match flows',
        how: ['A topic-based question appears.', 'Answer correctly to claim a cell.', 'Line up a row, column or diagonal to win.'],
        note: 'Dooma is in early development. Its design, topics and platforms may still change, and it is not yet available to download.',
      },
      chista: {
        lead: 'Chista is a competitive mind game built from short rounds that test speed, memory, precision and composure under pressure.',
        story: [
          'Each round is brief and decisive. Chista asks for full attention for a few seconds at a time, then rewards it — a rhythm closer to a sport than a puzzle book.',
          'The game is Persian-first in language and atmosphere. Its world is drawn from moonlit gardens, lanterns and reflecting water: calm to look at, demanding to play.',
        ],
        howLabel: 'What a round asks of you',
        how: ['Can you read the board in an instant?', 'Can you act before the moment passes?', 'Can you keep your nerve as the pressure builds?'],
        note: 'Chista is in active development for the web, with an Android version planned. It has not been publicly released.',
      },
      yarizan: {
        lead: 'YariZan is a collection of Persian educational mini-games for primary school, organised grade by grade like a well-loved book.',
        story: [
          'Every grade opens its own book of games. Children turn the pages, choose a game and learn by playing, in their own language.',
          'The tone is warm and encouraging rather than academic. The aim is simple: small wins that add up to real confidence.',
        ],
        howLabel: 'How it is organised',
        how: ['One book per school grade.', 'Short games, each with clear instructions.', 'Designed for Windows PCs at home or school.'],
        note: 'Grade 1 and three standalone games are released for Windows. The other grades are still to come. The official site has current availability, requirements, licences and support.',
      },
    } satisfies Record<GameSlug, GameStory>,
    question: 'How calm can you stay when every second counts?',
    yarizan: {
      gradeTitle: 'Grade 1: a book of games',
      gradeBody:
        'The first YariZan book is out. It opens as two facing pages, with six pictures of textbook pages on each side. Choose a picture, read the short instruction and play.',
      gradeLink: 'See Grade 1',
      editionsTitle: 'Three standalone games',
      editionsBody: 'Each one is a separate product with its own licence. They are not part of the Grade 1 collection.',
      editions: {
        'number-builder': 'Build a number from ones, tens, hundreds and thousands, and see what each digit is worth.',
        'bundle-builder': 'Put cubes, rods, plates and blocks together on an open canvas to make two-, three- and four-digit numbers.',
        'combination-land': 'Combine letters and vowels, make syllables and join them into words to read aloud.',
      } as Record<string, string>,
      editionLink: 'View on the YariZan site',
    },
  },

  platform: {
    title: 'Meepluna',
    tagline: 'One table, wherever you are.',
    lead: 'We’re building a place to play board games and party games online with friends.',
    sections: [
      {
        title: 'Board Games',
        body: 'The calm of a shared table: pieces, turns and time to think, even when the players are in different places.',
      },
      {
        title: 'Party Games',
        body: 'Games that live on conversation: hidden roles, quick suspicion and the moment somebody gives themselves away. Mafia and Spy are two examples we are planning.',
      },
    ],
    note: 'Meepluna is in development and cannot be played yet. These are our plans, and they may still change.',
  },

  promotions: {
    title: 'Gifts and offers',
    intro: 'Public gifts and offers from the Chista team. Copy a code, open the game and enter it in Profile › Gift code.',
    active: 'Active now',
    soon: 'Starting soon',
    soldOut: 'All claimed',
    from: 'From',
    until: 'Until',
    noEnd: 'No end date',
    codeLabel: 'Code',
    copy: 'Copy code',
    copied: 'Copied',
    open: 'Open Chista',
    redeemHint: 'Redeem it in the game: Profile › Gift code.',
    unavailable: 'Current gifts could not be loaded right now. Open the game to see what is available.',
    types: { GIFT_CODE: 'Gift code', DISCOUNT_CODE: 'Discount code', SHOP_SALE: 'Shop sale' },
  },

  about: {
    title: 'A studio for distinct worlds',
    intro: 'OAR NOVA Games makes games that start from a single, clear idea, and lets that idea decide everything else.',
    originTitle: 'Where we started',
    origin: [
      'Our first games speak Persian natively. YariZan, a collection of educational games for primary school, is released for Windows. Dooma, a strategy game of questions and answers, and Chista, a fast mind game, are in development.',
      'They share a studio, not a style. Dooma is precise and strategic, Chista is atmospheric and quick, YariZan is warm and playful. Each world looks the way its idea plays.',
    ],
    processTitle: 'From idea to playtest',
    processIntro: 'The principles we design by, with an example from a game for each.',
    process: [
      {
        title: 'Find the one idea',
        body: 'We want to be able to say the game in one sentence. If it needs a second one, the idea is not clear enough yet.',
        example: 'Dooma: a right answer earns you a move.',
      },
      {
        title: 'Build the smallest version',
        body: 'A prototype needs only the parts that carry the idea. Art, sound and extra modes can wait until the core holds up.',
        example: 'Dooma: nine cells, two marks and a question.',
      },
      {
        title: 'Watch people play',
        body: 'A playtest is for finding hesitation, not applause. Wherever a player stops to work out the interface, it should get simpler.',
        example: 'YariZan: choose a picture on a page, not an entry in a list.',
      },
    ],
    workLink: 'See the games',
    groupTitle: 'OAR NOVA Group',
    group:
      'OAR NOVA Group is the holding group behind OAR NOVA Games. Our studio brings the group’s focus on innovation, hope and creation to the games we make.',
    ctaTitle: 'Make something with us',
    ctaBody: 'For collaboration, publishing or press, write to the studio directly.',
    cta: 'Contact the studio',
  },

  news: {
    title: 'News',
    intro: 'Notes from the studio and from inside the games.',
    back: 'All stories',
    home: 'Home',
    breadcrumb: 'Breadcrumb',
    related: 'Keep reading',
    preview: 'Preview, not published',
    gradeOne: 'YariZan Grade 1',
    gradeOneBody: 'A separate product: the first book of the collection.',
    productLink: 'See the game page',
    storeLink: 'View this game on the YariZan site',
    categories: {
      studio: 'Studio',
      releases: 'Releases',
      development: 'Development',
      events: 'Events',
      gameplay: 'Inside the game',
      spotlight: 'Product spotlight',
    },
  },

  contact: {
    title: 'Talk to us',
    intro: 'There is no form and no account to create. Choose the address that fits, or call the studio.',
    business: 'Business & press',
    businessBody: 'Partnerships, publishing, press and everything else about the studio.',
    phone: 'Or call the studio',
    support: 'Game support',
    supportBody: 'Questions about one of our games. Tell us which game, and what you see on the screen.',
    help: 'Installation, activation and licence help for YariZan is on its own site.',
    copy: 'Copy',
    copied: 'Copied',
    copyMail: 'Copy the e-mail address',
    copyPhone: 'Copy the phone number',
    privacy: 'We only use what you send to reply to you.',
  },

  notFound: {
    title: 'This world does not exist yet',
    body: 'The page you were looking for is not here. It may have moved, or the address may be mistyped.',
    home: 'Return home',
    games: 'See the games',
    contact: 'Tell us about it',
  },

  seo: {
    home: {
      title: 'OAR NOVA Games Studio — Worlds in Motion',
      description: 'The game studio behind Dooma, Chista, YariZan and the Meepluna platform. Different worlds, one spark.',
    },
    games: {
      title: 'Games — OAR NOVA Games Studio',
      description: 'Dooma, Chista and YariZan: what each game is about and where it stands today, plus the Meepluna platform.',
    },
    about: {
      title: 'Studio — OAR NOVA Games Studio',
      description: 'How OAR NOVA Games builds distinct worlds, each from one clear idea. Part of OAR NOVA Group.',
    },
    news: {
      title: 'News — OAR NOVA Games Studio',
      description: 'Stories from OAR NOVA Games Studio and from inside its games.',
    },
    contact: {
      title: 'Contact — OAR NOVA Games Studio',
      description: 'Contact OAR NOVA Games Studio at info@oarnova.games, support@oarnova.games or 0936-964-2754.',
    },
    meepluna: {
      title: 'Meepluna — OAR NOVA Games Studio',
      description: 'Meepluna: a platform for board games and party games, online with friends. In development.',
    },
    notFound: { title: 'Page not found — OAR NOVA Games Studio', description: 'This page does not exist.' },
    game: {
      dooma: {
        title: 'Dooma — OAR NOVA Games Studio',
        description: 'Dooma: a knowledge-based head-to-head strategy game where every correct answer claims the board. In development.',
      },
      chista: {
        title: 'Chista — OAR NOVA Games Studio',
        description: 'Chista: a Persian-first competitive mind game of short rounds of speed, memory and precision. In development.',
      },
      yarizan: {
        title: 'YariZan — OAR NOVA Games Studio',
        description: 'YariZan: Persian educational mini-games for primary school, grade by grade. Released for Windows, starting with Grade 1.',
      },
    } satisfies Record<GameSlug, { title: string; description: string }>,
  },
}

export type Copy = typeof en

const fa: Copy = {
  langName: 'فارسی',
  switchTo: 'English',
  switchLabel: 'Read this page in English',
  skip: 'پرش به محتوای اصلی',
  nav: { games: 'بازی‌ها', tabletop: 'بازی‌های رومیزی', about: 'استودیو', news: 'اخبار', contact: 'تماس با ما' },
  navLabel: 'اصلی',
  menuOpen: 'باز کردن منو',
  menuClose: 'بستن منو',
  menu: 'منو',
  status: { 'in-development': 'در دست ساخت', released: 'منتشر شده' },
  officialSite: 'وب‌سایت رسمی',
  opensNewTab: 'در زبانه‌ای تازه باز می‌شود',
  spark: 'جهان‌های گوناگون، یک جرقه',
  group: 'عضوی از گروه اورنگ آفرینان رامش',
  footer: {
    headline: 'هر جهانی با یک جرقه آغاز می‌شود.',
    intro: 'استودیوی بازی‌سازی. رقابت فکری، شگفتی و یادگیری با بازی؛ هر بار با یک ایده.',
    legal: 'حقوقی',
    privacy: 'حریم خصوصی در استودیو',
    yarizanLegal: 'قوانین و حریم خصوصی یاریزان',
    social: 'ما را دنبال کنید',
    games: 'بازی‌ها',
    platform: 'پلتفرم',
    studio: 'استودیو',
    group: 'گروه ما',
    write: 'تماس با ما',
    rights: 'استودیو بازی‌سازی اوآر نوا',
    top: 'برگشت به بالا',
  },

  home: {
    heroLabel: 'جهان‌هایی در حرکت.',
    lead: 'از رقابت فکری تا شگفتی و یادگیری با بازی. هر بازی ما از یک ایده متولد می‌شود و همان ایده، جهان خودش را می‌سازد.',
    explore: 'سری به بازی‌ها بزنید',
    chapters: {
      dooma: {
        tagline: 'هر جواب درست، یک خانه از صفحه.',
        body: 'رقابتی دونفره که دانستن و جای‌گیری را کنار هم می‌نشاند. درست جواب بدهید تا خانه را بگیرید و یک خط را کامل کنید تا ببرید. دانستن جواب، تازه نیمی از حرکت است.',
      },
      chista: {
        tagline: 'شگفتی، در تنگنای زمان.',
        body: 'بازی فکری با دورهای کوتاه و نفس‌گیر؛ سرعت، حافظه، دقت و خونسردی، در جهانی شبانه با حال‌وهوای ایرانی.',
      },
      yarizan: {
        tagline: 'کنجکاوی سن نمی‌شناسد.',
        body: 'بازی‌های آموزشی کوتاه برای بچه‌های دبستان که پایه به پایه، مثل صفحه‌های یک کتاب، کنار هم چیده شده‌اند. کشف‌های کوچک، اعتمادبه‌نفس ماندگار.',
      },
    },
    journey: {
      orbit: 'فصل‌ها',
      origin: 'سرآغاز',
      nova: 'نوا',
      skip: 'رفتن به معرفی استودیو',
      play: 'پخش سفر',
      stop: 'توقف سفر',
      replay: 'پخش دوبارهٔ سفر',
      still: 'توقف جلوه‌ها',
      move: 'ادامهٔ جلوه‌ها',
      novaTitle: 'یک جرقه',
      novaLead: 'به کدام جهان برمی‌گردی؟',
      meet: 'با استودیو آشنا شوید',
    },
    meepluna: {
      name: 'میپلونا',
      tagline: 'یک میز، هر جا که باشید.',
      body: 'داریم جایی برای بازی‌های رومیزی و دورهمی آنلاین با دوستان می‌سازیم.',
    },
    discover: 'آشنایی با',
    actions: {
      learn: 'بیشتر بدانید',
      website: 'دیدن وب‌سایت',
      get: 'تهیهٔ یاریزان',
      download: 'دانلود',
      support: 'پشتیبانی یاریزان',
      explore: 'آشنایی با میپلونا',
      enter: 'ورود به میپلونا',
    },
    persian: { get: 'فروشگاه فارسی', download: 'صفحهٔ دانلود به فارسی', other: 'صفحهٔ فارسی' },
    studio: {
      title: 'پشت این جهان‌ها',
      lead: 'هر بازی با یک تصمیم شروع می‌شود؛ تصمیمی که به بقیهٔ چیزها شکل می‌دهد.',
      body: 'در یاریزان، آن تصمیم «کتاب» بود. مجموعهٔ پایهٔ اول مثل دو صفحهٔ روبه‌روی هم باز می‌شود و هر بازی روی تصویر یکی از صفحه‌های کتاب درسی نشسته است. بچه‌ها به‌جای خواندن منو، ورق می‌زنند و یک تصویر را انتخاب می‌کنند.',
      caption: 'یک خط پیوسته: صفحهٔ بازی، ستاره، کتاب و جایی دور میز.',
      link: 'دربارهٔ استودیو',
    },
    latest: { title: 'تازه‌ها', all: 'همهٔ نوشته‌ها' },
    contact: {
      title: 'شروع یک گفت‌وگو',
      body: 'دو راه برای رسیدن به ما. هر کدام را که به کارتان می‌آید انتخاب کنید.',
      business: 'همکاری و رسانه',
      businessBody: 'همکاری، نشر بازی، رسانه و هر پرسشی دربارهٔ استودیو.',
      support: 'پشتیبانی بازی‌ها',
      supportBody: 'کمک برای نصب، فعال‌سازی یا بازی کردن یکی از بازی‌هایمان.',
    },
  },

  games: {
    title: 'بازی‌ها، هر کدام در جهان خودش',
    intro: 'همه را یک استودیو می‌سازد و هیچ‌کدام شبیه دیگری نیست. اینجا می‌بینید هر بازی دربارهٔ چیست و امروز به کجا رسیده است.',
    platformLabel: 'یک پلتفرم هم در دست ساخت است',
  },

  game: {
    all: 'همهٔ بازی‌ها',
    journey: 'دیدن این جهان در سفر',
    factsTitle: 'در یک نگاه',
    statusTitle: 'به کجا رسیده‌ایم',
    newsTitle: 'از دل بازی',
    next: 'پروژهٔ بعدی',
    stories: {
      dooma: {
        lead: 'همان دوز آشنا، این بار با چاشنی دانش. در دوما هیچ خانه‌ای را بدون جواب درست نمی‌شود گرفت.',
        story: [
          'دو بازیکن رودرروی هم، با یک صفحه و یک زمان مشترک. سؤالی می‌آید و هر کس درست جواب بدهد، اجازه دارد مهره‌اش را بگذارد. ردیف، ستون یا قطری را کامل کنید تا برنده شوید.',
          'راهبرد در فاصلهٔ میان سؤال‌ها شکل می‌گیرد: کدام خانه را بگیرید، راه کدام خط را ببندید و کی دل به دریا بزنید. دانستن جواب کافی نیست؛ باید بدانید آن را کجا خرج کنید.',
        ],
        howLabel: 'یک مسابقه چطور پیش می‌رود',
        how: ['سؤالی از یک موضوع می‌آید.', 'با جواب درست، خانه‌ای را بگیرید.', 'ردیف، ستون یا قطری را کامل کنید و ببرید.'],
        note: 'دوما هنوز در مراحل ابتدایی ساخت است. ممکن است طراحی، موضوع‌ها و سکوهایش تغییر کند و فعلاً برای دانلود در دسترس نیست.',
      },
      chista: {
        lead: 'چیستا یک بازی فکری رقابتی است؛ دورهای کوتاهی که سرعت، حافظه، دقت و خونسردی‌تان را زیر فشار محک می‌زند.',
        story: [
          'هر دور کوتاه است و سرنوشت‌ساز. چیستا فقط چند ثانیه تمام حواستان را می‌خواهد و بعد جوابش را می‌دهد؛ ریتمی که بیشتر به ورزش شبیه است تا جدول و معما.',
          'زبان و حال‌وهوای چیستا ایرانی است. جهانش را باغ‌های مهتابی، فانوس‌ها و آب‌های آینه‌گون ساخته‌اند: دیدنش آرامتان می‌کند و بازی‌کردنش به چالشتان می‌کشد.',
        ],
        howLabel: 'هر دور از شما چه می‌پرسد',
        how: ['می‌توانید صفحه را در یک نگاه بخوانید؟', 'پیش از آنکه فرصت بگذرد، دست به کار می‌شوید؟', 'وقتی فشار بالا می‌رود، خونسرد می‌مانید؟'],
        note: 'نسخهٔ وب چیستا در دست ساخت است و نسخهٔ اندروید هم در برنامه قرار دارد. این بازی هنوز به‌طور عمومی منتشر نشده است.',
      },
      yarizan: {
        lead: 'یاریزان مجموعه‌ای از بازی‌های آموزشی فارسی برای دورهٔ دبستان است که پایه به پایه، مثل یک کتاب دوست‌داشتنی، کنار هم آمده‌اند.',
        story: [
          'هر پایه کتاب بازی خودش را دارد. بچه‌ها ورق می‌زنند، بازی دلخواهشان را انتخاب می‌کنند و با بازی یاد می‌گیرند، به زبان خودشان.',
          'لحن یاریزان گرم و دلگرم‌کننده است، نه خشک و کتابی. هدفش ساده است: موفقیت‌های کوچکی که کم‌کم به اعتمادبه‌نفس واقعی می‌رسند.',
        ],
        howLabel: 'چطور چیده شده',
        how: ['برای هر پایه، یک کتاب.', 'بازی‌های کوتاه با راهنمای ساده.', 'مناسب رایانه‌های ویندوزی، در خانه یا مدرسه.'],
        note: 'پایهٔ اول و سه بازی مستقل برای ویندوز منتشر شده‌اند و پایه‌های دیگر در راه‌اند. وضعیت عرضه، نیازمندی‌ها، مجوز و پشتیبانی را در وب‌سایت رسمی ببینید.',
      },
    },
    question: 'وقتی هر ثانیه مهم است، چقدر خونسرد می‌مانید؟',
    yarizan: {
      gradeTitle: 'پایهٔ اول: یک کتاب پر از بازی',
      gradeBody:
        'نخستین کتاب یاریزان منتشر شده است. مثل دو صفحهٔ روبه‌روی هم باز می‌شود و هر طرف، شش تصویر از صفحه‌های کتاب درسی دارد. یک تصویر را انتخاب کنید، راهنمای کوتاهش را بخوانید و بازی کنید.',
      gradeLink: 'دیدن پایهٔ اول',
      editionsTitle: 'سه بازی مستقل',
      editionsBody: 'هر کدام محصولی جداگانه با مجوز خودش است و بخشی از مجموعهٔ پایهٔ اول نیست.',
      editions: {
        'number-builder': 'با یکان، دهگان، صدگان و هزارگان عدد بسازید و ببینید هر رقم چقدر می‌ارزد.',
        'bundle-builder': 'مکعب، میله، صفحه و بلوک را کنار هم بگذارید و عددهای دو، سه و چهار رقمی بسازید.',
        'combination-land': 'نشانه‌ها و صداها را ترکیب کنید، بخش بسازید و بخش‌ها را کنار هم بگذارید تا کلمه بخوانید.',
      },
      editionLink: 'دیدن در وب‌سایت یاریزان',
    },
  },

  platform: {
    title: 'میپلونا',
    tagline: 'یک میز، هر جا که باشید.',
    lead: 'داریم جایی برای بازی‌های رومیزی و دورهمی آنلاین با دوستان می‌سازیم.',
    sections: [
      {
        title: 'بازی‌های رومیزی',
        body: 'آرامش یک میز مشترک: مهره‌ها، نوبت‌ها و فرصتی برای فکر کردن، حتی وقتی بازیکن‌ها کنار هم نیستند.',
      },
      {
        title: 'بازی‌های دورهمی',
        body: 'بازی‌هایی که با گفت‌وگو زنده‌اند: نقش‌های پنهان، شک‌های ناگهانی و لحظه‌ای که یک نفر خودش را لو می‌دهد. مافیا و جاسوس دو نمونه از برنامه‌های ما هستند.',
      },
    ],
    note: 'میپلونا در دست ساخت است و هنوز نمی‌شود در آن بازی کرد. این‌ها برنامه‌های ماست و ممکن است تغییر کند.',
  },

  promotions: {
    title: 'هدیه‌ها و پیشنهادها',
    intro: 'هدیه‌ها و پیشنهادهای عمومی تیم چیستا. کد را کپی کنید، بازی را باز کنید و در «نمایه › کد هدیه» وارد کنید.',
    active: 'فعال',
    soon: 'به‌زودی',
    soldOut: 'ظرفیت تمام شد',
    from: 'از',
    until: 'تا',
    noEnd: 'بدون تاریخ پایان',
    codeLabel: 'کد',
    copy: 'کپی کد',
    copied: 'کپی شد',
    open: 'ورود به چیستا',
    redeemHint: 'در بازی وارد کنید: «نمایه › کد هدیه».',
    unavailable: 'فهرست هدیه‌ها الان بارگیری نشد. برای دیدن هدیه‌های فعال، بازی را باز کنید.',
    types: { GIFT_CODE: 'کد هدیه', DISCOUNT_CODE: 'کد تخفیف', SHOP_SALE: 'حراج فروشگاه' },
  },

  about: {
    title: 'استودیویی برای جهان‌های گوناگون',
    intro: 'در اوآر نوا هر بازی را از یک ایدهٔ روشن شروع می‌کنیم و می‌گذاریم همان ایده دربارهٔ بقیهٔ چیزها تصمیم بگیرد.',
    originTitle: 'از کجا شروع کردیم',
    origin: [
      'نخستین بازی‌های ما به زبان فارسی ساخته شده‌اند. یاریزان، مجموعهٔ بازی‌های آموزشی دورهٔ دبستان، برای ویندوز منتشر شده است. دوما، بازی راهبردی پرسش و پاسخ، و چیستا، بازی فکری پرسرعت، در دست ساخت‌اند.',
      'استودیویشان یکی است، سبکشان نه. دوما دقیق و راهبردی است، چیستا رازآلود و سریع، و یاریزان گرم و بازیگوش. ظاهر هر جهان از شیوهٔ بازی کردنش می‌آید.',
    ],
    processTitle: 'از ایده تا آزمون بازی',
    processIntro: 'اصولی که با آن‌ها طراحی می‌کنیم، هر کدام با نمونه‌ای از یک بازی.',
    process: [
      {
        title: 'پیدا کردن آن یک ایده',
        body: 'می‌خواهیم بشود بازی را در یک جمله گفت. اگر به جملهٔ دوم نیاز داشت، ایده هنوز به اندازهٔ کافی روشن نیست.',
        example: 'دوما: جواب درست، حق یک حرکت را به شما می‌دهد.',
      },
      {
        title: 'ساختن کوچک‌ترین نسخه',
        body: 'نمونهٔ اولیه فقط به بخش‌هایی نیاز دارد که بار ایده را می‌کشند. تصویر، صدا و حالت‌های اضافه می‌توانند منتظر بمانند تا هستهٔ بازی جواب بدهد.',
        example: 'دوما: نُه خانه، دو نشانه و یک سؤال.',
      },
      {
        title: 'تماشای بازی کردن دیگران',
        body: 'آزمون بازی برای پیدا کردن مکث‌هاست، نه شنیدن تشویق. هر جا بازیکن برای فهمیدن صفحه بایستد، همان‌جا باید ساده‌تر شود.',
        example: 'یاریزان: انتخاب تصویر از روی صفحه، نه گزینه‌ای از یک فهرست.',
      },
    ],
    workLink: 'دیدن بازی‌ها',
    groupTitle: 'گروه اورنگ آفرینان رامش',
    group:
      'اورنگ آفرینان رامش (OAR NOVA Group) هلدینگ مادر استودیوی OAR NOVA Games است. در استودیو، «نوآوری، امید و آفرینش» را از نخستین ایده تا تجربهٔ بازی دنبال می‌کنیم.',
    ctaTitle: 'بیایید با هم چیزی بسازیم',
    ctaBody: 'برای همکاری، نشر بازی یا رسانه، مستقیم به استودیو بنویسید.',
    cta: 'تماس با استودیو',
  },

  news: {
    title: 'اخبار',
    intro: 'نوشته‌هایی از استودیو و از دل بازی‌ها.',
    back: 'همهٔ نوشته‌ها',
    home: 'صفحهٔ اصلی',
    breadcrumb: 'مسیر صفحه',
    related: 'باز هم بخوانید',
    preview: 'پیش‌نمایش، منتشر نشده',
    gradeOne: 'یاریزان پایهٔ اول',
    gradeOneBody: 'محصولی جداگانه: نخستین کتاب این مجموعه.',
    productLink: 'دیدن صفحهٔ بازی',
    storeLink: 'دیدن این بازی در وب‌سایت یاریزان',
    categories: { studio: 'استودیو', releases: 'انتشار', development: 'ساخت بازی', events: 'رویدادها', gameplay: 'از دل بازی', spotlight: 'معرفی محصول' },
  },

  contact: {
    title: 'با ما در تماس باشید',
    intro: 'فرم یا ثبت‌نامی در کار نیست. نشانی مناسب را انتخاب کنید یا با استودیو تماس بگیرید.',
    business: 'همکاری و رسانه',
    businessBody: 'همکاری، نشر، رسانه و هر موضوع دیگری دربارهٔ استودیو.',
    phone: 'یا با استودیو تماس بگیرید',
    support: 'پشتیبانی بازی‌ها',
    supportBody: 'هر پرسشی دربارهٔ بازی‌هایمان. بنویسید کدام بازی است و روی صفحه چه می‌بینید.',
    help: 'راهنمای نصب، فعال‌سازی و مجوز یاریزان در وب‌سایت خودش است.',
    copy: 'کپی',
    copied: 'کپی شد',
    copyMail: 'کپی نشانی ایمیل',
    copyPhone: 'کپی شمارهٔ تلفن',
    privacy: 'آنچه برایمان می‌فرستید فقط برای پاسخ دادن به خودتان به کار می‌رود.',
  },

  notFound: {
    title: 'این جهان هنوز ساخته نشده',
    body: 'صفحه‌ای که دنبالش هستید اینجا نیست. شاید جابه‌جا شده باشد یا نشانی را اشتباه وارد کرده باشید.',
    home: 'برگشت به صفحهٔ اصلی',
    games: 'دیدن بازی‌ها',
    contact: 'به ما خبر بدهید',
  },

  seo: {
    home: {
      title: 'استودیو بازی‌سازی اوآر نوا — جهان‌هایی در حرکت',
      description: 'اوآر نوا، استودیوی سازندهٔ دوما، چیستا، یاریزان و پلتفرم میپلونا. جهان‌های گوناگون، یک جرقه.',
    },
    games: {
      title: 'بازی‌ها — استودیو بازی‌سازی اوآر نوا',
      description: 'دوما، چیستا و یاریزان: هر بازی دربارهٔ چیست و امروز به کجا رسیده است، به‌همراه پلتفرم میپلونا.',
    },
    about: {
      title: 'استودیو — استودیو بازی‌سازی اوآر نوا',
      description: 'اوآر نوا چطور از یک ایدهٔ روشن، جهانی مستقل می‌سازد. عضوی از گروه اورنگ آفرینان رامش.',
    },
    news: {
      title: 'اخبار — استودیو بازی‌سازی اوآر نوا',
      description: 'نوشته‌هایی از استودیو بازی‌سازی اوآر نوا و از دل بازی‌هایش.',
    },
    contact: {
      title: 'تماس با ما — استودیو بازی‌سازی اوآر نوا',
      description: 'برای تماس با استودیو بازی‌سازی اوآر نوا به info@oarnova.games یا support@oarnova.games ایمیل بزنید یا با ۰۹۳۶-۹۶۴-۲۷۵۴ تماس بگیرید.',
    },
    meepluna: {
      title: 'میپلونا — استودیو بازی‌سازی اوآر نوا',
      description: 'میپلونا: پلتفرمی برای بازی‌های رومیزی و دورهمی، آنلاین و کنار دوستان. در دست ساخت.',
    },
    notFound: { title: 'صفحه پیدا نشد — استودیو بازی‌سازی اوآر نوا', description: 'این صفحه وجود ندارد.' },
    game: {
      dooma: {
        title: 'دوما — استودیو بازی‌سازی اوآر نوا',
        description: 'دوما: بازی راهبردی و دانشی دونفره که در آن هر جواب درست، یک خانه از صفحه را به شما می‌دهد. در دست ساخت.',
      },
      chista: {
        title: 'چیستا — استودیو بازی‌سازی اوآر نوا',
        description: 'چیستا: بازی فکری رقابتی با دورهای کوتاه برای سنجش سرعت، حافظه و دقت. در دست ساخت.',
      },
      yarizan: {
        title: 'یاریزان — استودیو بازی‌سازی اوآر نوا',
        description: 'یاریزان: بازی‌های آموزشی فارسی برای دورهٔ دبستان، پایه به پایه. منتشرشده برای ویندوز، با شروع از پایهٔ اول.',
      },
    },
  },
}

export const copy: Record<Locale, Copy> = { en, fa }
