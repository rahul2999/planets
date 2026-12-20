import { catalogue } from '../../astrology/yogas/catalogue';
// Interpretive text stays independent of the rules used to calculate a match.
export interface Interpretation {
  benefit: string;
  challenge: string;
}

export const interpretations: Record<string, Interpretation> = {
  ...Object.fromEntries(catalogue.map(({ name, benefit, challenge }) => [name, { benefit, challenge }])),
  'Gaja Kesari': {
    benefit: 'Jupiter’s link with the Moon suggests sound judgment and a gift for giving reassuring advice.',
    challenge: 'Confidence in a familiar answer can make it easy to miss what someone is actually asking.',
  },
  'Budha Aditya': {
    benefit:
      'Mercury and the Sun connect quick thinking with the confidence to explain a complex idea clearly.',
    challenge:
      'Identifying closely with an idea can make a useful correction feel like a personal criticism.',
  },
  'Chandra Mangala': {
    benefit:
      'The Moon and Mars link instinct with initiative, such as spotting a need and starting a venture to meet it.',
    challenge:
      'A strong first reaction can lead to quick spending or a sharp reply before the facts are clear.',
  },
  'Dharma Karmadhipati': {
    benefit:
      'The link between learning and work can help turn a guiding principle into a vocation or a teaching role.',
    challenge:
      'A strong sense of calling can make a change of career or a practical compromise feel like a betrayal of values.',
  },
  Ruchaka: {
    benefit: 'Mars favours courage, decisive action and taking charge when others hesitate.',
    challenge: 'Treating every disagreement as a contest can wear down cooperation.',
  },
  Bhadra: {
    benefit: 'Mercury favours precise speech and the ability to see both sides of a negotiation.',
    challenge: 'A talent for finding flaws can turn a useful discussion into a debate over minor details.',
  },
  Hamsa: {
    benefit: 'Jupiter favours learning, generosity and guiding others through ethical questions.',
    challenge:
      'A trusted teacher can become too attached to one school of thought or offer advice before listening.',
  },
  Malavya: {
    benefit:
      'Venus favours artistic judgment and a knack for making shared spaces and relationships feel welcoming.',
    challenge: 'Keeping the atmosphere pleasant can mean putting off a necessary conversation.',
  },
  Shasha: {
    benefit: 'Saturn favours patient leadership and the discipline to keep a long project on course.',
    challenge: 'A preference for order can become rigid when a team needs room to try a different approach.',
  },
  Parivartana: {
    benefit:
      'Skills developed in one area of life can support the other, such as using experience from a hobby at work.',
    challenge:
      'The same connection can carry pressure both ways. A setback in one area may take time away from the other.',
  },
  'Neecha Bhanga': {
    benefit:
      'Support from the sign ruler can soften a difficult placement, suggesting a skill developed through practice.',
    challenge: 'Expecting the difficulty to disappear can hide how much support or effort still matters.',
  },
  'Viparita Raja': {
    benefit:
      'Solving an awkward problem can build expertise, such as learning to lead while rescuing a stalled project.',
    challenge:
      'Being valued for handling crises can make it hard to step away from constant troubleshooting.',
  },
  Adhi: {
    benefit:
      'The planets around the sign opposite the Moon suggest diplomacy and the ability to coordinate people with competing needs.',
    challenge: 'Always taking the mediator role can leave little room to express a preference of your own.',
  },
  Amala: {
    benefit: 'The tenth-house emphasis suggests earning trust through consistent, principled work in public.',
    challenge: 'Protecting a good reputation can make it harder to admit a mistake early.',
  },
  Saraswati: {
    benefit:
      'Language, learning and artistry come together in activities such as writing, teaching or composing music.',
    challenge: 'Pursuing several interests at once can leave promising work unfinished.',
  },
  Lakshmi: {
    benefit:
      'Personal initiative and support from teachers or mentors can help make good use of opportunities and share the benefits.',
    challenge:
      'Taking favourable circumstances for granted can obscure the effort and help that made them possible.',
  },
  'Raja · angular and trinal lords': {
    benefit:
      'The link between talent and responsibility suggests opportunities to lead or influence a group.',
    challenge:
      'Recognition can bring pressure to accept responsibilities beyond the time or authority available.',
  },
  Dhana: {
    benefit:
      'The connection between skills and resources suggests a knack for turning knowledge or creative work into income.',
    challenge: 'An exciting opportunity can draw attention away from the cost and effort of sustaining it.',
  },
  Sunapha: {
    benefit:
      'The emphasis is on self-reliance, especially building skills and resources through personal effort.',
    challenge:
      'Pride in doing things independently can make it hard to ask for help when it would save time.',
  },
  Anapha: {
    benefit:
      'Composure and the ability to enjoy time alone can help someone stay steady under social pressure.',
    challenge: 'Keeping concerns private can leave others guessing when support would be welcome.',
  },
  Ubhayachari: {
    benefit:
      'Planets on both sides of the Sun suggest support for taking a visible role and bringing people together.',
    challenge: 'Being the person others look to can create competing demands on time and attention.',
  },
  // Dosha checks pair a concern with a constructive response.
  Manglik: {
    benefit: 'Use directness to state needs clearly and agree on how to handle disagreements.',
    challenge: 'A fast response in a tense conversation can sound harsher than intended.',
  },
  'Guru Chandal': {
    benefit: 'Question assumptions and compare what different teachers say about the same subject.',
    challenge: 'A striking new idea can be persuasive before its evidence has been checked.',
  },
  'Grahan combination': {
    benefit: 'Give impressions time to settle before deciding what an intense moment means.',
    challenge: 'One strong impression can overshadow other details of the situation.',
  },
  Shakata: {
    benefit: 'Keep a simple routine that works through both busy and quiet periods.',
    challenge: 'Judging progress by the most recent high or low can hide the longer trend.',
  },
  'Kala Sarpa': {
    benefit: 'Use concentrated attention on one priority while reserving time for other commitments.',
    challenge: 'A single goal can absorb so much attention that unrelated opportunities go unnoticed.',
  },
  Pitru: {
    benefit: 'Explore which family traditions feel meaningful and which expectations are open to discussion.',
    challenge: 'A sense of inherited duty can conflict with personal goals. This placement assigns no blame.',
  },
  Kemadruma: {
    benefit: 'Balance independent work with regular contact with people you trust.',
    challenge: 'Handling everything alone can make available support easy to overlook.',
  },
};
