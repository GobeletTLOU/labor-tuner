<script>
  import { configStore } from '../../stores/configStore.js';

  const MODES = [
    { id: 'galva', label: 'Galva' },
    { id: 'line', label: 'Ligne' },
    { id: 'strobe', label: 'Strobe' }
  ];
</script>

<div class="display-selector" role="tablist" aria-label="Mode d'affichage">
  {#each MODES as mode}
    <button
      role="tab"
      aria-selected={$configStore.displayMode === mode.id}
      class="mode-btn"
      class:active={$configStore.displayMode === mode.id}
      onclick={() => configStore.setDisplayMode(mode.id)}
    >
      {mode.label}
    </button>
  {/each}
</div>

<style>
  .display-selector {
    width: 100%;
    max-width: 340px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .mode-btn {
    padding: 10px 8px;
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-secondary);
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .mode-btn:hover {
    color: var(--text-primary);
  }

  .mode-btn.active {
    background-color: var(--bg-elevated);
    color: var(--color-in-tune);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
  }
</style>