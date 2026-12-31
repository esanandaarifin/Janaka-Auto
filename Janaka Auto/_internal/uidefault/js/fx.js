    /* Garland Natal */
    (function () {
      const g = $("#garland"), w = 176, cols = ["#EF4444", "#FACC15", "#22C55E", "#38BDF8", "#F472B6"];
      const y = x => 6 + 9 * Math.sin(Math.PI * ((x % 60) / 60));
      let d = "M0 " + y(0); for (let x = 5; x <= w + 5; x += 5) d += " L" + x + " " + y(x);
      g.innerHTML = `<svg viewBox="0 0 ${w} 28" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#1B3A28" stroke-width="2"/></svg>`;
      let i = 0; for (let x = 12; x < w; x += 26, i++) {
        const b = document.createElement("i"); b.className = "bulb";
        b.style.cssText = `left:${x - 4}px;top:${y(x) + 3}px;--c:${cols[i % 5]};animation-delay:${((i * 37) % 18) / 10}s`; g.appendChild(b);
      }
    })();

    /* Salju & konfeti: canvas HiDPI, delta-time, sprite lembut, angin */
    (function () {
      const c = $("#fx"), x = c.getContext("2d"), btn = $("#snow-toggle");
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let snowOn = !reduced && localStorage.getItem("janaka_snow") !== "off";
      const syncBtn = () => { if (btn) btn.textContent = snowOn ? "❄ Salju: On" : "❄ Salju: Off"; };
      syncBtn();
      if (btn) btn.addEventListener("click", () => { snowOn = !snowOn; localStorage.setItem("janaka_snow", snowOn ? "on" : "off"); syncBtn(); });

      const DPR = Math.min(window.devicePixelRatio || 1, 2);
      let W = 0, H = 0, fl = [], sp = [], dirty = false, last = 0, mx = -999, my = -999;
      addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; });
      document.addEventListener("mouseleave", () => { mx = my = -999; });

      function sprite(soft) {
        const s = 64, o = document.createElement("canvas"); o.width = o.height = s;
        const g = o.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(soft, "rgba(255,255,255,.88)"); r.addColorStop(Math.min(soft + .22, .96), "rgba(160,190,255,.28)"); r.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = r; g.fillRect(0, 0, s, s); return o;
      }
      const SPR = [sprite(.7), sprite(.5), sprite(.22)];            // jauh tajam -> dekat berbokeh
      const LAYERS = [[.62, 4, 7, 22, 40, .8, 0, .3], [.32, 7, 11, 40, 70, .7, 1, .6], [.06, 12, 20, 75, 115, .4, 2, 1]]; // porsi,d0,d1,v0,v1,alpha,sprite,angin

      function initFlakes() {
        const total = Math.max(24, Math.min(80, Math.floor(W * H / 16000)));
        fl = [];
        LAYERS.forEach(([p, d0, d1, v0, v1, a, l, z]) => {
          for (let i = 0, n = Math.round(total * p); i < n; i++)
            fl.push({ x: Math.random() * W, y: Math.random() * H, d: d0 + Math.random() * (d1 - d0), v: v0 + Math.random() * (v1 - v0), a, l, z, p: Math.random() * 6.28, s: .6 + Math.random() * .8 });
        });
      }
      function size() {
        const ow = W; W = innerWidth; H = innerHeight;
        c.width = W * DPR; c.height = H * DPR; c.style.width = W + "px"; c.style.height = H + "px";
        x.setTransform(DPR, 0, 0, DPR, 0, 0);
        if (!fl.length) initFlakes(); else if (ow) fl.forEach(f => f.x *= W / ow);
      }
      size(); addEventListener("resize", size);

      window._burstConfetti = () => {
        if (reduced) return;
        const cols = ["#b3202a", "#1f5d3b", "#e8c15a", "#ffffff", "#38BDF8"];
        for (let i = 0; i < 90; i++) {
          const right = i % 2, a = (right ? -2 * Math.PI / 3 : -Math.PI / 3) + (Math.random() - .5) * .7, v = 520 + Math.random() * 520;
          sp.push({ x: right ? W : 0, y: H * .92, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: cols[i % cols.length], w: 5 + Math.random() * 5, h: 3 + Math.random() * 3, r: Math.random() * 6.28, vr: (Math.random() - .5) * 14 });
        }
      };
      const tree = document.querySelector(".tree");
      if (tree) tree.addEventListener("click", () => window._burstConfetti());

      (function loop(t) {
        requestAnimationFrame(loop);
        const dt = Math.min((t - last) / 1000, .05); last = t;
        const snow = !document.hidden && snowOn && document.body.classList.contains("xmas");
        if (!snow && !sp.length) { if (dirty) { x.clearRect(0, 0, W, H); dirty = false; } return; }
        x.clearRect(0, 0, W, H); dirty = true;
        if (snow) {
          const wind = Math.sin(t / 4000) * 18 + Math.sin(t / 1300) * 6;
          for (const f of fl) {
            f.y += f.v * dt;
            f.x += (wind + Math.sin(t / 1000 * f.s + f.p) * 14) * f.z * dt;
            if (f.y > H + f.d) { f.y = -f.d; f.x = Math.random() * W; }
            if (f.x > W + f.d) f.x = -f.d; else if (f.x < -f.d) f.x = W + f.d;
            const ddx = f.x - mx, ddy = f.y - my, d2 = ddx * ddx + ddy * ddy;
            if (d2 < 16900) { const dd = Math.sqrt(d2) + .01, k = (1 - dd / 130) * 380 * dt; f.x += ddx / dd * k; f.y += ddy / dd * k; }
            x.globalAlpha = f.a;
            x.drawImage(SPR[f.l], f.x - f.d / 2, f.y - f.d / 2, f.d, f.d);
          }
          x.globalAlpha = 1;
        }
        if (sp.length) {
          sp = sp.filter(s => s.life > 0 && s.y < H + 20);
          for (const s of sp) {
            s.vx *= Math.pow(.25, dt); s.vy += 900 * dt;
            s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; s.life -= dt * .4;
            x.save(); x.globalAlpha = Math.min(1, s.life * 2);
            x.translate(s.x, s.y); x.rotate(s.r); x.fillStyle = s.c; x.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); x.restore();
          }
        }
      })(0);
    })();

    /* Langit malam: bintang berkelip */
    (function () {
      const sky = document.getElementById("sky"); if (!sky) return;
      for (let i = 0; i < 70; i++) {
        const s = document.createElement("i"); s.className = "st";
        s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 92}%;--s:${(1 + Math.random() * 2.2).toFixed(1)}px;--d:${(2 + Math.random() * 4).toFixed(1)}s;animation-delay:-${(Math.random() * 5).toFixed(1)}s`;
        sky.appendChild(s);
      }
    })();

    /* Kereta Santa melintas berkala */
    (function () {
      const el = document.getElementById("santa"); if (!el) return;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const fly = () => {
        if (document.hidden || !document.body.classList.contains("xmas") || el.classList.contains("fly")) return;
        el.classList.add("fly");
      };
      el.addEventListener("animationend", () => el.classList.remove("fly"));
      setTimeout(fly, 6000);
      setInterval(fly, 70000);
    })();
  
