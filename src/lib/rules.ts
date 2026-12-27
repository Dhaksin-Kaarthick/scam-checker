import { linesOf } from "./text";

/** A warning found by plain code, in case the model misses it. */
export interface RuleHit {
  id: string;
  label: string;
  quote: string;
}

export const RULES: { id: string; label: string; test: RegExp }[] = [
  {
    id: "remote_app_name",
    label: "It names an app that can share or control your screen.",
    test: /\b(any\s?desk|team\s?viewer|quick\s?support|rust\s?desk|air\s?droid)\b/i,
  },
  { id: "app_file", label: "It sends an app file (APK) instead of using the app store.", test: /\.apk\b|\bapk (file|app|link)\b/i },
  {
    id: "digital_arrest",
    label: "It mentions “digital arrest”. No such thing exists in Indian law.",
    test: /digital\s+arrest|डिजिटल\s+अरेस्ट|டிஜிட்டல்\s+(அரெஸ்ட்|கைது)|डिजिटल\s+अटक|డిజిటల్\s+అరెస్ట్|ಡಿಜಿಟಲ್\s+(ಅರೆಸ್ಟ್|ಬಂಧನ)|ഡിജിറ്റൽ\s+അറസ്റ്റ|ডিজিটাল\s+(অ্যারেস্ট|গ্রেফতার|গ্রেপ্তার)|ડિજિટલ\s+(અરેસ્ટ|ધરપકડ)|ਡਿਜੀਟਲ\s+(ਅਰੈਸਟ|ਗ੍ਰਿ(\u0A2B\u0A3C?|\u0A5E)ਤਾਰੀ)|ଡିଜିଟାଲ\s*(ଆରେଷ୍ଟ|ଗିରଫ)/i,
  },
  {
    id: "hidden_link",
    label: "It has a shortened or disguised link, so you can't see where it goes.",
    test: /\b(bit\.ly|tinyurl\.com|t\.ly|cutt\.ly|is\.gd|rb\.gy|shorturl\.at)\/|https?:\/\/\d{1,3}(\.\d{1,3}){3}|\bxn--/i,
  },
];

export function runRules(text: string): RuleHit[] {
  const lines = linesOf(text);
  return RULES.flatMap(({ id, label, test }) => {
    const quote = lines.find((line) => test.test(line));
    return quote ? [{ id, label, quote }] : [];
  });
}
