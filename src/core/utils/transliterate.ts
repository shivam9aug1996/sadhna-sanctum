const PHONETIC_MAP: Record<string, string> = {
  om: 'ॐ',
  aum: 'ॐ',
  shri: 'श्री',
  shree: 'श्री',
  ram: 'राम',
  raam: 'राम',
  radhe: 'राधे',
  krishna: 'कृष्ण',
  shiv: 'शिव',
  shivaya: 'शिवाय',
  namah: 'नमः',
  jai: 'जय',
  sita: 'सीता',
  hanuman: 'हनुमान',
  hanumate: 'हनुमते',
  durga: 'दुर्गा',
  durgayei: 'दुर्गायै',
  lakshmi: 'लक्ष्मी',
  saraswati: 'सरस्वती',
  ganesh: 'गणेश',
  ganapataye: 'गणपतये',
  hare: 'हरे',
  waheguru: 'वाहेगुरु',
  narayan: 'नारायण',
  govind: 'गोविंद',
  hari: 'हरि',
};

export function transliteratePhonetic(input: string): string {
  return input
    .split(/\s+/)
    .map((word) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, '');
      return PHONETIC_MAP[clean] || word;
    })
    .join(' ');
}

export const SACRED_CHIPS = [
  'ॐ',
  'श्री',
  'राधे',
  'कृष्ण',
  'राम',
  'शिव',
  'नमः',
  'शिवाय',
  'जय',
  'हनुमते',
];
