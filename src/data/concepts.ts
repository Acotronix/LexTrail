export type Concept = {
  word: string;
  pronunciation: string;
  partOfSpeech: string;
  shortDefinition: string;
  detailedDefinition: string;
  example: string;
  companionNote: string;
  related: string[];
  foundation: string[];
};

export const starterConcepts: Concept[] = [
  {
    word: 'resilient',
    pronunciation: '/rɪˈzɪliənt/',
    partOfSpeech: 'adjective',
    shortDefinition: 'Able to recover and keep going after difficulty.',
    detailedDefinition:
      'Resilient describes something or someone that can absorb a challenge, adapt, and return to a useful or healthy state. It does not mean that difficulty has no effect; it means recovery is possible.',
    example: 'The resilient plant began growing again after the long, dry summer.',
    companionNote:
      'Think of resilience as flexibility with a way back. A resilient idea, material, or person can be changed by pressure without being defined by it.',
    related: ['adaptable', 'enduring', 'resourceful'],
    foundation: ['recovery', 'change', 'strength'],
  },
  {
    word: 'curious',
    pronunciation: '/ˈkjʊəriəs/',
    partOfSpeech: 'adjective',
    shortDefinition: 'Eager to learn, notice, or understand something.',
    detailedDefinition:
      'Curious describes a mind that wants to investigate rather than simply accept the first answer. Curiosity can be directed toward people, ideas, places, or everyday details.',
    example: 'Her curious question helped the whole group see the problem differently.',
    companionNote:
      'Curiosity is often the first step on a trail: one small question creates room for a better one.',
    related: ['inquisitive', 'wonder', 'explore'],
    foundation: ['questions', 'attention', 'learning'],
  },
];

export function findConcept(query: string): Concept | undefined {
  const normalized = query.trim().toLocaleLowerCase();
  return starterConcepts.find((concept) => concept.word === normalized);
}
