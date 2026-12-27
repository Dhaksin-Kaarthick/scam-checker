import type { Language } from "@/lib/translate";
import type { Level } from "@/lib/verdict";
import { TRANSLATED } from "./languages";

const en = {
  speak: "Speak",
  stopSpeaking: "Stop recording",
  writing: "Writing it down…",
  tagline: "Wait. Check before you pay.",
  intro: "Paste a message, say what the caller told you, or add a call recording or a photo of a loan paper.",
  label: "What did you get?",
  placeholder: "Paste the message here",
  photo: "Add a photo",
  paperLanguage: "Language on the paper",
  reading: "Reading the photo…",
  check: "Check it",
  checking: "Checking…",
  try: "Or try an example",
  listen: "Listen",
  preparing: "Getting the voice ready…",
  stop: "Stop",
  signs: "Warning signs",
  what: "What it says",
  next: "What to do now",
  again: "Check another",
  loan: "What this loan really costs",
  loanHelp: "Check these numbers against the paper. Change any that are wrong.",
  amount: "Loan amount (₹)",
  fees: "Fees cut from it (₹)",
  payment: "Each payment (₹)",
  count: "Number of payments",
  period: "Paid every",
  day: "Day",
  week: "Week",
  fortnight: "2 weeks",
  month: "Month",
  received: "You get",
  repaid: "You pay back",
  extra: "Extra you pay",
  yearly: "Real yearly rate",
  stated: "The paper says",
  missing: "Fill in the loan amount, each payment and the number of payments to see the real cost.",
};
type Words = typeof en;

const ta: Words = {
  speak: "பேச",
  stopSpeaking: "பதிவை நிறுத்து",
  writing: "எழுதுகிறது…",
  tagline: "நில்லுங்கள். பணம் கட்டும் முன் சரிபாருங்கள்.",
  intro: "வந்த செய்தியை இங்கே ஒட்டுங்கள், அழைத்தவர் சொன்னதைச் சொல்லுங்கள், அல்லது அழைப்பின் பதிவையோ கடன் தாளின் படத்தையோ சேருங்கள்.",
  label: "உங்களுக்கு என்ன வந்தது?",
  placeholder: "செய்தியை இங்கே ஒட்டுங்கள்",
  photo: "படம் சேர்க்க",
  paperLanguage: "தாளில் உள்ள மொழி",
  reading: "படத்தைப் படிக்கிறது…",
  check: "சரிபார்க்க",
  checking: "சரிபார்க்கிறது…",
  try: "அல்லது ஒரு எடுத்துக்காட்டைப் பாருங்கள்",
  listen: "கேட்க",
  preparing: "குரல் தயாராகிறது…",
  stop: "நிறுத்து",
  signs: "எச்சரிக்கை அறிகுறிகள்",
  what: "இதில் சொல்லப்படுவது",
  next: "இப்போது என்ன செய்வது",
  again: "வேறொன்றைச் சரிபார்க்க",
  loan: "இந்தக் கடனின் உண்மையான செலவு",
  loanHelp: "இந்த எண்களைத் தாளுடன் ஒப்பிடுங்கள். தவறாக இருந்தால் மாற்றுங்கள்.",
  amount: "கடன் தொகை (₹)",
  fees: "பிடிக்கப்படும் கட்டணம் (₹)",
  payment: "ஒவ்வொரு தவணை (₹)",
  count: "தவணைகளின் எண்ணிக்கை",
  period: "தவணை இடைவெளி",
  day: "நாள்",
  week: "வாரம்",
  fortnight: "2 வாரம்",
  month: "மாதம்",
  received: "கையில் கிடைப்பது",
  repaid: "திருப்பிக் கட்டுவது",
  extra: "கூடுதலாகக் கட்டுவது",
  yearly: "உண்மையான ஆண்டு வட்டி",
  stated: "தாளில் உள்ளது",
  missing: "உண்மையான செலவைப் பார்க்க கடன் தொகை, தவணைத் தொகை, தவணை எண்ணிக்கை ஆகியவற்றை நிரப்புங்கள்.",
};

