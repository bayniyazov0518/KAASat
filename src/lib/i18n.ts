import { LangCode, MistakeReason, SatDomain } from '../types/sat';

export interface TranslationDict {
  shell: {
    slogan: string;
    groupCore: string;
    groupTools: string;
    groupEcosystem: string;
    searchPlaceholder: string;
    searchEmpty: string;
    searchQuestions: string;
    searchTerms: string;
    searchDesmos: string;
    backToMathKaa: string;
    themeDark: string;
    themeLight: string;
    navSubs: {
      dashboard: string;
      plan: string;
      mock: string;
      practice: string;
      desmos: string;
      glossary: string;
      errors: string;
      admin: string;
    };
  };
  nav: {
    dashboard: string;
    plan: string;
    mock: string;
    practice: string;
    desmos: string;
    glossary: string;
    errors: string;
    admin: string;
  };
  auth: {
    signIn: string;
    signOut: string;
    guestMode: string;
    signedInAs: string;
    cloudSynced: string;
    signInToSave: string;
    adminRole: string;
    studentRole: string;
  };
  domains: Record<SatDomain, string>;
  difficulty: {
    all: string;
    easy: string;
    medium: string;
    hard: string;
  };
  dashboard: {
    heading: string;
    subheading: string;
    startMockCta: string;
    practiceCta: string;
    latestScore: string;
    targetScore: string;
    mockTaken: string;
    activeErrors: string;
    glossaryCount: string;
    domainMastery: string;
    scoreHistory: string;
    noMocksYet: string;
    noMocksHint: string;
    recentAttempts: string;
    quickLaunch: string;
    upperTrack: string;
    lowerTrack: string;
    studyTipTitle: string;
    studyTipBody: string;
  };
  mock: {
    title: string;
    subtitle: string;
    startExam: string;
    module1Desc: string;
    adaptiveDesc: string;
    bluebookNotice: string;
    questionsCount: string;
    minutesPerMod: string;
    previousScore: string;
    viewReport: string;
    retake: string;
    scoreReportTitle: string;
    scaledMathScore: string;
    estimateNote: string;
    module1Result: string;
    module2Result: string;
    adaptiveRouteLabel: string;
    saveMistakesToLog: string;
    mistakesSaved: string;
    reviewQuestions: string;
    backToHub: string;
    yourAnswer: string;
    correctAnswer: string;
    unanswered: string;
    askAiTutor: string;
  };
  bluebook: {
    exitConfirm: string;
    sectionTitleMod1: string;
    sectionTitleMod2: string;
    directions: string;
    directionsBody: string;
    hide: string;
    show: string;
    calculator: string;
    reference: string;
    more: string;
    exitExam: string;
    markForReview: string;
    eliminator: string;
    questionOf: string;
    back: string;
    next: string;
    current: string;
    answered: string;
    unanswered: string;
    forReview: string;
    goToReviewPage: string;
    checkYourWork: string;
    checkYourWorkSub: string;
    finishModule1: string;
    submitExam: string;
    routingTitle: string;
    routingBody: string;
    continueToMod2: string;
    sprDirectionsTitle: string;
    sprRules: string[];
    answerPreview: string;
    sprPlaceholder: string;
  };
  plan: {
    title: string;
    subtitle: string;
    introSteps: string[];
    start: string;
    resume: string;
    next: string;
    finish: string;
    dontKnow: string;
    resultTitle: string;
    focus: string;
    allRight: string;
    allEqual: string;
    estimateNote: string;
    reviewMissed: string;
    week: (n: number) => string;
    day: (n: number) => string;
    weekLocked: string;
    correctOf: (right: number, total: number) => string;
    open: string;
    repeat: string;
    finalTitle: string;
    finalBody: string;
    finalStart: string;
    restart: string;
    restartWarning: string;
    restartConfirm: string;
    cancel: string;
    backToPlan: string;
    cardNew: string;
    cardNext: string;
    cardDone: string;
  };
  practice: {
    title: string;
    subtitle: string;
    allDomains: string;
    allTypes: string;
    mcq: string;
    spr: string;
    searchPlaceholder: string;
    checkAnswer: string;
    nextQuestion: string;
    prevQuestion: string;
    correct: string;
    incorrect: string;
    stepExplanation: string;
    desmosShortcut: string;
    openInDesmos: string;
    saveToErrorLog: string;
    savedInErrorLog: string;
    askAiTutor: string;
    emptyFilter: string;
    resetFilters: string;
    toggleDesmos: string;
    referenceSheet: string;
  };
  desmos: {
    title: string;
    subtitle: string;
    presetsTitle: string;
    loadPreset: string;
    clearGraph: string;
    fallbackBanner: string;
    tipsHeader: string;
    referenceButton: string;
  };
  glossary: {
    title: string;
    subtitle: string;
    browseTab: string;
    flashcardsTab: string;
    quizTab: string;
    searchPlaceholder: string;
    formula: string;
    satExample: string;
    flipCard: string;
    nextCard: string;
    prevCard: string;
    quizPrompt: string;
    quizScore: string;
    nextQuiz: string;
    restartQuiz: string;
    noResults: string;
  };
  errors: {
    title: string;
    subtitle: string;
    activeOnly: string;
    masteredOnly: string;
    allEntries: string;
    drillMistakes: string;
    markMastered: string;
    reopenError: string;
    deleteEntry: string;
    reasonLabel: string;
    notePlaceholder: string;
    saveNote: string;
    emptyState: string;
    emptyHint: string;
    reasons: Record<MistakeReason, string>;
  };
  tutor: {
    title: string;
    subtitle: string;
    explainNow: string;
    thinking: string;
    followUpPlaceholder: string;
    send: string;
    close: string;
    errorFallback: string;
    answer: string;
    check: string;
  };
  admin: {
    title: string;
    subtitle: string;
    accessDenied: string;
    accessDeniedHint: string;
    tabQuestion: string;
    tabGlossary: string;
    tabTests: string;
    seedCloudBtn: string;
    seedCloudDone: string;
    saveQuestion: string;
    saveTerm: string;
    saveTest: string;
    savedSuccess: string;
    katexPreview: string;
    cloudStats: string;
  };
  reference: {
    title: string;
    subtitle: string;
    close: string;
    notesTitle: string;
    notes: string[];
  };
}

