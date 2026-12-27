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
      searchDesmos: 'Desmos Layfxakları',
      backToMathKaa: 'Tiykarǵı MathKAA',
      themeDark: 'Qarańǵı rejim',
      themeLight: 'Jarıq rejim',
      navSubs: {
        dashboard: 'Statistika hám maqset',
        mock: '2 modul · 200–800 ball',
        practice: '4 SAT baǵdarı · 105+ soraw',
        desmos: 'Grafik kalkulyator + 6 usıl',
        glossary: '50 termin · EN/KAA/UZ/RU',
        errors: 'Qátelerdi taldaw',
        admin: 'Test hám baza basqarıwı',
      },
    },
    nav: {
      dashboard: 'Bas bet',
      mock: 'Bluebook Mock',
      practice: 'Tayarlanıw',
      desmos: 'Desmos Studio',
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
        'Real Bluebook adaptiv mock imtixanları, Desmos grafik ortalıǵı, terminler banki hám qáteler analitikası arqalı 800 ballǵa tayarlanıń.',
      startMockCta: 'Bluebook Mock baslaw',
      practiceCta: 'Tema boyınsha shınıǵıw',
      latestScore: 'Sońǵı Mock ballı',
      targetScore: 'Maqsetli ball',
      mockTaken: 'Tapsırılǵan Mocklar',
      activeErrors: 'Aktiv qáteler',
      glossaryCount: 'SAT terminleri',
      domainMastery: '4 SAT baǵdarı boyınsha ózlestiriw',
      scoreHistory: 'Mock balları dinamikası',
      noMocksYet: 'Házirshe Mock Exam tapsırılmaǵan',
      noMocksHint: 'Birinshi Bluebook adaptiv imtixanın tapsırıp, 200–800 skala boyınsha dárejeńizdi anıqlań.',
      recentAttempts: 'Sońǵı imtixan nátiyjeleri',
      quickLaunch: 'Tez ótiw bólimleri',
      upperTrack: 'Module 2 · Upper (Hard)',
      lowerTrack: 'Module 2 · Lower (Easy)',
      studyTipTitle: 'Digital SAT Strategiyası',
      studyTipBody:
        '1-modulda keminde 65% durıs juwap jıynań — sonda 2-modul Upper (Hard) baǵdarına ótip, 800 ballǵa shekem alıw múmkinshiligi ashıladı.',
    },
    mock: {
      title: 'Bluebook Adaptiv Mock Imtixanları',
      subtitle:
        'Hárbir imtixan rásmiy College Board Bluebook interfeysinde ótedi: 2 adaptiv modul, jasırılatuǵın taymer, Desmos kalkulyatorı, Reference Sheet hám 200–800 ball esaplaw.',
      startExam: 'Bluebook rejiminde baslaw',
      module1Desc: '1-modul: Aralas qıyınlıqtaǵı routing sorawlar',
      adaptiveDesc: '2-modul: Nátiyjege qaray Upper (Hard) yamasa Lower (Easy)',
      bluebookNotice: 'Imtixan baslanǵanda ekran tolıq rásmiy Bluebook interfeysine ótedi.',
      questionsCount: 'soraw / modul',
      minutesPerMod: 'min / modul',
      previousScore: 'Sońǵı nátiyje',
      viewReport: 'Esabattı kóriw',
      retake: 'Qaytadan tapsırıw',
      scoreReportTitle: 'Bluebook Mock Nátiyje Esabatı',
      scaledMathScore: 'SAT Math Ballı (200–800)',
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
      sectionTitleMod1: 'Section 2, Module 1: Math',
      sectionTitleMod2: 'Section 2, Module 2: Math',
      directions: 'Directions',
      directionsBody:
        'The questions in this section address a number of important math skills. Use of a calculator is permitted for all questions. Unless otherwise indicated, all variables and expressions represent real numbers, figures are drawn to scale, and all figures lie in a plane.',
      hide: 'Hide',
      show: 'Show',
      calculator: 'Calculator',
      reference: 'Reference',
      more: 'More',
      exitExam: 'Save & Exit Exam',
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
        'On test day, you won’t be able to move on to the next module until time expires. For this practice exam, review any flagged or unanswered questions, then continue.',
      finishModule1: 'Continue to Module 2',
      submitExam: 'Finish & Score Exam',
      routingTitle: 'Module 1 Complete — Adaptive Routing',
      routingBody:
        'Based on your Module 1 performance, Bluebook has routed your Module 2 difficulty track.',
      continueToMod2: 'Start Module 2',
      sprDirectionsTitle: 'Student-Produced Response Directions',
      sprRules: [
        'If you find more than one correct answer, enter only one answer.',
        'You can enter up to 5 characters for a positive answer and up to 6 characters (including the negative sign) for a negative answer.',
        'If your answer is a fraction that does not fit in the provided space, enter the decimal equivalent.',
        'If your answer is a decimal that does not fit in the provided space, enter it by truncating or rounding at the fourth digit.',
        'If your answer is a mixed number (such as 3 1/2), enter it as an improper fraction (7/2) or its decimal equivalent (3.5).',
      ],
      answerPreview: 'Answer Preview:',
      sprPlaceholder: 'Enter answer (e.g. 7/2 or 3.5)',
    },
    practice: {
      title: 'SAT Math Tayarlanıw Bazası',
      subtitle: '4 rásmiy Digital SAT baǵdarı boyınsha tema-tema shınıǵıń, Desmos usılların úyreniń hám AI Ustazdan járdem alıń.',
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
      openInDesmos: 'Desmosta ashıw',
      saveToErrorLog: 'Qáteler dápterine qosıw',
      savedInErrorLog: 'Dápterge qosıldı',
      askAiTutor: 'AI Ustaz túsindirsin',
      emptyFilter: 'Bul filtr boyınsha soraw tabılmadı.',
      resetFilters: 'Filtrlerdi tazalaw',
      toggleDesmos: 'Desmos kalkulyatorı',
      referenceSheet: 'Reference Sheet',
    },
    desmos: {
      title: 'Desmos Ortalıǵı hám SAT Layfxakları',
      subtitle:
        'Digital SAT imtixanındaǵı rásmiy Desmos grafik kalkulyatorında erkin shınıǵıń yamasa tómendegi tayar SAT usılların bir basıwda júkleń.',
      presetsTitle: 'SAT ushın 6 tiykarǵı Desmos layfxakı',
      loadPreset: 'Kalkulyatorǵa júklew',
      clearGraph: 'Tazalaw',
      fallbackBanner: 'Ishki grafik kalkulyator rejimi aktiv (Desmos API júklenbegen jaǵdayda).',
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
      emptyHint: 'Practice yamasa Bluebook Mock rejiminde qáte islengen sorawlar bul jerge avtomat túsedi.',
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
      subtitle: 'Sorawdı Qaraqalpaqsha qádem-qádem hám Desmos usılı menen túsindiredi',
      explainNow: 'Tolıq túsindirme alıw',
      thinking: 'AI Ustaz sheshimdi tayarlap atır...',
      followUpPlaceholder: 'Qosımsha sorawıńızdı jazıń (mısalı: nege 2-qádemde bólindi?)...',
      send: 'Jiberiw',
      close: 'Jabıw',
      errorFallback: 'AI Ustaz benen baylanısta qátelik júz berdi. Qaytadan urınıp kóriń.',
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
      subtitle: 'Rásmiy College Board Digital SAT imtixanında beriletuǵın formulalar',
      close: 'Jabıw',
      notesTitle: 'Qosımsha qádeler:',
      notes: [
        'The number of degrees of arc in a circle is 360.',
        'The number of radians of arc in a circle is 2π.',
        'The sum of the measures in degrees of the angles of a triangle is 180.',
      ],
    },
  },

  uz: {
    shell: {
      slogan: 'Koʻr. Tahlil qil. Aniqlа.',
      groupCore: 'KAASat · SAT Math',
      groupTools: 'Vositalar va Tahlil',
      groupEcosystem: 'MathKAA Platformasi',
      searchPlaceholder: 'Savol, atama yoki Desmos qidirish...',
      searchEmpty: 'Natija topilmadi',
      searchQuestions: 'SAT Savollari',
      searchTerms: 'Atamalar',
      searchDesmos: 'Desmos Layfxaklari',
      backToMathKaa: 'Asosiy MathKAA',
      themeDark: 'Tungi rejim',
      themeLight: 'Kunduzgi rejim',
      navSubs: {
        dashboard: 'Statistika va maqsad',
        mock: '2 modul · 200–800 ball',
        practice: '4 SAT yoʻnalish · 105+ savol',
        desmos: 'Grafik kalkulyator + 6 usul',
        glossary: '50 atama · EN/KAA/UZ/RU',
        errors: 'Xatolarni tahlil qilish',
        admin: 'Test va baza boshqaruvi',
      },
    },
    nav: {
      dashboard: 'Bosh sahifa',
      mock: 'Bluebook Mock',
      practice: 'Tayyorlanish',
      desmos: 'Desmos Studio',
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
        'Haqiqiy Bluebook adaptiv mock imtihonlari, Desmos grafik muhiti, atamalar banki va xatolar tahlili orqali 800 ballga tayyorlaning.',
      startMockCta: 'Bluebook Mock boshlash',
      practiceCta: 'Mavzu boʻyicha mashq',
      latestScore: 'Soʻnggi Mock balli',
      targetScore: 'Maqsadli ball',
      mockTaken: 'Topshirilgan Mocklar',
      activeErrors: 'Faol xatolar',
      glossaryCount: 'SAT atamalari',
      domainMastery: '4 SAT yoʻnalishi boʻyicha oʻzlashtirish',
      scoreHistory: 'Mock ballari dinamikasi',
      noMocksYet: 'Hozircha Mock Exam topshirilmagan',
      noMocksHint: 'Birinchi Bluebook adaptiv imtihonini topshirib, 200–800 shkalada darajangizni aniqlang.',
      recentAttempts: 'Soʻnggi imtihon natijalari',
      quickLaunch: 'Tezkor boʻlimlar',
      upperTrack: 'Module 2 · Upper (Hard)',
      lowerTrack: 'Module 2 · Lower (Easy)',
      studyTipTitle: 'Digital SAT Strategiyasi',
      studyTipBody:
        '1-modulda kamida 65% toʻgʻri javob toʻplang — shunda 2-modul Upper (Hard) yoʻnalishiga oʻtib, 800 ballgacha olish imkoniyati ochiladi.',
    },
    mock: {
      title: 'Bluebook Adaptiv Mock Imtihonlari',
      subtitle:
        'Har bir imtihon rasmiy College Board Bluebook interfeysida oʻtadi: 2 adaptiv modul, yashiriladigan taymer, Desmos kalkulyatori, Reference Sheet va 200–800 ball hisoblash.',
      startExam: 'Bluebook rejimida boshlash',
      module1Desc: '1-modul: Aralash qiyinlikdagi routing savollar',
      adaptiveDesc: '2-modul: Natijaga qarab Upper (Hard) yoki Lower (Easy)',
      bluebookNotice: 'Imtihon boshlanganda ekran toʻliq rasmiy Bluebook interfeysiga oʻtadi.',
      questionsCount: 'savol / modul',
      minutesPerMod: 'daq / modul',
      previousScore: 'Soʻnggi natija',
      viewReport: 'Hisobotni koʻrish',
      retake: 'Qaytadan topshirish',
      scoreReportTitle: 'Bluebook Mock Natija Hisoboti',
      scaledMathScore: 'SAT Math Balli (200–800)',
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
      sectionTitleMod1: 'Section 2, Module 1: Math',
      sectionTitleMod2: 'Section 2, Module 2: Math',
      directions: 'Directions',
      directionsBody:
        'The questions in this section address a number of important math skills. Use of a calculator is permitted for all questions. Unless otherwise indicated, all variables and expressions represent real numbers, figures are drawn to scale, and all figures lie in a plane.',
      hide: 'Hide',
      show: 'Show',
      calculator: 'Calculator',
      reference: 'Reference',
      more: 'More',
      exitExam: 'Save & Exit Exam',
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
        'On test day, you won’t be able to move on to the next module until time expires. For this practice exam, review any flagged or unanswered questions, then continue.',
      finishModule1: 'Continue to Module 2',
      submitExam: 'Finish & Score Exam',
      routingTitle: 'Module 1 Complete — Adaptive Routing',
      routingBody:
        'Based on your Module 1 performance, Bluebook has routed your Module 2 difficulty track.',
      continueToMod2: 'Start Module 2',
      sprDirectionsTitle: 'Student-Produced Response Directions',
      sprRules: [
        'If you find more than one correct answer, enter only one answer.',
        'You can enter up to 5 characters for a positive answer and up to 6 characters (including the negative sign) for a negative answer.',
        'If your answer is a fraction that does not fit in the provided space, enter the decimal equivalent.',
        'If your answer is a decimal that does not fit in the provided space, enter it by truncating or rounding at the fourth digit.',
        'If your answer is a mixed number (such as 3 1/2), enter it as an improper fraction (7/2) or its decimal equivalent (3.5).',
      ],
      answerPreview: 'Answer Preview:',
      sprPlaceholder: 'Javob kiriting (masalan: 7/2 yoki 3.5)',
    },
    practice: {
      title: 'SAT Math Tayyorlanish Bazasi',
      subtitle: '4 rasmiy Digital SAT yoʻnalishi boʻyicha mashq qiling, Desmos usullarini oʻrganing va AI Ustozdan yordam oling.',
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
      openInDesmos: 'Desmosda ochish',
      saveToErrorLog: 'Xatolar daftariga qoʻshish',
      savedInErrorLog: 'Daftarga qoʻshildi',
      askAiTutor: 'AI Ustoz tushuntirsin',
      emptyFilter: 'Ushbu filtr boʻyicha savol topilmadi.',
      resetFilters: 'Filtrlarni tozalash',
      toggleDesmos: 'Desmos kalkulyatori',
      referenceSheet: 'Reference Sheet',
    },
    desmos: {
      title: 'Desmos Muhiti va SAT Layfxaklari',
      subtitle:
        'Digital SAT imtihonidagi rasmiy Desmos grafik kalkulyatorida erkin mashq qiling yoki tayyor SAT usullarini bir bosishda yuklang.',
      presetsTitle: 'SAT uchun 6 asosiy Desmos layfxaki',
      loadPreset: 'Kalkulyatorga yuklash',
      clearGraph: 'Tozalash',
      fallbackBanner: 'Ichki grafik kalkulyator rejimi faol (Desmos API yuklanmagan holda).',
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
      emptyHint: 'Practice yoki Bluebook Mock rejimida xato qilingan savollar bu yerga avtomatik tushadi.',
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
      subtitle: 'Savolni Oʻzbekcha qadam-baqadam va Desmos usuli bilan tushuntiradi',
      explainNow: 'Toʻliq tushuntirish olish',
      thinking: 'AI Ustoz yechimni tayyorlamoqda...',
      followUpPlaceholder: 'Qoʻshimcha savolingizni yozing...',
      send: 'Yuborish',
      close: 'Yopish',
      errorFallback: 'AI Ustoz bilan aloqada xatolik yuz berdi. Qaytadan urinib koʻring.',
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
      subtitle: 'Rasmiy College Board Digital SAT imtihonida beriladigan formulalar',
      close: 'Yopish',
      notesTitle: 'Qoʻshimcha qoidalar:',
      notes: [
        'The number of degrees of arc in a circle is 360.',
        'The number of radians of arc in a circle is 2π.',
        'The sum of the measures in degrees of the angles of a triangle is 180.',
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
        mock: '2 модуля · 200–800 баллов',
        practice: '4 раздела SAT · 105+ задач',
        desmos: 'Графический калькулятор',
        glossary: '50 терминов · EN/KAA/UZ/RU',
        errors: 'Разбор ошибок',
        admin: 'Управление базой',
      },
    },
    nav: {
      dashboard: 'Главная',
      mock: 'Bluebook Mock',
      practice: 'Практика',
      desmos: 'Desmos Студия',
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
        'Готовьтесь к 800 баллам с адаптивными пробными экзаменами в дизайне Bluebook, встроенным Desmos, банком терминов и аналитикой ошибок.',
      startMockCta: 'Начать Bluebook Mock',
      practiceCta: 'Тренировка по темам',
      latestScore: 'Последний Mock балл',
      targetScore: 'Целевой балл',
      mockTaken: 'Пройдено Mock-тестов',
      activeErrors: 'Активные ошибки',
      glossaryCount: 'Термины SAT',
      domainMastery: 'Освоение 4 разделов SAT Math',
      scoreHistory: 'Динамика баллов Mock',
      noMocksYet: 'Пробные экзамены ещё не пройдены',
      noMocksHint: 'Пройдите первый адаптивный экзамен Bluebook, чтобы определить свой уровень по шкале 200–800.',
      recentAttempts: 'Последние результаты экзаменов',
      quickLaunch: 'Быстрый переход',
      upperTrack: 'Module 2 · Upper (Hard)',
      lowerTrack: 'Module 2 · Lower (Easy)',
      studyTipTitle: 'Стратегия Digital SAT',
      studyTipBody:
        'Наберите не менее 65% верных ответов в 1-м модуле, чтобы перейти в сложный 2-й модуль (Upper) с потолком до 800 баллов.',
    },
    mock: {
      title: 'Адаптивные Mock-экзамены Bluebook',
      subtitle:
        'Каждый экзамен проходит в интерфейсе официального College Board Bluebook: 2 адаптивных модуля, скрываемый таймер, Desmos, Reference Sheet и шкала 200–800.',
      startExam: 'Запустить в режиме Bluebook',
      module1Desc: 'Модуль 1: Смешанная сложность (маршрутизация)',
      adaptiveDesc: 'Модуль 2: Автоматический выбор Upper (Hard) или Lower (Easy)',
      bluebookNotice: 'При старте экран полностью переключится в официальный интерфейс Bluebook.',
      questionsCount: 'вопросов / модуль',
      minutesPerMod: 'мин / модуль',
      previousScore: 'Последний результат',
      viewReport: 'Открыть отчёт',
      retake: 'Пройти заново',
      scoreReportTitle: 'Отчёт по результатам Bluebook Mock',
      scaledMathScore: 'Балл SAT Math (200–800)',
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
      sectionTitleMod1: 'Section 2, Module 1: Math',
      sectionTitleMod2: 'Section 2, Module 2: Math',
      directions: 'Directions',
      directionsBody:
        'The questions in this section address a number of important math skills. Use of a calculator is permitted for all questions. Unless otherwise indicated, all variables and expressions represent real numbers, figures are drawn to scale, and all figures lie in a plane.',
      hide: 'Hide',
      show: 'Show',
      calculator: 'Calculator',
      reference: 'Reference',
      more: 'More',
      exitExam: 'Save & Exit Exam',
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
        'On test day, you won’t be able to move on to the next module until time expires. For this practice exam, review any flagged or unanswered questions, then continue.',
      finishModule1: 'Continue to Module 2',
      submitExam: 'Finish & Score Exam',
      routingTitle: 'Module 1 Complete — Adaptive Routing',
      routingBody:
        'Based on your Module 1 performance, Bluebook has routed your Module 2 difficulty track.',
      continueToMod2: 'Start Module 2',
      sprDirectionsTitle: 'Student-Produced Response Directions',
      sprRules: [
        'If you find more than one correct answer, enter only one answer.',
        'You can enter up to 5 characters for a positive answer and up to 6 characters (including the negative sign) for a negative answer.',
        'If your answer is a fraction that does not fit in the provided space, enter the decimal equivalent.',
        'If your answer is a decimal that does not fit in the provided space, enter it by truncating or rounding at the fourth digit.',
        'If your answer is a mixed number (such as 3 1/2), enter it as an improper fraction (7/2) or its decimal equivalent (3.5).',
      ],
      answerPreview: 'Answer Preview:',
      sprPlaceholder: 'Введите ответ (напр. 7/2 или 3.5)',
    },
    practice: {
      title: 'База заданий SAT Math',
      subtitle: 'Тренируйтесь по 4 официальным разделам Digital SAT, осваивайте приёмы Desmos и задавайте вопросы AI-репетитору.',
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
      openInDesmos: 'Открыть в Desmos',
      saveToErrorLog: 'Добавить в журнал ошибок',
      savedInErrorLog: 'Добавлено в ошибки',
      askAiTutor: 'Объяснение AI-репетитора',
      emptyFilter: 'По этому фильтру задания не найдены.',
      resetFilters: 'Сбросить фильтры',
      toggleDesmos: 'Калькулятор Desmos',
      referenceSheet: 'Reference Sheet',
    },
    desmos: {
      title: 'Среда Desmos и лайфхаки SAT',
      subtitle:
        'Работайте в графическом калькуляторе Desmos как на экзамене Digital SAT или загрузите готовые SAT-шаблоны одним нажатием.',
      presetsTitle: '6 ключевых приёмов Desmos для SAT',
      loadPreset: 'Загрузить в калькулятор',
      clearGraph: 'Очистить',
      fallbackBanner: 'Активен встроенный графический калькулятор (резервный режим).',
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
      emptyHint: 'Ошибки из практики и Bluebook Mock автоматически появятся здесь.',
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
      subtitle: 'Пошаговый разбор задания на русском языке и способ решения в Desmos',
      explainNow: 'Получить подробный разбор',
      thinking: 'AI-репетитор готовит решение...',
      followUpPlaceholder: 'Задайте уточняющий вопрос...',
      send: 'Отправить',
      close: 'Закрыть',
      errorFallback: 'Не удалось связаться с AI-репетитором. Попробуйте ещё раз.',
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
      subtitle: 'Официальный справочник формул, доступный на экзамене Digital SAT',
      close: 'Закрыть',
      notesTitle: 'Дополнительные факты:',
      notes: [
        'The number of degrees of arc in a circle is 360.',
        'The number of radians of arc in a circle is 2π.',
        'The sum of the measures in degrees of the angles of a triangle is 180.',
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
