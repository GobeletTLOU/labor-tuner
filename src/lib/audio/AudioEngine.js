import { updatePitch, setSilence, updateRms, resetTuner } from '../stores/tunerStore.js';
import { configStore } from '../stores/configStore.js';

class AudioEngine {
  constructor() {
    this.audioCtx = null;
    this.mediaStream = null;
    this.sourceNode = null;
    this.workletNode = null;
    this.silentGainNode = null;
    this.wakeLock = null;
    this.unsubConfig = null;
    this.isRunning = false;

    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
  }

  async start() {
    if (this.isRunning) return;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        throw new Error('Votre navigateur ne supporte pas la Web Audio API.');
      }

      this.audioCtx = new AudioContextClass({ latencyHint: 'interactive' });
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }

      // Désactivation stricte des DSP mobiles pour ne pas altérer les harmoniques
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        },
        video: false
      });

      const workletUrl = new URL('./pitch-processor.js', import.meta.url);
      await this.audioCtx.audioWorklet.addModule(workletUrl);

      this.sourceNode = this.audioCtx.createMediaStreamSource(this.mediaStream);
      this.workletNode = new AudioWorkletNode(this.audioCtx, 'pitch-processor');

      this.workletNode.port.onmessage = (event) => {
        const { type, pitch, rms } = event.data;
        if (type === 'pitch') {
          updatePitch(pitch, rms);
        } else if (type === 'silence') {
          setSilence(rms);
        } else if (type === 'rms') {
          updateRms(rms);
        }
      };

      // Synchronise immédiatement puis en continu le réglage du Noise Gate avec le Worklet
      this.unsubConfig = configStore.subscribe((cfg) => {
        this.setNoiseGate(cfg.noiseGateEnabled, cfg.noiseGateDb);
      });

      // Connexion à un GainNode à 0 pour garantir l'exécution sur Safari/iOS sans larsen
      this.silentGainNode = this.audioCtx.createGain();
      this.silentGainNode.gain.value = 0;

      this.sourceNode.connect(this.workletNode);
      this.workletNode.connect(this.silentGainNode);
      this.silentGainNode.connect(this.audioCtx.destination);

      this.isRunning = true;
      await this.requestWakeLock();
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    } catch (err) {
      await this.stop();
      throw this.formatError(err);
    }
  }

  setNoiseGate(enabled, db) {
    if (!this.workletNode) return;
    const threshold = enabled ? Math.pow(10, db / 20) : 0;
    this.workletNode.port.postMessage({ type: 'setGate', threshold });
  }

  async stop() {
    this.isRunning = false;
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    await this.releaseWakeLock();

    if (this.unsubConfig) {
      this.unsubConfig();
      this.unsubConfig = null;
    }

    if (this.workletNode) {
      this.workletNode.port.onmessage = null;
      this.workletNode.disconnect();
      this.workletNode = null;
    }

    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }

    if (this.silentGainNode) {
      this.silentGainNode.disconnect();
      this.silentGainNode = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioCtx) {
      if (this.audioCtx.state !== 'closed') {
        await this.audioCtx.close();
      }
      this.audioCtx = null;
    }

    resetTuner();
  }

  async requestWakeLock() {
    if (!('wakeLock' in navigator)) return;
    try {
      this.wakeLock = await navigator.wakeLock.request('screen');
    } catch {
      // Silencieux si bloqué par le mode économie d'énergie
    }
  }

  async releaseWakeLock() {
    if (!this.wakeLock) return;
    try {
      await this.wakeLock.release();
    } catch {
      // Ignore si déjà relâché
    }
    this.wakeLock = null;
  }

  async handleVisibilityChange() {
    if (!this.isRunning) return;

    if (document.visibilityState === 'visible') {
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      await this.requestWakeLock();
    }
  }

  formatError(err) {
    if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
      return new Error('Accès au microphone refusé. Autorise le micro dans ton navigateur.');
    }
    if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
      return new Error('Aucun microphone détecté sur cet appareil.');
    }
    return new Error(err?.message || 'Impossible de démarrer le moteur audio.');
  }
}

export const audioEngine = new AudioEngine();