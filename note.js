// Имя из поля → родительный падеж и рукописная строка в книге

// «Андрей» → «Андрея», «Анна Иванова» → «Анны Ивановой». Имена латиницей не меняются.
const genitive = (() => {
  const set = s => new Set(s.split(' '));
  const special = { павел: 'павла', лев: 'льва', пётр: 'петра', петр: 'петра', любовь: 'любови', нинель: 'нинели', адель: 'адели', гузель: 'гузели', эсфирь: 'эсфири', рахиль: 'рахили', юдифь: 'юдифи' };
  // Женские имена на согласную и мягкий знак, которые не склоняются
  const fixed = set('николь мишель изабель ассоль рашель айгуль кармен элен ирен эллен хелен катрин жаклин мадлен вивьен айгерим ануш анаит сатеник астхик хасмик асмик арпик татевик шушан шушаник сирануш маргарит нвард рузан гоар лейсан ясмин эстер элизабет маргарет карин мариам мариан мирей эрмин');
  const male = set('никита илья фома кузьма лука савва саша женя слава паша миша гоша лёша леша алёша алеша дима вова вася петя ваня коля костя сеня лёня леня толя гриша серёжа сережа юра рома стёпа степа тёма тема федя боря витя данила гаврила мустафа муса иса');
  const isFemale = w => fixed.has(w) || special[w]?.endsWith('и') || (/[ая]$/.test(w) && !male.has(w));
  const word = (w, female, many) => {
    if (special[w]) return special[w];
    if (fixed.has(w) || /(их|ых)$/.test(w)) return w;
    if (/.[оеё]ва$/.test(w) && w.length > 4) return w.slice(0, -1) + 'ой';
    if (/(ск|цк)ая$/.test(w)) return w.slice(0, -2) + 'ой';
    if (many && female && /..[иы]на$/.test(w)) return w.slice(0, -1) + 'ой';
    if (/(ск|цк)[ио]й$/.test(w)) return w.slice(0, -2) + 'ого';
    if (/ый$/.test(w)) return w.slice(0, -2) + 'ого';
    if (/[гкхжчшщ]а$/.test(w)) return w.slice(0, -1) + 'и';
    if (/а$/.test(w)) return w.slice(0, -1) + 'ы';
    if (/я$/.test(w)) return w.slice(0, -1) + 'и';
    if (/[оеёиуыэюъ]$/.test(w) || female) return w;
    if (/[йь]$/.test(w)) return w.slice(0, -1) + 'я';
    if (/[^аоуеиыяю]ец$/.test(w)) return w.slice(0, -2) + 'ца';
    return w + 'а';
  };
  const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
  return full => {
    const words = full.trim().split(/\s+/), low = words.map(w => w.toLowerCase());
    // Пол по имени: фамилия на согласную у женщин не склоняется
    const at = low.length > 1 ? low.findIndex(isFemale) : -1;
    const female = at >= 0 && !low.some(w => male.has(w));
    return words.map((w, i) => {
      if (!/^[а-яё-]+$/i.test(w)) return w;
      const single = low.length === 1 || i === at;
      return low[i].split('-').map(p => p && cap(word(p, female && !single, low.length > 1 && i > 0))).join('-');
    }).join(' ');
  };
})();

const writeNote = (() => {
  const svg = document.querySelector('#book-note svg[aria-label^="Рукописная"]');
  const SPEED = 1336, START = 0.58;                    // скорость карандаша, как в презентации
  const INK = '#2a36f5', FONT = 'Caveat', SIZE = 56;
  const masks = [...svg.querySelectorAll('mask')], brush = masks.map(m => m.firstElementChild), inks = [...svg.querySelectorAll('g[mask] > path')];
  const motion = svg.querySelector('animateMotion');
  const parse = d => d.split('M').slice(1).map(s => [...s.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m => [+m[1], +m[2]]));
  const src = inks.map(p => parse(p.getAttribute('d')));
  src[0] = src[0].slice(0, 3);                         // от первой строки остаётся «Для»
  const line = p => p.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
  const move = (subs, dy) => subs.map(s => s.map(([x, y]) => [x, y + dy]));
  const length = p => p.reduce((sum, a, i) => i ? sum + Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0, 0);

  const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  text.setAttribute('fill', INK); text.setAttribute('stroke', 'none');
  text.setAttribute('font-family', `${FONT}, cursive`); text.setAttribute('font-weight', '700');
  inks[1].replaceWith(text);
  brush[1].setAttribute('stroke-width', '80'); brush[1].setAttribute('stroke-linecap', 'butt');
  const ctx = document.createElement('canvas').getContext('2d');
  const width = (s, size) => { ctx.font = `700 ${size}px ${FONT}, cursive`; return ctx.measureText(s).width; };
  const fit = s => Math.min(SIZE, SIZE * 415 / width(s, SIZE));
  document.fonts?.load(`700 ${SIZE}px ${FONT}`, 'Для Anna').catch(() => {});

  return name => {
    const who = genitive(name) + ',';
    // Имя встаёт после «Для»; длинное с фамилией — в две строки; не влезло — на вторую строку мельче
    const short = width(who, SIZE) <= 312, dy = short ? 39 : 0;
    const [first, ...rest] = who.split(' '), last = rest.join(' ');
    let rows = [{ s: who, x: 156, y: 243 + dy, size: SIZE }];
    if (!short && last && width(first, SIZE) <= 312)
      rows = [{ s: first, x: 156, y: 243, size: SIZE }, { s: last, x: 58, y: 325, size: fit(last) }];
    else if (!short) rows = [{ s: who, x: 58, y: 325, size: fit(who) }];
    text.replaceChildren(...rows.map(r => {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      t.textContent = r.s; t.setAttribute('x', r.x); t.setAttribute('y', r.y); t.setAttribute('font-size', r.size);
      r.w = width(r.s, r.size);
      return t;
    }));
    svg.setAttribute('aria-label', `Рукописная надпись: Для ${who} с любовью от команды Реклама. Подпись: АДтим`);

    const scribbles = rows.map(({ x, y, w }) => {
      const n = Math.max(4, Math.round(w / 10));
      return Array.from({ length: n + 1 }, (_, i) => [x + w * i / n, y - (i % 2 ? 24 : 2)]);
    });
    const parts = src.map((s, i) => i === 0 ? move(s, dy) : i === 1 ? scribbles : i < 5 ? move(s, -dy) : s);
    let pen = [[430, -30]];
    parts.forEach((subs, i) => {
      if (i !== 1) inks[i].setAttribute('d', subs.map(line).join(' '));
      // Каждый штрих проявляется ровно тогда, когда по нему идёт карандаш
      masks[i].replaceChildren(...subs.map((sub, j) => {
        const from = length([...pen, sub[0]]), p = brush[i].cloneNode(), row = rows[j];
        pen = pen.concat(sub);
        p.setAttribute('d', i === 1 ? `M${row.x - 12} ${row.y - 15} L${row.x + row.w + 12} ${row.y - 15}` : line(sub));
        p.style.animation = `w ${Math.max(.02, (length(pen) - from) / SPEED).toFixed(3)}s linear ${(START + from / SPEED).toFixed(3)}s both`;
        return p;
      }));
    });
    pen.push([720, 719.9]);
    motion.setAttribute('path', line(pen));
    motion.setAttribute('dur', (length(pen) / SPEED).toFixed(2) + 's');
  };
})();
