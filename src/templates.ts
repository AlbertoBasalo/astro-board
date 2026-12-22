// Cada plantilla recibe sus datos y at(frase), que da los segundos dentro de la escena.
// Plano "recuadro": libre la esquina inferior derecha. Plano "completo": solo la mitad derecha.
export type At = (phrase: string) => number;
export type Scene = { css: string; html: string; js: string };
type Cue = { text: string; cue: string };
type Cell = Cue & { delay?: number };

export const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const s = (n: number) => n.toFixed(3);
const show = (selector: string, at: number, from = "{opacity:0,y:18}") =>
  `tl.fromTo("${selector}",${from},{opacity:1,x:0,y:0,duration:.45,ease:"power3.out"},${s(at)});`;

function titulo(id: string, d: { lines: Cue[] }, at: At): Scene {
  return {
    css: `#${id}-box{position:absolute;left:1010px;top:360px;width:800px}
#${id} .l{font-family:var(--title);font-size:72px;line-height:1.15;text-wrap:balance;font-weight:700;font-synthesis:none}
#${id} .l+.l{color:var(--accent);margin-top:18px}`,
    html: `<div id="${id}-box">${d.lines.map((l, i) => `<div class="l" id="${id}-l${i}">${escapeHtml(l.text)}</div>`).join("")}</div>`,
    js: d.lines.map((l, i) => show(`#${id}-l${i}`, at(l.cue))).join("\n"),
  };
}

function codigo(id: string, d: { file: string; highlight?: string[]; checks?: string; groups: (Partial<Cue> & { text: string; heading?: boolean })[] }, at: At): Scene {
  const words = [...(d.highlight ?? [])].sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const paint = (text: string) =>
    words.length ? escapeHtml(text).replace(new RegExp(`(?<![\\p{L}])(${words.join("|")})(?![\\p{L}])`, "gu"), "<b>$1</b>") : escapeHtml(text);
  const checked = d.groups.map((g, i) => ({ g, i })).filter(({ g }) => d.checks && !g.heading);
  return {
    css: `#${id}-box{position:absolute;left:96px;top:90px;width:1290px;height:790px;box-sizing:border-box;background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden}
#${id} .tab{font:400 30px var(--mono);color:var(--muted);padding:26px 44px;border-bottom:1px solid var(--line)}
#${id} .g{position:relative;font:400 38px/1.55 var(--mono);padding:0 90px 0 44px;margin-top:44px;white-space:pre}
#${id} .g.h{font-weight:700;font-size:42px}
#${id} .g b{color:var(--accent);font-weight:700}
#${id} .ok{position:absolute;right:40px;top:24px;width:52px;height:52px}
#${id} .ok path{fill:none;stroke:var(--ok);stroke-width:6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60}`,
    html: `<div id="${id}-box"><div class="tab">${escapeHtml(d.file)}</div>${d.groups.map((g, i) =>
      `<div class="g${g.heading ? " h" : ""}" id="${id}-g${i}">${paint(g.text)}${checked.some((c) => c.i === i) ? `<svg class="ok" viewBox="0 0 52 52"><path id="${id}-ok${i}" d="M10 27 L22 39 L43 14"/></svg>` : ""}</div>`).join("")}</div>`,
    js: [
      `tl.fromTo("#${id}-box",{opacity:0,y:30},{opacity:1,y:0,duration:.5,ease:"power3.out"},0.1);`,
      ...d.groups.map((g, i) => show(`#${id}-g${i}`, g.cue ? at(g.cue) : 0.5, "{opacity:0,x:-24}")),
      ...checked.map(({ i }, n) => `tl.fromTo("#${id}-ok${i}",{strokeDashoffset:61},{strokeDashoffset:0,duration:.35,ease:"power2.out"},${s(at(d.checks!) + n * 0.22)});`),
    ].join("\n"),
  };
}

