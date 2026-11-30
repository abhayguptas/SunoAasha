import type { Lang, MissingFieldKey, PersonType } from '../types';

export interface CopyBundle {
  appName: string;
  aiName: string;
  aiGreetPrefix: string;
  aiGreetSuffix: string;
  aiSubtitle: string;
  statusReady: string;
  statusBasic: string;
  statusOffline: string;
  sakhiAsksPrefix: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  tagline: string;
  tapToSpeak: string;
  listening: string;
  stopListening: string;
  understanding: string;
  heard: string;
  looksRight: string;
  speakAgain: string;
  typeInstead: string;
  tryDemo: string;
  pleaseCheck: string;
  copy: string;
  copied: string;
  copyFailed: string;
  share: string;
  sendWhatsapp: string;
  overdue: string;
  thisWeek: string;
  later: string;
  markDone: string;
  doneBadge: string;
  allFilter: string;
  navSpeak: string;
  navToday: string;
  navAbout: string;
  todayTitle: string;
  visitsDone: string;
  avgTime: string;
  pendingQueueLabel: string;
  needsAttentionSub: string;
  loggedSessionSub: string;
  upcomingSub: string;
  zeroRetypingSub: string;
  sessionQueueTitle: string;
  copyWhatsappShort: string;
  install: string;
  dismiss: string;
  iosInstallHint: string;
  noDataSaved: string;
  noMedicalAdvice: string;
  offline: string;
  micDenied: string;
  micUnsupported: string;
  noSpeechHeard: string;
  noHindiVoice: string;
  llmFallbackNotice: string;
  answerNotUnderstood: string;
  parseFailed: string;
  emptyToday: string;
  loadDemoToday: string;
  goToSpeak: string;
  allCaughtUp: string;
  scheduleNotice: string;
  askTemplate: string;
  skipField: string;
  submitAnswer: string;
  replyByVoice: string;
  transcriptPlaceholder: string;
  submitText: string;
  demoSamplesLabel: string;
  demoLabels: readonly [string, string, string, string];
  speechInputLabel: string;
  speechLangToggle: string;
  speakingHi: string;
  speakingEn: string;
  readBackLabel: string;
  nextVisitsHeading: string;
  addAnotherVisit: string;
  timeToConfirmLabel: string;
  secondsShort: string;
  editLabel: string;
  saveField: string;
  cancelEdit: string;
  notSpecified: string;
  kgUnit: string;
  daysUnit: string;
  monthsUnit: string;
  outputCardsHeading: string;
  outputCards: {
    appEntryTitle: string;
    appEntrySubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    whatsappTitle: string;
    whatsappSubtitle: string;
  };
  tabs: {
    appEntry: string;
    register: string;
    whatsapp: string;
  };
  fields: {
    visit_date: string;
    household_name: string;
    person_name: string;
    person_type: string;
    age: string;
    dob: string;
    weight: string;
    delivery_type: string;
    status: string;
    notes: string;
  };
  askFields: Record<MissingFieldKey, string>;
  personTypes: Record<PersonType, string>;
  deliveryTypes: {
    institutional: string;
    home: string;
  };
  flagMessages: {
    weight: string;
    visit_date_future: string;
    dob_future: string;
    child_age_over_5: string;
  };
  howItWorksTitle: string;
  howItWorksSteps: readonly [string, string, string, string];
  aboutTitle: string;
  aboutSections: {
    personaTitle: string;
    personaBody: string;
    howItWorksTitle: string;
    privacyTitle: string;
    sourcesTitle: string;
    sourcesBody: string;
    limitsTitle: string;
    limitsItems: readonly string[];
    versionLabel: string;
    creditsLabel: string;
    creditsValue: string;
  };
  skipToContent: string;
  headerNavLabel: string;
  bottomNavLabel: string;
  langToggleAria: string;
  errorTitle: string;
  errorBody: string;
  errorReload: string;
}

