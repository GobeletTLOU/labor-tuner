export const TUNINGS = [
  {
    id: 'chromatic',
    name: 'Chromatique',
    category: 'Général',
    strings: null
  },
  {
    id: 'guitar-standard',
    name: 'Standard (E A D G B E)',
    category: 'Guitare',
    strings: [40, 45, 50, 55, 59, 64]
  },
  {
    id: 'guitar-drop-d',
    name: 'Drop D (D A D G B E)',
    category: 'Guitare',
    strings: [38, 45, 50, 55, 59, 64]
  },
  {
    id: 'guitar-eb',
    name: 'Eb Standard (D# G# C# F# A# D#)',
    category: 'Guitare',
    strings: [39, 44, 49, 54, 58, 63]
  },
  {
    id: 'guitar-d-standard',
    name: 'D Standard (D G C F A D)',
    category: 'Guitare',
    strings: [38, 43, 48, 53, 57, 62]
  },
  {
    id: 'guitar-drop-c',
    name: 'Drop C (C G C F A D)',
    category: 'Guitare',
    strings: [36, 43, 48, 53, 57, 62]
  },
  {
    id: 'guitar-open-g',
    name: 'Open G (D G D G B D)',
    category: 'Guitare',
    strings: [38, 43, 50, 55, 59, 62]
  },
  {
    id: 'guitar-dadgad',
    name: 'DADGAD (D A D G A D)',
    category: 'Guitare',
    strings: [38, 45, 50, 55, 57, 62]
  },
  {
    id: 'bass-4-standard',
    name: 'Basse 4 cordes (E A D G)',
    category: 'Basse',
    strings: [28, 33, 38, 43]
  },
  {
    id: 'bass-5-standard',
    name: 'Basse 5 cordes (B E A D G)',
    category: 'Basse',
    strings: [23, 28, 33, 38, 43]
  }
];

export function getTuningById(id) {
  return TUNINGS.find((t) => t.id === id) || TUNINGS[0];
}