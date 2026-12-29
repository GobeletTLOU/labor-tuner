<script>
  let { onStart, error = '' } = $props();
</script>

<section class="splash">
  <div class="brand">
    <!-- Remplaçable par <img src={logo} alt="Lab0r" /> dès que src/assets/logo-lab0r.svg sera ajouté -->
    <div class="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="56" height="56" fill="none">
        <rect x="2" y="2" width="60" height="60" rx="14" stroke="#272b38" stroke-width="2" />
        <path
          d="M14 32h10l5-16 6 32 5-16h10"
          stroke="#00e676"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>

    <h1 class="title">Lab0r</h1>
    <p class="subtitle">PRECISION TUNER</p>
  </div>

  <div class="actions">
    <button class="start-btn" onclick={onStart}>
      Activer l'accordeur
    </button>

    {#if error}
      <p class="error-msg">{error}</p>
    {:else}
      <p class="hint">L'accès au microphone est requis pour l'analyse en temps réel.</p>
    {/if}
  </div>
</section>

<style>
  .splash {
    height: 100%;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: max(48px, env(safe-area-inset-top)) 24px max(40px, env(safe-area-inset-bottom));
    background: radial-gradient(circle at 50% 35%, #141822 0%, var(--bg-primary) 70%);
  }

  .brand {
    margin-top: auto;
    margin-bottom: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .logo-mark {
    width: 76px;
    height: 76px;
    display: grid;
    place-items: center;
    border-radius: 20px;
    background: var(--bg-surface);
    box-shadow: 0 0 32px var(--color-in-tune-glow);
    margin-bottom: 8px;
  }

  .title {
    font-size: 2.6rem;
    font-weight: 700;
    letter-spacing: -0.04em;
    line-height: 1;
  }

  .subtitle {
    font-family: var(--font-mono);
    font-size: 0.78rem;
    letter-spacing: 0.28em;
    color: var(--text-secondary);
  }

  .actions {
    width: 100%;
    max-width: 320px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }

  .start-btn {
    width: 100%;
    padding: 16px 24px;
    border-radius: var(--radius-md);
    background-color: var(--color-in-tune);
    color: #06140c;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 0.01em;
    box-shadow: 0 8px 24px var(--color-in-tune-glow);
    transition: transform 0.15s var(--ease-out), filter 0.15s ease;
  }

  .start-btn:hover {
    filter: brightness(1.08);
  }

  .start-btn:active {
    transform: scale(0.97);
  }

  .hint {
    font-size: 0.8rem;
    color: var(--text-muted);
    text-align: center;
    line-height: 1.4;
  }

  .error-msg {
    font-size: 0.85rem;
    color: var(--color-out-of-tune);
    text-align: center;
    line-height: 1.4;
  }
</style>