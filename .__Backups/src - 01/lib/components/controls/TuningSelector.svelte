<script>
  import { TUNINGS, getTuningById } from '../../stores/tunings.js';
  import { configStore } from '../../stores/configStore.js';
  import { tunerStore } from '../../stores/tunerStore.js';
  import { midiToNoteInfo } from '../../utils/math.js';

  const categories = [...new Set(TUNINGS.map((t) => t.category))];

  let activeTuning = $derived(getTuningById($configStore.tuningId));

  function handleChange(event) {
    configStore.setTuning(event.currentTarget.value);
  }
</script>

<div class="tuning-selector">
  <label class="label" for="tuning-select">ACCORDAGE</label>

  <div class="select-wrap">
    <select id="tuning-select" value={$configStore.tuningId} onchange={handleChange}>
      {#each categories as category}
        <optgroup label={category}>
          {#each TUNINGS.filter((t) => t.category === category) as tuning}
            <option value={tuning.id}>{tuning.name}</option>
          {/each}
        </optgroup>
      {/each}
    </select>
    <svg class="chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  </div>

  {#if activeTuning.strings}
    <div class="strings-bar" aria-label="Cordes de l'accordage">
      {#each activeTuning.strings as stringMidi}
        {@const info = midiToNoteInfo(stringMidi)}
        {@const isTarget = $tunerStore.isActive && $tunerStore.targetMidi === stringMidi}
        <span
          class="string-pill mono"
          class:active={isTarget}
          class:in-tune={isTarget && $tunerStore.isInTune}
        >
          {info.fullName}
        </span>
      {/each}
    </div>
  {/if}
</div>

<style>
  .tuning-selector {
    width: 100%;
    max-width: 340px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .label {
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: var(--text-muted);
    padding-left: 4px;
  }

  .select-wrap {
    position: relative;
    width: 100%;
  }

  select {
    width: 100%;
    appearance: none;
    -webkit-appearance: none;
    padding: 12px 38px 12px 14px;
    border-radius: var(--radius-md);
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    color: var(--text-primary);
    font-family: var(--font-ui);
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    outline: none;
    transition: border-color 0.15s ease;
  }

  select:focus {
    border-color: var(--color-in-tune);
  }

  .chevron {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    color: var(--text-secondary);
  }

  .strings-bar {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .string-pill {
    font-size: 0.75rem;
    font-weight: 600;
    padding: 4px 9px;
    border-radius: 6px;
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    color: var(--text-muted);
    transition: color 0.12s ease, border-color 0.12s ease, background-color 0.12s ease;
  }

  .string-pill.active {
    color: var(--text-primary);
    border-color: var(--color-close);
    background-color: var(--bg-elevated);
  }

  .string-pill.in-tune {
    color: var(--color-in-tune);
    border-color: var(--color-in-tune);
    box-shadow: 0 0 10px var(--color-in-tune-glow);
  }
</style>