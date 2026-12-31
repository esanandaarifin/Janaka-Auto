    /* Percikan oranye saat otomasi selesai */
    let fxOn = localStorage.getItem("janaka_snow") !== "off";
    const fxBtn = $("#snow-toggle"), syncFx = () => fxBtn.textContent = fxOn ? "✦ Efek: On" : "✦ Efek: Off";
    fxBtn.onclick = () => { fxOn = !fxOn; localStorage.setItem("janaka_snow", fxOn ? "on" : "off"); syncFx(); };
    syncFx();
    window._burstConfetti = () => {
      if (!fxOn || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (let i = 0; i < 60; i++) {
        const e = document.createElement("i"); e.className = "bit";
        e.style.cssText = `left:${Math.random() * 100}vw;top:-12px;background:${["#FF6A00", "#FFB066", "#2A1606"][i % 3]}`;
        document.body.appendChild(e);
        e.animate([{ transform: "none" }, { transform: `translateY(105vh) rotate(${Math.random() * 720}deg)` }],
          { duration: 1400 + Math.random() * 1200, easing: "ease-in" }).onfinish = () => e.remove();
      }
    };
  
/* Kembang api & partikel */
(() => {
  const c = $("#fw"), x = c.getContext("2d"), P = [];
  let W, H, last = 0, next = 2, mx = 0;
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  size(); addEventListener("resize", size);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const on = () => fxOn && !still && !document.hidden;
  const sync = () => document.body.classList.toggle("nofx", !fxOn);
  sync(); $("#snow-toggle").addEventListener("click", sync);
  const add = (X, Y, vx, vy, life, r, hue, g) => P.length < 900 && P.push({ X, Y, vx, vy, life, r, hue, g });
  const boom = (X, Y, n = 90) => {
    const hue = 8 + Math.random() * 38;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 300;
      add(X, Y, Math.cos(a) * v, Math.sin(a) * v, .8 + Math.random() * .8, 2.6, hue + Math.random() * 14, 130); }
  };
  addEventListener("pointerdown", e => { if (on()) boom(e.clientX, e.clientY, 34); });
  addEventListener("pointermove", e => { if (on() && Math.abs(e.clientX - mx) > 6) { mx = e.clientX;
    add(e.clientX, e.clientY, Math.random() * 40 - 20, Math.random() * 40, .6, 2.4, 38, 60); } });
  const old = window._burstConfetti;
  window._burstConfetti = () => { old(); if (on()) for (let i = 0; i < 7; i++) setTimeout(() => boom(W * (.2 + Math.random() * .7), H * (.15 + Math.random() * .45), 120), i * 260); };
  (function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min((t - last) / 1000 || 0, .05); last = t;
    x.clearRect(0, 0, W, H);
    if (!on()) { P.length = 0; return; }
    if (Math.random() < dt * 40) add(Math.random() * W, H + 5, Math.random() * 30 - 15, -50 - Math.random() * 110, 3 + Math.random() * 4, 1 + Math.random() * 2.2, 18 + Math.random() * 28, -4);
    if ((next -= dt) < 0) { next = 2.5 + Math.random() * 2.5; boom(W * (.25 + Math.random() * .7), H * (.12 + Math.random() * .35)); }
    x.globalCompositeOperation = "lighter";
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life -= dt;
      if (p.life <= 0) { P.splice(i, 1); continue; }
      p.vx *= 1 - dt; p.vy += p.g * dt; p.X += p.vx * dt; p.Y += p.vy * dt;
      x.globalAlpha = Math.min(1, p.life);
      x.fillStyle = `hsl(${p.hue} 100% 60%)`;
      x.beginPath(); x.arc(p.X, p.Y, p.r, 0, 6.283); x.fill();
      x.globalAlpha *= .18; x.beginPath(); x.arc(p.X, p.Y, p.r * 3.5, 0, 6.283); x.fill();
    }
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  })(0);
})();
