import { writable } from 'svelte/store';

const STORAGE_KEY = 'lab0r_tuner_config_v1';

const DEFAULT_CONFIG = {
  tuningId: 'chromatic',
  displayMode: 'galva', // 'line' | 'galva' | 'strobe'
  a4: 440,
  toleranceCents: 2,
  noiseGateEnabled: true,
  noiseGateDb: -62
};

function loadConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...DEFAULT_CONFIG };
    return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function createConfigStore() {
  const { subscribe, update, set } = writable(loadConfig());

  function save(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Ignore en mode navigation privée strict
    }
  }

  return {
    subscribe,
    setTuning(tuningId) {
      update((cfg) => {
        const next = { ...cfg, tuningId };
        save(next);
        return next;
      });
    },
    setDisplayMode(displayMode) {
      update((cfg) => {
        const next = { ...cfg, displayMode };
        save(next);
        return next;
      });
    },
    setA4(a4) {
      update((cfg) => {
        const next = { ...cfg, a4 };
        save(next);
        return next;
      });
    },
    setTolerance(toleranceCents) {
      update((cfg) => {
        const next = { ...cfg, toleranceCents };
        save(next);
        return next;
      });
    },
    setNoiseGateEnabled(noiseGateEnabled) {
      update((cfg) => {
        const next = { ...cfg, noiseGateEnabled: Boolean(noiseGateEnabled) };
        save(next);
        return next;
      });
    },
    setNoiseGateDb(noiseGateDb) {
      update((cfg) => {
        const next = { ...cfg, noiseGateDb: Number(noiseGateDb) };
        save(next);
        return next;
      });
    },
    reset() {
      const next = { ...DEFAULT_CONFIG };
      save(next);
      set(next);
    }
  };
}

export const configStore = createConfigStore();