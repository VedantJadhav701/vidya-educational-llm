export interface IndianLanguage {
  /** English name, also what we send to the model as the language option. */
  name: string;
  /** Endonym written in its own script. */
  native: string;
  script: string;
  /** BCP-47 tag used for speech synthesis. */
  bcp47: string;
  /** A sample student question in this language. */
  sample: string;
}

export const LANGUAGES: IndianLanguage[] = [
  { name: 'English', native: 'English', script: 'Latin', bcp47: 'en-IN', sample: 'Why is the sky blue?' },
  { name: 'Hindi', native: 'हिन्दी', script: 'Devanagari', bcp47: 'hi-IN', sample: 'प्रकाश संश्लेषण क्या है?' },
  { name: 'Marathi', native: 'मराठी', script: 'Devanagari', bcp47: 'mr-IN', sample: 'गुरुत्वाकर्षण म्हणजे काय?' },
  { name: 'Bengali', native: 'বাংলা', script: 'Bengali', bcp47: 'bn-IN', sample: 'নিউটনের গতিসূত্র কী?' },
  { name: 'Tamil', native: 'தமிழ்', script: 'Tamil', bcp47: 'ta-IN', sample: 'ஒளிச்சேர்க்கை என்றால் என்ன?' },
  { name: 'Telugu', native: 'తెలుగు', script: 'Telugu', bcp47: 'te-IN', sample: 'ఆమ్లాలు అంటే ఏమిటి?' },
  { name: 'Kannada', native: 'ಕನ್ನಡ', script: 'Kannada', bcp47: 'kn-IN', sample: 'ಪೈಥಾಗರಸ್ ಪ್ರಮೇಯ ಎಂದರೇನು?' },
  { name: 'Malayalam', native: 'മലയാളം', script: 'Malayalam', bcp47: 'ml-IN', sample: 'കോശം എന്നാൽ എന്ത്?' },
  { name: 'Gujarati', native: 'ગુજરાતી', script: 'Gujarati', bcp47: 'gu-IN', sample: 'ઘર્ષણ બળ શું છે?' },
  { name: 'Punjabi', native: 'ਪੰਜਾਬੀ', script: 'Gurmukhi', bcp47: 'pa-IN', sample: 'ਊਰਜਾ ਕੀ ਹੈ?' },
  { name: 'Maithili', native: 'मैथिली', script: 'Devanagari', bcp47: 'hi-IN', sample: 'परमाणु की होइत अछि?' },
];

export const SCRIPT_COUNT = new Set(LANGUAGES.map((l) => l.script)).size;

const SCRIPT_RANGES: { re: RegExp; bcp47: string }[] = [
  { re: /[ঀ-৿]/, bcp47: 'bn-IN' },
  { re: /[஀-௿]/, bcp47: 'ta-IN' },
  { re: /[ఀ-౿]/, bcp47: 'te-IN' },
  { re: /[ಀ-೿]/, bcp47: 'kn-IN' },
  { re: /[ഀ-ൿ]/, bcp47: 'ml-IN' },
  { re: /[઀-૿]/, bcp47: 'gu-IN' },
  { re: /[਀-੿]/, bcp47: 'pa-IN' },
  { re: /[ऀ-ॿ]/, bcp47: 'hi-IN' },
];

/**
 * Picks a speech-synthesis voice tag for a passage.
 * The user's explicit language choice wins; otherwise the script decides.
 */
export function speechLangFor(text: string, chosen?: string): string {
  const picked = LANGUAGES.find((l) => l.name === chosen);
  if (picked && picked.name !== 'English') return picked.bcp47;
  for (const { re, bcp47 } of SCRIPT_RANGES) if (re.test(text)) return bcp47;
  return 'en-IN';
}
