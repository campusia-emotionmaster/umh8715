/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, caidaSom, estrategia, netoDafo, totalDafo, precioOptimo, beneficioPrecio, necesidadFin, flujoCaja, probTodos, notaFinal, PESOS_NOTA, REPARTO_PITCH, repartoMin, probCajaAguanta};', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* 1 · mercado */
ok(bucle(150, sd => { const r = gen('mercado', 'pre', sd), d = r.data.d, f = X.caidaSom(d); return r.opc[r.ok].en === 'More than each drop, but less than the sum of the three' && f > d && f < 3 * d && cerca(f, (1 - (1 - d / 100) ** 3) * 100, 1e-9); }), 'mercado: tres caídas del mismo porcentaje se multiplican (más que una, menos que la suma)');
ok(bucle(200, sd => { const r = gen('mercado', 'sam', sd), d = r.data; return cerca(r.ok, d.tam * d.pAlc / 100, 1e-9); }) && bucle(200, sd => { const r = gen('mercado', 'som', sd), d = r.data; return cerca(r.ok, d.pobl * d.pSeg * d.pAlc * d.cu / 1e6 * 1000, 1e-6) && r.ok > 0; }), 'mercado: SAM y SOM encadenan los porcentajes (SOM en miles de clientes)');
ok(bucle(200, sd => { const r = gen('mercado', 'ingresos', sd), d = r.data; return r.ok === d.c * d.p * d.b; }) && bucle(200, sd => { const r = gen('mercado', 'bu', sd), d = r.data; return cerca(r.ok, d.vis * d.cv / 100 * d.m, 1e-9); }), 'mercado: ingresos y clientes de abajo arriba');
ok(bucle(200, sd => { const r = gen('mercado', 'dif', sd), d = r.data; return cerca(r.ok, d.bu / d.td * 100, 1e-9); }), 'mercado: cociente entre abajo arriba y arriba abajo');
/* 2 · DAFO */
ok(bucle(200, sd => { const r = gen('swot', 'pre', sd), d = r.data, s1 = X.estrategia(d.S - d.W, d.O1 - d.T), s2 = X.estrategia(2 * d.S - 2 * d.W, 2 * d.O1 - 2 * d.T); return r.opc[r.ok].en === 'It does not change' && s1 === s2 && d.S !== d.W && d.O1 !== d.T; }), 'DAFO: duplicar todos los pesos no cambia el cuadrante');
ok(bucle(200, sd => { const r = gen('swot', 'total', sd), it = r.data.it; return r.ok === it[0][0] * it[0][1] + it[1][0] * it[1][1] + it[2][0] * it[2][1]; }) && bucle(200, sd => { const r = gen('swot', 'neto', sd), d = r.data; return r.ok === d.S - d.W; }), 'DAFO: puntos ponderados y saldo interno');
const qs = new Set(); ok(bucle(300, sd => { const r = gen('swot', 'estr', sd), d = r.data, n = X.netoDafo(d.S, d.W, d.O1, d.T); qs.add(d.q); return d.q === (n.int >= 0 ? (n.ext >= 0 ? 'so' : 'st') : (n.ext >= 0 ? 'wo' : 'wt')) && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en.length > 5; }) && qs.size === 4, 'DAFO: el cuadrante de estrategia sale de los signos de los saldos (aparecen los cuatro)');
ok(bucle(200, sd => { const r = gen('swot', 'pct', sd), p = r.data.p; return cerca(r.ok, Math.max(...p) / (p[0] + p[1] + p[2]) * 100, 1e-9); }), 'DAFO: cuota de la mayor amenaza');
/* 3 · comercializar */
ok(bucle(150, sd => { const r = gen('mkt', 'pre', sd), d = r.data.d, a = 1000, b = 10, c = 20; return r.opc[r.ok].en === 'It rises by half of the cost increase' && cerca(X.precioOptimo(a, b, c + d) - X.precioOptimo(a, b, c), d / 2, 1e-9); }), 'comercializar: el precio óptimo sube la mitad del aumento del coste');
ok(bucle(200, sd => { const r = gen('mkt', 'embudo', sd), d = r.data; return cerca(r.ok, d.v0 * d.c1 * d.c2 * d.c3 / 1e6, 1e-9); }) && bucle(200, sd => { const r = gen('mkt', 'cac', sd), d = r.data; return cerca(r.ok, d.g / d.n, 1e-9); }), 'comercializar: embudo de conversiones y coste por cliente');
ok(bucle(200, sd => { const r = gen('mkt', 'canal', sd), d = r.data, a = d.gA / d.nA, b = d.gB / d.nB; return cerca(r.ok, (a - b) / a * 100, 1e-9) && r.ok > 0; }) && bucle(200, sd => { const r = gen('mkt', 'margen', sd), d = r.data; return cerca(r.ok, (d.p - d.c) / d.p * 100, 1e-9) && r.ok > 0 && r.ok < 100; }), 'comercializar: ahorro entre canales y margen');
ok(bucle(200, sd => { const r = gen('mkt', 'precio', sd), d = r.data, K = d.a / d.b; let mejor = -1, pm = 0; for (let p = d.c; p <= K; p += 0.05) { const bn = X.beneficioPrecio(d.a, d.b, d.c, p); if (bn > mejor) { mejor = bn; pm = p; } } return cerca(r.ok, pm, 0.06) && r.ok > d.c && r.ok < K; }), 'comercializar: el precio óptimo coincide con el máximo numérico del beneficio');
/* 4 · tesorería */
ok(bucle(150, sd => { const r = gen('flujo', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'More than that percentage' && d.n0 > 0 && d.n1 > 0 && (d.n1 / d.n0 - 1) * 100 > d.d; }), 'tesorería: si suben los costes fijos, la necesidad de financiación sube más que proporcionalmente');
ok(bucle(200, sd => { const r = gen('flujo', 'neto', sd), d = r.data; return cerca(r.ok, d.ing * d.m / 100 - d.f, 1e-9); }) && bucle(200, sd => { const r = gen('flujo', 'acum', sd), d = r.data; return r.ok === d.c - d.q * d.n; }) && bucle(200, sd => { const r = gen('flujo', 'nec', sd), d = r.data; return r.ok === d.q * d.n - d.c && r.ok > 0; }), 'tesorería: flujo neto, caja acumulada y necesidad con gasto constante');
ok(bucle(200, sd => { const r = gen('flujo', 'equilibrio', sd), d = r.data; let ing = d.ing0, mes = 0; for (let m = 1; m <= 40; m++) { if (ing * d.m / 100 - d.f >= 0) { mes = m; break; } ing *= 1 + d.crec / 100; } return r.ok === mes && mes >= 3 && mes <= 20; }), 'tesorería: primer mes con flujo neto no negativo');
ok((() => { const f = X.flujoCaja(10000, 4000, 5, 60, 6000, 6); return f.length === 6 && f[0].acum === 10000 + 4000 * 0.6 - 6000 && f[1].ing === 4200 && X.necesidadFin(f) === 0 === (Math.min(...f.map(x => x.acum)) >= 0); })(), 'tesorería: la caja acumulada recoge el crecimiento mensual');
/* 5 · riesgo */
ok(bucle(150, sd => { const r = gen('riesgo', 'pre', sd), d = r.data, v = X.probTodos(Array(d.k).fill(d.p)); return r.opc[r.ok].en === 'Lower than that of each milestone' && v < d.p && cerca(v, d.p ** d.k / 100 ** (d.k - 1), 1e-9); }), 'riesgo: la probabilidad conjunta de hitos independientes es menor que la de cada uno');
ok(bucle(200, sd => { const r = gen('riesgo', 'todos', sd), p = r.data.p; return cerca(r.ok, p[0] * p[1] * p[2] / 1e4, 1e-9); }) && bucle(200, sd => { const r = gen('riesgo', 'ev', sd), d = r.data; return cerca(r.ok, d.p / 100 * d.g - (1 - d.p / 100) * d.l, 1e-9); }), 'riesgo: probabilidad conjunta y valor esperado de una decisión');
ok(bucle(200, sd => { const r = gen('riesgo', 'escen', sd), d = r.data; return d.P[0] + d.P[1] + d.P[2] === 100 && cerca(r.ok, (d.P[0] * d.v1 + d.P[1] * d.v2 + d.P[2] * d.v3) / 100, 1e-9); }), 'riesgo: ingreso esperado con tres escenarios (probabilidades suman 100)');
ok(bucle(200, sd => { const r = gen('riesgo', 'caja', sd), d = r.data, sdv = d.mu * d.cv / 100; return cerca(r.ok, d.n * d.mu + 1.645 * sdv * Math.sqrt(d.n), 1e-9) && cerca(X.probCajaAguanta(r.ok, d.n, d.mu, d.cv), 95, 0.02); }), 'riesgo: el colchón da un 95 % de probabilidad de cubrir el gasto');
/* 6 · presentar */
ok(bucle(100, sd => { const r = gen('pitch', 'pre', sd); return r.opc[r.ok].en === 'The presentation, because it weighs more' && X.PESOS_NOTA.exp > X.PESOS_NOTA.mem; }), 'presentar: un punto en la exposición pesa más que uno en la memoria');
ok(bucle(200, sd => { const r = gen('pitch', 'palabras', sd), d = r.data; return r.ok === d.m * d.rt; }) && bucle(200, sd => { const r = gen('pitch', 'ritmo', sd), d = r.data; return cerca(r.ok, d.w / d.m, 1e-9); }) && bucle(200, sd => { const r = gen('pitch', 'diapo', sd), d = r.data; return cerca(r.ok, d.m * 60 / d.n, 1e-9); }), 'presentar: palabras, ritmo y segundos por diapositiva');
ok(bucle(200, sd => { const r = gen('pitch', 'nota', sd), d = r.data; return cerca(r.ok, 0.3 * d.a + 0.5 * d.b + 0.2 * d.c, 1e-9); }) && bucle(200, sd => { const r = gen('pitch', 'minexp', sd), d = r.data; return r.ok > 0 && r.ok <= 10 && cerca(X.notaFinal(d.a, r.ok, d.c), 5, 1e-9); }), 'presentar: nota ponderada y nota mínima de la exposición para llegar a 5');
ok(cerca(X.repartoMin(10, X.REPARTO_PITCH.map(x => x[1])).reduce((a, b) => a + b, 0), 10, 1e-9) && X.REPARTO_PITCH.reduce((a, x) => a + x[1], 0) === 100, 'presentar: el reparto de tiempo suma el 100 %');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('mercado', {}, null, ahora); ok(e1.pl === 'sam' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'mercado.sam': {caja: 3, ts: ahora}, 'mercado.som': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('mercado', caj, 'som', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('mercado', {'mercado.sam': {caja: 2, ts: ahora}, 'mercado.som': {caja: 2, ts: ahora}, 'mercado.ingresos': {caja: 2, ts: ahora}, 'mercado.bu': {caja: 2, ts: ahora}, 'mercado.dif': {caja: 1, ts: ahora - 3 * 864e5}}, 'sam', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'mercado.som', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({mercado: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, swot: {pre: {ok: true}, post: [{ok: true}]}, pitch: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8715-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'mercado', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['sam', 1], ['som', 1], ['ingresos', 0]]), reg('b', [['sam', 1], ['som', 0], ['ingresos', 0]]), reg('c', [['sam', 0], ['som', 0], ['ingresos', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['mercado.ingresos'].p === 0 && ag.items['mercado.sam'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'mercado.ingresos') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.mercado.retos.sam.enun.pt = ''; copia.swot.retos.total.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('sam.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
