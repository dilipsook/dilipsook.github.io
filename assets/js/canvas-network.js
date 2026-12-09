/* ==========================================================================
   DILIP KUMAR PORTFOLIO — INTERACTIVE CLOUD NETWORK CONSTELLATION
   High-performance 60fps HTML5 Canvas background with Kinetic Shockwaves
   ========================================================================== */

(function initNetworkCanvas() {
  const canvas = document.getElementById('networkCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let nodes = [];
  let packets = [];
  let ripples = [];
  let mouse = { x: -9999, y: -9999, radius: 140 };

  const THEMES = {
    default: {
      azure: { r: 56, g: 189, b: 248 },
      aws: { r: 255, g: 153, b: 0 },
      finops: { r: 16, g: 185, b: 129 }
    },
    halo: {
      azure: { r: 0, g: 240, b: 255 },
      aws: { r: 251, g: 191, b: 36 },
      finops: { r: 16, g: 185, b: 129 }
    }
  };

  function getActivePalette() {
    return document.documentElement.getAttribute('data-theme') === 'halo' ? THEMES.halo : THEMES.default;
  }

  const COLOR_KEYS = ['azure', 'aws', 'finops'];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    initNodes();
  }

  function initNodes() {
    nodes = [];
    const palette = getActivePalette();
    const count = Math.min(Math.floor((width * height) / 18000), 75);
    for (let i = 0; i < count; i++) {
      const type = COLOR_KEYS[Math.floor(Math.random() * COLOR_KEYS.length)];
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 2 + 1.5,
        type: type,
        color: palette[type]
      });
    }
  }

  // Dynamically refresh node palette when theme changes (e.g. Dark <-> Halo)
  const themeObs = new MutationObserver(() => {
    const palette = getActivePalette();
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].color = palette[nodes[i].type];
    }
  });
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let isPaused = false;
  document.addEventListener('visibilitychange', () => {
    isPaused = document.hidden;
    if (!isPaused) {
      requestAnimationFrame(render);
    }
  });

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  // Mobile Touch Support: Particle Repulsion & Kinetic Shockwaves
  window.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
      createRipple(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  }, { passive: true });

  // Interactive Click & Touch Shockwave & Packet Burst
  function createRipple(clientX, clientY) {
    if (clientX <= 0 && clientY <= 0) return;

    const palette = getActivePalette();
    const chosenColor = palette[COLOR_KEYS[Math.floor(Math.random() * COLOR_KEYS.length)]];
    ripples.push({
      x: clientX,
      y: clientY,
      radius: 6,
      maxRadius: 220,
      alpha: 0.85,
      speed: 4.8,
      color: chosenColor
    });

    // Spawn packets radiating outward from nearest nodes
    const sorted = nodes.slice().sort((a, b) => {
      const d1 = Math.hypot(a.x - clientX, a.y - clientY);
      const d2 = Math.hypot(b.x - clientX, b.y - clientY);
      return d1 - d2;
    });

    const nearest = sorted.slice(0, Math.min(5, sorted.length));
    nearest.forEach((n1) => {
      for (let j = 0; j < nodes.length; j++) {
        const n2 = nodes[j];
        if (n1 !== n2 && Math.hypot(n1.x - n2.x, n1.y - n2.y) < 170) {
          spawnPacket(n1, n2, 0.035);
        }
      }
    });
  }

  window.addEventListener('click', (e) => {
    createRipple(e.clientX, e.clientY);
  });

  // Sporadic data packets traversing the network
  function spawnPacket(n1, n2, customSpeed) {
    if (packets.length > 35) return;
    packets.push({
      n1: n1,
      n2: n2,
      progress: 0,
      speed: customSpeed || (0.015 + Math.random() * 0.02),
      color: n1.color
    });
  }

  let lastFrameTime = 0;
  let lastPacketTime = 0;

  function render(time) {
    if (isPaused) return;

    const now = time || performance.now();
    if (!lastFrameTime) lastFrameTime = now;
    const deltaMs = now - lastFrameTime;
    lastFrameTime = now;

    // Delta-time compensation factor normalized to 60fps (16.667ms).
    // On 144Hz monitors, dt is ~0.416, maintaining identical real-time particle velocity.
    const dt = Math.min(Math.max(deltaMs / 16.667, 0.1), 2.5);

    ctx.clearRect(0, 0, width, height);

    // Update and draw kinetic ripples
    for (let r = ripples.length - 1; r >= 0; r--) {
      const rip = ripples[r];
      rip.radius += rip.speed * dt;
      rip.alpha *= Math.pow(0.955, dt);

      if (rip.alpha <= 0.02 || rip.radius >= rip.maxRadius) {
        ripples.splice(r, 1);
        continue;
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rip.color.r}, ${rip.color.g}, ${rip.color.b}, ${rip.alpha * 0.65})`;
      ctx.lineWidth = 1.6;
      ctx.shadowBlur = 10;
      ctx.shadowColor = `rgba(${rip.color.r}, ${rip.color.g}, ${rip.color.b}, 0.5)`;
      ctx.stroke();
      ctx.restore();

      // Elastic node repulsion along shockwave frontier
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dist = Math.hypot(n.x - rip.x, n.y - rip.y);
        if (Math.abs(dist - rip.radius) < 22) {
          const angle = Math.atan2(n.y - rip.y, n.x - rip.x);
          n.x += Math.cos(angle) * 1.8 * dt;
          n.y += Math.sin(angle) * 1.8 * dt;
        }
      }
    }

    // Update and draw nodes
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];

      // Movement
      node.x += node.vx * dt;
      node.y += node.vy * dt;

      if (node.x < 0 || node.x > width) node.vx *= -1;
      if (node.y < 0 || node.y > height) node.vy *= -1;

      // Mouse repulsion
      const dx = mouse.x - node.x;
      const dy = mouse.y - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius;
        node.x -= (dx / dist) * force * 2.5 * dt;
        node.y -= (dy / dist) * force * 2.5 * dt;
      }

      // Draw Node
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${node.color.r}, ${node.color.g}, ${node.color.b}, 0.7)`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = `rgba(${node.color.r}, ${node.color.g}, ${node.color.b}, 0.5)`;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw Connections
      for (let j = i + 1; j < nodes.length; j++) {
        const n2 = nodes[j];
        const dist2 = Math.hypot(node.x - n2.x, node.y - n2.y);
        const maxDist = 135;

        if (dist2 < maxDist) {
          const alpha = (1 - dist2 / maxDist) * 0.18;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.strokeStyle = `rgba(${node.color.r}, ${node.color.g}, ${node.color.b}, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();

          // Occasionally spawn a packet
          if (time - lastPacketTime > 400 && Math.random() < 0.003) {
            spawnPacket(node, n2);
            lastPacketTime = time;
          }
        }
      }
    }

    // Render packets
    for (let p = packets.length - 1; p >= 0; p--) {
      const pkt = packets[p];
      pkt.progress += pkt.speed * dt;

      if (pkt.progress >= 1) {
        packets.splice(p, 1);
        continue;
      }

      const px = pkt.n1.x + (pkt.n2.x - pkt.n1.x) * pkt.progress;
      const py = pkt.n1.y + (pkt.n2.y - pkt.n1.y) * pkt.progress;

      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pkt.color.r}, ${pkt.color.g}, ${pkt.color.b}, 0.9)`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = `rgba(${pkt.color.r}, ${pkt.color.g}, ${pkt.color.b}, 0.8)`;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(render);
  }

  resize();
  requestAnimationFrame(render);
})();