export const TRANSLATIONS: Record<LangCode, TranslationDict> = {
  kaa: {
    shell: {
      slogan: 'Kór. Analizle. Anıqla.',
      groupCore: 'KAASat · SAT Math',
      groupTools: 'Qurallar hám Taldaw',
      groupEcosystem: 'MathKAA Platforması',
      searchPlaceholder: 'Soraw, termin yamasa Desmos izlew...',
      searchEmpty: 'Nátiyje tabılmadı',
      searchQuestions: 'SAT Sorawları',
      searchTerms: 'Terminler',
      searchDesmos: 'Desmos usılları',
      backToMathKaa: 'Tiykarǵı MathKAA',
      themeDark: 'Qarańǵı rejim',
      themeLight: 'Jarıq rejim',
      navSubs: {
        dashboard: 'Statistika hám maqset',
        plan: 'Diagnostika hám 4 hápte',
        mock: '2 modul · 200–800 ball',
        practice: '4 SAT baǵdarı · 170+ soraw',
        desmos: 'Desmos ushın 6 usıl',
        glossary: '50 termin · EN/KAA/UZ/RU',
        errors: 'Qátelerdi taldaw',
        admin: 'Test hám baza basqarıwı',
      },
    },
    nav: {
      dashboard: 'Bas bet',
      plan: 'Jeke joba',
      mock: 'Mock test',
      practice: 'Tayarlanıw',
      desmos: 'Grafik kalkulyator',
      glossary: 'Terminler banki',
      errors: 'Qáteler dápteri',
      admin: 'Admin panel',
    },
    auth: {
      signIn: 'Google arqalı kiriw',
      signOut: 'Shıǵıw',
      guestMode: 'Qonaq rejimi',
      signedInAs: 'Akkaunt',
      cloudSynced: 'Bult penen sinxronlanǵan',
      signInToSave: 'Nátiyjelerdi bultta saqlaw ushın kiriń',
      adminRole: 'Muǵallim / Admin',
      studentRole: 'Oqıwshı',
    },
    domains: {
      algebra: 'Algebra',
      advanced_math: 'Advanced Math',
      problem_solving: 'Problem-Solving & Data',
      geometry_trig: 'Geometry & Trigonometry',
    },
    difficulty: {
      all: 'Barlıǵı',
      easy: 'Ańsat',
      medium: 'Ortasha',
      hard: 'Qıyın',
    },
    dashboard: {
      heading: 'KAASat — Digital SAT Math',
      subheading:
        'Digital SAT formatındaǵı adaptiv testler, grafik kalkulyator, terminler banki hám qáteler dápteri menen SAT Math imtixanına tayarlanıń.',
      startMockCta: 'Mock testti baslaw',
      practiceCta: 'Tema boyınsha shınıǵıw',
      latestScore: 'Sońǵı Mock ballı',
      targetScore: 'Maqsetli ball',
      mockTaken: 'Tapsırılǵan Mocklar',
      activeErrors: 'Aktiv qáteler',
      glossaryCount: 'SAT terminleri',
      domainMastery: '4 SAT baǵdarı boyınsha ózlestiriw',
      scoreHistory: 'Mock balları dinamikası',
      noMocksYet: 'Házirshe Mock Exam tapsırılmaǵan',
      noMocksHint: 'Birinshi adaptiv testti tapsırıp, 200–800 shkalası boyınsha shama menen dárejeńizdi biliń.',
      recentAttempts: 'Sońǵı imtixan nátiyjeleri',
      quickLaunch: 'Tez ótiw bólimleri',
      upperTrack: 'Module 2 · Upper (Hard)',
      lowerTrack: 'Module 2 · Lower (Easy)',
      studyTipTitle: 'Digital SAT Strategiyası',
      studyTipBody:
        '1-modulda asıqpay, durıs isleń: bul testlerde keminde 64% durıs juwap 2-moduldıń qıyın (Hard) baǵdarın hám joqarı ball múmkinshiligin ashadı. Haqıyqıy imtixannıń shegarası járiyalanbaǵan.',
    },
    mock: {
      title: 'Adaptiv Mock testler',
      subtitle:
        'Hár test Digital SAT formatında dúzilgen: 2 adaptiv modul, taymer, grafik kalkulyator hám formulalar beti. 4-test haqıyqıy imtixanday tolıq kólemli (hár modulda 22 soraw), 1–3-testler qısqaraq.',
      startExam: 'Testti baslaw',
      module1Desc: '1-modul: Aralas qıyınlıqtaǵı routing sorawlar',
      adaptiveDesc: '2-modul: Nátiyjege qaray Upper (Hard) yamasa Lower (Easy)',
      bluebookNotice: 'KAASat testleri MathKAA ushın dúzilgen, olar rásmiy SAT testleri emes. SAT — College Board shólkeminiń sawda belgisi; College Board bul platformaǵa qatnaspaydı hám onı maqullamaǵan.',
      questionsCount: 'soraw / modul',
      minutesPerMod: 'min / modul',
      previousScore: 'Sońǵı nátiyje',
      viewReport: 'Esabattı kóriw',
      retake: 'Qaytadan tapsırıw',
      scoreReportTitle: 'Mock test nátiyjesi',
      scaledMathScore: 'SAT Math boyınsha shama ball (200–800)',
      estimateNote: 'Bul ball shama menen esaplanǵan. Haqıyqıy SAT balı sorawlardıń qıyınlıǵına baylanıslı hám onıń esaplaw kestesi járiyalanbaydı.',
      module1Result: '1-modul (Routing)',
      module2Result: '2-modul (Adaptiv)',
      adaptiveRouteLabel: 'Adaptiv baǵdar',
      saveMistakesToLog: 'Qátelerdi dápterge saqlaw',
      mistakesSaved: 'Qáteler dápterine saqlandı',
      reviewQuestions: 'Sorawlardı hám sheshimlerdi taldaw',
      backToHub: 'Mock dizimine qaytıw',
      yourAnswer: 'Siziń juwabıńız',
      correctAnswer: 'Durıs juwap',
      unanswered: 'Juwap berilmegen',
      askAiTutor: 'AI Ustazdan soraw',
    },
    bluebook: {
      exitConfirm: 'Testten shıǵasız ba? Bul testtegi juwaplar saqlanbaydı.',
      sectionTitleMod1: 'Section 2, Module 1: Math',
      sectionTitleMod2: 'Section 2, Module 2: Math',
      directions: 'Directions',
      directionsBody:
        'Solve each problem. You may use the calculator on every question. Assume that variables stand for real numbers and that figures are flat and drawn to scale unless the question says something else.',
      hide: 'Hide',
      show: 'Show',
      calculator: 'Calculator',
      reference: 'Reference',
      more: 'More',
      exitExam: 'Exit without saving',
      markForReview: 'Mark for Review',
      eliminator: 'ABC',
      questionOf: 'Question {current} of {total}',
      back: 'Back',
      next: 'Next',
      current: 'Current',
      answered: 'Answered',
      unanswered: 'Unanswered',
      forReview: 'For Review',
      goToReviewPage: 'Go to Review Page',
      checkYourWork: 'Check Your Work',
      checkYourWorkSub:
        'Look again at the questions you flagged or left blank, then continue. In the real exam the next module opens only when the time is over.',
      finishModule1: 'Continue to Module 2',
      submitExam: 'Finish & Score Exam',
      routingTitle: 'Module 1 Complete — Adaptive Routing',
      routingBody:
        'Your Module 1 result has set the difficulty of Module 2.',
      continueToMod2: 'Start Module 2',
      sprDirectionsTitle: 'How to enter your answer',
      sprRules: [
        'If several answers are correct, type just one of them.',
        'There is room for 5 characters, or 6 when the answer starts with a minus sign.',
        'Type a decimal when a fraction is too long for the space.',
        'Fill the space when a decimal is too long: cut it off or round it at the last place that fits.',
        'Write a mixed number such as 3 1/2 as 7/2 or 3.5.',
      ],
      answerPreview: 'Answer Preview:',
      sprPlaceholder: 'Enter answer (e.g. 7/2 or 3.5)',
    },
    plan: {
      title: 'Jeke tayarlıq jobası',
      subtitle: 'Qısqa diagnostika qaysı baǵdarda kóbirek shınıǵıw kerek ekenin kórsetedi. Joba sol boyınsha dúziledi.',
      introSteps: [
        'Diagnostika: 16 soraw, 4 baǵdardıń hár birinen 4 soraw. Waqıt sheklenbegen, shama menen 25 minut ketedi.',
        'Bilmegen sorawda «Bilmeymen» degendi basıń. Tosınnan tabılǵan juwap jobanı nadurıs dúzedi.',
        'Keyin 4 háptelik joba ashıladı: háptesine 4 kún, kúnine 4 soraw. Qáte kóp baǵdardan soraw kóbirek beriledi.',
      ],
      start: 'Diagnostikanı baslaw',
      resume: 'Diagnostikanı dawam etiw',
      next: 'Keyingi soraw',
      finish: 'Juwmaqlaw hám joba dúziw',
      dontKnow: 'Bilmeymen',
      resultTitle: 'Diagnostika nátiyjesi',
      focus: 'Kóbirek shınıǵıw kerek baǵdar:',
      allRight: 'Barlıq juwap durıs. Joba qıyın sorawlardan baslanadı.',
      allEqual: 'Tórt baǵdardıń nátiyjesi birdey, sonlıqtan sorawlar teń bólinedi.',
      estimateNote: 'Hár baǵdardan tek 4 soraw berilgen, sonlıqtan bul shama menen alınǵan nátiyje. Joba hár hápteden keyin juwaplarıńızǵa qaray dúzetiledi.',
      reviewMissed: 'Qátelerdi qayta sheshiw',
      week: (n) => `${n}-hápte`,
      day: (n) => `${n}-kún`,
      weekLocked: 'aldıńǵı hápte tamamlanǵanda ashıladı',
      correctOf: (right, total) => `${total} sorawdan ${right} durıs`,
      open: 'Baslaw',
      repeat: 'Qaytalaw',
      finalTitle: 'Juwmaqlawshı test',
      finalBody: '4 hápteden keyin tolıq kólemli 4-testti tapsırıń. Onıń sorawları jobaǵa kirgizilmegen.',
      finalStart: '4-testti baslaw',
      restart: 'Diagnostikanı qaytadan tapsırıw',
      restartWarning: 'Házirgi joba hám onıń nátiyjeleri óshiriledi.',
      restartConfirm: 'Óshirip, qaytadan baslaw',
      cancel: 'Biykar etiw',
      backToPlan: 'Jobaǵa qaytıw',
      cardNew: 'Qısqa diagnostikadan ótiń, sizge 4 háptelik joba dúziledi.',
      cardNext: 'Keyingi shınıǵıw:',
      cardDone: '4 hápte tamamlandı. Endi 4-testti tapsırıń.',
    },
    practice: {
      title: 'SAT Math Tayarlanıw Bazası',
      subtitle: 'Digital SAT imtixanınıń 4 baǵdarı boyınsha tema-tema shınıǵıń, Desmos usılların úyreniń hám AI Ustazdan járdem alıń.',
      allDomains: 'Barlıq baǵdarlar',
      allTypes: 'Barlıq format',
      mcq: 'Variantlı (A–D)',
      spr: 'Grid-in (SPR)',
      searchPlaceholder: 'Tema yamasa soraw boyınsha qıdırıw...',
      checkAnswer: 'Juwaptı tekseriw',
      nextQuestion: 'Keyingi soraw',
      prevQuestion: 'Aldıńǵı soraw',
      correct: 'Durıs juwap!',
      incorrect: 'Qáte juwap — sheshimdi kóriń',
      stepExplanation: 'Qádem-qádem sheshim',
      desmosShortcut: 'Desmos penen tez sheshiw',
      openInDesmos: 'Grafikte ashıw',
      saveToErrorLog: 'Qáteler dápterine qosıw',
      savedInErrorLog: 'Dápterge qosıldı',
      askAiTutor: 'AI Ustaz túsindirsin',
      emptyFilter: 'Bul filtr boyınsha soraw tabılmadı.',
      resetFilters: 'Filtrlerdi tazalaw',
      toggleDesmos: 'Grafik kalkulyator',
      referenceSheet: 'Reference Sheet',
    },
    desmos: {
      title: 'Grafik kalkulyator hám SAT usılları',
      subtitle:
        'Digital SAT imtixanında Desmos grafik kalkulyatorı beriledi. Sol usıllardı usı jerde shınıǵıń yamasa tayar mısaldı bir basıwda ashıń.',
      presetsTitle: 'SAT ushın 6 tiykarǵı Desmos usılı',
      loadPreset: 'Kalkulyatorǵa júklew',
      clearGraph: 'Tazalaw',
      fallbackBanner: 'Desmos júklenbedi, sonıń ushın ishki grafik kalkulyator ashıldı.',
      tipsHeader: 'Qalay qollanıladı:',
      referenceButton: 'SAT Reference Sheet',
    },
    glossary: {
      title: 'SAT Math Terminler Banki',
      subtitle: 'Inglisshe SAT matematika terminleriniń Qaraqalpaqsha, Ózbekshe hám Russha awdarması, formulası hám tez yadlaw shınıǵıwları.',
      browseTab: 'Terminler dizimi',
      flashcardsTab: 'Flashcards',
      quizTab: 'Mini-Quiz',
      searchPlaceholder: 'Termin qıdırıw (mısalı: slope, intercept, vertex)...',
      formula: 'Formula',
      satExample: 'SAT mısalı',
      flipCard: 'Awdarıw',
      nextCard: 'Keyingi',
      prevCard: 'Aldıńǵı',
      quizPrompt: 'Bul inglisshe SAT termininiń durıs awdarmasın tabıń:',
      quizScore: 'Nátiyje',
      nextQuiz: 'Keyingi soraw',
      restartQuiz: 'Qaytadan baslaw',
      noResults: 'Qıdırıw boyınsha termin tabılmadı.',
    },
    errors: {
      title: 'Qáteler Dápteri (Error Log)',
      subtitle: 'Mock hám shınıǵıwlarda qáte islengen sorawlardı taldań, sebebin belgileń hám tolıq ózlestirgenshe qaytalań.',
      activeOnly: 'Aktiv qáteler',
      masteredOnly: 'Ózlestirilgen',
      allEntries: 'Barlıǵı',
      drillMistakes: 'Qátelerdi qaytadan islew',
      markMastered: 'Ózlestirdim',
      reopenError: 'Qaytadan aktivlew',
      deleteEntry: 'Óshiriw',
      reasonLabel: 'Qáte sebebi',
      notePlaceholder: 'Ózińiz ushın esletpe jazıń (mısalı: negativ belgini umıttım)...',
      saveNote: 'Saqlaw',
      emptyState: 'Qáteler dápteri házirshe bos',
      emptyHint: 'Shınıǵıw yamasa Mock testte qáte islengen sorawlar bul jerge avtomat túsedi.',
      reasons: {
        formula: 'Formulanı umıttım',
        misread: 'Sorawdı qáte oqıdım (inglisshe termin)',
        desmos: 'Desmos quralın qollanbadım',
        careless: 'Esaplawda itibarlı bolmadım',
        concept: 'Tiykarǵı tema túsiniwsiz',
      },
    },
    tutor: {
      title: 'KAASat AI Ustaz',
      subtitle: 'Sorawdı qaraqalpaqsha qádem-qádem túsindiredi',
      explainNow: 'Tolıq túsindirme alıw',
      thinking: 'AI Ustaz sheshimdi tayarlap atır...',
      followUpPlaceholder: 'Qosımsha sorawıńızdı jazıń (mısalı: nege 2-qádemde bólindi?)...',
      send: 'Jiberiw',
      close: 'Jabıw',
      errorFallback: 'AI Ustaz benen baylanısta qátelik júz berdi. Qaytadan urınıp kóriń.',
      answer: 'Juwap',
      check: 'AI qátelesiwi múmkin. Tekserilgen sheshim soraw astında turadı.',
    },
    admin: {
      title: 'Muǵallim / Admin Paneli',
      subtitle: 'Firestore bultlı bazasına jańa SAT Math sorawların, Mock testlerdi hám terminlerdi qosıń.',
      accessDenied: 'Bul bólim tek muǵallimler (Admin) ushın',
      accessDeniedHint: 'Admin huqıqı bar Google akkauntı menen kiriń.',
      tabQuestion: 'Jańa soraw qosıw',
      tabGlossary: 'Jańa termin qosıw',
      tabTests: 'Baza hám Seed',
      seedCloudBtn: 'Dáslepki SAT bazasın Firestoreǵa júklew',
      seedCloudDone: 'Dáslepki SAT bazası bultqa tabıslı júklendi!',
      saveQuestion: 'Sorawdı bultqa saqlaw',
      saveTerm: 'Termindi bultqa saqlaw',
      saveTest: 'Jańa Mock Test jaratıw',
      savedSuccess: 'Bultlı bazaǵa tabıslı saqlandı!',
      katexPreview: 'KaTeX canlı kórinisi',
      cloudStats: 'Baza statistikası',
    },
    reference: {
      title: 'SAT Math Reference Sheet',
      subtitle: 'Digital SAT imtixanında kóriwge bolatuǵın formulalar',
      close: 'Jabıw',
      notesTitle: 'Qosımsha qádeler:',
      notes: [
        'A full circle measures 360°.',
        'In radians, a full circle is 2π.',
        'The angles of any triangle add up to 180°.',
      ],
    },
  },

  uz: {
    shell: {
      slogan: 'Koʻr. Tahlil qil. Aniqla.',
      groupCore: 'KAASat · SAT Math',
      groupTools: 'Vositalar va Tahlil',
      groupEcosystem: 'MathKAA Platformasi',
      searchPlaceholder: 'Savol, atama yoki Desmos qidirish...',
      searchEmpty: 'Natija topilmadi',
      searchQuestions: 'SAT Savollari',
      searchTerms: 'Atamalar',
      searchDesmos: 'Desmos usullari',
      backToMathKaa: 'Asosiy MathKAA',
      themeDark: 'Tungi rejim',
      themeLight: 'Kunduzgi rejim',
      navSubs: {
        dashboard: 'Statistika va maqsad',
        plan: 'Diagnostika va 4 hafta',
        mock: '2 modul · 200–800 ball',
        practice: '4 SAT yoʻnalish · 170+ savol',
        desmos: 'Desmos uchun 6 usul',
        glossary: '50 atama · EN/KAA/UZ/RU',
        errors: 'Xatolarni tahlil qilish',
        admin: 'Test va baza boshqaruvi',
      },
    },
    nav: {
      dashboard: 'Bosh sahifa',
      plan: 'Shaxsiy reja',
      mock: 'Mock test',
      practice: 'Tayyorlanish',
      desmos: 'Grafik kalkulyator',
      glossary: 'Atamalar banki',
      errors: 'Xatolar daftari',
      admin: 'Admin panel',
    },
    auth: {
      signIn: 'Google orqali kirish',
      signOut: 'Chiqish',
      guestMode: 'Mehmon rejimi',
      signedInAs: 'Hisob',
      cloudSynced: 'Bulut bilan sinxronlangan',
      signInToSave: 'Natijalarni bulutda saqlash uchun kiring',
      adminRole: 'Oʻqituvchi / Admin',
      studentRole: 'Oʻquvchi',
    },
    domains: {
      algebra: 'Algebra',
      advanced_math: 'Advanced Math',
      problem_solving: 'Problem-Solving & Data',
      geometry_trig: 'Geometry & Trigonometry',
    },
    difficulty: {
      all: 'Barchasi',
      easy: 'Oson',
      medium: 'Oʻrtacha',
      hard: 'Qiyin',
    },
    dashboard: {
      heading: 'KAASat — Digital SAT Math',
      subheading:
        'Digital SAT formatidagi adaptiv testlar, grafik kalkulyator, atamalar banki va xatolar daftari bilan SAT Math imtihoniga tayyorlaning.',
      startMockCta: 'Mock testni boshlash',
      practiceCta: 'Mavzu boʻyicha mashq',
      latestScore: 'Soʻnggi Mock balli',
      targetScore: 'Maqsadli ball',
      mockTaken: 'Topshirilgan Mocklar',
      activeErrors: 'Faol xatolar',
      glossaryCount: 'SAT atamalari',
      domainMastery: '4 SAT yoʻnalishi boʻyicha oʻzlashtirish',
      scoreHistory: 'Mock ballari dinamikasi',
      noMocksYet: 'Hozircha Mock Exam topshirilmagan',
      noMocksHint: 'Birinchi adaptiv testni topshirib, 200–800 shkalada taxminiy darajangizni biling.',
      recentAttempts: 'Soʻnggi imtihon natijalari',
      quickLaunch: 'Tezkor boʻlimlar',
      upperTrack: 'Module 2 · Upper (Hard)',
      lowerTrack: 'Module 2 · Lower (Easy)',
      studyTipTitle: 'Digital SAT Strategiyasi',
      studyTipBody:
        '1-modulda shoshilmay, toʻgʻri ishlang: bu testlarda kamida 64% toʻgʻri javob 2-modulning qiyin (Hard) yoʻnalishini va yuqori ball imkoniyatini ochadi. Haqiqiy imtihonning chegarasi eʼlon qilinmagan.',
    },
    mock: {
      title: 'Adaptiv Mock testlar',
      subtitle:
        'Har bir test Digital SAT formatida tuzilgan: 2 adaptiv modul, taymer, grafik kalkulyator va formulalar sahifasi. 4-test haqiqiy imtihondek toʻliq hajmli (har modulda 22 savol), 1–3-testlar qisqaroq.',
      startExam: 'Testni boshlash',
      module1Desc: '1-modul: Aralash qiyinlikdagi routing savollar',
      adaptiveDesc: '2-modul: Natijaga qarab Upper (Hard) yoki Lower (Easy)',
      bluebookNotice: 'KAASat testlari MathKAA uchun tuzilgan, ular rasmiy SAT testlari emas. SAT — College Board tashkilotining savdo belgisi; College Board bu platformada ishtirok etmaydi va uni maʼqullamagan.',
      questionsCount: 'savol / modul',
      minutesPerMod: 'daq / modul',
      previousScore: 'Soʻnggi natija',
      viewReport: 'Hisobotni koʻrish',
      retake: 'Qaytadan topshirish',
      scoreReportTitle: 'Mock test natijasi',
      scaledMathScore: 'SAT Math boʻyicha taxminiy ball (200–800)',
      estimateNote: 'Bu ball taxminiy hisoblangan. Haqiqiy SAT balli savollarning qiyinligiga bogʻliq va uning hisoblash jadvali eʼlon qilinmaydi.',
      module1Result: '1-modul (Routing)',
      module2Result: '2-modul (Adaptiv)',
      adaptiveRouteLabel: 'Adaptiv yoʻnalish',
      saveMistakesToLog: 'Xatolarni daftarga saqlash',
      mistakesSaved: 'Xatolar daftariga saqlandi',
      reviewQuestions: 'Savollar va yechimlarni tahlil qilish',
      backToHub: 'Mock roʻyxatiga qaytish',
      yourAnswer: 'Sizning javobingiz',
      correctAnswer: 'Toʻgʻri javob',
      unanswered: 'Javob berilmagan',
      askAiTutor: 'AI Ustozdan soʻrash',
    },
    bluebook: {
      exitConfirm: 'Testdan chiqasizmi? Bu testdagi javoblar saqlanmaydi.',
      sectionTitleMod1: 'Section 2, Module 1: Math',
      sectionTitleMod2: 'Section 2, Module 2: Math',
      directions: 'Directions',
      directionsBody:
        'Solve each problem. You may use the calculator on every question. Assume that variables stand for real numbers and that figures are flat and drawn to scale unless the question says something else.',
      hide: 'Hide',
      show: 'Show',
      calculator: 'Calculator',
      reference: 'Reference',
      more: 'More',
      exitExam: 'Exit without saving',
      markForReview: 'Mark for Review',
      eliminator: 'ABC',
      questionOf: 'Question {current} of {total}',
      back: 'Back',
      next: 'Next',
      current: 'Current',
      answered: 'Answered',
      unanswered: 'Unanswered',
      forReview: 'For Review',
      goToReviewPage: 'Go to Review Page',
      checkYourWork: 'Check Your Work',
      checkYourWorkSub:
        'Look again at the questions you flagged or left blank, then continue. In the real exam the next module opens only when the time is over.',
      finishModule1: 'Continue to Module 2',
      submitExam: 'Finish & Score Exam',
      routingTitle: 'Module 1 Complete — Adaptive Routing',
      routingBody:
        'Your Module 1 result has set the difficulty of Module 2.',
      continueToMod2: 'Start Module 2',
      sprDirectionsTitle: 'How to enter your answer',
      sprRules: [
        'If several answers are correct, type just one of them.',
        'There is room for 5 characters, or 6 when the answer starts with a minus sign.',
        'Type a decimal when a fraction is too long for the space.',
        'Fill the space when a decimal is too long: cut it off or round it at the last place that fits.',
        'Write a mixed number such as 3 1/2 as 7/2 or 3.5.',
      ],
      answerPreview: 'Answer Preview:',
      sprPlaceholder: 'Javob kiriting (masalan: 7/2 yoki 3.5)',
    },
    plan: {
      title: 'Shaxsiy tayyorgarlik rejasi',
      subtitle: 'Qisqa diagnostika qaysi yoʻnalishda koʻproq mashq kerakligini koʻrsatadi. Reja shunga qarab tuziladi.',
      introSteps: [
        'Diagnostika: 16 savol, 4 yoʻnalishning har biridan 4 tadan. Vaqt cheklanmagan, taxminan 25 daqiqa ketadi.',
        'Bilmagan savolda «Bilmayman» ni bosing. Tasodifan topilgan javob rejani notoʻgʻri tuzadi.',
        'Keyin 4 haftalik reja ochiladi: haftasiga 4 kun, kuniga 4 savol. Xato koʻp yoʻnalishdan savol koʻproq beriladi.',
      ],
      start: 'Diagnostikani boshlash',
      resume: 'Diagnostikani davom ettirish',
      next: 'Keyingi savol',
      finish: 'Yakunlash va reja tuzish',
      dontKnow: 'Bilmayman',
      resultTitle: 'Diagnostika natijasi',
      focus: 'Koʻproq mashq kerak boʻlgan yoʻnalish:',
      allRight: 'Barcha javoblar toʻgʻri. Reja qiyin savollardan boshlanadi.',
      allEqual: 'Toʻrt yoʻnalishning natijasi bir xil, shuning uchun savollar teng boʻlinadi.',
      estimateNote: 'Har yoʻnalishdan faqat 4 ta savol berilgan, shuning uchun bu taxminiy natija. Reja har haftadan keyin javoblaringizga qarab toʻgʻrilanadi.',
      reviewMissed: 'Xatolarni qayta yechish',
      week: (n) => `${n}-hafta`,
      day: (n) => `${n}-kun`,
      weekLocked: 'oldingi hafta tugaganda ochiladi',
      correctOf: (right, total) => `${total} savoldan ${right} toʻgʻri`,
      open: 'Boshlash',
      repeat: 'Takrorlash',
      finalTitle: 'Yakuniy test',
      finalBody: '4 haftadan keyin toʻliq hajmli 4-testni topshiring. Uning savollari rejaga kiritilmagan.',
      finalStart: '4-testni boshlash',
      restart: 'Diagnostikani qayta topshirish',
      restartWarning: 'Hozirgi reja va uning natijalari oʻchiriladi.',
      restartConfirm: 'Oʻchirib, qaytadan boshlash',
      cancel: 'Bekor qilish',
      backToPlan: 'Rejaga qaytish',
      cardNew: 'Qisqa diagnostikadan oʻting, sizga 4 haftalik reja tuziladi.',
      cardNext: 'Keyingi mashq:',
      cardDone: '4 hafta tugadi. Endi 4-testni topshiring.',
    },
    practice: {
      title: 'SAT Math Tayyorlanish Bazasi',
      subtitle: 'Digital SAT imtihonining 4 yoʻnalishi boʻyicha mashq qiling, Desmos usullarini oʻrganing va AI Ustozdan yordam oling.',
      allDomains: 'Barcha yoʻnalishlar',
      allTypes: 'Barcha format',
      mcq: 'Variantli (A–D)',
      spr: 'Grid-in (SPR)',
      searchPlaceholder: 'Mavzu yoki savol boʻyicha qidirish...',
      checkAnswer: 'Javobni tekshirish',
      nextQuestion: 'Keyingi savol',
      prevQuestion: 'Oldingi savol',
      correct: 'Toʻgʻri javob!',
      incorrect: 'Notoʻgʻri javob — yechimni koʻring',
      stepExplanation: 'Qadam-baqadam yechim',
      desmosShortcut: 'Desmos bilan tez yechish',
      openInDesmos: 'Grafikda ochish',
      saveToErrorLog: 'Xatolar daftariga qoʻshish',
      savedInErrorLog: 'Daftarga qoʻshildi',
      askAiTutor: 'AI Ustoz tushuntirsin',
      emptyFilter: 'Ushbu filtr boʻyicha savol topilmadi.',
      resetFilters: 'Filtrlarni tozalash',
      toggleDesmos: 'Grafik kalkulyator',
      referenceSheet: 'Reference Sheet',
    },
    desmos: {
      title: 'Grafik kalkulyator va SAT usullari',
      subtitle:
        'Digital SAT imtihonida Desmos grafik kalkulyatori beriladi. Shu usullarni shu yerda mashq qiling yoki tayyor misolni bir bosishda oching.',
      presetsTitle: 'SAT uchun 6 asosiy Desmos usuli',
      loadPreset: 'Kalkulyatorga yuklash',
      clearGraph: 'Tozalash',
      fallbackBanner: 'Desmos yuklanmadi, shuning uchun ichki grafik kalkulyator ochildi.',
      tipsHeader: 'Qanday qoʻllaniladi:',
      referenceButton: 'SAT Reference Sheet',
    },
    glossary: {
      title: 'SAT Math Atamalar Banki',
      subtitle: 'Inglizcha SAT matematika atamalarining Qoraqalpoqcha, Oʻzbekcha va Ruscha tarjimasi, formulasi va mashqlari.',
      browseTab: 'Atamalar roʻyxati',
      flashcardsTab: 'Flashcards',
      quizTab: 'Mini-Quiz',
      searchPlaceholder: 'Atama qidirish (masalan: slope, intercept, vertex)...',
      formula: 'Formula',
      satExample: 'SAT misoli',
      flipCard: 'Aylantirish',
      nextCard: 'Keyingi',
      prevCard: 'Oldingi',
      quizPrompt: 'Ushbu inglizcha SAT atamasining toʻgʻri tarjimasini toping:',
      quizScore: 'Natija',
      nextQuiz: 'Keyingi savol',
      restartQuiz: 'Qaytadan boshlash',
      noResults: 'Qidiruv boʻyicha atama topilmadi.',
    },
    errors: {
      title: 'Xatolar Daftari (Error Log)',
      subtitle: 'Mock va mashqlarda xato qilingan savollarni tahlil qiling, sababini belgilang va toʻliq oʻzlashtirguncha takrorlang.',
      activeOnly: 'Faol xatolar',
      masteredOnly: 'Oʻzlashtirilgan',
      allEntries: 'Barchasi',
      drillMistakes: 'Xatolarni qayta ishlash',
      markMastered: 'Oʻzlashtirdim',
      reopenError: 'Qayta faollashtirish',
      deleteEntry: 'Oʻchirish',
      reasonLabel: 'Xato sababi',
      notePlaceholder: 'Oʻzingiz uchun eslatma yozing (masalan: manfiy ishorani unutdim)...',
      saveNote: 'Saqlash',
      emptyState: 'Xatolar daftari hozircha boʻsh',
      emptyHint: 'Mashq yoki Mock testda xato qilingan savollar bu yerga avtomatik tushadi.',
      reasons: {
        formula: 'Formulani unutdim',
        misread: 'Savolni notoʻgʻri oʻqidim (inglizcha atama)',
        desmos: 'Desmos vositasini qoʻllamadim',
        careless: 'Hisoblashda eʼtiborsizlik',
        concept: 'Asosiy mavzu tushunarsiz',
      },
    },
    tutor: {
      title: 'KAASat AI Ustoz',
      subtitle: 'Savolni oʻzbekcha qadam-baqadam tushuntiradi',
      explainNow: 'Toʻliq tushuntirish olish',
      thinking: 'AI Ustoz yechimni tayyorlamoqda...',
      followUpPlaceholder: 'Qoʻshimcha savolingizni yozing...',
      send: 'Yuborish',
      close: 'Yopish',
      errorFallback: 'AI Ustoz bilan aloqada xatolik yuz berdi. Qaytadan urinib koʻring.',
      answer: 'Javob',
      check: 'AI xato qilishi mumkin. Tekshirilgan yechim savol ostida turadi.',
    },
    admin: {
      title: 'Oʻqituvchi / Admin Paneli',
      subtitle: 'Firestore bulutli bazasiga yangi SAT Math savollari, Mock testlar va atamalarni qoʻshing.',
      accessDenied: 'Bu boʻlim faqat oʻqituvchilar (Admin) uchun',
      accessDeniedHint: 'Admin huquqiga ega Google hisobi bilan kiring.',
      tabQuestion: 'Yangi savol qoʻshish',
      tabGlossary: 'Yangi atama qoʻshish',
      tabTests: 'Baza va Seed',
      seedCloudBtn: 'Boshlangʻich SAT bazasini Firestorega yuklash',
      seedCloudDone: 'Boshlangʻich SAT bazasi bulutga muvaffaqiyatli yuklandi!',
      saveQuestion: 'Savolni bulutga saqlash',
      saveTerm: 'Atamani bulutga saqlash',
      saveTest: 'Yangi Mock Test yaratish',
      savedSuccess: 'Bulutli bazaga muvaffaqiyatli saqlandi!',
      katexPreview: 'KaTeX jonli koʻrinishi',
      cloudStats: 'Baza statistikasi',
    },
    reference: {
      title: 'SAT Math Reference Sheet',
      subtitle: 'Digital SAT imtihonida koʻrish mumkin boʻlgan formulalar',
      close: 'Yopish',
      notesTitle: 'Qoʻshimcha qoidalar:',
      notes: [
        'A full circle measures 360°.',
        'In radians, a full circle is 2π.',
        'The angles of any triangle add up to 180°.',
      ],
    },
  },

  ru: {
    shell: {
      slogan: 'Смотри. Анализируй. Открывай.',
      groupCore: 'KAASat · SAT Math',
      groupTools: 'Инструменты и Анализ',
      groupEcosystem: 'Платформа MathKAA',
      searchPlaceholder: 'Поиск вопросов, терминов, Desmos...',
      searchEmpty: 'Ничего не найдено',
      searchQuestions: 'Вопросы SAT',
      searchTerms: 'Термины',
      searchDesmos: 'Приёмы Desmos',
      backToMathKaa: 'Главная MathKAA',
      themeDark: 'Тёмная тема',
      themeLight: 'Светлая тема',
      navSubs: {
        dashboard: 'Статистика и цель',
        plan: 'Диагностика и 4 недели',
        mock: '2 модуля · 200–800 баллов',
        practice: '4 раздела SAT · 170+ задач',
        desmos: '6 приёмов для Desmos',
        glossary: '50 терминов · EN/KAA/UZ/RU',
        errors: 'Разбор ошибок',
        admin: 'Управление базой',
      },
    },
    nav: {
      dashboard: 'Главная',
      plan: 'Личный план',
      mock: 'Mock test',
      practice: 'Практика',
      desmos: 'Графический калькулятор',
      glossary: 'Банк терминов',
      errors: 'Работа над ошибками',
      admin: 'Админ панель',
    },
    auth: {
      signIn: 'Войти через Google',
      signOut: 'Выйти',
      guestMode: 'Гостевой режим',
      signedInAs: 'Аккаунт',
      cloudSynced: 'Синхронизировано с облаком',
      signInToSave: 'Войдите, чтобы сохранять прогресс в облаке',
      adminRole: 'Преподаватель / Админ',
      studentRole: 'Ученик',
    },
    domains: {
      algebra: 'Algebra',
      advanced_math: 'Advanced Math',
      problem_solving: 'Problem-Solving & Data',
      geometry_trig: 'Geometry & Trigonometry',
    },
    difficulty: {
      all: 'Все',
      easy: 'Лёгкий',
      medium: 'Средний',
      hard: 'Сложный',
    },
    dashboard: {
      heading: 'KAASat — Digital SAT Math',
      subheading:
        'Готовьтесь к SAT Math с адаптивными тестами в формате Digital SAT, графическим калькулятором, банком терминов и журналом ошибок.',
      startMockCta: 'Начать пробный тест',
      practiceCta: 'Тренировка по темам',
      latestScore: 'Последний Mock балл',
      targetScore: 'Целевой балл',
      mockTaken: 'Пройдено Mock-тестов',
      activeErrors: 'Активные ошибки',
      glossaryCount: 'Термины SAT',
      domainMastery: 'Освоение 4 разделов SAT Math',
      scoreHistory: 'Динамика баллов Mock',
      noMocksYet: 'Пробные экзамены ещё не пройдены',
      noMocksHint: 'Пройдите первый адаптивный тест, чтобы оценить свой уровень по шкале 200–800.',
      recentAttempts: 'Последние результаты экзаменов',
      quickLaunch: 'Быстрый переход',
      upperTrack: 'Module 2 · Upper (Hard)',
      lowerTrack: 'Module 2 · Lower (Easy)',
      studyTipTitle: 'Стратегия Digital SAT',
      studyTipBody:
        'В 1-м модуле не спешите: в этих тестах не менее 64% верных ответов открывают сложный 2-й модуль (Hard) и более высокий балл. Порог настоящего экзамена не публикуется.',
    },
    mock: {
      title: 'Адаптивные пробные тесты',
      subtitle:
        'Каждый тест составлен в формате Digital SAT: 2 адаптивных модуля, таймер, графический калькулятор и лист формул. Тест 4 полноразмерный, как настоящий экзамен (22 вопроса в модуле), тесты 1–3 короче.',
      startExam: 'Начать тест',
      module1Desc: 'Модуль 1: Смешанная сложность (маршрутизация)',
      adaptiveDesc: 'Модуль 2: Автоматический выбор Upper (Hard) или Lower (Easy)',
      bluebookNotice: 'Тесты KAASat составлены для MathKAA и не являются официальными тестами SAT. SAT — товарный знак College Board; College Board не участвует в этой платформе и не одобряла её.',
      questionsCount: 'вопросов / модуль',
      minutesPerMod: 'мин / модуль',
      previousScore: 'Последний результат',
      viewReport: 'Открыть отчёт',
      retake: 'Пройти заново',
      scoreReportTitle: 'Отчёт о пробном тесте',
      scaledMathScore: 'Примерный балл SAT Math (200–800)',
      estimateNote: 'Балл рассчитан приблизительно. Настоящий балл SAT зависит от сложности вопросов, а таблица пересчёта не публикуется.',
      module1Result: 'Модуль 1 (Routing)',
      module2Result: 'Модуль 2 (Adaptive)',
      adaptiveRouteLabel: 'Адаптивный трек',
      saveMistakesToLog: 'Сохранить ошибки в журнал',
      mistakesSaved: 'Ошибки сохранены в журнал',
      reviewQuestions: 'Разбор вопросов и решений',
      backToHub: 'К списку экзаменов',
      yourAnswer: 'Ваш ответ',
      correctAnswer: 'Верный ответ',
      unanswered: 'Без ответа',
      askAiTutor: 'Спросить AI-репетитора',
    },
    bluebook: {
      exitConfirm: 'Выйти из теста? Ответы этого теста не сохранятся.',
      sectionTitleMod1: 'Section 2, Module 1: Math',
      sectionTitleMod2: 'Section 2, Module 2: Math',
      directions: 'Directions',
      directionsBody:
        'Solve each problem. You may use the calculator on every question. Assume that variables stand for real numbers and that figures are flat and drawn to scale unless the question says something else.',
      hide: 'Hide',
      show: 'Show',
      calculator: 'Calculator',
      reference: 'Reference',
      more: 'More',
      exitExam: 'Exit without saving',
      markForReview: 'Mark for Review',
      eliminator: 'ABC',
      questionOf: 'Question {current} of {total}',
      back: 'Back',
      next: 'Next',
      current: 'Current',
      answered: 'Answered',
      unanswered: 'Unanswered',
      forReview: 'For Review',
      goToReviewPage: 'Go to Review Page',
      checkYourWork: 'Check Your Work',
      checkYourWorkSub:
        'Look again at the questions you flagged or left blank, then continue. In the real exam the next module opens only when the time is over.',
      finishModule1: 'Continue to Module 2',
      submitExam: 'Finish & Score Exam',
      routingTitle: 'Module 1 Complete — Adaptive Routing',
      routingBody:
        'Your Module 1 result has set the difficulty of Module 2.',
      continueToMod2: 'Start Module 2',
      sprDirectionsTitle: 'How to enter your answer',
      sprRules: [
        'If several answers are correct, type just one of them.',
        'There is room for 5 characters, or 6 when the answer starts with a minus sign.',
        'Type a decimal when a fraction is too long for the space.',
        'Fill the space when a decimal is too long: cut it off or round it at the last place that fits.',
        'Write a mixed number such as 3 1/2 as 7/2 or 3.5.',
      ],
      answerPreview: 'Answer Preview:',
      sprPlaceholder: 'Введите ответ (напр. 7/2 или 3.5)',
    },
    plan: {
      title: 'Личный план подготовки',
      subtitle: 'Короткая диагностика покажет, в каком разделе нужно больше практики. По ней составляется план.',
      introSteps: [
        'Диагностика: 16 вопросов, по 4 из каждого раздела. Время не ограничено, обычно хватает около 25 минут.',
        'Если не знаете ответа, нажмите «Не знаю». Угаданный ответ исказит план.',
        'Затем откроется план на 4 недели: 4 дня в неделю, по 4 вопроса в день. Чем больше ошибок в разделе, тем больше из него вопросов.',
      ],
      start: 'Начать диагностику',
      resume: 'Продолжить диагностику',
      next: 'Следующий вопрос',
      finish: 'Завершить и составить план',
      dontKnow: 'Не знаю',
      resultTitle: 'Результат диагностики',
      focus: 'Больше практики нужно в разделе:',
      allRight: 'Все ответы верны. План начнётся со сложных вопросов.',
      allEqual: 'Результат во всех четырёх разделах одинаковый, поэтому вопросы распределены поровну.',
      estimateNote: 'В каждом разделе было всего 4 вопроса, поэтому это примерная оценка. После каждой недели план уточняется по вашим ответам.',
      reviewMissed: 'Решить ошибки ещё раз',
      week: (n) => `Неделя ${n}`,
      day: (n) => `День ${n}`,
      weekLocked: 'откроется после предыдущей недели',
      correctOf: (right, total) => `верно ${right} из ${total}`,
      open: 'Начать',
      repeat: 'Повторить',
      finalTitle: 'Итоговый тест',
      finalBody: 'После 4 недель пройдите полноразмерный тест 4. Его вопросов в плане нет.',
      finalStart: 'Начать тест 4',
      restart: 'Пройти диагностику заново',
      restartWarning: 'Текущий план и его результаты будут удалены.',
      restartConfirm: 'Удалить и начать заново',
      cancel: 'Отмена',
      backToPlan: 'Вернуться к плану',
      cardNew: 'Пройдите короткую диагностику и получите план на 4 недели.',
      cardNext: 'Следующее занятие:',
      cardDone: '4 недели пройдены. Теперь пройдите тест 4.',
    },
    practice: {
      title: 'База заданий SAT Math',
      subtitle: 'Тренируйтесь по 4 разделам Digital SAT, осваивайте приёмы Desmos и задавайте вопросы AI-репетитору.',
      allDomains: 'Все разделы',
      allTypes: 'Все форматы',
      mcq: 'Тест (A–D)',
      spr: 'Ввод ответа (SPR)',
      searchPlaceholder: 'Поиск по теме или условию...',
      checkAnswer: 'Проверить ответ',
      nextQuestion: 'Следующий вопрос',
      prevQuestion: 'Предыдущий вопрос',
      correct: 'Верный ответ!',
      incorrect: 'Ошибка — посмотрите разбор',
      stepExplanation: 'Пошаговое решение',
      desmosShortcut: 'Быстрое решение в Desmos',
      openInDesmos: 'Открыть на графике',
      saveToErrorLog: 'Добавить в журнал ошибок',
      savedInErrorLog: 'Добавлено в ошибки',
      askAiTutor: 'Объяснение AI-репетитора',
      emptyFilter: 'По этому фильтру задания не найдены.',
      resetFilters: 'Сбросить фильтры',
      toggleDesmos: 'Графический калькулятор',
      referenceSheet: 'Reference Sheet',
    },
    desmos: {
      title: 'Графический калькулятор и приёмы для SAT',
      subtitle:
        'На экзамене Digital SAT доступен графический калькулятор Desmos. Отработайте его приёмы здесь или откройте готовый пример одним нажатием.',
      presetsTitle: '6 ключевых приёмов Desmos для SAT',
      loadPreset: 'Загрузить в калькулятор',
      clearGraph: 'Очистить',
      fallbackBanner: 'Desmos не загрузился, поэтому открыт встроенный калькулятор.',
      tipsHeader: 'Как применять:',
      referenceButton: 'SAT Reference Sheet',
    },
    glossary: {
      title: 'Банк терминов SAT Math',
      subtitle: 'Английские математические термины SAT с переводом на каракалпакский, узбекский и русский, формулами и тренажёрами.',
      browseTab: 'Список терминов',
      flashcardsTab: 'Карточки',
      quizTab: 'Мини-квиз',
      searchPlaceholder: 'Поиск термина (напр.: slope, intercept, vertex)...',
      formula: 'Формула',
      satExample: 'Пример из SAT',
      flipCard: 'Перевернуть',
      nextCard: 'Далее',
      prevCard: 'Назад',
      quizPrompt: 'Выберите верный перевод английского термина SAT:',
      quizScore: 'Счёт',
      nextQuiz: 'Следующий вопрос',
      restartQuiz: 'Начать заново',
      noResults: 'Термины по запросу не найдены.',
    },
    errors: {
      title: 'Журнал ошибок (Error Log)',
      subtitle: 'Анализируйте ошибки из Mock и практики, отмечайте причину и повторяйте задания до полного усвоения.',
      activeOnly: 'Активные',
      masteredOnly: 'Освоенные',
      allEntries: 'Все',
      drillMistakes: 'Прорешать ошибки',
      markMastered: 'Освоено',
      reopenError: 'Вернуть в работу',
      deleteEntry: 'Удалить',
      reasonLabel: 'Причина ошибки',
      notePlaceholder: 'Заметка для себя (напр.: забыл поменять знак)...',
      saveNote: 'Сохранить',
      emptyState: 'Журнал ошибок пока пуст',
      emptyHint: 'Ошибки из практики и пробных тестов автоматически появятся здесь.',
      reasons: {
        formula: 'Забыл формулу',
        misread: 'Неверно понял условие (английский термин)',
        desmos: 'Не использовал Desmos',
        careless: 'Вычислительная невнимательность',
        concept: 'Пробел в базовой теме',
      },
    },
    tutor: {
      title: 'KAASat AI-Репетитор',
      subtitle: 'Пошаговый разбор задания на русском языке',
      explainNow: 'Получить подробный разбор',
      thinking: 'AI-репетитор готовит решение...',
      followUpPlaceholder: 'Задайте уточняющий вопрос...',
      send: 'Отправить',
      close: 'Закрыть',
      errorFallback: 'Не удалось связаться с AI-репетитором. Попробуйте ещё раз.',
      answer: 'Ответ',
      check: 'AI может ошибаться. Проверенное решение находится под вопросом.',
    },
    admin: {
      title: 'Панель преподавателя / Админ',
      subtitle: 'Добавляйте новые задания SAT Math, пробные тесты и термины в облачную базу Firestore.',
      accessDenied: 'Раздел доступен только преподавателям (Admin)',
      accessDeniedHint: 'Войдите через Google-аккаунт с правами администратора.',
      tabQuestion: 'Добавить задание',
      tabGlossary: 'Добавить термин',
      tabTests: 'База и Seed',
      seedCloudBtn: 'Загрузить стартовую базу SAT в Firestore',
      seedCloudDone: 'Стартовая база SAT успешно загружена в облако!',
      saveQuestion: 'Сохранить задание в облако',
      saveTerm: 'Сохранить термин в облако',
      saveTest: 'Создать новый Mock-тест',
      savedSuccess: 'Успешно сохранено в облачную базу!',
      katexPreview: 'Предпросмотр KaTeX',
      cloudStats: 'Статистика базы',
    },
    reference: {
      title: 'SAT Math Reference Sheet',
      subtitle: 'Формулы, которые можно смотреть на экзамене Digital SAT',
      close: 'Закрыть',
      notesTitle: 'Дополнительные факты:',
      notes: [
        'A full circle measures 360°.',
        'In radians, a full circle is 2π.',
        'The angles of any triangle add up to 180°.',
      ],
    },
  },
};

export function getExplanationByLang(
  q: { explanationKaa: string; explanationUz: string; explanationRu: string },
  lang: LangCode
): string {
  if (lang === 'uz') return q.explanationUz || q.explanationKaa;
  if (lang === 'ru') return q.explanationRu || q.explanationKaa;
  return q.explanationKaa;
}

export function getDesmosTipByLang(
  q: { desmosTipKaa: string; desmosTipUz: string; desmosTipRu: string },
  lang: LangCode
): string {
  if (lang === 'uz') return q.desmosTipUz || q.desmosTipKaa;
  if (lang === 'ru') return q.desmosTipRu || q.desmosTipKaa;
  return q.desmosTipKaa;
}

export function getTermTranslation(
  term: { translationKaa: string; translationUz: string; translationRu: string },
  lang: LangCode
): string {
  if (lang === 'uz') return term.translationUz;
  if (lang === 'ru') return term.translationRu;
  return term.translationKaa;
}

export function getTermDefinition(
  term: { definitionKaa: string; definitionUz: string; definitionRu: string },
  lang: LangCode
): string {
  if (lang === 'uz') return term.definitionUz;
  if (lang === 'ru') return term.definitionRu;
  return term.definitionKaa;
}
