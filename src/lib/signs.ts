export type Kind = "message" | "loan";

export interface Sign {
  /** Strong signs are enough for a high-risk result on their own. */
  strong: boolean;
  /** What Prism is asked about the text. */
  question: string;
  yes: string;
  no: string;
  /** What the user reads. */
  label: string;
  /** The sign can't be true unless the text matches this. */
  needs?: RegExp;
  /** The sign is about something missing, so no line can show it. */
  absent?: boolean;
  /** Only shown with a line from the text, however sure Prism is. */
  needsLine?: boolean;
}

/** Warning signs looked for in every text. */
export const MESSAGE_SIGNS = {
  secret: {
    strong: true,
    question: "Is the reader asked to give an OTP, PIN, CVV or password to a caller, sender, website or app? Handing a parcel delivery code to the delivery agent at the door does not count",
    yes: "Someone asks the reader to send, read out or type in an OTP, PIN, CVV or password for them",
    no: "No such request. These count as no: only delivering an OTP, warning the reader not to share it, or a parcel delivery code to give the delivery agent at the door",
    label: "It asks for an OTP, PIN or password. A real bank never asks for these.",
  },
  pay_first: {
    strong: true,
    question: "Is the reader promised a prize, refund, gift, job, held parcel, approved loan, house visit or release from a case, but told to pay a fee, tax or deposit first to get it?",
    yes: "Something is promised or held back, such as a prize, refund, job, parcel, loan, house or flat visit, or clearance, and the reader must pay first to get it",
    no: "No payment is asked for, a loan's fee is only deducted from the loan money, or the reader is paying for something ordinary: a bill, school fee, recharge, subscription, rent, ticket, shopping or a card due",
    label: "It wants you to pay first to receive something.",
  },
  fake_police: {
    strong: true,
    question: "Does someone claiming to be police or another authority threaten the reader with arrest or a case over a call or message?",
    yes: "Someone claiming to be police, CBI, customs, a court or a similar authority threatens arrest or a case, or orders the reader to stay on a call",
    no: "No such threat. News or advice about these scams counts as no",
    label: "It threatens arrest or a police case. Police do not arrest people over a phone or video call.",
  },
  install_app: {
    strong: true,
    question: "Is the reader told to install a screen-sharing app, or to install an app from a file, link or chat instead of an app store? A lender's terms for using its own loan app do not count",
    yes: "The reader is asked to install a screen-sharing or remote-control app, or an app file from a link or chat",
    no: "No such request, advice not to do this, using a company's own app from the app store, or loan terms that apply when the lender's app is installed",
    label: "It asks you to install an app that could let someone control your phone.",
  },
  upi_receive: {
    strong: true,
    question: "Is the reader told to scan a QR code, approve a request or enter a UPI PIN in order to receive money?",
    yes: "The reader is told to scan, approve or enter a PIN to receive money",
    no: "No such instruction, or it is for making a payment the reader chose",
    label: "It says to scan or approve something to receive money. Doing that sends money out.",
  },
  big_returns: {
    strong: true,
    question: "Does the text promise that the reader will earn guaranteed or unusually high profits, or easy income? Money that is borrowed and must be repaid is not income",
    yes: "It promises guaranteed profit, doubled money or high pay for very easy tasks",
    no: "No such promise. Normal bank interest, an ordinary job, or loan money paid out and collected back counts as no",
    label: "It promises easy or guaranteed money.",
  },
  family_money: {
    strong: true,
    question: "Does the sender say they are writing from a new, borrowed or different phone or number, and ask for money?",
    yes: "The sender says their phone or number is new, lost, broken or borrowed, claims to know the reader, and asks for money",
    no: "The sender says nothing about a new, lost or borrowed phone or number, or asks for no money. A family member simply asking for money counts as no",
    label: "Someone on a new number says they know you and asks for money.",
    needsLine: true,
  },
  wrong_transfer: {
    strong: true,
    question: "Does the sender claim they sent the reader money by mistake and ask the reader to send it back?",
    yes: "The sender says money reached the reader by mistake and asks the reader to return it",
    no: "No such claim, a bank says it will reverse the money by itself, or a friend asks for a share of a cost or an ordinary debt",
    label: "It says money came to you by mistake and asks you to send it back. Check your real balance first, and let the bank return it.",
    needsLine: true,
  },
  blackmail: {
    strong: true,
    question: "Does the sender threaten to share or publish private photos, videos or secrets of the reader unless the reader pays or obeys?",
    yes: "The sender threatens to share private photos, videos or secrets unless paid or obeyed",
    no: "No such threat. A threat of arrest or a police case, sharing ordinary photos or videos, or advice about blackmail counts as no",
    label: "It threatens to share private photos or videos. Paying usually brings more demands.",
    needsLine: true,
  },
  call_forward: {
    strong: true,
    question: "Does a caller or message push the reader to dial a star code such as *21* or *401* followed by someone else's phone number, or to forward their calls?",
    yes: "The reader is told to dial a star code with a phone number, or to forward calls, for a parcel, network, bank or similar reason",
    no: "No such instruction, or it only explains how to use, check or turn off call forwarding on one's own phone",
    label: "It asks you to dial a code that can send your calls, and OTP calls, to someone else.",
    // A star code, written or spoken, or the word "forward" together with a phone number.
    needs: /\*\s*\d{2,3}\s*\*|\bstar\b|स्टार|ஸ்டார்|స్టార్|ಸ್ಟಾರ್|സ്റ്റാർ|স্টার|સ્ટાર|ਸਟਾਰ|ଷ୍ଟାର|(?=[\s\S]*(?:forward|फ़ॉरवर्ड|फॉरवर्ड|ஃபார்வர்ட்|பார்வர்ட்|ఫార్వర్డ్|ಫಾರ್ವರ್ಡ್|ഫോർവേഡ്|ഫോർവേർഡ്|ফরওয়ার্ড|ફોરવર્ડ|ਫਾਰਵਰਡ|ଫରୱାର୍ଡ))(?=[\s\S]*[6-9](?:[\s-]?\d){9})/i,
    needsLine: true,
  },
  threat: {
    strong: false,
    question: "Does the text threaten a loss that happens today, tonight or within hours unless the reader acts at once?",
    yes: "It threatens a blocked account, power cut, arrest or similar loss today, tonight, within hours or immediately",
    no: "No urgent threat. An ordinary bill or reminder that gives a due date days away and says what happens after it counts as no",
    label: "It threatens you and hurries you, to leave you no time to think.",
  },
  link_login: {
    strong: false,
    question: "Is the reader asked to open a link to update KYC, log in, claim money or enter personal details?",
    yes: "The reader is asked to use a link in the text to update KYC, log in, claim money or enter details",
    no: "There is no link, or the link is not for this",
    label: "It asks you to use a link to log in or give your details.",
    needs: /https?:|www\.|\b[\w-]+\.(com|in|co|org|net|info|xyz|top|app|online|site|shop|link|ly|me)\b|link|click|लिंक|क्लिक|லிங்க்|கிளிக்|లింక్|క్లిక్|ಲಿಂಕ್|ಕ್ಲಿಕ್|ലിങ്ക|ക്ലിക്ക|লিংক|লিঙ্ক|ক্লিক|લિંક|ક્લિક|ਲਿੰਕ|ਕਲਿੱਕ|ਕਲਿਕ|ଲିଙ୍କ|କ୍ଲିକ/i,
  },
  private_contact: {
    strong: false,
    question: "Does a supposed company or official tell the reader to call or message an ordinary mobile number?",
    yes: "A supposed bank, company or office gives a personal-looking mobile number or WhatsApp to contact",
    no: "No such number is given, or the sender is a private person",
    label: "It gives an ordinary mobile number for a bank, company or office.",
    needs: /[6-9६-९৬-৯੬-੯૬-૯୬-୯௬-௯౬-౯೬-೯൬-൯](?:[\s-]?\p{Nd}){9}|whats\s?app|telegram|wa\.me|t\.me|व्हाट्सऐप|व्हाट्सएप|टेलीग्राम|வாட்ஸ்\s?அப்|டெலிகிராம்|వాట్సాప్|టెలిగ్రామ్|ವಾಟ್ಸ್\s?ಆಪ್|ವಾಟ್ಸಾಪ್|ವಾಟ್ಸಪ್|ಟೆಲಿಗ್ರಾಂ|വാട്[\p{L}\p{M}]*പ്പ|ടെലിഗ്രാം|व्हॉट्सअ[ॅ]?प|হোয়াটসঅ্যাপ|টেলিগ্রাম|વોટ્સએપ|વ્હોટ્સએપ|ટેલિગ્રામ|ਵਟਸਐਪ|ਵੱਟਸਐਪ|ਵਟਸਐਪ|ਟੈਲੀਗ੍ਰਾਮ|ହ୍ୱାଟସ୍?ଆପ|ଟେଲିଗ୍ରାମ/iu,
  },
} satisfies Record<string, Sign>;

