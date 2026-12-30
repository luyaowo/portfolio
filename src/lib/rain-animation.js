function initRain() {
  const stage = document.querySelector('[data-rain-stage]');
  const canvas = document.getElementById('rain-overlay');
  if (!stage || !(canvas instanceof HTMLCanvasElement)) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const NAT_W = 2688;
  const NAT_H = 1280;
  // Exact normalized [0..1] 5-vertex canopy polyline measured from home-rain-print.webp (2688×1280):
  // P0 left tip -> P1 left shoulder -> P2 apex -> P3 right shoulder -> P4 right tip
  const UMBRELLA_NORM = [
    [0.6960, 0.5250],
    [0.7305, 0.4700],
    [0.7685, 0.4500],
    [0.8135, 0.4810],
    [0.8415, 0.5385],
  ];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let drops = [];
  let ripples = [];
  let splashes = [];
  let runners = [];
  let drips = [];
  let umbrellaPts = [];
  let waterTop = 0;
  let waterBottom = 0;
  let rafId = 0;
  let lastTime = 0;
  let isDark = document.documentElement.dataset.theme === 'dark';

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function updateSceneGeometry() {
    const crop = getComputedStyle(stage);
    const posX = parseFloat(crop.getPropertyValue('--print-x')) / 100;
    const posY = parseFloat(crop.getPropertyValue('--print-y')) / 100;
    const scale = Math.max(width / NAT_W, height / NAT_H);
    const drawW = NAT_W * scale;
    const drawH = NAT_H * scale;
    const offX = (width - drawW) * posX;
    const offY = (height - drawH) * posY;

    umbrellaPts = UMBRELLA_NORM.map(([nx, ny]) => ({
      x: offX + nx * drawW,
      y: offY + ny * drawH,
    }));
    waterTop = clamp(offY + 0.895 * drawH, height * 0.85, height * 0.94);
    waterBottom = clamp(offY + 0.985 * drawH, waterTop + 8, height * 0.99);
  }

  function sampleUmbrella(x) {
    if (umbrellaPts.length < 5) return null;
    const p0 = umbrellaPts[0];
    const p4 = umbrellaPts[4];
    if (x < p0.x || x > p4.x) return null;
    for (let i = 0; i < 4; i++) {
      const a = umbrellaPts[i];
      const b = umbrellaPts[i + 1];
      if (x >= a.x && x <= b.x) {
        const t = (x - a.x) / Math.max(0.001, b.x - a.x);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const segLen = Math.hypot(dx, dy) || 1;
        // Outward upward normal perpendicular to segment (dx, dy)
        const nx = dy / segLen;
        const ny = -dx / segLen;
        return {
          y: lerp(a.y, b.y, t),
          nx,
          ny,
          side: i < 2 ? -1 : 1,
          seg: i,
        };
      }
    }
    return null;
  }

  function spawnRipple(x, y, alpha, warm, maxRxScale = 1) {
    if (ripples.length >= 28) return;
    ripples.push({
      x,
      y,
      age: 0,
      maxAge: 0.85 + Math.random() * 0.5,
      maxRx: lerp(10, 26, Math.random()) * maxRxScale,
      alpha: Math.min(0.55, alpha),
      warm,
    });
  }

  function spawnUmbrellaImpact(x, hit, drop) {
    // 1) Delicate micro-splashes bouncing upward along canopy normal
    const splashCount = Math.random() < 0.55 ? 2 : 3;
    for (let s = 0; s < splashCount; s++) {
      if (splashes.length >= 40) break;
      const spread = (Math.random() - 0.5) * 1.15;
      const speed = lerp(28, 66, Math.random());
      const cos = Math.cos(spread);
      const sin = Math.sin(spread);
      const vx = (hit.nx * cos - hit.ny * sin) * speed + hit.side * lerp(6, 18, Math.random());
      const vy = (hit.nx * sin + hit.ny * cos) * speed - lerp(8, 22, Math.random());
      splashes.push({
        x,
        y: hit.y - 0.5,
        vx,
        vy,
        age: 0,
        maxAge: lerp(0.22, 0.38, Math.random()),
        r: lerp(0.9, 1.55, Math.random()),
        alpha: Math.min(0.72, drop.alpha * 1.45),
      });
    }

    // 2) Water bead gliding smoothly down canopy slope toward left/right tip
    if (Math.random() < 0.42 && runners.length < 10) {
      runners.push({
        x,
        y: hit.y,
        side: hit.side,
        speed: lerp(42, 74, Math.random()),
        alpha: Math.min(0.68, drop.alpha * 1.35),
        hang: 0,
        maxHang: lerp(0.06, 0.16, Math.random()),
        hanging: false,
        warm: drop.warm,
      });
    }
  }

  function spawnDrop(randomY = false) {
    const depth = Math.random(); // 0 = distant mist thread, 1 = crisp foreground raindrop
    const x = Math.random() * width;
    const len = lerp(26, 74, depth);
    const groundY = lerp(waterTop, waterBottom, Math.random());
    const umb = sampleUmbrella(x);
    const hitY = umb ? umb.y : groundY;
    return {
      x,
      y: randomY ? Math.random() * hitY : -len - Math.random() * height * 0.25,
      len,
      speed: lerp(195, 360, depth),
      alpha: lerp(0.17, 0.46, depth),
      weight: depth > 0.72 ? 1.25 : 1,
      warm: x / Math.max(1, width) > 0.45 && Math.random() < 0.35,
      splashY: hitY,
      hitsUmbrella: Boolean(umb),
    };
  }

  function initParticles() {
    const count = clamp(Math.round(width / 15), 42, 104);
    drops = Array.from({ length: count }, () => spawnDrop(true));
    ripples = [];
    splashes = [];
    runners = [];
    drips = [];
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateSceneGeometry();
    initParticles();
  }

  function render(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    const inkBase = isDark ? '186, 212, 246' : '23, 67, 138';
    const warmBase = isDark ? '148, 186, 236' : '38, 88, 162';
    // Pale highlight tint for tiny splashes & runoff sheen over the dark Prussian umbrella canopy
    const sheenBase = isDark ? '220, 235, 255' : '247, 246, 242';

    // 1) Falling vertical rain threads (sheltered cleanly above the umbrella canopy)
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.y += d.speed * dt;
      const headY = Math.min(d.y, d.splashY);
      const tailY = d.y - d.len;

      if (tailY < d.splashY) {
        const rgb = d.warm ? warmBase : inkBase;
        const grad = ctx.createLinearGradient(d.x, tailY, d.x, headY);
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.55, `rgba(${rgb}, ${(d.alpha * 0.48).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, ${d.alpha.toFixed(3)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = d.weight;
        ctx.beginPath();
        const px = Math.round(d.x) + 0.5;
        ctx.moveTo(px, Math.max(0, tailY));
        ctx.lineTo(px, headY);
        ctx.stroke();
      }

      if (d.y >= d.splashY) {
        if (d.hitsUmbrella) {
          const hit = sampleUmbrella(d.x);
          if (hit) spawnUmbrellaImpact(d.x, hit, d);
        } else if (Math.random() < 0.52) {
          spawnRipple(d.x, d.splashY, d.alpha * 1.28, d.warm, 1);
        }
        drops[i] = spawnDrop(false);
      }
    }

    // 2) Micro-splashes bouncing delicately off the umbrella canopy
    for (let i = splashes.length - 1; i >= 0; i--) {
      const sp = splashes[i];
      sp.age += dt;
      if (sp.age >= sp.maxAge) {
        splashes.splice(i, 1);
        continue;
      }
      const prevX = sp.x;
      const prevY = sp.y;
      sp.vy += 260 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      const t = sp.age / sp.maxAge;
      const a = sp.alpha * (1 - t);

      // Short delicate ink-blue micro-arc
      ctx.strokeStyle = `rgba(${inkBase}, ${(a * 0.85).toFixed(3)})`;
      ctx.lineWidth = sp.r;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(sp.x, sp.y);
      ctx.stroke();

      // Crisp dot highlight at tip
      ctx.fillStyle = `rgba(${sheenBase}, ${(a * 0.55).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineCap = 'butt';

    // 3) Water beads sliding along left/right umbrella canopy slopes -> pausing at tip -> dripping off
    if (umbrellaPts.length === 5) {
      const leftTip = umbrellaPts[0];
      const rightTip = umbrellaPts[4];
      for (let i = runners.length - 1; i >= 0; i--) {
        const rn = runners[i];
        if (!rn.hanging) {
          const prevX = rn.x;
          const prevY = rn.y;
          const nextX = rn.x + rn.side * rn.speed * dt;
          rn.speed = Math.min(135, rn.speed + 85 * dt);
          const tip = rn.side < 0 ? leftTip : rightTip;
          const reachedTip = rn.side < 0 ? nextX <= tip.x : nextX >= tip.x;

          if (reachedTip) {
            rn.x = tip.x;
            rn.y = tip.y;
            rn.hanging = true;
          } else {
            const s = sampleUmbrella(nextX);
            if (!s) {
              runners.splice(i, 1);
              continue;
            }
            rn.x = nextX;
            rn.y = s.y;

            // Whisper-thin translucent highlight trail running down the dark umbrella rim
            ctx.strokeStyle = `rgba(${sheenBase}, ${(rn.alpha * 0.55).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY + 0.8);
            ctx.lineTo(rn.x, rn.y + 0.8);
            ctx.stroke();

            ctx.fillStyle = `rgba(${inkBase}, ${(rn.alpha * 0.9).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(rn.x, rn.y + 0.6, 1.35, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Brief surface-tension swell at left/right umbrella tip before falling
          rn.hang += dt;
          const swell = clamp(rn.hang / rn.maxHang, 0, 1);
          const dropR = lerp(1.2, 2.0, swell);
          ctx.fillStyle = `rgba(${inkBase}, ${(rn.alpha * 0.92).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(rn.x, rn.y + 1.5 + swell * 2.2, dropR * 0.82, dropR * 1.15, 0, 0, Math.PI * 2);
          ctx.fill();

          if (rn.hang >= rn.maxHang) {
            if (drips.length < 16) {
              drips.push({
                x: rn.x + (Math.random() - 0.5) * 1.2,
                y: rn.y + 3.5,
                vy: 28,
                alpha: rn.alpha,
                splashY: lerp(waterTop, waterBottom, Math.random()),
                warm: rn.warm,
              });
            }
            runners.splice(i, 1);
          }
        }
      }
    }

    // 4) Free-falling droplets detaching from umbrella tips into the bottom water puddle
    for (let i = drips.length - 1; i >= 0; i--) {
      const dp = drips[i];
      const prevY = dp.y;
      dp.vy = Math.min(460, dp.vy + 540 * dt);
      dp.y += dp.vy * dt;

      const headY = Math.min(dp.y, dp.splashY);
      const tailY = Math.max(prevY - 8, dp.y - Math.min(26, dp.vy * 0.055));
      const rgb = dp.warm ? warmBase : inkBase;

      const grad = ctx.createLinearGradient(dp.x, tailY, dp.x, headY);
      grad.addColorStop(0, `rgba(${rgb}, 0)`);
      grad.addColorStop(1, `rgba(${rgb}, ${(dp.alpha * 0.95).toFixed(3)})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(dp.x, tailY);
      ctx.lineTo(dp.x, headY);
      ctx.stroke();

      // Rounded teardrop tip
      ctx.fillStyle = `rgba(${rgb}, ${(dp.alpha * 0.92).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(dp.x, headY, 1.2, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      if (dp.y >= dp.splashY) {
        spawnRipple(dp.x, dp.splashY, dp.alpha * 1.25, dp.warm, 0.85);
        drips.splice(i, 1);
      }
    }

    // 5) Crisp oval water ripples across the bottom puddle band
    ctx.lineWidth = 1;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.age += dt;
      if (rp.age >= rp.maxAge) {
        ripples.splice(i, 1);
        continue;
      }
      const t = rp.age / rp.maxAge;
      const ease = 1 - Math.pow(1 - t, 2);
      const rx = 2.5 + rp.maxRx * ease;
      const ry = rx * 0.22;
      const a = rp.alpha * (1 - t);
      const rgb = rp.warm ? warmBase : inkBase;

      ctx.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    rafId = window.requestAnimationFrame(render);
  }


  let inView = false;

  function updatePlayback() {
    if (!inView || document.hidden || reducedMotion.matches) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (reducedMotion.matches) ctx.clearRect(0, 0, width, height);
      return;
    }
    if (rafId) return;
    resize();
    lastTime = performance.now();
    rafId = requestAnimationFrame(render);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (rafId) resize();
    }, 120);
  });

  new MutationObserver(() => {
    isDark = document.documentElement.dataset.theme === 'dark';
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  new IntersectionObserver(entries => {
    inView = entries[entries.length - 1].isIntersecting;
    updatePlayback();
  }).observe(canvas);
  document.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', updatePlayback);
}

initRain();