function flujo(id: string, d: { steps: (Cue & { note?: string; strong?: boolean })[]; end?: string }, at: At): Scene {
  return {
    css: `#${id}-box{position:absolute;left:1080px;top:130px;width:720px}
#${id} .s{position:relative;height:176px;margin-bottom:22px}
#${id} .c{position:absolute;inset:0;box-sizing:border-box;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:0 40px;display:flex;align-items:center;justify-content:space-between}
#${id} .on{position:absolute;inset:0;box-sizing:border-box;border:4px solid var(--accent);border-radius:16px}
#${id} .n{font-size:52px;font-weight:700}
#${id} .w{font-size:30px;color:var(--muted)}
#${id} .w.st{color:var(--accent)}`,
    html: `<div id="${id}-box">${d.steps.map((step, i) =>
      `<div class="s" id="${id}-s${i}"><div class="c"><span class="n">${escapeHtml(step.text)}</span><span class="w${step.strong ? " st" : ""}">${escapeHtml(step.note ?? "")}</span></div><div class="on" id="${id}-on${i}"></div></div>`).join("")}</div>`,
    js: d.steps.map((step, i) => {
      const from = at(step.cue), next = d.steps[i + 1]?.cue ?? d.end;
      return `${show(`#${id}-s${i}`, from)}
tl.fromTo("#${id}-on${i}",{opacity:0},{opacity:1,duration:.25},${s(from)});${next === undefined ? "" : `\ntl.to("#${id}-on${i}",{opacity:0,duration:.3},${s(Math.max(at(next), from + 0.3))});`}`;
    }).join("\n"),
  };
}

function comparacion(id: string, d: { columns: [string, string]; rows: { label: string; a: Cell; b: Cell }[]; closing?: Cue }, at: At): Scene {
  const cell = (selector: string, c: Cell) => show(selector, at(c.cue) + (c.delay ?? 0));
  return {
    css: `#${id}-box{position:absolute;left:96px;top:100px;width:1300px}
#${id} .r{display:grid;grid-template-columns:290px 490px 490px;column-gap:15px;height:142px;align-items:center;border-bottom:1px solid var(--line)}
#${id} .r.h{height:112px;font-size:44px;font-weight:700}
#${id} .r.h :nth-child(3){color:var(--accent)}
#${id} .k{font-size:32px;color:var(--muted)}
#${id} .v{font-size:42px;font-weight:700}
#${id}-q{position:absolute;left:96px;top:300px;width:1240px;font-family:var(--title);font-size:96px;line-height:1.15;text-wrap:balance;font-weight:700;font-synthesis:none}`,
    html: `<div id="${id}-box"><div class="r h" id="${id}-h"><span></span><span>${escapeHtml(d.columns[0])}</span><span>${escapeHtml(d.columns[1])}</span></div>${d.rows.map((r, i) =>
      `<div class="r"><span class="k" id="${id}-k${i}">${escapeHtml(r.label)}</span><span class="v" id="${id}-a${i}">${escapeHtml(r.a.text)}</span><span class="v" id="${id}-b${i}">${escapeHtml(r.b.text)}</span></div>`).join("")}</div>${d.closing ? `<div id="${id}-q">${escapeHtml(d.closing.text)}</div>` : ""}`,
    js: [
      show(`#${id}-h`, 0.3),
      ...d.rows.flatMap((r, i) => [show(`#${id}-k${i}`, 0.6 + i * 0.12), cell(`#${id}-a${i}`, r.a), cell(`#${id}-b${i}`, r.b)]),
      ...(d.closing ? [`tl.to("#${id}-box",{opacity:0,duration:.3},${s(Math.max(0, at(d.closing.cue) - 0.35))});`, show(`#${id}-q`, at(d.closing.cue))] : []),
    ].join("\n"),
  };
}

const image = (id: string, logo?: string) => (logo ? `<img id="${id}-logo" src="${logo}" alt="">` : "");

function rotulo(id: string, d: Cue & { name: string; detail: string; lines?: Cue[] }, at: At, logo?: string): Scene {
  const title = titulo(id, { lines: d.lines ?? [] }, at), from = at(d.cue);
  return {
    css: `${title.css}
#${id}-card{position:absolute;left:1010px;top:760px;max-width:800px;box-sizing:border-box;display:flex;align-items:center;gap:28px;padding:24px 32px;background:var(--surface);border:1px solid var(--line);border-radius:16px}
#${id}-logo{width:104px;height:104px;object-fit:contain}
#${id} .n{font-family:var(--title);font-size:44px;line-height:1.2;font-weight:700;font-synthesis:none}
#${id} .d{font-size:30px;line-height:1.3;color:var(--muted);margin-top:6px}`,
    html: `${d.lines ? title.html : ""}<div id="${id}-card">${image(id, logo)}<div><div class="n">${escapeHtml(d.name)}</div><div class="d">${escapeHtml(d.detail)}</div></div></div>`,
    js: `${title.js}
${show(`#${id}-card`, from, "{opacity:0,x:-24}")}
tl.to("#${id}-card",{opacity:0,duration:.3},${s(from + 5)});`,
  };
}

function cierre(id: string, d: Cue & { lines?: Cue[] }, at: At, logo?: string): Scene {
  const title = titulo(id, { lines: d.lines ?? [] }, at), from = at(d.cue);
  return {
    css: `${title.css}
#${id}-end{position:absolute;left:1010px;top:300px;width:800px;display:flex;flex-direction:column;align-items:center;gap:40px;text-align:center}
#${id}-logo{width:260px;height:260px;object-fit:contain}
#${id}-end div{font-family:var(--title);font-size:60px;line-height:1.15;font-weight:700;font-synthesis:none}`,
    html: `${d.lines ? title.html : ""}<div id="${id}-end">${image(id, logo)}<div>${escapeHtml(d.text)}</div></div>`,
    js: `${title.js}
${d.lines ? `tl.to("#${id}-box",{opacity:0,duration:.3},${s(Math.max(0, from - 0.35))});` : ""}
${show(`#${id}-end`, from)}`,
  };
}

/** Pasos en círculo. Cada arco pasa por debajo de las tarjetas y lleva una punta en su mitad. */
function ciclo(id: string, d: { steps: Cue[]; again: string }, at: At): Scene {
  const n = d.steps.length, times = d.steps.map((step) => at(step.cue)), again = at(d.again);
  const angle = (i: number) => (i / n) * 2 * Math.PI - Math.PI / 2;
  const point = (a: number) => [(400 + 250 * Math.cos(a)).toFixed(1), (320 + 250 * Math.sin(a)).toFixed(1)];
  return {
    css: `#${id}-box{position:absolute;left:1010px;top:200px;width:800px;height:640px}
#${id}-box svg{position:absolute;inset:0;fill:none;stroke:var(--muted);stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
#${id} .s{position:absolute;width:280px;height:108px;margin:-54px 0 0 -140px}
#${id} .c{position:absolute;inset:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:var(--surface);border:1px solid var(--line);border-radius:16px;font-size:44px;font-weight:700}
#${id} .on{position:absolute;inset:0;box-sizing:border-box;border:4px solid var(--accent);border-radius:16px}`,
    html: `<div id="${id}-box"><svg viewBox="0 0 800 640" width="800" height="640">${d.steps.map((_, i) => {
      const middle = angle(i + 0.5), [x, y] = point(middle);
      return `<g id="${id}-arc${i}"><path d="M${point(angle(i)).join(" ")} A250 250 0 0 1 ${point(angle(i + 1)).join(" ")}"/><path d="M-9 -14 L9 0 L-9 14" transform="translate(${x} ${y}) rotate(${(middle * 180 / Math.PI + 90).toFixed(1)})"/></g>`;
    }).join("")}</svg>${d.steps.map((step, i) => {
      const [x, y] = point(angle(i));
      return `<div class="s" id="${id}-s${i}" style="left:${x}px;top:${y}px"><div class="c">${escapeHtml(step.text)}</div><div class="on" id="${id}-on${i}"></div></div>`;
    }).join("")}</div>`,
    js: [
      ...d.steps.flatMap((_, i) => [
        show(`#${id}-s${i}`, times[i]),
        `tl.fromTo("#${id}-arc${i}",{opacity:0},{opacity:1,duration:.35},${s(times[i + 1] ?? again)});`,
        `tl.fromTo("#${id}-on${i}",{opacity:0},{opacity:1,duration:.25},${s(times[i])});`,
        `tl.to("#${id}-on${i}",{opacity:0,duration:.3},${s(Math.max(times[i + 1] ?? again, times[i] + 0.3))});`,
      ]),
      `tl.to("#${id}-on0",{opacity:1,duration:.25},${s(Math.max(again, times[0] + 0.7))});`,
    ].join("\n"),
  };
}

function lista(id: string, d: { items: Cue[] }, at: At): Scene {
  return {
    css: `#${id}-box{position:absolute;left:1010px;top:160px;width:800px;height:740px;display:flex;flex-direction:column;justify-content:center;gap:44px}
#${id} .i{position:relative;padding-left:52px;font-size:48px;line-height:1.25;font-weight:700;text-wrap:balance}
#${id} .i::before{content:"";position:absolute;left:0;top:27px;width:28px;height:7px;border-radius:4px;background:var(--accent)}`,
    html: `<div id="${id}-box">${d.items.map((item, i) => `<div class="i" id="${id}-i${i}">${escapeHtml(item.text)}</div>`).join("")}</div>`,
    js: d.items.map((item, i) => show(`#${id}-i${i}`, at(item.cue))).join("\n"),
  };
}

// Iconos de Lucide (licencia ISC).
const FOLDER = '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>';
const FILE = '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>';

/** Un nombre que termina en "/" es una carpeta. "depth" indica dentro de cuántas carpetas está. */
function arbol(id: string, d: { items: (Cue & { depth?: number; strong?: boolean })[] }, at: At): Scene {
  return {
    css: `#${id}-box{position:absolute;left:1010px;top:160px;width:800px;height:740px;display:flex;flex-direction:column;justify-content:center}
#${id}-card{box-sizing:border-box;padding:36px 44px;background:var(--surface);border:1px solid var(--line);border-radius:16px}
#${id} .i{display:flex;align-items:center;gap:22px;height:84px;font:400 42px var(--mono)}
#${id} .i svg{flex:none;width:46px;height:46px;fill:none;stroke:var(--muted);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#${id} .i.st{color:var(--accent);font-weight:700}
#${id} .i.st svg{stroke:var(--accent)}`,
    html: `<div id="${id}-box"><div id="${id}-card">${d.items.map((item, i) =>
      `<div class="i${item.strong ? " st" : ""}" id="${id}-i${i}" style="margin-left:${(item.depth ?? 0) * 68}px"><svg viewBox="0 0 24 24">${item.text.endsWith("/") ? FOLDER : FILE}</svg><span>${escapeHtml(item.text)}</span></div>`).join("")}</div></div>`,
    js: [show(`#${id}-card`, Math.max(0, Math.min(...d.items.map((item) => at(item.cue))) - 0.2)), ...d.items.map((item, i) => show(`#${id}-i${i}`, at(item.cue), "{opacity:0,x:-24}"))].join("\n"),
  };
}

/** El número se anima dos veces, en texto y en color de aviso, y solo se cruza la opacidad. */
function contador(id: string, d: Cue & { from: number; to: number; limit?: number; limitText?: string }, at: At): Scene {
  const start = at(d.cue), span = d.to - d.from, length = Math.min(2.5, Math.max(0.5, Math.abs(span) * 0.5));
  // El número redondea, así que supera el límite medio punto después.
  const over = d.limit !== undefined && d.to > d.limit ? start + 0.45 + length * Math.max(0, (d.limit + 0.5 - d.from) / (span || 1)) : null;
  const count = (selector: string) => `tl.fromTo("${selector}",{textContent:${Number(d.from)}},{textContent:${Number(d.to)},duration:${s(length)},ease:"none",snap:{textContent:1}},${s(start + 0.45)});`;
  return {
    css: `#${id}-box{position:absolute;left:1010px;top:250px;width:800px;box-sizing:border-box;padding:48px 56px;background:var(--surface);border:1px solid var(--line);border-radius:16px}
#${id}-alert{position:absolute;inset:-1px;border:4px solid var(--warning);border-radius:16px}
#${id} .t{font-size:44px;font-weight:700}
#${id} .v{position:relative;height:260px;font-family:var(--title);font-size:220px;line-height:260px;font-weight:700;font-synthesis:none}
#${id} .v span{position:absolute;left:0;top:0}
#${id}-over{color:var(--warning)}
#${id} .m{font-size:40px;color:var(--muted)}`,
    html: `<div id="${id}-box"><div class="t">${escapeHtml(d.text)}</div><div class="v"><span id="${id}-n">${Number(d.from)}</span>${over === null ? "" : `<span id="${id}-over">${Number(d.from)}</span>`}</div>${d.limitText ? `<div class="m">${escapeHtml(d.limitText)}</div>` : ""}${over === null ? "" : `<div id="${id}-alert"></div>`}</div>`,
    js: [
      show(`#${id}-box`, start), count(`#${id}-n`),
      ...(over === null ? [] : [
        count(`#${id}-over`),
        `tl.fromTo("#${id}-over,#${id}-alert",{opacity:0},{opacity:1,duration:.15},${s(over)});`,
        `tl.fromTo("#${id}-n",{opacity:1},{opacity:0,duration:.15},${s(over)});`,
      ]),
    ].join("\n"),
  };
}

/** Los mensajes que pasan al desplazar el chat son barras sin texto. */
function chat(id: string, d: { message: Cue; questions: Cue[]; scroll: string }, at: At): Scene {
  const start = at(d.message.cue), fillers = Array.from({ length: 24 }, (_, i) => ({ mine: i % 3 === 0, lines: [2, 3, 1, 4][i % 4] }));
  return {
    css: `#${id}-box{position:absolute;left:1010px;top:130px;width:800px;height:760px;box-sizing:border-box;overflow:hidden;background:var(--surface);border:1px solid var(--line);border-radius:16px}
#${id}-track{position:absolute;left:40px;right:40px;top:40px;display:flex;flex-direction:column;align-items:flex-start;gap:28px}
#${id} .b{box-sizing:border-box;max-width:600px;padding:24px 32px;border-radius:16px;font-size:40px;line-height:1.3;background:var(--line);text-wrap:balance}
#${id} .me{align-self:flex-end}
#${id} .q{background:var(--bg);border:3px solid var(--warning);color:var(--warning);font-weight:700}
#${id} .f{width:540px;display:flex;flex-direction:column;gap:18px}
#${id} .f i{height:16px;border-radius:8px;background:var(--muted);opacity:.45}
#${id} .f i:last-child{width:62%}`,
    html: `<div id="${id}-box"><div id="${id}-track" data-layout-allow-overflow><div class="b me" id="${id}-m">${escapeHtml(d.message.text)}</div>${d.questions.map((q, i) => `<div class="b q" id="${id}-q${i}">${escapeHtml(q.text)}</div>`).join("")}${fillers.map(({ mine, lines }) => `<div class="b f${mine ? " me" : ""}">${"<i></i>".repeat(lines)}</div>`).join("")}</div></div>`,
    js: [
      show(`#${id}-box`, Math.max(0, start - 0.3)), show(`#${id}-m`, start),
      ...d.questions.map((q, i) => show(`#${id}-q${i}`, at(q.cue))),
      `tl.fromTo("#${id} .f",{opacity:0},{opacity:1,duration:.2},${s(at(d.scroll))});`,
      `tl.fromTo("#${id}-track",{y:0},{y:-2600,duration:2.4,ease:"power2.inOut"},${s(at(d.scroll))});`,
    ].join("\n"),
  };
}

// Los datos llegan de visuales.json; render() convierte un dato que falta en un error claro.
const TEMPLATES: Record<string, (id: string, data: any, at: At, logo?: string) => Scene> = { titulo, codigo, flujo, comparacion, rotulo, cierre, ciclo, lista, arbol, contador, chat };

export function render(template: string, id: string, data: unknown, at: At, logo?: string): Scene {
  const make = Object.hasOwn(TEMPLATES, template) ? TEMPLATES[template] : null;
  if (!make) throw new Error(`No existe la plantilla "${template}". Hay: ${Object.keys(TEMPLATES).join(", ")}`);
  try {
    return make(id, data, at, logo);
  } catch (error) {
    if (error instanceof TypeError) throw new Error(`Faltan datos para la plantilla "${template}" (${error.message})`);
    throw error;
  }
}
