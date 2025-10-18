export const cleanTranscript = (text: string, autoClean: boolean): string => {
  if (!autoClean) return text;

  // Remove filler words
  const fillers = [
    /\b(um|uh|uhm|like|you know|I mean|sort of|kind of|basically|actually|literally)\b/gi,
    /\b(well|so|anyway|just|really)\b(?=\s)/gi,
  ];

  let cleaned = text;
  fillers.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });

  // Merge sentence fragments
  cleaned = cleaned
    // Remove multiple spaces
    .replace(/\s+/g, ' ')
    // Fix spacing around punctuation
    .replace(/\s+([.,!?])/g, '$1')
    // Capitalize after periods
    .replace(/\.\s+([a-z])/g, (match, letter) => `. ${letter.toUpperCase()}`)
    // Remove trailing spaces
    .trim();

  return cleaned;
};

export const FILLER_WORDS = [
  'um', 'uh', 'uhm', 'like', 'you know', 'I mean',
  'sort of', 'kind of', 'basically', 'actually', 'literally'
];
