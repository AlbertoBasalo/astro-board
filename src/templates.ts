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

// Los datos llegan de visuales.json; render() convierte un dato que falta en un error claro.
const TEMPLATES: Record<string, (id: string, data: any, at: At, logo?: string) => Scene> = { titulo, codigo, flujo, comparacion, rotulo, cierre };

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