const hi: CopyBundle = {
  appName: 'सुनो आशा',
  aiName: 'सखी',
  aiGreetPrefix: 'नमस्ते, मैं',
  aiGreetSuffix: 'हूँ',
  aiSubtitle: 'आपकी विज़िट लिखने की साथी — एक बार बोलिए, रिकॉर्ड तैयार।',
  statusReady: 'तैयार',
  statusBasic: 'बेसिक मोड',
  statusOffline: 'ऑफ़लाइन',
  sakhiAsksPrefix: 'सखी पूछ रही है:',
  greetingMorning: 'सुप्रभात, आशा साथी',
  greetingAfternoon: 'नमस्ते, आशा साथी',
  greetingEvening: 'शुभ संध्या, आशा साथी',
  tagline: 'एक बार बोलिए, रिकॉर्ड तैयार',
  tapToSpeak: 'बोलने के लिए दबाइए',
  listening: 'सुन रहे हैं…',
  stopListening: 'रोकें',
  understanding: 'विवरण तैयार हो रहा है...',
  heard: 'हमने यह सुना:',
  looksRight: 'ठीक है',
  speakAgain: 'फिर से बोलिए',
  typeInstead: 'लिखकर दर्ज करें',
  tryDemo: 'डेमो सुनें',
  pleaseCheck: 'कृपया जाँच लीजिए',
  copy: 'कॉपी करें',
  copied: 'कॉपी हो गया',
  copyFailed: 'सीधे कॉपी नहीं हुआ। टेक्स्ट चुनकर कॉपी करें।',
  share: 'शेयर करें',
  sendWhatsapp: 'WhatsApp पर भेजें',
  overdue: 'देर हो चुकी',
  thisWeek: 'इस हफ़्ते',
  later: 'आगे',
  markDone: 'हो गया',
  doneBadge: 'पूरा हुआ',
  allFilter: 'सभी',
  navSpeak: 'बोलिए',
  navToday: 'आज',
  navAbout: 'जानकारी',
  todayTitle: 'आज का काम',
  visitsDone: 'आज की विज़िट',
  avgTime: 'औसत समय',
  pendingQueueLabel: 'बाकी शेड्यूल',
  needsAttentionSub: 'तुरंत ध्यान दें',
  loggedSessionSub: 'सत्र में दर्ज',
  upcomingSub: 'इस हफ़्ते व आगे',
  zeroRetypingSub: 'दोबारा लिखना नहीं',
  sessionQueueTitle: 'इस सत्र के रिकॉर्ड',
  copyWhatsappShort: 'व्हाट्सएप कॉपी',
  install: 'फ़ोन में जोड़ें',
  dismiss: 'बंद करें',
  iosInstallHint: 'शेयर बटन दबाएँ, फिर होम स्क्रीन पर जोड़ें।',
  noDataSaved: 'कोई जानकारी सेव नहीं होती। ऐप बंद करने पर सब मिट जाता है।',
  noMedicalAdvice: 'यह ऐप इलाज या दवा की सलाह नहीं देता।',
  offline: 'इंटरनेट या स्पीच सेवा उपलब्ध नहीं। नीचे लिखकर या डिक्टेशन से विज़िट दर्ज करें:',
  micDenied: 'माइक की अनुमति नहीं मिली। लिखकर दर्ज करें।',
  micUnsupported: 'इस ब्राउज़र में माइक उपलब्ध नहीं है। लिखकर दर्ज करें या डेमो आज़माएँ।',
  noSpeechHeard: 'आवाज़ सुनाई नहीं दी। फिर बोलिए या लिखकर दर्ज करें।',
  noHindiVoice: 'इस फ़ोन में हिंदी आवाज़ नहीं है। स्क्रीन पर पढ़ लीजिए।',
  llmFallbackNotice: 'इंटरनेट सेवा सीमित थी। ऑफ़लाइन नियमों से रिकॉर्ड बनाया गया।',
  answerNotUnderstood: 'यह मान स्पष्ट नहीं था। कृपया फिर से बोलें या टाइप करें।',
  parseFailed: 'पूरा विवरण नहीं मिला। नीचे से सुधारें या फिर बोलें।',
  emptyToday: 'अभी कोई विज़िट नहीं। बोलकर शुरू कीजिए।',
  loadDemoToday: 'डेमो सूची दिखाएँ',
  goToSpeak: 'बोलकर जोड़ें',
  allCaughtUp: 'आज की सभी तय विज़िट पूरी हो चुकी हैं।',
  scheduleNotice: 'राज्य के अनुसार शेड्यूल अलग हो सकता है। स्थानीय दिशानिर्देश मानें।',
  askTemplate: '{field} बताइए',
  skipField: 'छोड़ें',
  submitAnswer: 'जवाब जोड़ें',
  replyByVoice: 'माइक से बोलें',
  transcriptPlaceholder: 'यहाँ बोलें या टाइप करें: जैसे आज सुनीता देवी के घर गई थी…',
  submitText: 'रिकॉर्ड बनाएँ',
  demoSamplesLabel: 'एक टैप में उदाहरण आज़माएँ',
  demoLabels: ['नवजात विज़िट', '5 माह शिशु', 'वज़न पूछें', 'वज़न जाँच'],
  speechInputLabel: 'विज़िट का विवरण लिखें',
  speechLangToggle: 'बोलने की भाषा',
  speakingHi: 'हिंदी (भारत)',
  speakingEn: 'English (India)',
  readBackLabel: 'सुनकर जाँचें',
  nextVisitsHeading: 'अगली संभावित विज़िट',
  addAnotherVisit: 'एक और विज़िट जोड़ें',
  timeToConfirmLabel: 'पूरा करने में लगा समय',
  secondsShort: 'सेकंड',
  editLabel: 'बदलें',
  saveField: 'जोड़ें',
  cancelEdit: 'रद्द करें',
  notSpecified: 'नहीं बताया गया',
  kgUnit: 'किलो',
  daysUnit: 'दिन',
  monthsUnit: 'महीने',
  outputCardsHeading: 'तैयार रिकॉर्ड',
  outputCards: {
    appEntryTitle: '1. ऐप एंट्री',
    appEntrySubtitle: 'POSHAN / सरकारी पोर्टल के लिए',
    registerTitle: '2. रजिस्टर लाइन',
    registerSubtitle: 'रजिस्टर कॉपी में उतारने के लिए',
    whatsappTitle: '3. व्हाट्सएप संदेश',
    whatsappSubtitle: 'सुपरवाइज़र को तुरंत भेजने के लिए',
  },
  tabs: {
    appEntry: 'ऐप एंट्री',
    register: 'रजिस्टर लाइन',
    whatsapp: 'व्हाट्सएप',
  },
  fields: {
    visit_date: 'विज़िट की तारीख़',
    household_name: 'परिवार',
    person_name: 'नाम / व्यक्ति',
    person_type: 'श्रेणी',
    age: 'उम्र',
    dob: 'जन्म तारीख़',
    weight: 'वज़न',
    delivery_type: 'प्रसव',
    status: 'स्थिति / विवरण',
    notes: 'नोट',
  },
  askFields: {
    visit_date: 'विज़िट की तारीख़',
    household_name: 'परिवार का नाम',
    person_name: 'बच्चे या माँ का नाम',
    person_type: 'नवजात, बच्चा या गर्भवती महिला',
    age: 'जन्म की तारीख़ या उम्र',
    weight: 'वज़न (किलो में)',
  },
  personTypes: {
    newborn: 'नवजात',
    child: 'बच्चा',
    pregnant_woman: 'गर्भवती महिला',
    other: 'अन्य',
  },
  deliveryTypes: {
    institutional: 'अस्पताल प्रसव',
    home: 'घर पर प्रसव',
  },
  flagMessages: {
    weight: 'कृपया जाँच लीजिए: वज़न सामान्य सीमा से बाहर दिख रहा है',
    visit_date_future: 'कृपया जाँच लीजिए: विज़िट की तारीख़ भविष्य में है',
    dob_future: 'कृपया जाँच लीजिए: जन्म तारीख़ भविष्य में है',
    child_age_over_5: 'कृपया जाँच लीजिए: बच्चे की उम्र 5 साल से अधिक दिख रही है',
  },
  howItWorksTitle: 'यह कैसे काम करता है',
  howItWorksSteps: [
    'माइक दबाकर घर की विज़िट एक बार में बोलें।',
    'छूटी जानकारी होने पर सखी बोलकर पूछेगी।',
    'सुने हुए विवरण को पढ़कर या सुनकर जाँचें।',
    'ऐप एंट्री, रजिस्टर लाइन और व्हाट्सएप संदेश तुरंत कॉपी करें।',
  ],
  aboutTitle: 'जानकारी व मार्गदर्शन',
  aboutSections: {
    personaTitle: 'सखी — आपका रिकॉर्ड साथी',
    personaBody:
      'सखी ASHA कार्यकर्ताओं और आंगनवाड़ी स्टाफ़ के लिए एक रिकॉर्ड सहायता टूल है। यह केवल आपके बोले हुए विज़िट विवरण को व्यवस्थित करती है और सरकारी NHM/MoHFW तिथियाँ दिखाती है।',
    howItWorksTitle: 'यह कैसे काम करता है',
    privacyTitle: 'गोपनीयता और सुरक्षा',
    sourcesTitle: 'शेड्यूल के स्रोत',
    sourcesBody:
      'नवजात विज़िट (HBNC), बाल विज़िट (HBYC) और टीकाकरण तिथियाँ MoHFW और NHM दिशानिर्देशों पर आधारित हैं।',
    limitsTitle: 'ज्ञात सीमाएँ',
    limitsItems: [
      'क्षेत्रीय बोलियों पर आवाज़ पहचान कमज़ोर हो सकती है, इसलिए पुष्टि ज़रूरी है।',
      'सीधे आवाज़ पहचान के लिए इंटरनेट ज़रूरी है; ऑफ़लाइन में टाइपिंग और नियम काम करते हैं।',
      'इस संस्करण में सत्र के बाद कोई डेटा सेव नहीं होता।',
      'सरकारी पोर्टल में डेटा ऐप से सीधे सबमिट नहीं होता, पर टेक्स्ट एक टैप में कॉपी कर सकते हैं।',
    ],
    versionLabel: 'संस्करण',
    creditsLabel: 'ट्रैक',
    creditsValue: 'India Runs on Voice (Scaler × Wispr Flow) — Healthcare',
  },
  skipToContent: 'मुख्य सामग्री पर जाएँ',
  headerNavLabel: 'मुख्य नेविगेशन',
  bottomNavLabel: 'नीचे का नेविगेशन',
  langToggleAria: 'भाषा बदलें: हिंदी या अंग्रेज़ी',
  errorTitle: 'कुछ गलत हो गया',
  errorBody: 'पेज फिर से खोलें। कोई जानकारी सेव नहीं होती।',
  errorReload: 'फिर से खोलें',
};