/** Extra signs for loan offers and papers. */
export const LOAN_SIGNS = {
  loan_phone_access: {
    strong: true,
    question: "Does the lender want access to the borrower's contacts, photos or messages, or may it contact the borrower's friends and family?",
    yes: "The lender gets access to contacts, photos or messages, or may contact other people about the loan",
    no: "Neither is mentioned. Contacting a named guarantor counts as no",
    label: "The lender can see your contacts or photos, or call people you know.",
  },
  loan_blank: {
    strong: true,
    question: "Must the borrower hand over signed blank cheques or signed blank papers?",
    yes: "Signed blank cheques or blank signed papers are required",
    no: "This is not required",
    label: "It asks for signed blank cheques or papers.",
    needs: /che(que|ck)|blank|காசோலை|வெற்று|செக்|चेक|कोर[ाेी]|ख़?खाली|ब्लैंक|कोऱ्या|చెక్కు|చెక్|ఖాళీ|ಚೆಕ್|ಖಾಲಿ|ചെക്ക|ബ്ലാങ്ക്|চেক|ফাঁকা|ব্ল্যাঙ্ক|ચેક|કોર[ાોી]|ખાલી|ਚੈੱ?ਕ|\u0A16\u0A3C?ਾਲੀ|\u0A59ਾਲੀ|ਕੋਰੇ|ଚେକ|ଖାଲି/i,
  },
  loan_change_terms: {
    strong: false,
    question: "Can the lender raise the interest or change the terms without the borrower agreeing?",
    yes: "The lender may change the rate, fees or terms on its own decision or without notice",
    no: "This is not stated, or the rate only follows a named public benchmark",
    label: "The lender can change the interest or rules without asking you.",
  },
  loan_penalty: {
    strong: false,
    question: "Are there heavy or daily penalties for paying late?",
    yes: "Late payment brings a daily charge, penalty on penalty, or another heavy charge",
    no: "No late charge is stated, or it is small and one-time",
    label: "The charges for paying late are heavy.",
  },
  loan_no_rate: {
    strong: false,
    question: "Is a yearly interest rate missing from the loan offer or paper?",
    yes: "No yearly interest rate or APR is stated",
    no: "A yearly interest rate or APR is stated",
    label: "It doesn't state a yearly interest rate.",
    absent: true,
  },
} satisfies Record<string, Sign>;

export const SIGNS: Record<string, Sign> = { ...MESSAGE_SIGNS, ...LOAN_SIGNS };
export const isLoanSign = (id: string) => Object.hasOwn(LOAN_SIGNS, id);
