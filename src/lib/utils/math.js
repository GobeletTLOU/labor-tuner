export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Convertit un numéro de note MIDI en fréquence (Hz) selon le diapason A4.
 */
export function midiToFreq(midi, a4 = 440) {
  return a4 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Convertit une fréquence (Hz) en numéro MIDI continu (flottant).
 */
export function freqToMidi(freq, a4 = 440) {
  return 69 + 12 * Math.log2(freq / a4);
}

/**
 * Calcule l'écart exact en cents entre une fréquence mesurée et une fréquence cible.
 */
export function centsBetween(measuredFreq, targetFreq) {
  return 1200 * Math.log2(measuredFreq / targetFreq);
}

/**
 * Retourne le nom de la note et son octave à partir d'un numéro MIDI entier.
 */
export function midiToNoteInfo(midi) {
  const rounded = Math.round(midi);
  const name = NOTE_NAMES[((rounded % 12) + 12) % 12];
  const octave = Math.floor(rounded / 12) - 1;
  return {
    midi: rounded,
    name,
    octave,
    fullName: `${name}${octave}`
  };
}

/**
 * Calcule la plage de fréquences acceptables (en Hz) autour d'une cible pour une tolérance en cents.
 */
export function getAcceptableRange(targetFreq, toleranceCents = 2) {
  const ratio = Math.pow(2, toleranceCents / 1200);
  return {
    minHz: targetFreq / ratio,
    maxHz: targetFreq * ratio
  };
}

/**
 * Interpolation linéaire (lissage des mouvements Canvas).
 */
export function lerp(start, end, factor) {
  return start + (end - start) * factor;
}

/**
 * Contraint une valeur entre min et max.
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}