const hi: Words = {
  speak: "बोलें",
  stopSpeaking: "रिकॉर्डिंग रोकें",
  writing: "लिखा जा रहा है…",
  tagline: "रुकिए। पैसे देने से पहले जाँचिए।",
  intro: "मैसेज यहाँ पेस्ट करें, कॉल करने वाले ने जो कहा वह बोलें, या कॉल की रिकॉर्डिंग या लोन के काग़ज़ की फ़ोटो जोड़ें।",
  label: "आपको क्या मिला?",
  placeholder: "मैसेज यहाँ पेस्ट करें",
  photo: "फ़ोटो जोड़ें",
  paperLanguage: "काग़ज़ की भाषा",
  reading: "फ़ोटो पढ़ी जा रही है…",
  check: "जाँचें",
  checking: "जाँच हो रही है…",
  try: "या एक उदाहरण देखें",
  listen: "सुनें",
  preparing: "आवाज़ तैयार हो रही है…",
  stop: "रोकें",
  signs: "ख़तरे के संकेत",
  what: "इसमें क्या लिखा है",
  next: "अब क्या करें",
  again: "दूसरा जाँचें",
  loan: "इस लोन का असली ख़र्च",
  loanHelp: "इन नंबरों को काग़ज़ से मिलाएँ। जो ग़लत हो उसे बदल दें।",
  amount: "लोन की रक़म (₹)",
  fees: "काटी गई फ़ीस (₹)",
  payment: "हर किस्त (₹)",
  count: "किस्तों की संख्या",
  period: "किस्त का समय",
  day: "दिन",
  week: "हफ़्ता",
  fortnight: "2 हफ़्ते",
  month: "महीना",
  received: "आपको मिलेंगे",
  repaid: "आप लौटाएँगे",
  extra: "ज़्यादा देंगे",
  yearly: "असली सालाना ब्याज",
  stated: "काग़ज़ पर लिखा है",
  missing: "असली ख़र्च देखने के लिए लोन की रक़म, हर किस्त और किस्तों की संख्या भरें।",
};

export const WORDS: Record<Language, Words> = { "en-IN": en, "ta-IN": ta, "hi-IN": hi, ...TRANSLATED.words };

export const RESULT: Record<Language, Record<Level, { title: string; note: string; steps: string[] }>> = {
  "en-IN": {
    high: {
      title: "Stop. This looks very risky.",
      note: "",
      steps: [
        "Don't pay, reply, share a code or open any link.",
        "Call the bank or company yourself, using the number on your card or its official website.",
        "Already paid or shared a code? Call 1930 now and report it at cybercrime.gov.in.",
      ],
    },
    careful: {
      title: "Be careful. Check this first.",
      note: "",
      steps: ["Don't pay or sign yet.", "Find the bank or company's number yourself and ask them.", "Show this to someone you trust."],
    },
    none: {
      title: "No warning signs found.",
      note: "This is not proof that it's real. New tricks can be missed.",
      steps: ["If money is involved, call the bank or company yourself first.", "Never share an OTP or PIN with anyone."],
    },
  },
  "ta-IN": {
    high: {
      title: "நில்லுங்கள். இது மிகவும் ஆபத்தாகத் தெரிகிறது.",
      note: "",
      steps: [
        "பணம் அனுப்பாதீர்கள், பதில் சொல்லாதீர்கள், எந்தக் குறியீட்டையும் பகிராதீர்கள், எந்த இணைப்பையும் திறக்காதீர்கள்.",
        "உங்கள் கார்டில் அல்லது அதிகாரப்பூர்வ இணையதளத்தில் உள்ள எண்ணில் வங்கியை நீங்களே அழையுங்கள்.",
        "ஏற்கனவே பணம் அனுப்பிவிட்டீர்களா? உடனே 1930 என்ற எண்ணை அழைத்து, cybercrime.gov.in தளத்தில் புகார் செய்யுங்கள்.",
      ],
    },
    careful: {
      title: "கவனம். முதலில் சரிபாருங்கள்.",
      note: "",
      steps: [
        "இப்போதே பணம் கட்டாதீர்கள், கையெழுத்திடாதீர்கள்.",
        "வங்கி அல்லது நிறுவனத்தின் எண்ணை நீங்களே கண்டுபிடித்துக் கேளுங்கள்.",
        "நீங்கள் நம்பும் ஒருவரிடம் இதைக் காட்டுங்கள்.",
      ],
    },
    none: {
      title: "எச்சரிக்கை அறிகுறிகள் எதுவும் கிடைக்கவில்லை.",
      note: "இது உண்மையானது என்பதற்கு இது ஆதாரம் அல்ல. புதிய ஏமாற்று வழிகள் தவறவிடப்படலாம்.",
      steps: ["பணம் சம்பந்தப்பட்டிருந்தால், முதலில் வங்கி அல்லது நிறுவனத்தை நீங்களே அழையுங்கள்.", "OTP அல்லது PIN எண்ணை யாரிடமும் பகிராதீர்கள்."],
    },
  },
  "hi-IN": {
    high: {
      title: "रुकिए। यह बहुत जोखिम भरा लगता है।",
      note: "",
      steps: [
        "पैसे न भेजें, जवाब न दें, कोई कोड न बताएँ और कोई लिंक न खोलें।",
        "अपने कार्ड या आधिकारिक वेबसाइट पर दिए नंबर से बैंक या कंपनी को ख़ुद कॉल करें।",
        "पैसे भेज दिए या कोड बता दिया? अभी 1930 पर कॉल करें और cybercrime.gov.in पर शिकायत करें।",
      ],
    },
    careful: {
      title: "सावधान। पहले जाँच लें।",
      note: "",
      steps: ["अभी पैसे न दें और साइन न करें।", "बैंक या कंपनी का नंबर ख़ुद ढूँढकर उनसे पूछें।", "यह किसी भरोसेमंद व्यक्ति को दिखाएँ।"],
    },
    none: {
      title: "ख़तरे का कोई संकेत नहीं मिला।",
      note: "यह इसके असली होने का सबूत नहीं है। नए तरीक़े छूट सकते हैं।",
      steps: ["पैसों की बात हो तो पहले बैंक या कंपनी को ख़ुद कॉल करें।", "OTP या PIN किसी को न बताएँ।"],
    },
  },
  ...TRANSLATED.result,
};