const en: CopyBundle = {
  appName: 'SunoASHA',
  aiName: 'Sakhi',
  aiGreetPrefix: "Namaste, I'm",
  aiGreetSuffix: '',
  aiSubtitle: 'Your home-visit recordkeeping companion — speak once, records ready.',
  statusReady: 'Ready',
  statusBasic: 'Key not set',
  statusOffline: 'Offline',
  sakhiAsksPrefix: 'Sakhi asks:',
  greetingMorning: 'Good morning, ASHA',
  greetingAfternoon: 'Good afternoon, ASHA',
  greetingEvening: 'Good evening, ASHA',
  tagline: 'Speak once. Records done.',
  tapToSpeak: 'Tap to speak',
  listening: 'Listening…',
  stopListening: 'Stop',
  understanding: 'Preparing record details...',
  heard: 'Here is what we heard:',
  looksRight: 'Looks right',
  speakAgain: 'Speak again',
  typeInstead: 'Type instead',
  tryDemo: 'Play sample',
  pleaseCheck: 'Please double-check',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Copy was blocked. Select the text and copy manually.',
  share: 'Share',
  sendWhatsapp: 'Send on WhatsApp',
  overdue: 'Overdue',
  thisWeek: 'This week',
  later: 'Later',
  markDone: 'Done',
  doneBadge: 'Done',
  allFilter: 'All',
  navSpeak: 'Speak',
  navToday: 'Today',
  navAbout: 'Guide',
  todayTitle: 'Today',
  visitsDone: 'Visits today',
  avgTime: 'Average time',
  pendingQueueLabel: 'Pending queue',
  needsAttentionSub: 'Needs immediate review',
  loggedSessionSub: 'Confirmed this session',
  upcomingSub: 'This week and later',
  zeroRetypingSub: 'Zero re-typing',
  sessionQueueTitle: 'Session visit queue',
  copyWhatsappShort: 'Copy WhatsApp',
  install: 'Add to phone',
  dismiss: 'Dismiss',
  iosInstallHint: 'Share, then Add to Home Screen.',
  noDataSaved: 'No data is saved. Closing the app clears everything.',
  noMedicalAdvice: 'This app gives no medical advice.',
  offline: 'Speech service unavailable. Type below or use dictation to record:',
  micDenied: 'Microphone is blocked. Type instead.',
  micUnsupported: 'Microphone is unavailable in this browser. Type instead or try a sample.',
  noSpeechHeard: 'No speech heard. Speak again or type instead.',
  noHindiVoice: 'This phone has no Hindi voice. Read it on screen.',
  llmFallbackNotice: 'Online parser unavailable. Built record with offline rules.',
  answerNotUnderstood: 'Could not read that value clearly. Speak again or type it.',
  parseFailed: 'Some details were not clear. Edit below or speak again.',
  emptyToday: 'No visits yet. Speak to start.',
  loadDemoToday: 'Load demo schedule',
  goToSpeak: 'Add by voice',
  allCaughtUp: 'All scheduled visits here are marked done.',
  scheduleNotice: 'Schedules may differ by state. Follow local guidance.',
  askTemplate: 'Tell us {field}',
  skipField: 'Skip',
  submitAnswer: 'Add answer',
  replyByVoice: 'Reply by voice',
  transcriptPlaceholder: 'Speak or type here: e.g. Aaj Sunita Devi ke ghar gayi thi…',
  submitText: 'Build record',
  demoSamplesLabel: 'Try a sample scenario in one tap',
  demoLabels: ['Newborn visit', '5-month child', 'Ask weight', 'Weight check'],
  speechInputLabel: 'Write the visit update',
  speechLangToggle: 'Speech language',
  speakingHi: 'Hindi (India)',
  speakingEn: 'English (India)',
  readBackLabel: 'Listen to verify',
  nextVisitsHeading: 'Next visits',
  addAnotherVisit: 'Add another visit',
  timeToConfirmLabel: 'Time to confirm',
  secondsShort: 's',
  editLabel: 'Edit',
  saveField: 'Save',
  cancelEdit: 'Cancel',
  notSpecified: 'Not stated',
  kgUnit: 'kg',
  daysUnit: 'days',
  monthsUnit: 'months',
  outputCardsHeading: 'Generated records',
  outputCards: {
    appEntryTitle: '1. App Entry',
    appEntrySubtitle: 'For POSHAN / government portal',
    registerTitle: '2. Register Line',
    registerSubtitle: 'For physical register notebook',
    whatsappTitle: '3. WhatsApp Report',
    whatsappSubtitle: 'Ready for supervisor report',
  },
  tabs: {
    appEntry: 'App entry',
    register: 'Register',
    whatsapp: 'WhatsApp',
  },
  fields: {
    visit_date: 'Visit date',
    household_name: 'Household',
    person_name: 'Name / Person',
    person_type: 'Category',
    age: 'Age',
    dob: 'Date of birth',
    weight: 'Weight',
    delivery_type: 'Delivery',
    status: 'Status / Notes',
    notes: 'Notes',
  },
  askFields: {
    visit_date: 'visit date',
    household_name: 'family name',
    person_name: 'name of baby or mother',
    person_type: 'newborn, child or pregnant woman',
    age: 'date of birth or age',
    weight: 'weight in kg',
  },
  personTypes: {
    newborn: 'Newborn',
    child: 'Child',
    pregnant_woman: 'Pregnant woman',
    other: 'Other',
  },
  deliveryTypes: {
    institutional: 'Institutional delivery',
    home: 'Home delivery',
  },
  flagMessages: {
    weight: 'Please double-check: weight looks outside expected range',
    visit_date_future: 'Please double-check: visit date is in the future',
    dob_future: 'Please double-check: date of birth is in the future',
    child_age_over_5: 'Please double-check: child age is over 5 years',
  },
  howItWorksTitle: 'How it works',
  howItWorksSteps: [
    'Tap the mic and speak one home-visit update naturally.',
    'If a required detail is missing, Sakhi asks by voice.',
    'Listen or scan the review sheet and confirm.',
    'Copy the app entry, register line, or send the WhatsApp report in one tap.',
  ],
  aboutTitle: 'Guide & Privacy',
  aboutSections: {
    personaTitle: 'Sakhi — Your Record Companion',
    personaBody:
      'Sakhi is a recordkeeping companion built for ASHA workers and Anganwadi staff. It organizes spoken visit updates and shows official NHM/MoHFW schedules without giving medical advice.',
    howItWorksTitle: 'How it works',
    privacyTitle: 'Privacy and safety',
    sourcesTitle: 'Schedule sources',
    sourcesBody:
      'Newborn visits (HBNC), child visits (HBYC), and immunisation dates follow MoHFW and NHM schedules.',
    limitsTitle: 'Known limits',
    limitsItems: [
      'Speech recognition can be weaker on regional dialects; confirmation is mandatory.',
      'Voice recognition needs internet; offline supports typing and deterministic rules parsing.',
      'No data is stored between sessions in v1 by design.',
      'The app does not submit directly into government portals; copy and paste outputs.',
    ],
    versionLabel: 'Version',
    creditsLabel: 'Track',
    creditsValue: 'India Runs on Voice (Scaler × Wispr Flow) — Healthcare',
  },
  skipToContent: 'Skip to main content',
  headerNavLabel: 'Primary navigation',
  bottomNavLabel: 'Bottom navigation',
  langToggleAria: 'Switch language: Hindi or English',
  errorTitle: 'Something went wrong',
  errorBody: 'Reload the page to continue. No data is saved.',
  errorReload: 'Reload',
};

export const COPY: Record<Lang, CopyBundle> = { hi, en };

export function t(lang: Lang): CopyBundle {
  return COPY[lang];
}

export function formatAskField(lang: Lang, field: MissingFieldKey): string {
  const bundle = COPY[lang];
  return bundle.askTemplate.replace('{field}', bundle.askFields[field]);
}
