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
      const smooth = 1 - Math.exp(-15 * dt);
      displayCents = lerp(displayCents, targetCents, smooth);

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height - 22;
      const radius = Math.min(width * 0.44, height - 48);
      const maxAngle = (50 * Math.PI) / 180; // -50° à +50°

      const centsToAngle = (c) => -Math.PI / 2 + (c / 50) * maxAngle;

      // Arc de fond
      ctx.beginPath();
      ctx.arc(cx, cy, radius, centsToAngle(-50), centsToAngle(50));
      ctx.strokeStyle = '#272b38';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Arc zone de tolérance (vert)
      ctx.beginPath();
      ctx.arc(cx, cy, radius, centsToAngle(-tolerance), centsToAngle(tolerance));
      ctx.strokeStyle = liveTunerData.isInTune ? '#00e676' : 'rgba(0, 230, 118, 0.45)';
      ctx.lineWidth = 6;
      ctx.stroke();

      // Graduations
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 11px "JetBrains Mono", monospace';

      for (let c = -50; c <= 50; c += 5) {
        const angle = centsToAngle(c);
        const isZero = c === 0;
        const isMajor = c % 25 === 0;
        const innerR = radius - (isZero ? 20 : isMajor ? 14 : 8);

        ctx.strokeStyle = isZero ? '#00e676' : isMajor ? '#8b92a5' : '#323747';
        ctx.lineWidth = isZero ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
        ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
        ctx.stroke();

        if (isMajor) {
          const labelR = radius + 18;
          ctx.fillStyle = isZero ? '#00e676' : '#8b92a5';
          const label = c > 0 ? `+${c}` : `${c}`;
          ctx.fillText(label, cx + Math.cos(angle) * labelR, cy + Math.sin(angle) * labelR);
        }
      }

      // Aiguille
      const needleAngle = centsToAngle(displayCents);
      const absCents = Math.abs(displayCents);
      const needleColor = !liveTunerData.isActive
        ? '#3a4052'
        : absCents <= tolerance
          ? '#00e676'
          : absCents <= 10
            ? '#ffab00'
            : '#ff5252';

      ctx.save();
      if (liveTunerData.isActive) {
        ctx.shadowColor = needleColor;
        ctx.shadowBlur = 14;
      }
      ctx.strokeStyle = needleColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + Math.cos(needleAngle) * (radius - 6),
        cy + Math.sin(needleAngle) * (radius - 6)
      );
      ctx.stroke();
      ctx.restore();

      // Pivot central
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#1e212b';
      ctx.fill();
      ctx.strokeStyle = needleColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();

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
    max-width: 460px;
    height: 220px;
    position: relative;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>