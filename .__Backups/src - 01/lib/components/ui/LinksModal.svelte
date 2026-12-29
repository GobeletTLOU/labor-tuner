<script>
  import { usefulLinks } from '../../stores/links.js';

  let { isOpen = false, onClose } = $props();

  function handleKeydown(event) {
    if (isOpen && event.key === 'Escape') {
      onClose();
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen}
  <div class="backdrop" role="presentation" onclick={handleBackdropClick}>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="links-modal-title">
      <div class="modal-header">
        <h2 id="links-modal-title">Liens utiles</h2>
        <button class="close-btn" onclick={onClose} aria-label="Fermer">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <ul class="links-list">
        {#each usefulLinks as link}
          <li>
            <a class="link-card" href={link.url} target="_blank" rel="noopener noreferrer">
              <div class="link-info">
                <span class="link-name">{link.name}</span>
                <span class="link-desc">{link.description}</span>
              </div>
              <svg class="ext-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 17L17 7M7 7h10v10" />
              </svg>
            </a>
          </li>
        {/each}
      </ul>
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.72);
    backdrop-filter: blur(6px);
    display: grid;
    place-items: center;
    padding: 20px;
    z-index: 100;
  }

  .modal {
    width: 100%;
    max-width: 400px;
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 20px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .modal-header h2 {
    font-size: 1.05rem;
    font-weight: 600;
  }

  .close-btn {
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    display: grid;
    place-items: center;
    color: var(--text-secondary);
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .close-btn:hover {
    background-color: var(--bg-elevated);
    color: var(--text-primary);
  }

  .links-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .link-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border-radius: var(--radius-md);
    background-color: var(--bg-primary);
    border: 1px solid var(--border-subtle);
    text-decoration: none;
    color: inherit;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .link-card:hover {
    border-color: var(--color-in-tune);
    background-color: var(--bg-elevated);
  }

  .link-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .link-name {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .link-desc {
    font-size: 0.78rem;
    color: var(--text-secondary);
    line-height: 1.3;
  }

  .ext-icon {
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .link-card:hover .ext-icon {
    color: var(--color-in-tune);
  }
</style>