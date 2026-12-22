/* ══ Retos de los 6 laboratorios de umh8715: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {mercado: ['sam', 'som', 'ingresos', 'bu', 'dif'], swot: ['total', 'neto', 'estr', 'pct'], mkt: ['embudo', 'cac', 'canal', 'precio', 'margen'],
  flujo: ['neto', 'acum', 'nec', 'equilibrio'], riesgo: ['todos', 'ev', 'escen', 'caja'], pitch: ['palabras', 'ritmo', 'diapo', 'nota', 'minexp']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {mercado: _tm('A1', PLANTILLAS.mercado), swot: _tm('A2', PLANTILLAS.swot), mkt: _tm('A3', PLANTILLAS.mkt), flujo: _tm('B1', PLANTILLAS.flujo), riesgo: _tm('B2', PLANTILLAS.riesgo), pitch: _tm('B3', PLANTILLAS.pitch)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const GEN = {
  /* ── 1 · mercado ── */
  mercado: (() => {
    const O = LABS.mercado.op;
    return {
      pre: r => { const d = elige(r, [10, 20, 30]), f = caidaSom(d);
        return {tipo: 'om', ...om(r, O.mas, [O.igual, O.suma, O.no]), a: [d], solA: [d, nfr(f, 1), 3 * d], clave: [O.mas], numeros: [f], data: {d}}; },
      sam: r => { const tam = elige(r, [2, 4, 5, 6, 8, 10]), pAlc = elige(r, [20, 25, 40, 50]), v = tam * pAlc / 100;
        return {tipo: 'num', ok: v, tolAbs: 0.01, unidad: '', a: [tam, pAlc], solA: [tam, pAlc, nfr(v, 2)], numeros: [v], data: {tam, pAlc}}; },
      som: r => { const pobl = elige(r, [20, 40, 50, 80]), pSeg = elige(r, [10, 15, 20, 25]), pAlc = elige(r, [20, 25, 40, 50]), cu = elige(r, [2, 5, 10]), e = embudoMercado(pobl, pSeg, pAlc, cu), v = e.som * 1000;
        return {tipo: 'num', ok: v, tolAbs: 0.1, unidad: '', a: [pobl, pSeg, pAlc, cu], solA: [pobl, pSeg, pAlc, cu, nfr(e.tam, 2), nfr(e.sam, 2), nfr(e.som, 3), nfr(v, 1)], numeros: [v], data: {pobl, pSeg, pAlc, cu}}; },
      ingresos: r => { const c = elige(r, [20, 50, 80, 120, 150]), p = elige(r, [10, 15, 20, 25, 30, 40]), b = entre(r, 2, 6), v = ingresosSom(c, p, b);
        return {tipo: 'num', ok: v, tolAbs: 0.5, unidad: '', a: [c, p, b], solA: [c, p, b, nfr(v, 0)], numeros: [v], data: {c, p, b}}; },
      bu: r => { const vis = elige(r, [1000, 2000, 3000, 5000]), cv = entre(r, 1, 5), m = elige(r, [3, 6, 9, 12]), mes = vis * cv / 100, v = mes * m;
        return {tipo: 'num', ok: v, tolAbs: 0.5, unidad: '', a: [vis, cv, m], solA: [vis, cv, m, nfr(mes, 0), nfr(v, 0)], numeros: [v], data: {vis, cv, m}}; },
      dif: r => { const td = elige(r, [200, 400, 500, 800, 1000, 2000]), pct = elige(r, [20, 30, 40, 60, 70, 125, 150]), bu = td * pct / 100, v = ratioBUTD(bu, td);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [td, bu], solA: [td, bu, nfr(v, 1)], numeros: [v], data: {td, bu}}; }
    };
  })(),

  /* ── 2 · DAFO ── */
  swot: (() => {
    const O = LABS.swot.op;
    const items = r => [[entre(r, 1, 5), entre(r, 1, 5)], [entre(r, 1, 5), entre(r, 1, 5)], [entre(r, 1, 5), entre(r, 1, 5)]];
    const tot = r => totalDafo(items(r));
    const NM = {so: O.so, wo: O.wo, st: O.st, wt: O.wt};
    return {
      pre: r => { let S, W, O1, T, g = 0; do { S = entre(r, 6, 40); W = entre(r, 6, 40); O1 = entre(r, 6, 40); T = entre(r, 6, 40); g++; } while ((S === W || O1 === T) && g < 100);
        return {tipo: 'om', ...om(r, O.no, [O.voltea, O.agresiva, O.depende]), a: [S, W, O1, T, 2 * S, 2 * W, 2 * O1, 2 * T], solA: [S, W, O1, T, 2 * S, 2 * W, 2 * O1, 2 * T, S - W, O1 - T], clave: [O.no], numeros: [S - W, O1 - T], data: {S, W, O1, T}}; },
      total: r => { const it = items(r), v = totalDafo(it);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [it[0][0], it[0][1], it[1][0], it[1][1], it[2][0], it[2][1]], solA: [it[0][0], it[0][1], it[1][0], it[1][1], it[2][0], it[2][1], v], numeros: [v], data: {it}}; },
      neto: r => { const S = entre(r, 10, 40), W = entre(r, 10, 40), v = S - W;
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [S, W], solA: [S, W, v], numeros: [v], data: {S, W}}; },
      estr: r => { let S, W, O1, T, g = 0; do { S = entre(r, 8, 40); W = entre(r, 8, 40); O1 = entre(r, 8, 40); T = entre(r, 8, 40); g++; } while ((S === W || O1 === T) && g < 100);
        const n = netoDafo(S, W, O1, T), q = estrategia(n.int, n.ext);
        return {tipo: 'om', ...om(r, NM[q], ['so', 'wo', 'st', 'wt'].filter(k => k !== q).map(k => NM[k])), a: [S, W, O1, T], solA: [S, W, O1, T, n.int, n.ext, NM[q]], clave: [NM[q]], numeros: [n.int, n.ext], data: {S, W, O1, T, q}}; },
      pct: r => { const p = [entre(r, 4, 25), entre(r, 4, 25), entre(r, 4, 25)], t = p[0] + p[1] + p[2], mx = Math.max(...p), v = cuotaMayor(p);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: p, solA: [...p, t, mx, nfr(v, 1)], numeros: [v], data: {p}}; }
    };
  })(),

  /* ── 3 · comercializar ── */
  mkt: (() => {
    const O = LABS.mkt.op;
    return {
      pre: r => { const d = elige(r, [2, 4, 6, 8, 10]);
        return {tipo: 'om', ...om(r, O.mitad, [O.igual, O.no, O.baja]), a: [d], solA: [d, d / 2], clave: [O.mitad], numeros: [d / 2], data: {d}}; },
      embudo: r => { const v0 = elige(r, [1000, 2000, 5000, 10000]), c1 = elige(r, [20, 25, 40, 50]), c2 = elige(r, [10, 20, 25, 50]), c3 = elige(r, [10, 20, 50]), v = embudoClientes(v0, [c1, c2, c3]);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: '', a: [v0, c1, c2, c3], solA: [v0, c1, c2, c3, nfr(v, 1)], numeros: [v], data: {v0, c1, c2, c3}}; },
      cac: r => { const n = elige(r, [10, 20, 25, 40, 50]), cac = elige(r, [12, 15, 20, 24, 30, 40, 50]), g = n * cac;
        return {tipo: 'num', ok: cac, tolAbs: 0.05, unidad: '', a: [g, n], solA: [g, n, nfr(cac, 2)], numeros: [cac], data: {g, n}}; },
      canal: r => { const nA = elige(r, [10, 20, 25, 40]), nB = elige(r, [10, 20, 25, 40]), cA = elige(r, [40, 50, 60]), cB = elige(r, [15, 20, 24, 25, 30]), gA = nA * cA, gB = nB * cB, v = ahorroCanal(cA, cB);
        return {tipo: 'num', ok: v, tolAbs: 0.3, unidad: '%', a: [gA, nA, gB, nB], solA: [gA, nA, gB, nB, nfr(cA, 2), nfr(cB, 2), nfr(v, 1)], numeros: [v], data: {gA, nA, gB, nB}}; },
      precio: r => { const b = elige(r, [5, 10, 20]), K = elige(r, [60, 80, 100, 120, 150]), c = elige(r, [10, 20, 30, 40]), a = b * K, v = precioOptimo(a, b, c);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: '', a: [a, b, c], solA: [a, b, c, K, nfr(v, 2)], numeros: [v], data: {a, b, c}}; },
      margen: r => { const p = elige(r, [20, 25, 40, 50, 80, 100]), c = Math.round(p * elige(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.75]) * 100) / 100, v = margenPct(p, c);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: [p, c], solA: [p, c, nfr(v, 1)], numeros: [v], data: {p, c}}; }
    };
  })(),

  /* ── 4 · plan de tesorería ── */
  flujo: (() => {
    const O = LABS.flujo.op;
    const params = r => ({caja0: elige(r, [0, 2000, 5000, 10000]), ing0: elige(r, [3000, 4000, 5000, 6000]), crec: elige(r, [4, 5, 6, 8, 10]), margen: elige(r, [50, 60, 70]), fijos: elige(r, [8000, 10000, 12000, 14000])});
    const NEED = (p, mul = 1) => necesidadFin(flujoCaja(p.caja0, p.ing0, p.crec, p.margen, p.fijos * mul, 36));
    return {
      pre: r => { const d = elige(r, [10, 20, 30]); let p, n0, n1, g = 0; do { p = params(r); n0 = NEED(p); n1 = NEED(p, 1 + d / 100); g++; } while ((n0 <= 0 || n1 <= 0) && g < 200);
        const up = (n1 / n0 - 1) * 100;
        return {tipo: 'om', ...om(r, O.mas, [O.igual, O.menos, O.no]), a: [d], solA: [d, nfr(n0, 0), nfr(n1, 0), nfr(up, 1)], clave: [O.mas], numeros: [n0, n1, up], data: {d, p, n0, n1}}; },
      neto: r => { const ing = elige(r, [4000, 5000, 6000, 8000, 10000]), m = elige(r, [50, 60, 70]), f = elige(r, [3000, 4000, 5000, 6000, 8000]), v = netoMes(ing, m, f);
        return {tipo: 'num', ok: v, tolAbs: 0.5, unidad: '', a: [ing, m, f], solA: [ing, m, f, nfr(v, 0)], numeros: [v], data: {ing, m, f}}; },
      acum: r => { const c = elige(r, [10000, 20000, 30000, 50000]), q = elige(r, [2000, 3000, 4000, 5000, 6000]), n = entre(r, 3, 12), v = cajaTras(c, -q, n);
        return {tipo: 'num', ok: v, tolAbs: 1, unidad: '', a: [c, q, n], solA: [c, q, n, nfr(v, 0)], numeros: [v], data: {c, q, n}}; },
      nec: r => { let q, n, c, v, g = 0; do { q = elige(r, [2000, 3000, 4000, 5000, 6000]); n = entre(r, 6, 18); c = elige(r, [5000, 10000, 20000]); v = necesidadConstante(q, n, c); g++; } while (v <= 0 && g < 100);
        return {tipo: 'num', ok: v, tolAbs: 1, unidad: '', a: [q, n, c], solA: [q, n, c, nfr(v, 0)], numeros: [v], data: {q, n, c}}; },
      equilibrio: r => { let ing0, crec, m, f, mes, g = 0, fl; do { ing0 = elige(r, [3000, 4000, 5000]); crec = elige(r, [5, 8, 10, 12]); m = elige(r, [50, 60, 70]); f = elige(r, [6000, 8000, 10000]); fl = flujoCaja(0, ing0, crec, m, f, 36); mes = mesEquilibrio(fl); g++; } while ((mes === null || mes < 3 || mes > 20) && g < 300);
        const need = f / (m / 100);
        return {tipo: 'num', ok: mes, tolAbs: 0, unidad: '', a: [ing0, crec, m, f], solA: [ing0, crec, m, f, nfr(need, 0), mes], numeros: [mes], data: {ing0, crec, m, f}}; }
    };
  })(),

  /* ── 5 · decidir con riesgo ── */
  riesgo: (() => {
    const O = LABS.riesgo.op;
    return {
      pre: r => { const p = elige(r, [80, 85, 90]), k = elige(r, [3, 4, 5]), v = probTodos(Array(k).fill(p));
        return {tipo: 'om', ...om(r, O.menos, [O.igual, O.mas, O.cien]), a: [p, k], solA: [p, k, nfr(v, 1)], clave: [O.menos], numeros: [v], data: {p, k}}; },
      todos: r => { const p = [elige(r, [50, 60, 70, 80, 90]), elige(r, [50, 60, 70, 80, 90]), elige(r, [50, 60, 70, 80, 90])], v = probTodos(p);
        return {tipo: 'num', ok: v, tolAbs: 0.2, unidad: '%', a: p, solA: [...p, nfr(v, 1)], numeros: [v], data: {p}}; },
      ev: r => { const p = elige(r, [20, 25, 30, 40, 50, 60]), g = elige(r, [50, 100, 200]), l = elige(r, [20, 40, 60]), v = evDecision(p, g, l);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: '', a: [p, g, l], solA: [p, g, l, 100 - p, nfr(v, 1)], numeros: [v], data: {p, g, l}}; },
      escen: r => { const P = elige(r, [[20, 50, 30], [25, 50, 25], [30, 50, 20], [10, 60, 30], [20, 60, 20]]), v1 = entre(r, 12, 30) * 10, v2 = entre(r, 6, 12) * 10, v3 = entre(r, -4, 2) * 10, v = valorEsperado(P, [v1, v2, v3]);
        return {tipo: 'num', ok: v, tolAbs: 0.1, unidad: '', a: [P[0], v1, P[1], v2, P[2], v3], solA: [P[0], v1, P[1], v2, P[2], v3, nfr(v, 1)], numeros: [v], data: {P, v1, v2, v3}}; },
      caja: r => { const n = elige(r, [4, 9, 16, 25]), mu = elige(r, [10, 20, 25, 40]), cv = elige(r, [10, 20, 30]), z = 1.645, v = cajaNecesaria(n, mu, cv, z), sd = mu * cv / 100;
        return {tipo: 'num', ok: v, tolAbs: 0.6, unidad: '', a: [n, mu, cv], solA: [n, mu, cv, nfr(sd, 1), nfr(v, 1), n * mu], numeros: [v], data: {n, mu, cv}}; }
    };
  })(),

  /* ── 6 · presentar ── */
  pitch: (() => {
    const O = LABS.pitch.op;
    return {
      pre: r => ({tipo: 'om', ...om(r, O.exp, [O.mem, O.igual, O.dep]), a: [30, 50, 20], solA: [30, 50, 20, nfr(0.5, 1), nfr(0.3, 1)], clave: [O.exp], numeros: [0.5, 0.3], data: {}}),
      palabras: r => { const m = elige(r, [5, 8, 10, 12, 15]), rt = elige(r, [120, 130, 140, 150]), v = palabrasMax(m, rt);
        return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [m, rt], solA: [m, rt, v], numeros: [v], data: {m, rt}}; },
      ritmo: r => { const m = elige(r, [5, 8, 10, 12]), rt = elige(r, [120, 130, 140, 150, 160, 180]), w = rt * m, v = ritmoPal(w, m);
        return {tipo: 'num', ok: v, tolAbs: 0.5, unidad: '', a: [w, m], solA: [w, m, v], numeros: [v], data: {w, m}}; },
      diapo: r => { const m = elige(r, [5, 10, 12, 15]), n = elige(r, [6, 8, 10, 12, 15, 20]), v = segPorDiapo(m, n);
        return {tipo: 'num', ok: v, tolAbs: 0.5, unidad: '', a: [m, n], solA: [m, n, nfr(v, 1)], numeros: [v], data: {m, n}}; },
      nota: r => { const a = entre(r, 4, 9), b = entre(r, 4, 9), c = entre(r, 4, 9), v = notaFinal(a, b, c);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: '', a: [a, b, c], solA: [a, b, c, nfr(v, 1)], numeros: [v], data: {a, b, c}}; },
      minexp: r => { const a = entre(r, 4, 7), c = entre(r, 4, 8), v = notaExpMin(a, c);
        return {tipo: 'num', ok: v, tolAbs: 0.05, unidad: '', a: [a, c], solA: [a, c, nfr(v, 1)], numeros: [v], data: {a, c}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8715-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8715-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8715)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (mercado, swot, mkt, flujo, riesgo, pitch)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
