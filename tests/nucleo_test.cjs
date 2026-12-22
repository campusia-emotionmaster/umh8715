/* Pruebas de la lógica pura de umh8715:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (TAM-SAM-SOM, DAFO ponderado, demanda lineal, flujo de caja, valor esperado, colchón con distribución normal, media ponderada de la nota). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;


/* 1 · mercado */
const em = N.embudoMercado(40, 15, 40, 5);
ok(cerca(em.tam, 6, 1e-12) && cerca(em.sam, 2.4, 1e-12) && cerca(em.som, 0.12, 1e-12), 'embudo TAM, SAM y SOM');
ok(cerca(N.caidaSom(20), 48.8, 1e-9) && cerca(N.caidaSom(10), 27.1, 1e-9) && N.caidaSom(0) === 0, 'caída del SOM si cada factor cae d % (1 − (1 − d)³)');
ok(cerca(N.ingresosSom(0.12, 30, 4), 14.4, 1e-9) && N.clientesBU(2000, 3, 12) === 720 && cerca(N.ratioBUTD(720, 12000), 6, 1e-12) && N.ratioBUTD(5, 0) === 0, 'ingresos, clientes de abajo arriba y cociente con arriba abajo');
/* 2 · DAFO */
ok(N.totalDafo([[3, 4], [2, 5], [4, 2]]) === 30 && N.ptsDafo(3, 4) === 12 && N.netoDafo(30, 20, 25, 35).int === 10 && N.netoDafo(30, 20, 25, 35).ext === -10, 'puntos ponderados y saldos interno y externo');
ok(N.estrategia(10, 5) === 'so' && N.estrategia(10, -5) === 'st' && N.estrategia(-1, 5) === 'wo' && N.estrategia(-1, -5) === 'wt' && N.estrategia(0, 0) === 'so', 'cuadrantes de estrategia por el signo de los saldos');
ok(cerca(N.cuotaMayor([20, 10, 10]), 50, 1e-12) && N.cuotaMayor([0, 0]) === 0, 'cuota de la mayor');
/* 3 · comercializar */
ok(N.embudoClientes(1000, [20, 10, 50]) === 10 && N.cacCanal(500, 20) === 25 && N.cacCanal(500, 0) === null && cerca(N.ahorroCanal(40, 25), 37.5, 1e-12) && N.margenPct(50, 30) === 40, 'embudo de conversiones, CAC, ahorro entre canales y margen');
ok(N.precioOptimo(1000, 10, 20) === 60 && N.demandaLineal(1000, 10, 60) === 400 && N.beneficioPrecio(1000, 10, 20, 60) === 16000 && N.beneficioPrecio(1000, 10, 20, 50) < 16000 && N.beneficioPrecio(1000, 10, 20, 70) < 16000 && N.demandaLineal(1000, 10, 150) === 0, 'precio óptimo con demanda lineal');
/* 4 · tesorería */
const fc = N.flujoCaja(20000, 5000, 8, 60, 6000, 24);
ok(fc.length === 24 && cerca(fc[0].acum, 17000, 1e-9) && cerca(fc[1].ing, 5400, 1e-9) && N.mesEquilibrio(fc) === 11 && N.mesSinCaja(fc) === null && N.necesidadFin(fc) === 0, 'flujo de caja mes a mes, equilibrio y necesidad');
const fd = N.flujoCaja(0, 3000, 5, 50, 10000, 12);
ok(N.necesidadFin(fd) > 0 && N.mesSinCaja(fd) === 1 && N.netoMes(5000, 60, 6000) === -3000 && N.cajaTras(20000, -3000, 4) === 8000 && N.necesidadConstante(3000, 12, 10000) === 26000 && N.necesidadConstante(1000, 2, 10000) === 0, 'necesidad de financiación y caja con flujo constante');
/* 5 · riesgo */
ok(cerca(N.valorEsperado([20, 50, 30], [100, 40, -10]), 37, 1e-12) && cerca(N.evDecision(30, 100, 20), 16, 1e-12) && cerca(N.probTodos([80, 80, 80]), 51.2, 1e-9), 'valor esperado, decisión y probabilidad conjunta');
ok(cerca(N.cajaNecesaria(12, 10, 20, 1.645), 131.397, 0.001) && cerca(N.probCajaAguanta(N.cajaNecesaria(16, 20, 30, 1.645), 16, 20, 30), 95, 0.01) && cerca(N.probCajaAguanta(120, 12, 10, 20), 50, 1e-9), 'colchón de caja y probabilidad de que la caja aguante');
const sg = N.simulaGastos(7, 12, 10, 20), mg = sg.reduce((a, b) => a + b, 0) / sg.length;
ok(sg.length === 300 && cerca(mg, 120, 3) && JSON.stringify(sg) === JSON.stringify(N.simulaGastos(7, 12, 10, 20)), 'gastos simulados: media cercana a la esperada y reproducibles con la semilla');
/* 6 · presentar */
ok(N.palabrasMax(10, 140) === 1400 && N.ritmoPal(1500, 10) === 150 && N.segPorDiapo(10, 12) === 50 && N.minutosPal(1400, 140) === 10, 'palabras, ritmo y tiempo');
ok(cerca(N.notaFinal(7, 6, 8), 6.7, 1e-9) && cerca(N.notaExpMin(7, 6), 3.4, 1e-9) && cerca(N.notaFinal(7, N.notaExpMin(7, 6), 6), 5, 1e-9) && N.PESOS_NOTA.mem + N.PESOS_NOTA.exp + N.PESOS_NOTA.resp === 1, 'nota final ponderada 30/50/20 y nota mínima');
ok(cerca(N.repartoMin(10, [50, 50])[0], 5, 1e-12) && N.REPARTO_PITCH.reduce((a, x) => a + x[1], 0) === 100, 'reparto del tiempo de la exposición');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
