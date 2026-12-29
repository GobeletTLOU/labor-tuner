<script>
  import { tunerStore } from '../../stores/tunerStore.js';

  function getStatusClass(state) {
    if (!state.isActive) return 'idle';
    if (state.isInTune) return 'in-tune';
    if (Math.abs(state.cents) <= 10) return 'close';
    return 'out';
  }

  function formatCents(state) {
    if (!state.isActive) return '-- ¢';
    const sign = state.cents > 0 ? '+' : '';
    return `${sign}${state.cents.toFixed(1)} ¢`;
  }
</script>

<section class="note-display {getStatusClass($tunerStore)}" aria-live="polite">
  <div class="note-row">
    <span class="note-name">{$tunerStore.noteName}</span>
    {#if $tunerStore.octave !== ''}
      <span class="octave mono">{$tunerStore.octave}</span>
    {/if}
  </div>

  <div class="cents-badge mono">
    {formatCents($tunerStore)}
  </div>

  <div class="telemetry">
    <div class="metric">
      <span class="metric-label">CIBLE</span>
      <span class="metric-value mono">
        {$tunerStore.targetFreq > 0 ? `${$tunerStore.targetFreq.toFixed(2)} Hz` : '--'}
      </span>
    </div>

    <div class="metric">
      <span class="metric-label">MESURÉE</span>
      <span class="metric-value mono highlight">
        {$tunerStore.isActive ? `${$tunerStore.measuredFreq.toFixed(2)} Hz` : '--'}
      </span>
    </div>

    <div class="metric">
      <span class="metric-label">ACCEPTABLE</span>
      <span class="metric-value mono">
        {$tunerStore.targetFreq > 0
          ? `${$tunerStore.minAcceptableFreq.toFixed(1)}–${$tunerStore.maxAcceptableFreq.toFixed(1)}`
          : '--'}
      </span>
    </div>
  </div>
</section>

<style>
  .note-display {
    width: 100%;
    max-width: 460px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .note-row {
    display: flex;
    align-items: baseline;
    justify-content: center;
    line-height: 1;
    min-height: 4.8rem;
  }

  .note-name {
    font-size: 4.6rem;
    font-weight: 700;
    letter-spacing: -0.04em;
    transition: color 0.12s ease, text-shadow 0.12s ease;
  }

  .octave {
    font-size: 1.6rem;
    font-weight: 600;
    margin-left: 4px;
    opacity: 0.7;
  }

  .cents-badge {
    font-size: 1.05rem;
    font-weight: 700;
    padding: 4px 14px;
    border-radius: 999px;
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    transition: color 0.12s ease, border-color 0.12s ease;
  }

  /* Couleurs d'état */
  .idle .note-name,
  .idle .cents-badge {
    color: var(--text-muted);
  }

  .in-tune .note-name {
    color: var(--color-in-tune);
    text-shadow: 0 0 28px var(--color-in-tune-glow);
  }

  .in-tune .cents-badge {
    color: var(--color-in-tune);
    border-color: var(--color-in-tune);
  }

  .close .note-name,
  .close .cents-badge {
    color: var(--color-close);
  }

  .out .note-name,
  .out .cents-badge {
    color: var(--color-out-of-tune);
  }

  .telemetry {
    width: 100%;
    margin-top: 6px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .metric {
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 8px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
  }

  .metric-label {
    font-size: 0.62rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: var(--text-muted);
  }

  .metric-value {
    font-size: 0.8rem;
    color: var(--text-secondary);
  }

  .metric-value.highlight {
    color: var(--text-primary);
  }
</style>