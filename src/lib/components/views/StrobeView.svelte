<script>
  import { onMount } from 'svelte';
  import { liveTunerData } from '../../stores/tunerStore.js';
  import { configStore } from '../../stores/configStore.js';
  import { clamp } from '../../utils/math.js';

  let canvas;
  let container;

  onMount(() => {
    const ctx = canvas.getContext('2d');
    let animId;
    let width = 0;
    let height = 0;
    let phase = 0;
    let lastTime = performance.now();
    let tolerance = 2;

    const unsubConfig = configStore.subscribe((cfg) => {
      tolerance = cfg.toleranceCents;
    });

    function resize() {
      if (!container || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    function drawBand(y, bandH, segments, bandPhase, color, isActive) {
      const padX = 16;
      const trackW = width - padX * 2;
      const segW = trackW / segments;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(padX, y, trackW, bandH, 10);
      ctx.clip();

      // Fond de piste
      ctx.fillStyle = '#14161d';
      ctx.fillRect(padX, y, trackW, bandH);

      // Segments stroboscopiques
      const offset = (((bandPhase % 1) + 1) % 1) * segW;
      ctx.fillStyle = color;

      if (isActive) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
      }

      for (let i = -1; i <= segments; i++) {
        const x = padX + i * segW + offset;
        ctx.fillRect(x, y + 3, segW * 0.48, bandH - 6);
      }

      // Fondu latéral (vignette OLED)
      const fade = ctx.createLinearGradient(padX, 0, padX + trackW, 0);
      fade.addColorStop(0, '#0b0c10');
      fade.addColorStop(0.12, 'rgba(11, 12, 16, 0)');
      fade.addColorStop(0.88, 'rgba(11, 12, 16, 0)');
      fade.addColorStop(1, '#0b0c10');
      ctx.fillStyle = fade;
      ctx.fillRect(padX, y, trackW, bandH);

      ctx.restore();

      // Bordure de piste
      ctx.strokeStyle = '#272b38';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(padX, y, trackW, bandH, 10);
      ctx.stroke();
    }

    function draw(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (liveTunerData.isActive && liveTunerData.targetFreq > 0) {
        // Différentiel de phase exact en Hz (bridé pour éviter le repliement visuel)
        const freqDelta = clamp(liveTunerData.measuredFreq - liveTunerData.targetFreq, -12, 12);
        phase += freqDelta * dt;
      }

      ctx.clearRect(0, 0, width, height);

      const absCents = Math.abs(liveTunerData.cents);
      const color = !liveTunerData.isActive
        ? '#272b38'
        : absCents <= tolerance
          ? '#00e676'
          : absCents <= 10
            ? '#ffab00'
            : '#ff5252';

      // Bande 1 : Fondamentale (1x)
      drawBand(28, 48, 8, phase, color, liveTunerData.isActive);

      // Bande 2 : 2e harmonique (2x, sensibilité visuelle doublée)
      drawBand(90, 34, 16, phase * 2, color, liveTunerData.isActive);

      // Repère central fixe
      const cx = width / 2;
      ctx.strokeStyle = liveTunerData.isInTune ? '#00e676' : 'rgba(242, 244, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, 18);
      ctx.lineTo(cx, 134);
      ctx.stroke();

      // Légende directionnelle
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#565d70';
      ctx.textAlign = 'left';
      ctx.fillText('◀ TROP BAS', 20, 156);
      ctx.textAlign = 'center';
      ctx.fillStyle = liveTunerData.isInTune ? '#00e676' : '#8b92a5';
      ctx.fillText(liveTunerData.isInTune ? 'FIGÉ = JUSTE' : 'STROBE', cx, 156);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#565d70';
      ctx.fillText('TROP HAUT ▶', width - 20, 156);

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      unsubConfig();
    };
  });
</script>

<div class="canvas-wrapper" bind:this={container}>
  <canvas bind:this={canvas}></canvas>
</div>

<style>
  .canvas-wrapper {
    width: 100%;
    max-width: 520px;
    height: 180px;
    position: relative;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>