/** Made-up examples. Their names are in extra-words.ts, in the same order. */
export const EXAMPLES = [
  {
    text: "Dear customer, your bank account will be blocked today. Update KYC now at http://bit.ly/kyc-example\nThen share the OTP you receive with our officer on 98000 00000.",
  },
  {
    text: "A man on a video call said he is a CBI officer. He said a parcel in my name had drugs in it and I am under digital arrest.\nHe told me not to hang up or tell my family, and to pay Rs 50,000 to clear my name.",
  },
  {
    text: "QuickRupee personal loan\nLoan amount: Rs 50,000\nProcessing fee: Rs 2,500, taken from the loan\nInterest: 20% flat per year\nEMI: Rs 5,000 for 12 months\nLate payment charge: Rs 200 per day\nThe app may read your contacts and photos.",
  },
  { text: "Your electricity bill for December is Rs 1,240. The due date is 10 January. Pay at your nearest office or in the official app." },
];

/** Steps for a loan that shows only loan warning signs, with nothing that looks like a scam message. */
const LOAN_STEPS: Record<Language, string[]> = {
  "en-IN": [
    "Don't sign or pay any fee yet.",
    "Ask the lender for the Key Fact Statement. It must show the yearly cost (APR) and every charge.",
    "Compare the real yearly rate with a bank's before you decide.",
  ],
  "ta-IN": [
    "இப்போதே கையெழுத்திடாதீர்கள், எந்தக் கட்டணமும் கட்டாதீர்கள்.",
    "கடன் தருபவரிடம் Key Fact Statement கேளுங்கள். அதில் ஆண்டுச் செலவும் (APR) எல்லாக் கட்டணங்களும் இருக்க வேண்டும்.",
    "முடிவு செய்யும் முன் உண்மையான ஆண்டு வட்டியை ஒரு வங்கியின் வட்டியுடன் ஒப்பிடுங்கள்.",
  ],
  "hi-IN": [
    "अभी साइन न करें और कोई फ़ीस न दें।",
    "लोन देने वाले से Key Fact Statement माँगें। उसमें सालाना ख़र्च (APR) और हर शुल्क लिखा होना चाहिए।",
    "फ़ैसला करने से पहले असली सालाना ब्याज की तुलना किसी बैंक से करें।",
  ],
  ...TRANSLATED.loanSteps,
};

export function stepsFor(result: { level: Level; loan: object | null; findings: { id: string }[] }, language: Language): string[] {
  const onlyLoanSigns = result.loan !== null && result.findings.every(({ id }) => id.startsWith("loan_"));
  return onlyLoanSigns ? LOAN_STEPS[language] : RESULT[language][result.level].steps;
}
