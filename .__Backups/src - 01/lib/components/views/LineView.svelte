<script>
  import { onMount } from 'svelte';
  import { liveTunerData } from '../../stores/tunerStore.js';
  import { configStore } from '../../stores/configStore.js';
  import { lerp } from '../../utils/math.js';

  let canvas;
  let container;

  onMount(() => {
    const ctx = canvas.getContext('2d');
    let animId;
    let width = 0;
    let height = 0;
    let displayCents = 0;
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

    function draw(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const targetCents = liveTunerData.isActive ? liveTunerData.clampedCents : 0;
      const smooth = 1 - Math.exp(-18 * dt);
      displayCents = lerp(displayCents, targetCents, smooth);

      ctx.clearRect(0, 0, width, height);

      const padX = 24;
      const trackWidth = Math.max(10, width - padX * 2);
      const centerY = height * 0.52;
      const centerX = width / 2;

      const centsToX = (c) => padX + ((c + 50) / 100) * trackWidth;

      // Zone de tolérance centrale
      const tolStart = centsToX(-tolerance);
      const tolEnd = centsToX(tolerance);
      ctx.fillStyle = liveTunerData.isInTune
        ? 'rgba(0, 230, 118, 0.22)'
        : 'rgba(0, 230, 118, 0.08)';
      ctx.fillRect(tolStart, centerY - 26, tolEnd - tolStart, 52);

      // Axe principal
      ctx.strokeStyle = '#272b38';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, centerY);
      ctx.lineTo(width - padX, centerY);
      ctx.stroke();

      // Graduations (-50 à +50)
      ctx.textAlign = 'center';
      ctx.font = '600 11px "JetBrains Mono", monospace';

      for (let c = -50; c <= 50; c += 5) {
        const x = centsToX(c);
        const isZero = c === 0;
        const isMajor = c % 25 === 0;
        const tickH = isZero ? 28 : isMajor ? 18 : 9;

        ctx.strokeStyle = isZero ? '#00e676' : isMajor ? '#565d70' : '#272b38';
        ctx.lineWidth = isZero ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(x, centerY - tickH);
        ctx.lineTo(x, centerY + tickH);
        ctx.stroke();

        if (isMajor) {
          ctx.fillStyle = isZero ? '#00e676' : '#8b92a5';
          const label = c > 0 ? `+${c}` : `${c}`;
          ctx.fillText(label, x, centerY + 44);
        }
      }

      // Curseur mobile
      if (liveTunerData.isActive) {
        const cursorX = centsToX(displayCents);
        const absCents = Math.abs(displayCents);
        const color =
          absCents <= tolerance ? '#00e676' : absCents <= 10 ? '#ffab00' : '#ff5252';

        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
        ctx.fillStyle = color;

        const barW = 6;
        const barH = 56;
        ctx.beginPath();
        ctx.roundRect(cursorX - barW / 2, centerY - barH / 2, barW, barH, 3);
        ctx.fill();
        ctx.restore();
      }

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