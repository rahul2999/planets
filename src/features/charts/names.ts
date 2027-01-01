import { createContext, useContext } from 'react';
import { signs } from '../../astrology/chart';
import { planets } from '../../astrology/sky';
import { divisions, type Division } from '../../astrology/divisions';
const hindi = 'सूर्य चंद्र मंगल बुध गुरु शुक्र शनि राहु केतु मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन';
const chartWords =
  'राशि नवांश दशांश होरा द्रेष्काण चतुर्थांश पंचमांश षष्ठांश अष्टमांश रुद्रांश सप्तमांश द्वादशांश षोडशांश विंशांश चतुर्विंशांश सप्तविंशांश त्रिंशांश खवेदांश अक्षवेदांश षष्ट्यंश नवनवांश अष्टोत्तरांश द्वादशद्वादशांश सूर्य चंद्र';
const chartOrder: Division[] = [
  'D1',
  'D9',
  'D10',
  'D2',
  'D3',
  'D4',
  'D5',
  'D6',
  'D8',
  'D11',
  'D7',
  'D12',
  'D16',
  'D20',
  'D24',
  'D27',
  'D30',
  'D40',
  'D45',
  'D60',
  'D81',
  'D108',
  'D144',
  'Sun',
  'Moon',
];
// Shared Sanskrit chart names use equivalent letters in the Indic script blocks.
function script(base: number) {
  return Array.from(chartWords, (c) =>
    c === ' ' ? c : String.fromCharCode(c.charCodeAt(0) - 0x900 + base),
  ).join('');
}
const dictionary = {
  English: [[...planets, ...signs].join(' '), '', 'en'],
  Sanskrit: [
    'Surya Chandra Mangala Budha Guru Shukra Shani Rahu Ketu Mesha Vrishabha Mithuna Karka Simha Kanya Tula Vrischika Dhanu Makara Kumbha Meena',
    '',
    'sa-Latn',
  ],
  Hindi: [hindi, chartWords, 'hi'],
  Marathi: [
    hindi.replace('मंगल', 'मंगळ').replace('राहु', 'राहू').replace('केतु', 'केतू').replace('गुरु', 'गुरू'),
    chartWords.replace('राशि', 'राशी'),
    'mr',
  ],
  Bengali: [
    'সূর্য চন্দ্র মঙ্গল বুধ বৃহস্পতি শুক্র শনি রাহু কেতু মেষ বৃষ মিথুন কর্কট সিংহ কন্যা তুলা বৃশ্চিক ধনু মকর কুম্ভ মীন',
    script(0x980).replaceAll('঵', 'ব'),
    'bn',
  ],
  Gujarati: [
    'સૂર્ય ચંદ્ર મંગળ બુધ ગુરુ શુક્ર શનિ રાહુ કેતુ મેષ વૃષભ મિથુન કર્ક સિંહ કન્યા તુલા વૃશ્ચિક ધન મકર કુંભ મીન',
    script(0xa80),
    'gu',
  ],
  Odia: [
    'ସୂର୍ଯ୍ୟ ଚନ୍ଦ୍ର ମଙ୍ଗଳ ବୁଧ ବୃହସ୍ପତି ଶୁକ୍ର ଶନି ରାହୁ କେତୁ ମେଷ ବୃଷ ମିଥୁନ କର୍କଟ ସିଂହ କନ୍ୟା ତୁଳା ବିଛା ଧନୁ ମକର କୁମ୍ଭ ମୀନ',
    script(0xb00).replaceAll('ଵ', 'ବ'),
    'or',
  ],
  Tamil: [
    'சூரியன் சந்திரன் செவ்வாய் புதன் குரு சுக்கிரன் சனி ராகு கேது மேஷம் ரிஷபம் மிதுனம் கடகம் சிம்மம் கன்னி துலாம் விருச்சிகம் தனுசு மகரம் கும்பம் மீனம்',
    'ராசி நவாம்சம் தசாம்சம் ஹோரை திரேக்காணம் சதுர்த்தாம்சம் பஞ்சாம்சம் ஷஷ்டாம்சம் அஷ்டாம்சம் ருத்ராம்சம் சப்தாம்சம் துவாதசாம்சம் சோடசாம்சம் விம்சாம்சம் சதுர்விம்சாம்சம் சப்தவிம்சாம்சம் திரிம்சாம்சம் கவெதாம்சம் அக்ஷவேதாம்சம் ஷஷ்டியாம்சம் நவநவாம்சம் அஷ்டோத்தராம்சம் துவாதசதுவாதசாம்சம் சூரியன் சந்திரன்',
    'ta',
  ],
  Telugu: [
    'సూర్యుడు చంద్రుడు కుజుడు బుధుడు గురుడు శుక్రుడు శని రాహువు కేతువు మేషం వృషభం మిథునం కర్కాటకం సింహం కన్య తుల వృశ్చికం ధనుస్సు మకరం కుంభం మీనం',
    script(0xc00),
    'te',
  ],
  Kannada: [
    'ಸೂರ್ಯ ಚಂದ್ರ ಮಂಗಳ ಬುಧ ಗುರು ಶುಕ್ರ ಶನಿ ರಾಹು ಕೇತು ಮೇಷ ವೃಷಭ ಮಿಥುನ ಕರ್ಕಾಟಕ ಸಿಂಹ ಕನ್ಯಾ ತುಲಾ ವೃಶ್ಚಿಕ ಧನು ಮಕರ ಕುಂಭ ಮೀನ',
    script(0xc80),
    'kn',
  ],
  Malayalam: [
    'സൂര്യൻ ചന്ദ്രൻ ചൊവ്വ ബുധൻ വ്യാഴം ശുക്രൻ ശനി രാഹു കേതു മേടം ഇടവം മിഥുനം കർക്കടകം ചിങ്ങം കന്നി തുലാം വൃശ്ചികം ധനു മകരം കുംഭം മീനം',
    script(0xd00),
    'ml',
  ],
};
export type Language = keyof typeof dictionary;
export const languages = Object.keys(dictionary) as Language[];
export const ChartContext = createContext<{
  language: Language;
  outer: boolean;
  setOuter: (outer: boolean) => void;
}>({ language: 'English', outer: true, setOuter: () => {} });
export function useChartDisplay() {
  return useContext(ChartContext);
}
export function labels(language: Language) {
  const [words, titles, lang] = dictionary[language];
  const list = words.split(' '),
    charts = titles.split(' ');
  const native = Boolean(titles);
  const segmenter = native && typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(lang) : null;
  const short = (s: string, n: number) =>
    segmenter
      ? Array.from(segmenter.segment(s), (part) => part.segment)
          .slice(0, 2)
          .join('')
      : s.slice(0, n);
  const planet = (name: string) => list[planets.indexOf(name)] ?? name;
  const division = (id: Division) => charts[chartOrder.indexOf(id)] || divisions[id][0];
  return {
    lang,
    native,
    planet,
    division,
    short,
    sign: (i: number) => list[i + 9],
    title: (id: Division) => id + ' · ' + division(id),
  };
}
export function useNames() {
  return labels(useChartDisplay().language);
}
