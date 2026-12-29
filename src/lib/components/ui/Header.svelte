<script>
  let { onOpenLinks } = $props();
</script>

<header class="header">
  <div class="brand">
    <span class="dot" aria-hidden="true"></span>
    <span class="name">Lab0r</span>
    <span class="tag mono">TUNER</span>
  </div>

  <button class="links-btn" onclick={onOpenLinks} aria-label="Ouvrir les liens utiles">
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
    <span>Liens</span>
  </button>
</header>

<style>
  .header {
    width: 100%;
    padding: max(14px, env(safe-area-inset-top)) 20px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border-subtle);
    background-color: var(--bg-primary);
    flex-shrink: 0;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: var(--color-in-tune);
    box-shadow: 0 0 10px var(--color-in-tune);
  }

  .name {
    font-size: 1.1rem;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .tag {
    font-size: 0.65rem;
    letter-spacing: 0.14em;
    color: var(--text-muted);
    padding: 2px 6px;
    border: 1px solid var(--border-subtle);
    border-radius: 4px;
  }

  .links-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-radius: var(--radius-sm);
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    color: var(--text-secondary);
    font-size: 0.85rem;
    font-weight: 500;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }

  .links-btn:hover {
    background-color: var(--bg-elevated);
    color: var(--text-primary);
    border-color: #3a4052;
  }
</style>