<script>
  import { onDestroy } from 'svelte';
  import { audioEngine } from './lib/audio/AudioEngine.js';
  import { configStore } from './lib/stores/configStore.js';

  import SplashScreen from './lib/components/ui/SplashScreen.svelte';
  import Header from './lib/components/ui/Header.svelte';
  import NoteDisplay from './lib/components/ui/NoteDisplay.svelte';
  import LinksModal from './lib/components/ui/LinksModal.svelte';

  import GalvaView from './lib/components/views/GalvaView.svelte';
  import LineView from './lib/components/views/LineView.svelte';
  import StrobeView from './lib/components/views/StrobeView.svelte';

  import DisplaySelector from './lib/components/controls/DisplaySelector.svelte';
  import TuningSelector from './lib/components/controls/TuningSelector.svelte';

  import NoiseGateControl from './lib/components/controls/NoiseGateControl.svelte';

  let isStarted = $state(false);
  let isLinksOpen = $state(false);
  let startError = $state('');

  async function handleStart() {
    startError = '';
    try {
      await audioEngine.start();
      isStarted = true;
    } catch (err) {
      startError = err.message;
    }
  }

  onDestroy(() => {
    audioEngine.stop();
  });
</script>

{#if !isStarted}
  <SplashScreen onStart={handleStart} error={startError} />
{:else}
  <Header onOpenLinks={() => (isLinksOpen = true)} />

  <main class="tuner-stage">
    <NoteDisplay />

    <div class="view-container">
      {#if $configStore.displayMode === 'galva'}
        <GalvaView />
      {:else if $configStore.displayMode === 'line'}
        <LineView />
      {:else}
        <StrobeView />
      {/if}
    </div>

    <div class="controls-dock">
      <DisplaySelector />
      <TuningSelector />
      <NoiseGateControl />
    </div>
  </main>

  <LinksModal isOpen={isLinksOpen} onClose={() => (isLinksOpen = false)} />
{/if}

<style>
  .tuner-stage {
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px max(22px, env(safe-area-inset-bottom));
    gap: 12px;
    overflow-y: auto;
  }

  .view-container {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    min-height: 180px;
  }

  .controls-dock {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    flex-shrink: 0;
  }
</style>