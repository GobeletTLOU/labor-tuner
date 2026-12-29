class PitchProcessor extends AudioWorkletProcessor {
  constructor() {
    super();

    this.windowSize = sampleRate > 50000 ? 2048 : 1024;
    this.minTau = Math.max(2, Math.floor(sampleRate / 1500)); // ~1500 Hz max
    this.maxTau = Math.ceil(sampleRate / 27); // ~27 Hz min (couvre basse 5 cordes B0)
    this.bufferSize = this.windowSize + this.maxTau + 2;

    // Analyse tous les 384 échantillons à 48 kHz (~125 Hz -> aligné écrans 120 Hz)
    this.hopSize = sampleRate > 50000 ? 768 : 384;

    this.buffer = new Float32Array(this.bufferSize);
    this.yinBuffer = new Float32Array(this.maxTau + 1);

    this.samplesSinceLastAnalysis = 0;
    this.totalSamplesCollected = 0;
    this.missedPitchFrames = 0;
    this.maxMissedFrames = 6; // ~48 ms avant relâchement quand le gate est OFF

    // Noise Gate : seuil RMS (-62 dB par défaut, 0 = désactivé)
    this.rmsThreshold = 0.0008;
    // Seuil de confiance YIN
    this.yinThreshold = 0.2;

    this.port.onmessage = (event) => {
      const data = event.data;
      if (data && data.type === 'setGate' && typeof data.threshold === 'number') {
        this.rmsThreshold = Math.max(0, data.threshold);
      }
    };
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0] || input[0].length === 0) {
      return true;
    }

    const channelData = input[0];
    const len = channelData.length;

    // Fenêtre glissante réalignée chronologiquement (aucune rupture de phase)
    this.buffer.copyWithin(0, len);
    this.buffer.set(channelData, this.bufferSize - len);

    this.samplesSinceLastAnalysis += len;
    if (this.totalSamplesCollected < this.bufferSize) {
      this.totalSamplesCollected += len;
    }

    if (
      this.totalSamplesCollected >= this.bufferSize &&
      this.samplesSinceLastAnalysis >= this.hopSize
    ) {
      this.samplesSinceLastAnalysis = 0;
      this.analyze();
    }

    return true;
  }

  analyze() {
    const rms = this.computeRms();

    if (this.rmsThreshold > 0 && rms < this.rmsThreshold) {
      this.missedPitchFrames = 0;
      this.port.postMessage({ type: 'silence', rms });
      return;
    }

    const pitch = this.detectPitchYin();
    if (pitch > 0) {
      this.missedPitchFrames = 0;
      this.port.postMessage({ type: 'pitch', pitch, rms });
    } else {
      this.missedPitchFrames++;
      if (this.missedPitchFrames >= this.maxMissedFrames) {
        this.port.postMessage({ type: 'silence', rms });
      } else {
        this.port.postMessage({ type: 'rms', rms });
      }
    }
  }

  /**
   * Calcule le niveau RMS sur les échantillons les plus récents.
   */
  computeRms() {
    const start = this.bufferSize - this.windowSize;
    let sumSq = 0;
    for (let i = start; i < this.bufferSize; i++) {
      const sample = this.buffer[i];
      sumSq += sample * sample;
    }
    return Math.sqrt(sumSq / this.windowSize);
  }

  /**
   * Algorithme YIN en un seul passage avec sortie anticipée et interpolation parabolique.
   * Ancré sur la fin du buffer pour analyser les échantillons les plus frais.
   */
  detectPitchYin() {
    const buffer = this.buffer;
    const yinBuffer = this.yinBuffer;
    const end = this.bufferSize - 1;
    const windowSize = this.windowSize;
    const minTau = this.minTau;
    const maxTau = this.maxTau;
    const threshold = this.yinThreshold;

    yinBuffer[0] = 1;
    let runningSum = 0;
    let tauEstimate = -1;

    for (let tau = 1; tau <= maxTau; tau++) {
      let sum = 0;
      for (let i = 0; i < windowSize; i++) {
        const delta = buffer[end - i] - buffer[end - i - tau];
        sum += delta * delta;
      }

      runningSum += sum;
      yinBuffer[tau] = runningSum > 0 ? (sum * tau) / runningSum : 1;

      // Sortie anticipée dès le premier minimum local sous le seuil
      if (tau > minTau && yinBuffer[tau - 1] < threshold && yinBuffer[tau] >= yinBuffer[tau - 1]) {
        tauEstimate = tau - 1;
        break;
      }
    }

    if (tauEstimate === -1) {
      return -1;
    }

    // Interpolation parabolique pour précision sub-hertzienne
    let betterTau = tauEstimate;
    const s0 = yinBuffer[tauEstimate - 1];
    const s1 = yinBuffer[tauEstimate];
    const s2 = yinBuffer[tauEstimate + 1];
    const denominator = 2 * (2 * s1 - s2 - s0);

    if (denominator !== 0) {
      betterTau = tauEstimate + (s2 - s0) / denominator;
    }

    if (betterTau <= 0) {
      return -1;
    }

    return sampleRate / betterTau;
  }
}

registerProcessor('pitch-processor', PitchProcessor);