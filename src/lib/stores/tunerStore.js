import { writable } from 'svelte/store';
import { configStore } from './configStore.js';
import { getTuningById } from './tunings.js';
import {
  freqToMidi,
  midiToFreq,
  midiToNoteInfo,
  centsBetween,
  getAcceptableRange,
  clamp
} from '../utils/math.js';

const INITIAL_STATE = {
  isActive: false,
  noteName: '--',
  octave: '',
  fullName: '--',
  targetMidi: null,
  measuredFreq: 0,
  targetFreq: 0,
  minAcceptableFreq: 0,
  maxAcceptableFreq: 0,
  cents: 0,
  clampedCents: 0,
  isInTune: false,
  rms: 0
};

/**
 * Données temps réel brutes destinées aux vues Canvas (60/120 FPS).
 * Lu directement dans requestAnimationFrame sans déclencher la réactivité Svelte.
 */
export const liveTunerData = { ...INITIAL_STATE };

/**
 * Store réactif destiné au DOM (NoteDisplay.svelte), bridé à ~25 FPS pour la lisibilité.
 */
export const tunerStore = writable({ ...INITIAL_STATE });

let currentConfig = {
  tuningId: 'chromatic',
  displayMode: 'galva',
  a4: 440,
  toleranceCents: 2
};

let lockedMidi = null;
let lastDomPushTime = 0;
const DOM_UPDATE_INTERVAL_MS = 40; // ~25 Hz pour le texte
const CHROMATIC_HYSTERESIS_CENTS = 55; // Zone tampon avant de changer de demi-ton
const PRESET_HYSTERESIS_CENTS = 20;

configStore.subscribe((cfg) => {
  if (cfg.tuningId !== currentConfig.tuningId) {
    lockedMidi = null;
  }
  currentConfig = cfg;
});

function resolveTargetMidi(frequency) {
  const { tuningId, a4 } = currentConfig;
  const tuning = getTuningById(tuningId);

  // Mode chromatique avec hystérésis
  if (!tuning.strings) {
    const floatMidi = freqToMidi(frequency, a4);
    const nearestMidi = Math.round(floatMidi);

    if (lockedMidi !== null && lockedMidi !== nearestMidi) {
      const lockedFreq = midiToFreq(lockedMidi, a4);
      const diffFromLocked = Math.abs(centsBetween(frequency, lockedFreq));
      if (diffFromLocked < CHROMATIC_HYSTERESIS_CENTS) {
        return lockedMidi;
      }
    }

    lockedMidi = nearestMidi;
    return nearestMidi;
  }

  // Mode accordage prédéfini : recherche de la corde la plus proche en cents
  let bestMidi = tuning.strings[0];
  let bestDiff = Infinity;

  for (const stringMidi of tuning.strings) {
    const targetFreq = midiToFreq(stringMidi, a4);
    const diff = Math.abs(centsBetween(frequency, targetFreq));
    if (diff < bestDiff) {
      bestDiff = diff;
      bestMidi = stringMidi;
    }
  }

  // Hystérésis entre cordes d'un même preset
  if (lockedMidi !== null && lockedMidi !== bestMidi && tuning.strings.includes(lockedMidi)) {
    const lockedFreq = midiToFreq(lockedMidi, a4);
    const lockedDiff = Math.abs(centsBetween(frequency, lockedFreq));
    if (lockedDiff - bestDiff < PRESET_HYSTERESIS_CENTS) {
      return lockedMidi;
    }
  }

  lockedMidi = bestMidi;
  return bestMidi;
}

function pushToDom(force = false) {
  const now = performance.now();
  if (force || now - lastDomPushTime >= DOM_UPDATE_INTERVAL_MS) {
    lastDomPushTime = now;
    tunerStore.set({ ...liveTunerData });
  }
}

/**
 * Appelé par AudioEngine à chaque mesure valide du Worklet.
 */
export function updatePitch(frequency, rms = 0) {
  if (!frequency || frequency <= 0 || !Number.isFinite(frequency)) {
    setSilence();
    return;
  }

  const { a4, toleranceCents } = currentConfig;
  const targetMidi = resolveTargetMidi(frequency);
  const noteInfo = midiToNoteInfo(targetMidi);
  const targetFreq = midiToFreq(targetMidi, a4);
  const cents = centsBetween(frequency, targetFreq);
  const { minHz, maxHz } = getAcceptableRange(targetFreq, toleranceCents);

  liveTunerData.isActive = true;
  liveTunerData.noteName = noteInfo.name;
  liveTunerData.octave = noteInfo.octave;
  liveTunerData.fullName = noteInfo.fullName;
  liveTunerData.targetMidi = targetMidi;
  liveTunerData.measuredFreq = frequency;
  liveTunerData.targetFreq = targetFreq;
  liveTunerData.minAcceptableFreq = minHz;
  liveTunerData.maxAcceptableFreq = maxHz;
  liveTunerData.cents = cents;
  liveTunerData.clampedCents = clamp(cents, -50, 50);
  liveTunerData.isInTune = Math.abs(cents) <= toleranceCents;
  liveTunerData.rms = rms;

  pushToDom(false);
}

/**
 * Appelé par AudioEngine lorsque le Noise Gate détecte le silence (ou absence de note).
 */
export function setSilence(rms = 0) {
  liveTunerData.rms = rms;
  if (!liveTunerData.isActive) return;

  liveTunerData.isActive = false;
  pushToDom(true);
}

/**
 * Met à jour uniquement le niveau RMS temps réel pour le vu-mètre (sans toucher au DOM).
 */
export function updateRms(rms = 0) {
  liveTunerData.rms = rms;
}

/**
 * Réinitialise complètement l'état (ex: changement de micro ou arrêt).
 */
export function resetTuner() {
  lockedMidi = null;
  Object.assign(liveTunerData, INITIAL_STATE);
  pushToDom(true);
}