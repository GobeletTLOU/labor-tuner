<script>
  import { onMount } from 'svelte';
  import { configStore } from '../../stores/configStore.js';
  import { liveTunerData } from '../../stores/tunerStore.js';
  import { clamp } from '../../utils/math.js';

  const MIN_DB = -90;
  const MAX_DB = -20;

  let barEl;
  let dbText = $state('-∞ dB');

  let thresholdPercent = $derived(
    clamp((($configStore.noiseGateDb - MIN_DB) / (MAX_DB - MIN_DB)) * 100, 0, 100)
  );

  function handleToggle() {
    configStore.setNoiseGateEnabled(!$configStore.noiseGateEnabled);
  }

  function handleSliderInput(event) {
    configStore.setNoiseGateDb(Number(event.currentTarget.value));
  }

  onMount(() => {
    let animId;
    let displayDb = MIN_DB;
    let lastTime = performance.now();
    let lastTextUpdate = 0;
    let gateEnabled = true;
    let gateDb = -62;

    const unsubConfig = configStore.subscribe((cfg) => {
      gateEnabled = cfg.noiseGateEnabled;
      gateDb = cfg.noiseGateDb;
    });

    function draw(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const rms = liveTunerData.rms;
      const rawDb = rms > 1e-6 ? 20 * Math.log10(rms) : -100;

      // Attaque quasi instantanée, relâchement fluide type vu-mètre
      if (rawDb > displayDb) {
        displayDb = rawDb;
      } else {
        const release = 1 - Math.exp(-10 * dt);
        displayDb += (rawDb - displayDb) * release;
      }

      const ratio = clamp((displayDb - MIN_DB) / (MAX_DB - MIN_DB), 0, 1);
      const isPassing = !gateEnabled || rawDb >= gateDb;

      if (barEl) {
        barEl.style.transform = `scaleX(${ratio})`;
        barEl.style.backgroundColor = isPassing ? '#00e676' : '#565d70';
      }

      if (now - lastTextUpdate >= 80) {
        lastTextUpdate = now;
        dbText = rawDb <= -95 ? '-∞ dB' : `${Math.round(rawDb)} dB`;
      }

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      unsubConfig();
    };
  });
</script>

<div class="gate-control">
  <div class="gate-header">
    <div class="gate-title">
      <span class="label">NOISE GATE</span>
      <span class="readout mono">
        IN {dbText} · SEUIL {$configStore.noiseGateEnabled ? `${$configStore.noiseGateDb} dB` : 'OFF'}
      </span>
    </div>

    <button
      type="button"
      class="toggle-btn mono {$configStore.noiseGateEnabled ? 'on' : 'off'}"
      aria-pressed={$configStore.noiseGateEnabled}
      onclick={handleToggle}
    >
      {$configStore.noiseGateEnabled ? 'ON' : 'OFF'}
    </button>
  </div>

  <div class="meter-track" aria-hidden="true">
    <div class="meter-fill" bind:this={barEl}></div>
    {#if $configStore.noiseGateEnabled}
      <div class="threshold-marker" style="left: {thresholdPercent}%;"></div>
    {/if}
  </div>

  <input
    type="range"
    class="gate-slider"
    min={MIN_DB}
    max={MAX_DB}
    step="1"
    value={$configStore.noiseGateDb}
    disabled={!$configStore.noiseGateEnabled}
    oninput={handleSliderInput}
    aria-label="Seuil du Noise Gate en décibels"
  />
</div>

<style>
  .gate-control {
    width: 100%;
    max-width: 340px;
    padding: 10px 12px;
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .gate-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .gate-title {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .label {
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: var(--text-muted);
  }

  .readout {
    font-size: 0.72rem;
    color: var(--text-secondary);
  }

  .toggle-btn {
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    border: 1px solid var(--border-subtle);
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }

  .toggle-btn.on {
    background-color: rgba(0, 230, 118, 0.14);
    border-color: var(--color-in-tune);
    color: var(--color-in-tune);
  }

  .toggle-btn.off {
    background-color: var(--bg-primary);
    color: var(--text-muted);
  }

  .meter-track {
    position: relative;
    width: 100%;
    height: 8px;
    background-color: var(--bg-primary);
    border: 1px solid var(--border-subtle);
    border-radius: 999px;
    overflow: hidden;
  }

  .meter-fill {
    width: 100%;
    height: 100%;
    transform-origin: left center;
    transform: scaleX(0);
    background-color: #565d70;
    will-change: transform;
  }

  .threshold-marker {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2px;
    background-color: var(--text-primary);
    box-shadow: 0 0 6px rgba(242, 244, 248, 0.8);
    transform: translateX(-50%);
    pointer-events: none;
  }

  .gate-slider {
    width: 100%;
    height: 20px;
    background: transparent;
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
  }

  .gate-slider:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .gate-slider::-webkit-slider-runnable-track {
    height: 4px;
    border-radius: 999px;
    background-color: var(--border-subtle);
  }

  .gate-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background-color: var(--text-primary);
    border: 2px solid var(--color-in-tune);
    margin-top: -6px;
  }

  .gate-slider::-moz-range-track {
    height: 4px;
    border-radius: 999px;
    background-color: var(--border-subtle);
  }

  .gate-slider::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background-color: var(--text-primary);
    border: 2px solid var(--color-in-tune);
  }
</style>