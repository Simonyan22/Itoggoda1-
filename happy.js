// Экран «С наступающим»: имя из поля, салют и снег на весь экран
const happy = (() => {
  const page = document.getElementById('happy').parentElement, canvas = page.querySelector('canvas');
  const title = document.getElementById('happy-name'), ctx = canvas.getContext('2d'), ruler = document.createElement('canvas').getContext('2d');
  const COLORS = ['#c9ff3b', '#ffb2e4', '#ff6038', '#f7f1e3'];
  let W, H, k, raf = 0, last = 0, next = 0, shots = 0, sparks = [], rockets = [], snow = [];
  const rnd = (a, b) => a + Math.random() * (b - a);

  const size = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    k = Math.min(1, innerWidth / 1920, innerHeight / 1080);
    W = innerWidth / k; H = innerHeight / k;             // размеры экрана в пикселях слайда
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
    snow = Array.from({ length: Math.min(260, Math.round(W * H / 17000)) }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(2, 7), v: rnd(35, 95), p: rnd(0, 6) }));
  };
  const burst = (x, y) => {
    const c = COLORS[shots++ % 4], c2 = COLORS[(shots + 1) % 4], n = 64, power = rnd(420, 640);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + rnd(-.04, .04), v = power * (i % 2 ? rnd(.9, 1) : rnd(.45, .6));
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(1.3, 1.9), c: i % 2 ? c : c2 });
    }
  };
  // Салют чередует левую сторону, правую и середину
  const aim = () => ({ x: W / 2 + [-1, 1, 0][shots % 3] * Math.min(W * .34, 760) + rnd(-130, 130), y: H / 2 - rnd(170, Math.min(420, H * .4)) });
  const step = dt => {
    if ((next -= dt) < 0) { const to = aim(); shots++; rockets.push({ x: to.x + rnd(-60, 60), y: H / 2 + 330, to, t: 0 }); next = rnd(.55, 1); }
    rockets = rockets.filter(r => { r.t += dt / .75; if (r.t < 1) return true; shots--; burst(r.to.x, r.to.y); return false; });
    const drag = Math.exp(-1.9 * dt);
    sparks = sparks.filter(s => { s.vx *= drag; s.vy = s.vy * drag + 150 * dt; s.x += s.vx * dt; s.y += s.vy * dt; return (s.t += dt) < s.life; });
    snow.forEach(f => { f.y += f.v * dt; f.p += dt; if (f.y > H + 10) { f.y = -10; f.x = rnd(0, W); } });
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineWidth = 6;
    for (const s of sparks) {
      ctx.globalAlpha = Math.min(1, 2 * (1 - s.t / s.life)); ctx.strokeStyle = s.c;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .09, s.y - s.vy * .09 + .1); ctx.stroke();
    }
    ctx.strokeStyle = '#f7f1e3';
    for (const r of rockets) {
      const e = 1 - (1 - r.t) ** 2, x = r.x + (r.to.x - r.x) * e, y = r.y + (r.to.y - r.y) * e;
      ctx.globalAlpha = .9 * (1 - r.t * .6); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 46 * (1 - r.t) + 6); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    for (const f of snow) { ctx.globalAlpha = .25 + f.r / 14; ctx.beginPath(); ctx.arc(f.x + Math.sin(f.p) * 18, f.y, f.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  };
  const tick = now => {
    step(Math.min(.05, (now - last) / 1000)); last = now; draw();
    raf = requestAnimationFrame(tick);
  };
  const write = name => {
    const words = name.trim().split(/\s+/).map(w => w === w.toLowerCase() ? w.charAt(0).toUpperCase() + w.slice(1) : w);
    words[words.length - 1] += '!';
    ruler.font = "900 100px Unbounded, Verdana, sans-serif";
    const wide = Math.max(...words.map(w => ruler.measureText(w).width));
    // Одно слово крупно в строку, имя с фамилией — строками помельче
    const fit = Math.min([300, 190, 130][Math.min(words.length, 3) - 1], 1600 / wide * 100);
    title.style.fontSize = fit + 'px';
    title.setAttribute('aria-label', words.join(' '));
    let i = 0;
    title.replaceChildren(...words.map(w => {
      const row = document.createElement('span'); row.className = 'row'; row.setAttribute('aria-hidden', 'true');
      row.append(...Array.from(w).map(ch => {
        const s = document.createElement('span'); s.textContent = ch; s.style.color = COLORS[i % 4]; s.style.setProperty('--i', i++);
        return s;
      }));
      return row;
    }));
  };
  addEventListener('resize', () => { if (page.classList.contains('on')) { size(); draw(); } });
  return {
    start(name, still) {
      write(name); size(); cancelAnimationFrame(raf);
      sparks = []; rockets = []; next = .1; shots = 0;
      if (still) { [-.33, .3].forEach((d, i) => burst(W / 2 + W * d, H / 2 - 330 + i * 60)); for (let i = 0; i < 25; i++) { next = 9; step(.02); } return draw(); }
      last = performance.now(); raf = requestAnimationFrame(tick);
    },
    stop() { cancelAnimationFrame(raf); },
  };
})();
