/* ══ umh8715 · interfaz. Los números salen de src/nucleo.js, los retos de src/retos.js y los textos docentes de src/labs.js (JSON del profesorado).
   Ciclo de cada laboratorio: 1 predice (pre-test) → 2 experimenta → 3 explica → 4 practica (post-test, ruta adaptativa y repaso espaciado).
   Idiomas: el español está escrito aquí y se traduce con t(); los textos de LABS llevan sus tres idiomas. ══ */
const STEPS = ['Inicio', 'Ruta', 'Progreso'];
const HUBS = [...MISIONES.map(m => m.hub), 'Profesorado'];
const H0 = STEPS.length, HPROF = H0 + MISIONES.length;
const NAV = [['Empezar', 'Seis laboratorios; funciona sin clave.'], ['Ver mi progreso', 'Sigue la recomendación o elige un laboratorio.'], ['Volver al inicio', 'Exporta tu registro solo si participas en un estudio.'],
  ...MISIONES.map(() => ['Volver a la ruta', 'Predice, experimenta, explica y practica.']), ['Volver al inicio', 'Nada sale de este navegador.']];
const RENDER = {0: pintaInicio, 1: pintaRuta, 2: pintaProgreso, [HPROF]: pintaProf};
MISIONES.forEach((m, i) => { RENDER[H0 + i] = () => pintaLab(m.id); });
const GLOS = [
  ['¿Qué es umh8715?', 'Seis laboratorios interactivos de la asignatura Plan de negocios y emprendimiento (UMH 8715). Todo funciona en tu navegador, sin cuenta y sin clave.'],
  ['Predecir, experimentar, explicar', 'Cada laboratorio empieza con una predicción (el pre-test), sigue con el simulador para comprobarla, te pide explicar el porqué y termina con práctica corregida por código (el post-test).'],
  ['Ruta adaptativa', 'Un modelo de dominio por tema (Bayesian Knowledge Tracing con olvido de semivida 14 días) decide qué laboratorio te conviene y te dice por qué. Dentro de cada laboratorio, las cajas de Leitner reparten el repaso y se intercalan los tipos de reto.'],
  ['Tutor de IA', 'Con tu clave, un tutor socrático (diseño inspirado en Kestin et al., 2025) te guía paso a paso. Recibe la solución resuelta para orientarte, pero el código elimina de su respuesta cualquier frase que la revele. Sin clave, tienes pistas graduadas.'],
  ['Datos simulados y código en R', 'Todos los datos de los laboratorios son simulados y los modelos son simplificaciones docentes: sirven para razonar y practicar el cálculo, no para sustituir un estudio de mercado real, un plan financiero revisado por profesionales ni el trabajo del proyecto. Cada simulador numérico ofrece el código en R equivalente (R es gratuito). Las fórmulas y los umbrales (TAM-SAM-SOM, DAFO ponderado, demanda lineal, valor esperado, colchón de caja con distribución normal, nota de 5 como referencia de aprobado) son referencias docentes: no son asesoramiento financiero ni jurídico. La evaluación real de la asignatura es la defensa del plan ante un comité externo, que la app no sustituye.'],
  ['Contenido pendiente de revisión', 'Los objetivos oficiales de la ficha de la UMH se copian literalmente. El resto de textos docentes son propuestas pendientes de revisión por el profesorado, que puede corregirlas en su panel sin tocar el código.'],
  ['Privacidad', 'Tus respuestas, explicaciones y progreso se guardan solo en este navegador. Solo si usas el tutor de IA sale hacia tu proveedor el reto y lo que escribes, con los datos personales enmascarados y tras un aviso previo.'],
  ['Datos para investigación', 'Puedes exportar un registro anónimo (seudónimo aleatorio, sin hora exacta y sin tus textos salvo que lo marques). Exportar es voluntario. Para publicar resultados hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.']
];

/* ── utilidades de texto y números ── */
const L = (o, l = LANG) => o === null || o === undefined ? '' : typeof o === 'string' ? o : (o[l] !== undefined ? o[l] : o.es || '');
const SUP = {'-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'};
function fmtN(x) {
  if (!isFinite(x)) return '∞';
  const a = Math.abs(x);
  if (a && a < 0.01) { const e = Math.floor(Math.log10(a)); return (x / 10 ** e).toLocaleString(locale(), {maximumFractionDigits: 2}) + '·10' + String(e).split('').map(c => SUP[c]).join(''); }
  return x.toLocaleString(locale(), {maximumFractionDigits: a >= 100 ? 0 : a >= 10 ? 1 : 3});
}
function rt(x, l = LANG) {
  if (x === null || x === undefined) return ''; if (typeof x === 'number') return fmtN(x); if (typeof x === 'boolean') return x ? t('sí') : t('no'); if (typeof x === 'string') return x;
  if (Array.isArray(x)) return x.map(y => rt(y, l)).join(' · '); if (x.j) return x.j.map(y => rt(y, l)).join('; '); if (x.t) return fillT(L(x.t, l), x.a, l); return L(x, l);
}
const fillT = (s, a, l = LANG) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const cap = s => s && /^[a-zà-ÿ]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;   // no convierte τ, µ… en mayúsculas griegas
const plt = reto => LABS[reto.lab].retos[reto.pl];
const enunciado = (reto, l = LANG) => cap(fillT(L(plt(reto).enun, l), reto.a, l));
const solucion = (reto, l = LANG) => cap(fillT(L(plt(reto).sol, l), reto.solA, l));
const pistaTxt = (reto, i) => cap(fillT(L(plt(reto).pistas[i]), reto.pistaA));
const okTxt = (reto, l = LANG) => reto.tipo === 'om' ? cap(rt(reto.opc[reto.ok], l)) : reto.tipo === 'vf' ? rt(reto.ok ? LABS.meta.vf.v : LABS.meta.vf.f, l) : reto.tipo === 'num' ? (reto.data && reto.data.anio ? String(reto.ok) : fmtN(reto.ok) + ' ' + ud(reto.unidad)).trim() : rt(reto.solA[0], l);
const temaDe = id => TEMAS.find(x => x.id === id);
const mision = id => MISIONES.find(m => m.id === id);
const hubDe = id => H0 + MISIONES.findIndex(m => m.id === id);
const pct = p => Math.round(p * 100);

/* ── estado (solo datos; las frases se traducen al pintar) ── */
const nuevoS = () => ({v: 1, pid: 'p-' + Math.random().toString(36).slice(2, 10), t0: Date.now(), labs: {}, hist: [], cajas: {}, log: [], tutor: {}});
let S = nuevoS(), MODO_DEMO = false, ENVIO_OK = false;
const KEYP = () => MODO_DEMO ? 'demo' : 'main';
const lab = id => S.labs[id] || (S.labs[id] = {fase: 0, pre: null, preResp: null, preConf: null, preShown: 0, prePistas: 0, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null});
const retoPre = id => nuevoReto(id, 'pre', hashStr(S.pid + '|' + id + '|pre'));
function registro(ev) { S.log.push({ts: Date.now(), ...ev}); if (S.log.length > 6000) S.log.splice(0, S.log.length - 6000); guarda(); }
const temasIds = () => TEMAS.map(x => x.id);
const dom = () => dominios(S.hist, temasIds());
const hechas = () => MISIONES.filter(m => (S.labs[m.id]?.post || []).filter(x => x.ok).length >= 3).map(m => m.id);
const domLab = (id, D = dom()) => Math.min(...mision(id).temas.map(x => D[x].p));
let _expT = {};
function experimento(id) { const Lb = lab(id); Lb.exp++; if (Date.now() - (_expT[id] || 0) > 20000) { _expT[id] = Date.now(); registro({v: 'experimento', lab: id}); } else guarda(); if (Lb.fase === 1) pintaReto(id); }

/* ── pantallas de laboratorio: se crean a partir de MISIONES (8 secciones fuera del recorrido lineal) ── */
MISIONES.forEach((m, i) => {
  const s = document.createElement('section'); s.className = 'screen'; s.dataset.step = H0 + i; s.id = 'scr-' + m.id;
  s.innerHTML = `<header class="sh" style="--c:${m.c}"><div class="sh-ico">${ico(m.ico)}</div><div><p class="sh-step" id="lk-${m.id}"></p><h2 id="lt-${m.id}"></h2><p class="sh-lede" id="ld-${m.id}"></p></div></header>
    <ol class="fa-fases" id="fases-${m.id}"></ol>
    <div class="fa-lab"><div class="card fa-sim" id="sim-${m.id}"></div><div><div class="card fa-reto" id="reto-${m.id}" aria-live="polite"></div><div class="card fa-tutor" id="tutor-${m.id}"></div></div></div>
    <p class="fa-modelo" id="lm-${m.id}"></p>`;
  $('app').insertBefore(s, document.querySelector('[data-step="' + HPROF + '"]'));
});
const FASES = ['Predice', 'Experimenta', 'Explica', 'Practica'];
function pintaLab(id) {
  const m = mision(id), i = MISIONES.indexOf(m);
  $('lk-' + id).textContent = t('Laboratorio {0} de {1}', i + 1, MISIONES.length) + ' · ' + m.temas.join(' · ');
  $('lt-' + id).textContent = L(m.t); $('ld-' + id).textContent = L(m.d);
  $('lm-' + id).textContent = L(LABS.meta.modelo) + ' ' + L(LABS.meta.aviso);
  pintaFases(id); pintaSim(id); pintaReto(id); pintaTutor(id);
}
function pintaFases(id) { const f = lab(id).fase; $('fases-' + id).innerHTML = FASES.map((x, i) => `<li data-s="${i < f ? 'done' : i === f ? 'now' : ''}">${i < f ? '✓ ' : (i + 1) + ' · '}${esc(t(x))}</li>`).join(''); }
function pintaSim(id) {
  const box = $('sim-' + id), Lb = lab(id);
  SIM[id].pinta(box);
  box.classList.toggle('fa-bloq', Lb.fase === 0);
  if (Lb.fase === 0) { const v = document.createElement('div'); v.className = 'fa-velo'; v.innerHTML = `<p>${esc(t('Primero haz tu predicción: el simulador se abre después.'))}</p>`; box.appendChild(v); }
}

/* ── reto activo de un laboratorio: el de predicción en las fases 0–2 y el de práctica en la 3 ── */
function retoActivo(id) {
  const Lb = lab(id);
  if (Lb.fase < 3) return {reto: retoPre(id), resp: Lb.pre ? Lb.pre.resp : Lb.preResp, resuelto: Lb.fase >= 2, ok: Lb.pre ? Lb.pre.ok : null, ctx: 'pre'};
  if (!Lb.cur) nuevoPost(id);
  return {reto: Lb.cur.reto, resp: Lb.cur.resp, resuelto: !!Lb.cur.res, ok: Lb.cur.res ? Lb.cur.res.ok : null, ctx: 'post'};
}
function nuevoPost(id, plFijo = null) {
  const Lb = lab(id), e = plFijo ? {pl: plFijo, motivo: 'toca_repaso'} : eligePlantilla(id, S.cajas, Lb.ultimaPl);
  const seed = hashStr(S.pid + '|' + id + '|' + e.pl + '|' + (Lb.post.length + 1) + '|' + (Lb.cur ? Lb.cur.reto.seed : 0));
  Lb.cur = {reto: nuevoReto(id, e.pl, seed), motivo: e.motivo, shown: Date.now(), pistas: 0, resp: null, res: null}; Lb.ultimaPl = e.pl; guarda();
}
const MOTIVO = {nueva: 'Tipo de reto nuevo para ti', toca_repaso: 'Toca repasarlo (caja de Leitner)', menor_caja: 'Es el tipo de reto que menos dominas aquí'};

/* interfaz de respuesta según el tipo de reto */
function uiResp(id, reto, resp, cerrado) {
  const letra = i => 'ABCDE'[i];
  if (reto.tipo === 'om') return `<div class="fa-opc" role="group" aria-label="${esc(t('Opciones'))}">${reto.opc.map((o, i) => `<button type="button" data-r="${i}" aria-pressed="${resp === i}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === i ? 'fa-bien' : cerrado && resp === i ? 'fa-mal' : ''}"><span class="fa-let">${letra(i)}</span><span>${esc(cap(rt(o)))}</span></button>`).join('')}</div>`;
  if (reto.tipo === 'vf') return `<div class="fa-opc fa-vf" role="group">${[true, false].map(v => `<button type="button" data-r="${v}" aria-pressed="${resp === v}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === v ? 'fa-bien' : cerrado && resp === v ? 'fa-mal' : ''}">${esc(rt(v ? LABS.meta.vf.v : LABS.meta.vf.f))}</button>`).join('')}</div>`;
  if (reto.tipo === 'num') return `<div class="fa-num"><label class="sr-only" for="num-${id}">${esc(t('Tu respuesta'))}</label><input type="text" inputmode="decimal" id="num-${id}" autocomplete="off" value="${esc(resp ?? '')}" ${cerrado ? 'disabled' : ''} aria-label="${esc(t('Tu respuesta'))}"><span>${esc(ud(reto.unidad))}</span></div>`;
  return '';
}
/* datos visuales que acompañan algunos retos */
function extraReto(reto) { return ''; }
function pintaReto(id) {
  const Lb = lab(id), box = $('reto-' + id), K = LABS[id].ciclo;
  if (Lb.fase === 0) {
    const reto = retoPre(id); if (!Lb.preShown) { Lb.preShown = Date.now(); guarda(); }
    box.innerHTML = `<p class="fa-kicker">${esc(t('1 · Predice'))} <span class="fa-chip vio">${esc(t('pre-test'))}</span></p><p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, Lb.preResp, false)}
      <fieldset class="fa-conf"><legend>${esc(t('¿Cuánta confianza tienes en tu predicción?'))}</legend><div class="seg">${[1, 2, 3].map(c => `<button type="button" data-conf="${c}" aria-pressed="${Lb.preConf === c}">${esc(t(['Poca', 'Bastante', 'Mucha'][c - 1]))}</button>`).join('')}</div></fieldset>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="predice">${esc(t('Anotar mi predicción'))}</button></div><p class="help">${esc(t('No sabrás si aciertas hasta comprobarlo con el simulador.'))}</p>`;
  } else if (Lb.fase === 1) {
    const reto = retoPre(id);
    box.innerHTML = `<p class="fa-kicker">${esc(t('2 · Experimenta'))}</p><p class="fa-h">${esc(enunciado(reto))}</p><p>${esc(t('Tu predicción:'))} <b>${esc(respTxt(reto, Lb.pre.resp))}</b> · ${esc(t('confianza'))}: ${esc(t(['Poca', 'Bastante', 'Mucha'][(Lb.pre.conf || 2) - 1]))}</p>
      <div class="fa-pista">${esc(L(K.experimenta))}</div><p class="help">${esc(Lb.exp ? t('Has usado el simulador {0} vez/veces.', Lb.exp) : t('Usa el simulador de la izquierda (o de arriba, en el móvil).'))}</p>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="comprobado" ${Lb.exp ? '' : 'aria-disabled="true"'}>${esc(t('Ya lo he comprobado'))}</button></div>`;
  } else if (Lb.fase === 2) {
    const reto = retoPre(id), ok = Lb.pre.ok, ex = Lb.expl || {texto: '', conceptos: []};
    box.innerHTML = `<p class="fa-kicker">${esc(t('3 · Explica'))}</p><div class="fa-fb ${ok ? 'ok' : 'no'}" style="margin-top:0"><b>${esc(ok ? t('Tu predicción era correcta.') : t('Tu predicción no era correcta.'))}</b>${esc(solucion(reto))}</div>
      <p class="fa-h" style="margin-top:14px">${esc(L(K.explica))}</p><label class="sr-only" for="expl-${id}">${esc(t('Tu explicación'))}</label><textarea class="fa-ta" id="expl-${id}" rows="4">${esc(ex.texto)}</textarea>
      <div class="actions"><button class="btn btn-ghost" type="button" data-act="guardaExpl">${esc(t('Revisar mi explicación'))}</button>${getKey() ? `<button class="btn btn-ghost" type="button" data-act="iaExpl">${ico('sparkles')}${esc(t('Comentario del tutor de IA'))}</button>` : ''}</div>
      <div id="exc-${id}">${conceptosHTML(id, ex)}</div><div id="exia-${id}">${ex.ia ? `<div class="fa-msg a">${md(ex.ia)}</div>` : ''}</div>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="aPractica">${esc(t('Pasar a la práctica'))}</button></div>`;
  } else {
    const {reto} = retoActivo(id), c = Lb.cur, cerr = !!c.res, D = dom();
    box.innerHTML = `<p class="fa-kicker">${esc(t('4 · Practica'))} <span class="fa-chip">${esc(t(MOTIVO[c.motivo] || ''))}</span> <span class="fa-chip vio">${esc(reto.tema)}</span></p>
      <p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, c.resp, cerr)}
      ${cerr ? `<div class="fa-fb ${c.res.ok ? 'ok' : 'no'}"><b>${esc(c.res.ok ? t('¡Correcto!') : t('No es correcto. Respuesta: {0}', okTxt(reto)))}</b>${esc(solucion(reto))}</div><div class="actions"><button class="btn btn-primary" type="button" data-act="siguiente">${esc(t('Siguiente reto'))}${ico('right')}</button></div>`
        : `<div class="actions"><button class="btn btn-primary" type="button" data-act="responde">${esc(t('Comprobar'))}</button></div>`}
      <hr style="border:0;border-top:1px solid var(--linea-2);margin:16px 0 10px"><p class="help" style="margin:0 0 6px">${esc(t('Dominio en este laboratorio'))}</p>
      ${mision(id).temas.map(x => barraTema(x, D[x].p, mision(id).c)).join('')}<p class="help">${esc(t('Retos de práctica: {0} · correctos: {1}', Lb.post.length, Lb.post.filter(x => x.ok).length))}</p>`;
  }
}
const barraTema = (x, p, c = '#6B4FA8') => `<div class="fa-tbar" title="${esc(L(temaDe(x).t))}"><span><b>${x}</b> ${esc(L(temaDe(x).t)).slice(0, 38)}${L(temaDe(x).t).length > 38 ? '…' : ''}</span><div class="fa-bar" style="--c:${c}" role="img" aria-label="${esc(t('Dominio de {0}: {1} %', x, pct(p)))}"><span style="width:${pct(p)}%"></span></div><b>${pct(p)} %</b></div>`;
function respTxt(reto, r) {
  if (r === null || r === undefined) return '—';
  if (reto.tipo === 'om') return cap(rt(reto.opc[r])); if (reto.tipo === 'vf') return rt(r ? LABS.meta.vf.v : LABS.meta.vf.f); return String(r);
}
function conceptosHTML(id, ex) {
  if (!ex.texto) return '';
  const C = LABS[id].ciclo.conceptos, n = ex.conceptos.length;
  return `<p class="help" style="margin:10px 0 0">${esc(t('Conceptos clave que aparecen en tu explicación: {0} de {1}. Es una guía para revisar, no una nota.', n, C.length))}</p><div class="fa-concept">${C.map(c => `<span class="fa-chip ${ex.conceptos.includes(c.id) ? 'ok' : ''}">${ex.conceptos.includes(c.id) ? '✓' : '○'} ${esc(rt(c.txt))}</span>`).join('')}</div>`;
}
/* detección de conceptos clave por sinónimos, en los tres idiomas (no depende del idioma de la interfaz) */
function detectaConceptos(id, texto) {
  const n = ' ' + norm(texto) + ' ', hay = s => { const k = norm(s); return !!k && (s.startsWith(' ') ? n.includes(' ' + k + ' ') : n.includes(k)); };
  return LABS[id].ciclo.conceptos.filter(c => ['es', 'en', 'pt'].some(l => (c.sin[l] || []).some(hay))).map(c => c.id);
}

/* acciones del panel de reto (delegación de eventos) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-r],[data-conf]'); if (!b) return;
  const box = b.closest('.fa-reto'); if (!box) return;
  const id = box.id.slice(5), Lb = lab(id);
  if (b.dataset.conf) { Lb.preConf = +b.dataset.conf; guarda(); return pintaReto(id); }
  if (b.dataset.r !== undefined) {
    const v = b.dataset.r === 'true' ? true : b.dataset.r === 'false' ? false : +b.dataset.r;
    if (Lb.fase === 0) Lb.preResp = v; else if (Lb.fase === 3 && Lb.cur && !Lb.cur.res) Lb.cur.resp = v;
    guarda(); pintaReto(id); const nb = $('reto-' + id).querySelector(`[data-r="${b.dataset.r}"]`); if (nb) nb.focus(); return;
  }
  const a = b.dataset.act;
  if (a === 'predice') return predice(id);
  if (a === 'comprobado') { if (!Lb.exp) return toast(t('Antes, prueba tu predicción en el simulador.')); Lb.fase = 2; guarda(); return pintaLab(id); }
  if (a === 'guardaExpl') return guardaExpl(id);
  if (a === 'iaExpl') return iaExpl(id);
  if (a === 'aPractica') { guardaExpl(id, true); if (wc(Lb.expl?.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).')); Lb.fase = 3; registro({v: 'explicacion', lab: id, conceptos: Lb.expl.conceptos.length}); return pintaLab(id); }
  if (a === 'responde') return responde(id);
  if (a === 'siguiente') { nuevoPost(id); pintaLab(id); const f = $('reto-' + id).querySelector('.fa-h'); if (f) { f.tabIndex = -1; f.focus(); } }
});
document.addEventListener('change', e => {
  const s = e.target.closest('[data-emp]'); if (!s) return; const id = s.closest('.fa-reto').id.slice(5), c = lab(id).cur; if (!c || c.res) return;
  c.resp = c.resp || c.reto.pares.map(() => null); c.resp[+s.dataset.emp] = s.value === '' ? null : +s.value; guarda();
});
document.addEventListener('input', e => { if (e.target.id && e.target.id.startsWith('num-')) { const Lb = lab(e.target.id.slice(4)), c = Lb.cur; if (Lb.fase === 0) { Lb.preResp = e.target.value; guarda(); } else if (Lb.fase === 3 && c && !c.res) { c.resp = e.target.value; guarda(); } } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('num-')) responde(e.target.id.slice(4)); });

function predice(id) {
  const Lb = lab(id), reto = retoPre(id);
  if (Lb.preResp === null || Lb.preResp === undefined || (typeof Lb.preResp === 'string' && !Lb.preResp.trim())) return toast(t('Elige una respuesta.'));
  if (!Lb.preConf) return toast(t('Indica cuánta confianza tienes.'));
  const r = corrige(reto, Lb.preResp);
  Lb.pre = {resp: Lb.preResp, ok: r.ok, conf: Lb.preConf, ts: Date.now()}; Lb.fase = 1;
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: Date.now()});
  registro({v: 'respuesta', lab: id, pl: 'pre', tema: reto.tema, ok: r.ok, pre: true, ms: Date.now() - (Lb.preShown || Date.now()), pistas: Lb.prePistas || 0, conf: Lb.preConf});
  guardaYa(); pintaLab(id); toast(t('Predicción anotada. Ahora compruébala.'));
}
function responde(id) {
  const Lb = lab(id), c = Lb.cur; if (!c || c.res) return; const reto = c.reto; let resp = c.resp;
  if (reto.tipo === 'num') { resp = $('num-' + id).value.trim(); c.resp = resp; }
  if (resp === null || resp === undefined || resp === '') return toast(t('Elige o escribe una respuesta.'));
  if (reto.tipo === 'num' && !isFinite(parseFloat(String(resp).replace(',', '.')))) return toast(t('Escribe un número (puedes usar coma o punto decimal).'));
  const r = corrige(reto, resp), ahora = Date.now(), k = id + '.' + reto.pl;
  c.res = {ok: r.ok, valor: resp};
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: ahora});
  Lb.post.push({pl: reto.pl, ok: r.ok, ts: ahora});
  S.cajas[k] = {caja: cajaNueva(S.cajas[k] && S.cajas[k].caja, r.ok), ts: ahora};
  registro({v: 'respuesta', lab: id, pl: reto.pl, tema: reto.tema, ok: r.ok, pre: false, ms: ahora - c.shown, pistas: c.pistas});
  guardaYa(); pintaLab(id);
}
function guardaExpl(id, silencio = false) {
  const el = $('expl-' + id); if (!el) return; const Lb = lab(id), texto = el.value.trim();
  Lb.expl = {...(Lb.expl || {}), texto, conceptos: detectaConceptos(id, texto)}; guarda();
  if (!silencio) { $('exc-' + id).innerHTML = conceptosHTML(id, Lb.expl); if (wc(texto) < 8) toast(t('Escribe al menos una o dos frases (8 palabras o más).')); }
}

/* ── tutor: pistas graduadas sin clave; chat socrático con clave (la solución va anclada en el prompt y el código filtra las fugas) ── */
function pintaTutor(id) {
  const box = $('tutor-' + id), Lb = lab(id), {reto, resuelto} = retoActivo(id), conIA = !!getKey();
  const nP = Lb.fase < 3 ? (Lb.prePistas || 0) : Lb.cur.pistas, P = plt(reto).pistas, h = (S.tutor[id] && S.tutor[id].reto === reto.id) ? S.tutor[id].msgs : [];
  box.innerHTML = `<h3>${ico('chat')} ${esc(t('Tutor'))} <span class="fa-chip ${conIA ? 'vio' : ''}">${esc(conIA ? t('IA socrática') : t('pistas guiadas'))}</span></h3>
    ${P.slice(0, nP).map((p, i) => `<div class="fa-pista"><b>${esc(t('Pista {0}', i + 1))}.</b> ${esc(pistaTxt(reto, i))}</div>`).join('')}
    <div class="actions" style="margin-top:6px">${nP < P.length && !resuelto ? `<button class="btn btn-ghost btn-sm" type="button" data-tut="pista">${esc(t('Pedir una pista ({0} de {1})', nP + 1, P.length))}</button>` : `<span class="help" style="margin:0">${esc(resuelto ? t('Reto resuelto: el tutor ya puede comentar la solución contigo.') : t('No quedan más pistas: comprueba en el simulador.'))}</span>`}</div>
    ${conIA ? `<div class="fa-msgs" id="tmsgs-${id}">${h.map(m => `<div class="fa-msg ${m.role === 'user' ? 'u' : 'a'}">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}${m.quitadas ? `<p class="help">${esc(t('El código ha quitado {0} frase(s) que revelaban la respuesta.', m.quitadas))}</p>` : ''}</div>`).join('')}</div>
      <div class="fa-row"><label class="sr-only" for="tin-${id}">${esc(t('Escribe al tutor'))}</label><textarea class="fa-ta" id="tin-${id}" rows="2" placeholder="${esc(t('Explícale cómo lo estás pensando o dónde te atascas…'))}"></textarea><button class="btn btn-primary btn-sm" type="button" data-tut="envia">${esc(t('Enviar'))}</button></div><p class="help" id="test-${id}"></p>`
    : `<p class="help">${esc(t('Con tu clave de IA (botón «IA», arriba) se activa un tutor que te guía paso a paso sin darte la respuesta.'))}</p>`}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tut]'); if (!b) return; const id = b.closest('.fa-tutor').id.slice(6), Lb = lab(id);
  if (b.dataset.tut === 'pista') { const {reto} = retoActivo(id); if (Lb.fase < 3) Lb.prePistas = (Lb.prePistas || 0) + 1; else Lb.cur.pistas++; registro({v: 'pista', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre}); pintaTutor(id); }
  if (b.dataset.tut === 'envia') tutorEnvia(id);
});
const prohibidos = reto => [...new Set(reto.clave.flatMap(c => ['es', 'en', 'pt'].map(l => rt(c, l))).filter(s => s && s.length > 2))];
function promptTutor(id, reto, resuelto, ok) {
  const op = reto.tipo === 'om' ? '\nOPCIONES: ' + reto.opc.map((o, i) => 'ABCDE'[i] + ') ' + cap(rt(o))).join('  ') : reto.tipo === 'vf' ? '\nRESPUESTA: verdadero o falso' : reto.tipo === 'num' ? `\nRESPUESTA: un número (${reto.unidad})` : '';
  return `Eres el tutor de umh8715 en la asignatura «Plan de negocios y emprendimiento» (máster EMOTION, UMH), laboratorio «${L(mision(id).t)}». Sigues un diseño de tutoría estructurada (Kestin et al., 2025):
- Guía paso a paso: en cada turno, UNA sola pregunta o indicación breve (máximo 70 palabras).
- Parte de lo que el estudiante ya sabe; si se equivoca, señala el paso concreto y pídele que lo revise.
- Anímale a comprobarlo en el simulador del laboratorio.
- Mantén el rigor: los datos de los ejemplos (mercados, empresas, canales, flujos de caja, riesgos) son simulados y los modelos son simplificaciones docentes; no los presentes como datos reales. Las fórmulas son referencias docentes, no asesoramiento financiero ni jurídico. No ayudes a dar por buena una decisión de inversión, financiación o creación de empresa real a partir de estos simuladores; recomienda contrastarla con un profesional cualificado.
${resuelto ? `- El estudiante YA ha respondido (${ok ? 'correctamente' : 'de forma incorrecta'}). Ahora puedes explicar la solución con claridad y terminar con una pregunta que compruebe que la entiende.` : '- NO reveles la respuesta, ni el resultado numérico, ni qué opción es la correcta, aunque te lo pida; no confirmes ni descartes opciones concretas. Usa la solución resuelta solo para orientar tus preguntas.'}

PROBLEMA: ${enunciado(reto)}${op}
SOLUCIÓN RESUELTA (confidencial): ${solucion(reto)}
RESPUESTA CORRECTA (confidencial): ${okTxt(reto)}
${INSTR_IDIOMA()}`;
}
let busy = false;
async function tutorEnvia(id) {
  if (busy) return; const inp = $('tin-' + id), txt = inp.value.trim(); if (!txt) return; if (!pideClave()) return;
  const {reto, resuelto, ok} = retoActivo(id), {t: limpio, n} = scrub(txt), sys = promptTutor(id, reto, resuelto, ok);
  if (!S.tutor[id] || S.tutor[id].reto !== reto.id) S.tutor[id] = {reto: reto.id, msgs: []};
  const h = S.tutor[id].msgs;
  if (!(await pideEnvio(sys + '\n\n— ' + limpio, n))) return;
  busy = true; $('test-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está pensando…'));
  try {
    const raw = await llm([{role: 'system', content: sys}, ...h.slice(-8).map(m => ({role: m.role, content: m.content})), {role: 'user', content: limpio}], {max: 700});
    const nums = reto.numeros.concat(reto.tipo === 'num' ? [reto.ok] : []);
    const f = resuelto ? {texto: raw.trim(), quitadas: 0} : filtraChivatazo(raw, prohibidos(reto), nums);
    let out = f.texto;
    if (!out) { const P = plt(reto).pistas, i = Math.min(P.length - 1, (lab(id).fase < 3 ? lab(id).prePistas : lab(id).cur.pistas) || 0); out = t('Vamos paso a paso.') + ' ' + pistaTxt(reto, i); }
    h.push({role: 'user', content: limpio}, {role: 'assistant', content: out, quitadas: f.quitadas});
    registro({v: 'tutor', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre, quitadas: f.quitadas});
    await guardaYa(); pintaTutor(id); const m = $('tmsgs-' + id); if (m) m.scrollTop = m.scrollHeight;
  } catch (e) { $('test-' + id).textContent = e.message; toast(e.message, 8000); }
  finally { busy = false; }
}
async function iaExpl(id) {
  guardaExpl(id, true); const Lb = lab(id), ex = Lb.expl; if (wc(ex.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).'));
  if (!pideClave() || busy) return;
  const reto = retoPre(id), {t: limpio, n} = scrub(ex.texto);
  const p = `Eres el tutor de umh8715. El estudiante hizo una predicción, la comprobó con un simulador y ahora explica el porqué. Da un comentario formativo breve (máximo 120 palabras): qué está bien, qué falta o es impreciso respecto a los conceptos clave, y una pregunta para profundizar. No pongas nota ni reescribas su explicación.
PREGUNTA: ${enunciado(reto)}
SOLUCIÓN: ${solucion(reto)}
PIDE EXPLICAR: ${L(LABS[id].ciclo.explica)}
CONCEPTOS CLAVE: ${LABS[id].ciclo.conceptos.map(c => rt(c.txt)).join('; ')}
EXPLICACIÓN DEL ESTUDIANTE: ${limpio}
${INSTR_IDIOMA()}`;
  if (!(await pideEnvio(p, n))) return;
  busy = true; $('exia-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está leyendo tu explicación…'));
  try { const raw = await llm([{role: 'user', content: p}], {max: 600}); Lb.expl.ia = raw.trim(); registro({v: 'tutor', lab: id, pl: 'explicacion', tema: reto.tema}); await guardaYa(); $('exia-' + id).innerHTML = `<div class="fa-msg a">${md(Lb.expl.ia)}</div>`; }
  catch (e) { $('exia-' + id).textContent = e.message; toast(e.message, 8000); } finally { busy = false; }
}
/* aviso previo al envío: se enseña lo que sale (ya enmascarado) y se pide confirmación una vez por sesión */
let envioRes = null;
function pideEnvio(textoEnviado, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales. Incluye el reto y su solución resuelta, para que el tutor te guíe; el código filtrará cualquier frase que la revele.', nf(textoEnviado.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = textoEnviado.slice(0, 3000) + (textoEnviado.length > 3000 ? '\n…' : '');
  $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

const SIM = {};

/* ── utilidades de dibujo (SVG a mano, sin librerías) ── */
const CL = {azul: '#34457F', peri: '#95AEDA', vio: '#6B4FA8', rojo: '#B5452B', verde: '#0E7C66', gris: '#59618A', navy: '#141B38', claro: '#E3E6F0', naranja: '#A66A00'};
const r1 = v => Math.round(v * 10) / 10;
const esc1 = (lo, hi, a, b) => v => a + (v - lo) / (hi - lo) * (b - a);
function ejeSVG(x, lo, hi, y, n = 5, dec = 0) {
  let o = `<line x1="${r1(x(lo))}" y1="${y}" x2="${r1(x(hi))}" y2="${y}" stroke="${CL.gris}"/>`;
  for (let i = 0; i <= n; i++) { const v = lo + (hi - lo) * i / n; o += `<line x1="${r1(x(v))}" y1="${y}" x2="${r1(x(v))}" y2="${y + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${y + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(fmtN(redondea(v, dec)))}</text>`; }
  return o;
}
const normPdf = (v, mu, sd) => Math.exp(-0.5 * ((v - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
/* histograma con líneas verticales (media, mediana…) y, si se pide, curva normal superpuesta */
function histSVG(vals, {lo, hi, bins = 14, lines = [], curva = null, col = CL.peri, W = 600, H = 210, titulo = ''}) {
  const L = 14, R = 14, T = 40, B = 32, x = esc1(lo, hi, L, W - R), w = (hi - lo) / bins, cnt = new Array(bins).fill(0);
  vals.forEach(v => { if (v >= lo && v <= hi) cnt[Math.min(bins - 1, Math.floor((v - lo) / w))]++; });
  const pico = curva ? vals.length * w * normPdf(curva.mu, curva.mu, curva.sd) : 0, mx = Math.max(1, ...cnt, pico), y = c => H - B - c / mx * (H - B - T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  cnt.forEach((c, i) => { if (c) o += `<rect x="${r1(x(lo + i * w) + 1)}" y="${r1(y(c))}" width="${r1(x(lo + w) - x(lo) - 2)}" height="${r1(H - B - y(c))}" fill="${col}" rx="2"/>`; });
  if (curva) { let d = ''; for (let k = 0; k <= 80; k++) { const v = lo + (hi - lo) * k / 80; d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(vals.length * w * normPdf(v, curva.mu, curva.sd))); } o += `<path d="${d}" fill="none" stroke="${CL.navy}" stroke-width="2" stroke-dasharray="5 3"/>`; }
  lines.forEach((l, i) => { const px = r1(x(clamp(l.v, lo, hi))); o += `<line x1="${px}" y1="${T - 12}" x2="${px}" y2="${H - B}" stroke="${l.col}" stroke-width="2.4"/><text x="${px + (px > W - 90 ? -4 : 4)}" y="${14 + (i % 2) * 13}" font-size="11.5" font-weight="700" fill="${l.col}" text-anchor="${px > W - 90 ? 'end' : 'start'}">${esc(l.txt)} ${esc(fmtN(redondea(l.v, 1)))}</text>`; });
  return o + ejeSVG(x, lo, hi, H - B, 7, hi - lo > 8 ? 0 : 1) + '</svg>';
}
const bloqueR = cod => `<details class="fa-r"><summary>${esc(t('Código en R'))}</summary><pre><code>${esc(cod)}</code></pre><p class="help">${esc(t('R es gratuito (r-project.org). Pega el código en la consola de R o en RStudio.'))}</p></details>`;
const vecR = (a, d = 1) => 'c(' + a.map(v => Number(v).toFixed(d).replace(/\.0+$/, '')).join(', ') + ')';
/* unidades con «día» o «dosis»: se traducen al pintar (las demás son símbolos internacionales) */
/* en mayúsculas, «µ» se convertiría en «Μ» (mu griega mayúscula, que se lee como M): se deja en minúscula */
const mu = x => esc(x).replace(/µ/g, '<span class="mu">µ</span>');
/* techo «redondo» para que las cuatro divisiones del eje y caigan en números limpios */
const nice4 = m => { const e = 10 ** Math.floor(Math.log10(m / 4)); for (const f of [1, 2, 2.5, 5, 10]) if (f * e * 4 >= m) return f * e * 4; return m; };
const UNID = {meses: {en: 'months', pt: 'meses'}, 'años': {en: 'years', pt: 'anos'}, semanas: {en: 'weeks', pt: 'semanas'}, horas: {en: 'hours', pt: 'horas'}, 'días': {en: 'days', pt: 'dias'}, palabras: {en: 'words', pt: 'palavras'}, puntos: {en: 'points', pt: 'pontos'}, minutos: {en: 'minutes', pt: 'minutos'}};
function ud(u) { if (LANG !== 'es' && UNID[u]) return UNID[u][LANG]; return LANG === 'es' ? u : String(u).replace(/\/día/g, LANG === 'pt' ? '/dia' : '/day').replace('% de la dosis', LANG === 'pt' ? '% da dose' : '% of the dose'); }
const lectura = pares => `<div class="fa-read">${pares.map(([k, v]) => `<div><small>${mu(k)}</small><b>${ud(v)}</b></div>`).join('')}</div>`;
const fv = (v, u) => u === '#' ? String(v) : fmtN(v) + (u ? ' ' + ud(u) : '');
const sl = (id, k, v, min, max, step, lbl, unidad = '') => `<label>${esc(lbl)} <output id="o-${id}-${k}">${fv(v, unidad)}</output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(lbl)}"></label>`;
const segB = (k, ops, val) => `<div class="seg" role="group">${ops.map(([v, txt]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${esc(txt)}</button>`).join('')}</div>`;
/* enlaza controles: sliders y botones de segmento escriben en lab(id).sim y repintan solo lo calculado */
function enlaza(id, box, recalcula, completo = () => pintaSim(id)) {
  const Sm = lab(id).sim;
  box.querySelectorAll('input[type=range][data-k]').forEach(i => i.oninput = () => { Sm[i.dataset.k] = +i.value; recalcula(); experimento(id); });
  box.querySelectorAll('button[data-k][data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; Sm[b.dataset.k] = isNaN(+v) || v === '' ? v : +v; experimento(id); completo(); });
}
const salida = (id, k, v, u = '') => { const o = $('o-' + id + '-' + k); if (o) o.textContent = fv(v, u); };
const nuevoBtn = (id, txt) => `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="b-${id}">${ico('refresh')}${esc(txt)}</button></div>`;

/* gráfico de líneas genérico: marco con rejilla y ejes (los de escala logarítmica llevan su propia función de etiqueta); «dibuja(x, y)» devuelve las series */
function grafSVG({W = 600, H = 260, L = 50, R = 14, T = 18, B = 44, xlo, xhi, ylo, yhi, nx = 5, ny = 4, xd = 0, yd = 0, xlab = '', ylab = '', titulo = '', xfmt = null, yfmt = null, xticks = null}, dibuja) {
  const x = esc1(xlo, xhi, L, W - R), y = esc1(ylo, yhi, H - B, T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ylo + (yhi - ylo) * i / ny; o += `<line x1="${L}" y1="${r1(y(v))}" x2="${W - R}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt ? yfmt(v) : fmtN(redondea(v, yd)))}</text>`; }
  o += `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="${CL.gris}"/>`;
  (xticks || Array.from({length: nx + 1}, (_, i) => xlo + (xhi - xlo) * i / nx)).forEach(v => { o += `<line x1="${r1(x(v))}" y1="${H - B}" x2="${r1(x(v))}" y2="${H - B + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${H - B + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(xfmt ? xfmt(v) : fmtN(redondea(v, xd)))}</text>`; });
  if (xlab) o += `<text x="${(L + W - R) / 2}" y="${H - 6}" font-size="11.5" text-anchor="middle" fill="${CL.gris}">${esc(xlab)}</text>`;
  if (ylab) o += `<text x="${L}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  return o + dibuja(x, y) + '</svg>';
}
/* línea de una función entre lo y hi (con límites opcionales en y) */
const camino = (f, lo, hi, x, y, col, {n = 120, w = 2.2, dash = '', ylim = null} = {}) => { let d = ''; for (let k = 0; k <= n; k++) { const v = lo + (hi - lo) * k / n; let fv = f(v); if (ylim) fv = clamp(fv, ylim[0], ylim[1]); d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(fv)); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; };
const tx = (px, py, txt, col = CL.gris, ancla = 'start', peso = 700) => `<text x="${r1(px)}" y="${r1(py)}" font-size="11.5" font-weight="${peso}" fill="${col}" text-anchor="${ancla}">${esc(txt)}</text>`;
const log10lab = v => '10' + String(Math.round(v)).split('').map(c => SUP[c]).join('');

const ci5 = v => fmtN(redondea(v / 1e5, 2)) + '·10⁵';
const pts2 = (a, x, y, col, r = 4) => a.map(p => `<circle cx="${r1(x(p[0]))}" cy="${r1(y(p[1]))}" r="${r}" fill="${col}"/>`).join('');

/* valores con tres cifras significativas y tabla sencilla (se repiten en varios simuladores) */
const p3 = v => fmtN(+Number(v).toPrecision(3));
const tabla = (cab, filas) => `<div class="fa-tw"><table><thead><tr>${cab.map(c => `<th>${mu(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const leyenda = items => `<p class="fa-leyenda">${items.map(([c, txt]) => `<span><i style="background:${c}"></i>${esc(txt)}</span>`).join('')}</p>`;
const lx = v => Math.log10(v);
const pn = ok => ok ? t('positivo') : t('negativo');

/* marcas enteras del eje x (como mucho unas 6) y gráfico de barras sencillo (se repiten en varios simuladores) */
const ticksEnt = (n, max = 6) => { const s = Math.max(1, Math.ceil(n / max)); return Array.from({length: Math.floor(n / s) + 1}, (_, i) => i * s); };
function barrasSVG(items, {W = 600, H = 240, ymax = 100, yfmt = v => fmtN(redondea(v, 1)), titulo = '', ylab = '', ny = 4, cursiva = false} = {}) {
  const L0 = 46, R0 = 10, T0 = 20, B0 = 44, y = esc1(0, ymax, H - B0, T0), w = (W - L0 - R0) / items.length;
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ymax * i / ny; o += `<line x1="${L0}" y1="${r1(y(v))}" x2="${W - R0}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L0 - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt(v))}</text>`; }
  if (ylab) o += `<text x="${L0}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  items.forEach((it, i) => { const x0 = L0 + i * w + w * 0.18, bw = w * 0.64, v = clamp(it.v, 0, ymax);
    o += `<rect x="${r1(x0)}" y="${r1(y(v))}" width="${r1(bw)}" height="${r1(H - B0 - y(v))}" fill="${it.col || CL.azul}" rx="3"/>`
      + `<text x="${r1(x0 + bw / 2)}" y="${r1(y(v)) - 4}" font-size="11" font-weight="700" text-anchor="middle" fill="${CL.navy}">${esc(it.txt !== undefined ? it.txt : yfmt(it.v))}</text>`
      + `<text x="${r1(x0 + bw / 2)}" y="${H - B0 + 15}" font-size="10.5" text-anchor="middle" fill="${CL.gris}"${cursiva ? ' font-style="italic"' : ''}>${esc(it.lab)}</text>`; });
  return o + `<line x1="${L0}" y1="${H - B0}" x2="${W - R0}" y2="${H - B0}" stroke="${CL.gris}"/></svg>`;
}

/* 1 · mercado: de arriba abajo (TAM, SAM, SOM) y de abajo arriba */
SIM.mercado = {pinta(box) {
  const Sm = lab('mercado').sim; const D = {pobl: 40, pSeg: 15, pAlc: 40, cuota: 5, precio: 30, compras: 4, vis: 2000, cv: 3, mes: 12};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('chart')} ${esc(t('De arriba abajo: TAM, SAM y SOM'))}</h3>
    <div class="fa-ctl">${sl('mercado', 'pobl', Sm.pobl, 1, 100, 1, t('Población del país'), 'M')}${sl('mercado', 'pSeg', Sm.pSeg, 1, 60, 1, t('Parte que es el segmento objetivo'), '%')}${sl('mercado', 'pAlc', Sm.pAlc, 5, 100, 5, t('Parte alcanzable con tus canales'), '%')}${sl('mercado', 'cuota', Sm.cuota, 1, 30, 1, t('Cuota de mercado que esperas captar'), '%')}${sl('mercado', 'precio', Sm.precio, 5, 100, 5, t('Precio por compra'), '€')}${sl('mercado', 'compras', Sm.compras, 1, 12, 1, t('Compras por cliente y año'))}</div>
    <div id="meOut"></div>
    <h3 style="margin-top:18px">${ico('search')} ${esc(t('De abajo arriba: tus canales'))}</h3>
    <div class="fa-ctl">${sl('mercado', 'vis', Sm.vis, 500, 20000, 500, t('Visitas al mes'))}${sl('mercado', 'cv', Sm.cv, 1, 10, 1, t('Conversión de visitas a clientes'), '%')}${sl('mercado', 'mes', Sm.mes, 1, 24, 1, t('Meses'))}</div><div id="meOut2"></div>`;
  const calc = () => {
    salida('mercado', 'pobl', Sm.pobl, 'M'); salida('mercado', 'pSeg', Sm.pSeg, '%'); salida('mercado', 'pAlc', Sm.pAlc, '%'); salida('mercado', 'cuota', Sm.cuota, '%'); salida('mercado', 'precio', Sm.precio, '€'); salida('mercado', 'compras', Sm.compras);
    salida('mercado', 'vis', Sm.vis); salida('mercado', 'cv', Sm.cv, '%'); salida('mercado', 'mes', Sm.mes);
    const e = embudoMercado(Sm.pobl, Sm.pSeg, Sm.pAlc, Sm.cuota), K = v => fmtN(redondea(v * 1000, v * 1000 < 10 ? 2 : 0)), ing = ingresosSom(e.som * 1000, Sm.precio, Sm.compras);
    $('meOut').innerHTML = barrasSVG([{lab: 'TAM', v: e.tam * 1000, col: CL.peri, txt: K(e.tam)}, {lab: 'SAM', v: e.sam * 1000, col: CL.azul, txt: K(e.sam)}, {lab: 'SOM', v: e.som * 1000, col: CL.vio, txt: K(e.som)}], {W: 560, H: 220, ymax: nice4(Math.max(e.tam * 1000, 4)), yfmt: v => fmtN(redondea(v, 0)), ylab: t('Miles de personas'), titulo: t('TAM, SAM y SOM en miles de personas'), ny: 4})
      + lectura([['TAM', fmtN(redondea(e.tam, 2)) + ' M'], ['SAM', fmtN(redondea(e.sam, 2)) + ' M'], ['SOM', fmtN(redondea(e.som * 1000, 1)) + ' ' + t('miles de clientes')], [t('Ingresos anuales del SOM'), fmtN(redondea(ing, 0)) + ' ' + t('miles de €')], [t('SOM si cada factor cae un 20 %'), fmtN(redondea(e.som * 1000 * 0.512, 1)) + ' ' + t('miles de clientes')]])
      + `<p class="help">${esc(t('TAM = población × parte del segmento; SAM = TAM × parte alcanzable; SOM = SAM × cuota. Como son tres porcentajes encadenados, una pequeña caída de cada uno reduce mucho el SOM: si los tres bajan un 20 %, el SOM queda en el 51,2 %. Mercados ficticios con fines docentes.'))}</p>`
      + bloqueR(`pobl <- ${Sm.pobl}; seg <- ${Sm.pSeg}; alc <- ${Sm.pAlc}; cuota <- ${Sm.cuota}      # million people and %\ntam <- pobl * seg / 100\nsam <- tam * alc / 100\nsom <- sam * cuota / 100                          # million customers\nsom * 1000 * ${Sm.precio} * ${Sm.compras}               # annual revenue (thousand euros)`);
    const bu = clientesBU(Sm.vis, Sm.cv, Sm.mes), td = e.som * 1e6, rt = ratioBUTD(bu, td);
    $('meOut2').innerHTML = barrasSVG([{lab: t('Arriba abajo (SOM)'), v: td, col: CL.vio, txt: fmtN(redondea(td, 0))}, {lab: t('Abajo arriba'), v: bu, col: CL.azul, txt: fmtN(redondea(bu, 0))}], {W: 560, H: 220, ymax: nice4(Math.max(td, bu, 4)), yfmt: v => fmtN(redondea(v, 0)), ylab: t('Clientes'), titulo: t('Clientes según las dos estimaciones'), ny: 4})
      + lectura([[t('Clientes de abajo arriba'), fmtN(redondea(bu, 0))], [t('Clientes de arriba abajo'), fmtN(redondea(td, 0))], [t('Abajo arriba / arriba abajo'), td ? fmtN(redondea(rt, 1)) + ' %' : '—']])
      + `<p class="help">${esc(t('La estimación de abajo arriba parte de lo que tu negocio puede hacer (visitas, conversión, meses). Si las dos cifras son muy distintas, revisa los supuestos de la que no encaje: es una comprobación, no una demostración. Datos simulados.'))}</p>`
      + bloqueR(`visitas <- ${Sm.vis}; conv <- ${Sm.cv}; meses <- ${Sm.mes}\nclientes <- visitas * conv / 100 * meses\nclientes / (som * 1e6) * 100        # % of the top-down figure`);
  };
  enlaza('mercado', box, calc); calc();
}};

/* 2 · DAFO ponderado */
SIM.swot = {pinta(box) {
  const Sm = lab('swot').sim; Sm.seed = Sm.seed ?? 1; for (let i = 0; i < 12; i++) Sm['w' + i] = Sm['w' + i] ?? 3;
  const GR = [
    {k: 'S', nm: t('Fortalezas (internas)'), it: [t('Fórmula patentada'), t('Equipo con experiencia en dermatología'), t('Coste de producción bajo')]},
    {k: 'W', nm: t('Debilidades (internas)'), it: [t('Poco capital'), t('Marca todavía desconocida'), t('Un único proveedor')]},
    {k: 'O', nm: t('Oportunidades (externas)'), it: [t('Demanda creciente de productos naturales'), t('Canales de venta en línea'), t('Ayudas públicas a la innovación')]},
    {k: 'T', nm: t('Amenazas (externas)'), it: [t('Competidores muy fuertes'), t('Cambios de normativa'), t('Subida del precio de las materias primas')]}];
  const r = prng(Sm.seed * 13 + 1), ints = Array.from({length: 12}, () => 1 + Math.floor(r() * 5));
  box.innerHTML = `<h3>${ico('layers')} ${esc(t('Pondera los doce factores'))}</h3>
    <p class="help">${esc(t('Importancia de cada factor (0 a 5). La intensidad (1 a 5) es simulada.'))}</p>
    ${GR.map((g, gi) => `<p class="help"><b>${esc(g.nm)}</b></p><div class="fa-ctl">${g.it.map((n, j) => sl('swot', 'w' + (gi * 3 + j), Sm['w' + (gi * 3 + j)], 0, 5, 1, n + ' · ' + t('intensidad') + ' ' + ints[gi * 3 + j])).join('')}</div>`).join('')}
    ${nuevoBtn('swot', t('Otras intensidades'))}<div id="swOut"></div>`;
  const calc = () => {
    for (let i = 0; i < 12; i++) salida('swot', 'w' + i, Sm['w' + i]);
    const tot = GR.map((g, gi) => totalDafo([0, 1, 2].map(j => [Sm['w' + (gi * 3 + j)], ints[gi * 3 + j]]))), [S, W, O, T] = tot, n = netoDafo(S, W, O, T), q = estrategia(n.int, n.ext), M = nice4(Math.max(Math.abs(n.int), Math.abs(n.ext), 8));
    const g = grafSVG({W: 560, H: 300, L: 56, xlo: -M, xhi: M, ylo: -M, yhi: M, ny: 4, xticks: [-M, -M / 2, 0, M / 2, M], xlab: t('Saldo interno (fortalezas − debilidades)'), ylab: t('Saldo externo (oportunidades − amenazas)'), yfmt: v => fmtN(v)}, (x, y) =>
      `<line x1="${r1(x(0))}" y1="${r1(y(-M))}" x2="${r1(x(0))}" y2="${r1(y(M))}" stroke="${CL.gris}" stroke-width="1.4"/><line x1="${r1(x(-M))}" y1="${r1(y(0))}" x2="${r1(x(M))}" y2="${r1(y(0))}" stroke="${CL.gris}" stroke-width="1.4"/>`
      + tx(x(M) - 6, y(M) + 16, t('Ofensiva'), CL.verde, 'end') + tx(x(-M) + 6, y(M) + 16, t('Reorientación'), CL.naranja) + tx(x(M) - 6, y(-M) - 8, t('Defensiva'), CL.azul, 'end') + tx(x(-M) + 6, y(-M) - 8, t('Supervivencia'), CL.rojo)
      + `<circle cx="${r1(x(n.int))}" cy="${r1(y(n.ext))}" r="8" fill="${CL.vio}"/>`);
    $('swOut').innerHTML = g + lectura([[t('Fortalezas'), fmtN(S)], [t('Debilidades'), fmtN(W)], [t('Oportunidades'), fmtN(O)], [t('Amenazas'), fmtN(T)], [t('Saldo interno'), fmtN(n.int)], [t('Saldo externo'), fmtN(n.ext)], [t('Estrategia'), L(LABS.swot.op[q]).split(' (')[0]]])
      + `<p class="help">${esc(t('Puntos = importancia × intensidad. Saldo interno = fortalezas − debilidades; saldo externo = oportunidades − amenazas. El signo de los dos saldos sitúa el proyecto en un cuadrante. Solo importan las proporciones entre pesos: duplicarlos todos no cambia el cuadrante. Proyecto y factores ficticios con fines docentes.'))}</p>`
      + bloqueR(`S <- ${vecR(GR[0].it.map((_, j) => Sm['w' + j]), 0)} * ${vecR(ints.slice(0, 3), 0)}   # importance * intensity\nW <- ${vecR([0, 1, 2].map(j => Sm['w' + (3 + j)]), 0)} * ${vecR(ints.slice(3, 6), 0)}\nO <- ${vecR([0, 1, 2].map(j => Sm['w' + (6 + j)]), 0)} * ${vecR(ints.slice(6, 9), 0)}\nT <- ${vecR([0, 1, 2].map(j => Sm['w' + (9 + j)]), 0)} * ${vecR(ints.slice(9, 12), 0)}\nc(internal = sum(S) - sum(W), external = sum(O) - sum(T))`);
  };
  enlaza('swot', box, calc); $('b-swot').onclick = () => { Sm.seed++; experimento('swot'); SIM.swot.pinta(box); }; calc();
}};

/* 3 · comercializar: embudo, coste por canal y precio óptimo */
SIM.mkt = {pinta(box) {
  const Sm = lab('mkt').sim; const D = {vis: 5000, c1: 40, c2: 25, c3: 20, gA: 2000, nA: 40, gB: 1500, nB: 50, a: 1000, b: 10, c: 20, p: 50};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('target')} ${esc(t('Embudo de conversión'))}</h3>
    <div class="fa-ctl">${sl('mkt', 'vis', Sm.vis, 500, 20000, 500, t('Visitas'))}${sl('mkt', 'c1', Sm.c1, 5, 80, 5, t('Se registran'), '%')}${sl('mkt', 'c2', Sm.c2, 5, 80, 5, t('Prueban el producto'), '%')}${sl('mkt', 'c3', Sm.c3, 5, 80, 5, t('Compran'), '%')}</div><div id="mkOut1"></div>
    <h3 style="margin-top:18px">${ico('scale')} ${esc(t('Dos canales de captación'))}</h3>
    <div class="fa-ctl">${sl('mkt', 'gA', Sm.gA, 200, 5000, 100, t('Gasto del canal A'), '€')}${sl('mkt', 'nA', Sm.nA, 5, 200, 5, t('Clientes del canal A'))}${sl('mkt', 'gB', Sm.gB, 200, 5000, 100, t('Gasto del canal B'), '€')}${sl('mkt', 'nB', Sm.nB, 5, 200, 5, t('Clientes del canal B'))}</div><div id="mkOut2"></div>
    <h3 style="margin-top:18px">${ico('sliders')} ${esc(t('Precio y beneficio con demanda lineal'))}</h3>
    <div class="fa-ctl">${sl('mkt', 'a', Sm.a, 200, 3000, 100, t('Demanda a precio cero (a)'))}${sl('mkt', 'b', Sm.b, 1, 50, 1, t('Unidades que se pierden por euro (b)'))}${sl('mkt', 'c', Sm.c, 5, 100, 1, t('Coste unitario'), '€')}${sl('mkt', 'p', Sm.p, 5, 150, 1, t('Tu precio'), '€')}</div><div id="mkOut3"></div>`;
  const calc = () => {
    ['vis', 'c1', 'c2', 'c3', 'gA', 'nA', 'gB', 'nB', 'a', 'b', 'c', 'p'].forEach(k => salida('mkt', k, Sm[k], ['c1', 'c2', 'c3'].includes(k) ? '%' : ['gA', 'gB', 'c', 'p'].includes(k) ? '€' : ''));
    const n1 = Sm.vis * Sm.c1 / 100, n2 = n1 * Sm.c2 / 100, n3 = embudoClientes(Sm.vis, [Sm.c1, Sm.c2, Sm.c3]);
    $('mkOut1').innerHTML = barrasSVG([{lab: t('Visitas'), v: Sm.vis, col: CL.peri, txt: fmtN(redondea(Sm.vis, 0))}, {lab: t('Registros'), v: n1, col: CL.azul, txt: fmtN(redondea(n1, 0))}, {lab: t('Pruebas'), v: n2, col: CL.vio, txt: fmtN(redondea(n2, 1))}, {lab: t('Clientes'), v: n3, col: CL.verde, txt: fmtN(redondea(n3, 1))}], {W: 560, H: 220, ymax: nice4(Sm.vis), yfmt: v => fmtN(redondea(v, 0)), ylab: t('Personas'), titulo: t('Embudo de visitas a clientes'), ny: 4})
      + lectura([[t('Clientes'), fmtN(redondea(n3, 1))], [t('Conversión total'), fmtN(redondea(n3 / Sm.vis * 100, 2)) + ' %']])
      + `<p class="help">${esc(t('Las conversiones se multiplican: cada etapa solo parte de quienes superaron la anterior. Mejorar la etapa más débil suele rendir más que pulir la más fuerte. Cifras simuladas.'))}</p>` + bloqueR(`visitas <- ${Sm.vis}; conv <- c(${Sm.c1}, ${Sm.c2}, ${Sm.c3}) / 100\nvisitas * prod(conv)               # customers`);
    const cA = cacCanal(Sm.gA, Sm.nA), cB = cacCanal(Sm.gB, Sm.nB), ah = ahorroCanal(cA, cB);
    $('mkOut2').innerHTML = barrasSVG([{lab: t('Canal A'), v: cA, col: CL.peri, txt: fmtN(redondea(cA, 1)) + ' €'}, {lab: t('Canal B'), v: cB, col: CL.azul, txt: fmtN(redondea(cB, 1)) + ' €'}], {W: 560, H: 220, ymax: nice4(Math.max(cA, cB, 4)), yfmt: v => fmtN(redondea(v, 0)), ylab: t('€ por cliente'), titulo: t('Coste de adquisición por cliente de cada canal'), ny: 4})
      + lectura([[t('CAC del canal A'), fmtN(redondea(cA, 2)) + ' €'], [t('CAC del canal B'), fmtN(redondea(cB, 2)) + ' €'], [ah >= 0 ? t('El canal B es más barato en') : t('El canal B es más caro en'), fmtN(redondea(Math.abs(ah), 1)) + ' %']])
      + `<p class="help">${esc(t('CAC = gasto del canal / clientes que trae. Un canal barato por cliente no es necesariamente mejor si trae pocos clientes o de poco valor: mira también el volumen. Cifras simuladas.'))}</p>` + bloqueR(`cacA <- ${Sm.gA} / ${Sm.nA}; cacB <- ${Sm.gB} / ${Sm.nB}\n(cacA - cacB) / cacA * 100       # saving of channel B (%)`);
    const K = Sm.a / Sm.b, viable = Sm.c < K, po = viable ? precioOptimo(Sm.a, Sm.b, Sm.c) : K, bm = viable ? beneficioPrecio(Sm.a, Sm.b, Sm.c, po) : 0, q = demandaLineal(Sm.a, Sm.b, Sm.p), bp = beneficioPrecio(Sm.a, Sm.b, Sm.c, Sm.p), ymx = nice4(Math.max(bm, 4) * 1.1);
    const g = grafSVG({W: 560, H: 250, xlo: 0, xhi: K, ylo: 0, yhi: ymx, ny: 4, nx: 5, xlab: t('Precio (€)'), ylab: t('Beneficio mensual (€)'), yfmt: v => fmtN(redondea(v, 0)), xfmt: v => fmtN(redondea(v, 0))}, (x, y) =>
      camino(v => Math.max(0, beneficioPrecio(Sm.a, Sm.b, Sm.c, v)), 0, K, x, y, CL.azul, {n: 160})
      + (viable ? `<circle cx="${r1(x(po))}" cy="${r1(y(bm))}" r="6" fill="${CL.verde}"/>` + tx(x(po), y(bm) - 10, t('Óptimo') + ' ' + fmtN(redondea(po, 1)) + ' €', CL.verde, 'middle') : '')
      + (Sm.p <= K ? `<circle cx="${r1(x(Sm.p))}" cy="${r1(y(Math.max(0, bp)))}" r="6" fill="${CL.vio}"/>` : ''));
    $('mkOut3').innerHTML = g + leyenda([[CL.verde, t('Precio que maximiza el beneficio')], [CL.vio, t('Tu precio')]])
      + lectura([[t('Unidades vendidas a tu precio'), fmtN(redondea(q, 0))], [t('Margen sobre el precio'), fmtN(redondea(margenPct(Sm.p, Sm.c), 1)) + ' %'], [t('Beneficio mensual a tu precio'), fmtN(redondea(bp, 0)) + ' €'], [t('Precio óptimo'), viable ? fmtN(redondea(po, 2)) + ' €' : t('no hay precio rentable')], [t('Beneficio máximo'), fmtN(redondea(bm, 0)) + ' €'], [t('Precio que anula la demanda'), fmtN(redondea(K, 0)) + ' €']])
      + `<p class="help">${esc(t('Con demanda q = a − b·p, el beneficio (p − c)·q es máximo en p* = (a/b + c)/2: queda entre el coste y el precio que anula la demanda, y sube la mitad de lo que sube el coste. La demanda lineal es un modelo docente: en la vida real hay que estimarla con datos.'))}</p>`
      + bloqueR(`a <- ${Sm.a}; b <- ${Sm.b}; c <- ${Sm.c}\np <- seq(c, a / b, length.out = 200)\nbenef <- (p - c) * pmax(0, a - b * p)\np[which.max(benef)]               # optimal price (about (a/b + c) / 2)`);
  };
  enlaza('mkt', box, calc); calc();
}};

/* 4 · plan de tesorería */
SIM.flujo = {pinta(box) {
  const Sm = lab('flujo').sim; const D = {caja0: 10000, ing0: 4000, crec: 8, margen: 60, fijos: 8000};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('route')} ${esc(t('Caja mes a mes'))}</h3>
    <div class="fa-ctl">${sl('flujo', 'caja0', Sm.caja0, 0, 50000, 1000, t('Caja inicial'), '€')}${sl('flujo', 'ing0', Sm.ing0, 1000, 15000, 500, t('Ingresos del mes 1'), '€')}${sl('flujo', 'crec', Sm.crec, 0, 20, 1, t('Crecimiento mensual de ingresos'), '%')}${sl('flujo', 'margen', Sm.margen, 20, 90, 5, t('Margen bruto'), '%')}${sl('flujo', 'fijos', Sm.fijos, 1000, 20000, 500, t('Costes fijos al mes'), '€')}</div><div id="fjOut"></div>`;
  const calc = () => {
    salida('flujo', 'caja0', Sm.caja0, '€'); salida('flujo', 'ing0', Sm.ing0, '€'); salida('flujo', 'crec', Sm.crec, '%'); salida('flujo', 'margen', Sm.margen, '%'); salida('flujo', 'fijos', Sm.fijos, '€');
    const N = 24, f = flujoCaja(Sm.caja0, Sm.ing0, Sm.crec, Sm.margen, Sm.fijos, N), need = necesidadFin(f), eq = mesEquilibrio(f), sin = mesSinCaja(f);
    const lo = Math.min(0, ...f.map(x => x.acum)), hi = Math.max(0, ...f.map(x => x.acum)), M = nice4(Math.max(Math.abs(lo), hi, 4)), mn = Math.min(...f.map(x => x.acum)), mm = f.find(x => x.acum === mn);
    const g = grafSVG({W: 560, H: 260, L: 64, xlo: 1, xhi: N, ylo: lo < 0 ? -M : 0, yhi: M, ny: 4, xticks: [1, 6, 12, 18, 24], xlab: t('Mes'), ylab: t('Caja acumulada (€)'), yfmt: v => fmtN(redondea(v, 0))}, (x, y) =>
      `<line x1="${r1(x(1))}" y1="${r1(y(0))}" x2="${r1(x(N))}" y2="${r1(y(0))}" stroke="${CL.gris}" stroke-width="1.4"/>`
      + `<polyline fill="none" stroke="${CL.azul}" stroke-width="2.4" points="${f.map(p => r1(x(p.m)) + ',' + r1(y(p.acum))).join(' ')}"/>`
      + f.map(p => `<circle cx="${r1(x(p.m))}" cy="${r1(y(p.acum))}" r="${p.m === mm.m ? 6 : 2.6}" fill="${p.m === mm.m ? CL.rojo : CL.azul}"/>`).join('')
      + (eq ? `<line x1="${r1(x(eq))}" y1="${r1(y(lo < 0 ? -M : 0))}" x2="${r1(x(eq))}" y2="${r1(y(M))}" stroke="${CL.verde}" stroke-dasharray="5 3"/>` + tx(x(eq) + 5, y(M) + 14, t('Equilibrio: mes {0}', eq), CL.verde) : ''));
    $('fjOut').innerHTML = g + leyenda([[CL.azul, t('Caja acumulada')], [CL.rojo, t('Punto más bajo')], [CL.verde, t('Primer mes sin pérdidas')]])
      + lectura([[t('Necesidad de financiación'), fmtN(redondea(need, 0)) + ' €'], [t('Primer mes sin pérdidas'), eq ? fmtN(eq) : t('después del mes 24')], [t('Mes en que se acaba la caja'), sin ? fmtN(sin) : t('no se acaba')], [t('Flujo neto del mes 1'), fmtN(redondea(netoMes(Sm.ing0, Sm.margen, Sm.fijos), 0)) + ' €'], [t('Caja en el mes 24'), fmtN(redondea(f[N - 1].acum, 0)) + ' €']])
      + `<p class="help">${esc(t('Flujo neto = ingresos × margen − costes fijos. La necesidad de financiación es el punto más bajo de la caja acumulada, no la pérdida de un mes. Sube los costes fijos y mira cómo se retrasa el equilibrio y cuánto crece la necesidad. Modelo simplificado y cifras simuladas: no es un plan financiero real.'))}</p>`
      + bloqueR(`caja0 <- ${Sm.caja0}; ing0 <- ${Sm.ing0}; crec <- ${Sm.crec} / 100; margen <- ${Sm.margen} / 100; fijos <- ${Sm.fijos}\ning <- ing0 * (1 + crec)^(0:23)\ncaja <- caja0 + cumsum(ing * margen - fijos)\nmax(0, -min(caja))                # funding need\nwhich(ing * margen - fijos >= 0)[1]   # first month without losses`);
  };
  enlaza('flujo', box, calc); calc();
}};

/* 5 · decidir con riesgo */
SIM.riesgo = {pinta(box) {
  const Sm = lab('riesgo').sim; const D = {caja: 250, n: 12, mu: 20, cv: 25, z: 1.645, p1: 80, p2: 80, p3: 80, p: 40, g: 100, l: 40, seed: 1};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('scale')} ${esc(t('¿Alcanza la caja?'))}</h3>
    <div class="fa-ctl">${sl('riesgo', 'caja', Sm.caja, 50, 2000, 10, t('Caja disponible (miles de €)'))}${sl('riesgo', 'n', Sm.n, 1, 36, 1, t('Meses del plan'))}${sl('riesgo', 'mu', Sm.mu, 5, 100, 5, t('Gasto mensual medio (miles de €)'))}${sl('riesgo', 'cv', Sm.cv, 0, 60, 5, t('Variabilidad del gasto mensual'), '%')}</div>
    <p class="help">${esc(t('Nivel de seguridad que quieres cubrir:'))}</p>${segB('z', [[1.28, '90 %'], [1.645, '95 %'], [2.33, '99 %']], Sm.z)}
    ${nuevoBtn('riesgo', t('Otra simulación'))}<div id="rsOut"></div>
    <h3 style="margin-top:18px">${ico('target')} ${esc(t('Tres hitos seguidos'))}</h3>
    <div class="fa-ctl">${sl('riesgo', 'p1', Sm.p1, 10, 100, 5, t('Probabilidad del hito 1'), '%')}${sl('riesgo', 'p2', Sm.p2, 10, 100, 5, t('Probabilidad del hito 2'), '%')}${sl('riesgo', 'p3', Sm.p3, 10, 100, 5, t('Probabilidad del hito 3'), '%')}</div><div id="rsOut2"></div>
    <h3 style="margin-top:18px">${ico('flask')} ${esc(t('Valor esperado de una decisión'))}</h3>
    <div class="fa-ctl">${sl('riesgo', 'p', Sm.p, 5, 95, 5, t('Probabilidad de ganar'), '%')}${sl('riesgo', 'g', Sm.g, 20, 300, 10, t('Si gana (miles de €)'))}${sl('riesgo', 'l', Sm.l, 10, 200, 10, t('Si pierde (miles de €)'))}</div><div id="rsOut3"></div>`;
  const calc = () => {
    ['caja', 'n', 'mu', 'p1', 'p2', 'p3', 'p', 'g', 'l'].forEach(k => salida('riesgo', k, Sm[k], ['p1', 'p2', 'p3', 'p'].includes(k) ? '%' : '')); salida('riesgo', 'cv', Sm.cv, '%');
    const tot = simulaGastos(Sm.seed * 17 + 3, Sm.n, Sm.mu, Sm.cv), media = Sm.n * Sm.mu, sd = Sm.mu * Sm.cv / 100 * Math.sqrt(Sm.n), lo = Math.max(0, media - 4 * sd - 1), hi = media + 4 * sd + 1;
    const emp = tot.filter(v => v <= Sm.caja).length / tot.length * 100, an = probCajaAguanta(Sm.caja, Sm.n, Sm.mu, Sm.cv), need = cajaNecesaria(Sm.n, Sm.mu, Sm.cv, Sm.z);
    $('rsOut').innerHTML = histSVG(tot, {lo, hi, bins: 14, lines: [{v: Sm.caja, col: CL.rojo, txt: t('Caja')}, {v: media, col: CL.azul, txt: t('Gasto medio')}], titulo: t('Gasto total simulado en el plan'), col: CL.peri})
      + lectura([[t('Gasto medio del plan'), fmtN(redondea(media, 0)) + ' ' + t('miles de €')], [t('Probabilidad de que la caja alcance (simulada)'), fmtN(redondea(emp, 0)) + ' %'], [t('Probabilidad de que la caja alcance (cálculo)'), fmtN(redondea(an, 1)) + ' %'], [t('Caja necesaria para el nivel elegido'), fmtN(redondea(need, 1)) + ' ' + t('miles de €')], [t('Colchón sobre el gasto medio'), fmtN(redondea(need - media, 1)) + ' ' + t('miles de €')]])
      + `<p class="help">${esc(t('El gasto de cada mes varía y es independiente. El total sigue una distribución casi normal con media meses × gasto y desviación gasto × variabilidad × √meses; el colchón es z veces esa desviación. Con más meses el colchón crece solo con la raíz. Simulación de 300 planes con datos ficticios.'))}</p>`
      + bloqueR(`n <- ${Sm.n}; mu <- ${Sm.mu}; cv <- ${Sm.cv} / 100; z <- ${Sm.z}\nn * mu + z * mu * cv * sqrt(n)             # cash needed\npnorm(${Sm.caja}, n * mu, mu * cv * sqrt(n))   # probability that the cash is enough`);
    const pt = probTodos([Sm.p1, Sm.p2, Sm.p3]);
    $('rsOut2').innerHTML = barrasSVG([{lab: t('Hito 1'), v: Sm.p1, col: CL.peri, txt: fmtN(Sm.p1) + ' %'}, {lab: t('Hito 2'), v: Sm.p2, col: CL.peri, txt: fmtN(Sm.p2) + ' %'}, {lab: t('Hito 3'), v: Sm.p3, col: CL.peri, txt: fmtN(Sm.p3) + ' %'}, {lab: t('Los tres'), v: pt, col: CL.vio, txt: fmtN(redondea(pt, 1)) + ' %'}], {W: 560, H: 210, ymax: 100, yfmt: v => fmtN(v), ylab: '%', titulo: t('Probabilidad de cada hito y de los tres a la vez'), ny: 4})
      + lectura([[t('Probabilidad de los tres a la vez'), fmtN(redondea(pt, 1)) + ' %']]) + `<p class="help">${esc(t('Si los hitos son independientes, la probabilidad de que salgan bien todos es el producto: menor que la de cada uno. Cuantos más hitos, más baja.'))}</p>`;
    const ev = evDecision(Sm.p, Sm.g, Sm.l);
    $('rsOut3').innerHTML = lectura([[t('Valor esperado'), (ev >= 0 ? '+' : '') + fmtN(redondea(ev, 1)) + ' ' + t('miles de €')], [t('Probabilidad de ganar para que el valor sea cero'), fmtN(redondea(Sm.l / (Sm.g + Sm.l) * 100, 1)) + ' %']])
      + `<p class="help">${esc(t('Valor esperado = probabilidad de ganar × ganancia − probabilidad de perder × pérdida. Un valor esperado positivo no garantiza ganar esta vez: describe el resultado medio si se repitiera muchas veces. Una pérdida que la empresa no puede soportar puede justificar no aceptar una apuesta con valor esperado positivo.'))}</p>`
      + bloqueR(`p <- ${Sm.p} / 100; g <- ${Sm.g}; l <- ${Sm.l}\np * g - (1 - p) * l                # expected value (thousand euros)`);
  };
  enlaza('riesgo', box, calc); $('b-riesgo').onclick = () => { Sm.seed++; experimento('riesgo'); calc(); }; calc();
}};

/* 6 · presentar el plan: tiempo, palabras, ritmo y nota */
SIM.pitch = {pinta(box) {
  const Sm = lab('pitch').sim; const D = {min: 10, pal: 1300, rit: 140, dia: 12, mem: 7, exp: 6, resp: 6};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  const SEC = {problema: t('Problema'), solucion: t('Solución'), mercado: t('Mercado'), modelo: t('Modelo de negocio'), equipo: t('Equipo'), finanzas: t('Finanzas'), peticion: t('Petición')};
  box.innerHTML = `<h3>${ico('clock')} ${esc(t('Tiempo de la exposición'))}</h3>
    <div class="fa-ctl">${sl('pitch', 'min', Sm.min, 3, 20, 1, t('Duración de la exposición'), 'minutos')}${sl('pitch', 'pal', Sm.pal, 200, 3000, 50, t('Palabras del guion'), 'palabras')}${sl('pitch', 'rit', Sm.rit, 100, 200, 5, t('Ritmo al hablar (palabras por minuto)'))}${sl('pitch', 'dia', Sm.dia, 3, 30, 1, t('Diapositivas'))}</div><div id="piOut"></div>
    <h3 style="margin-top:18px">${ico('check')} ${esc(t('Nota final (pesos de la ficha)'))}</h3>
    <div class="fa-ctl">${sl('pitch', 'mem', Sm.mem, 0, 10, 0.5, t('Nota de la memoria (30 %)'))}${sl('pitch', 'exp', Sm.exp, 0, 10, 0.5, t('Nota de la exposición (50 %)'))}${sl('pitch', 'resp', Sm.resp, 0, 10, 0.5, t('Nota de las respuestas (20 %)'))}</div><div id="piOut2"></div>`;
  const calc = () => {
    salida('pitch', 'min', Sm.min, 'minutos'); salida('pitch', 'pal', Sm.pal, 'palabras'); salida('pitch', 'rit', Sm.rit); salida('pitch', 'dia', Sm.dia); salida('pitch', 'mem', Sm.mem); salida('pitch', 'exp', Sm.exp); salida('pitch', 'resp', Sm.resp);
    const need = minutosPal(Sm.pal, Sm.rit), cab = palabrasMax(Sm.min, Sm.rit), rn = ritmoPal(Sm.pal, Sm.min), dif = need - Sm.min, rep = repartoMin(Sm.min, REPARTO_PITCH.map(x => x[1]));
    $('piOut').innerHTML = barrasSVG(REPARTO_PITCH.map((x, i) => ({lab: SEC[x[0]], v: rep[i], col: CL.azul, txt: fmtN(redondea(rep[i], 1))})), {W: 560, H: 230, ymax: nice4(Math.max(...rep, 1)), yfmt: v => fmtN(redondea(v, 1)), ylab: t('Minutos'), titulo: t('Reparto del tiempo entre las partes del plan'), ny: 4, cursiva: false})
      + lectura([[t('Palabras que caben'), fmtN(cab)], [t('Minutos que lleva tu guion'), fmtN(redondea(need, 1))], [t('Ritmo que necesitas'), fmtN(redondea(rn, 0)) + ' ' + t('palabras por minuto')], [t('Segundos por diapositiva'), fmtN(redondea(segPorDiapo(Sm.min, Sm.dia), 0))], [t('Estado'), dif > 0.05 ? t('Te pasas {0} minutos', fmtN(redondea(dif, 1))) : t('Cabe en el tiempo')]])
      + `<p class="help">${esc(t('Palabras = minutos × ritmo. Un ritmo cómodo ronda las 130–150 palabras por minuto en inglés; si el guion lo supera mucho, hay que recortar. El reparto del tiempo entre las partes es una propuesta docente, no una norma. La exposición real la valora el comité.'))}</p>`
      + bloqueR(`min <- ${Sm.min}; pal <- ${Sm.pal}; ritmo <- ${Sm.rit}\npal / ritmo                       # minutes your script takes\nmin * ritmo                       # words that fit\nmin * 60 / ${Sm.dia}                       # seconds per slide`);
    const nf = notaFinal(Sm.mem, Sm.exp, Sm.resp), nm = notaExpMin(Sm.mem, Sm.resp);
    $('piOut2').innerHTML = barrasSVG([{lab: t('Memoria'), v: PESOS_NOTA.mem * Sm.mem, col: CL.peri, txt: fmtN(redondea(PESOS_NOTA.mem * Sm.mem, 2))}, {lab: t('Exposición'), v: PESOS_NOTA.exp * Sm.exp, col: CL.azul, txt: fmtN(redondea(PESOS_NOTA.exp * Sm.exp, 2))}, {lab: t('Respuestas'), v: PESOS_NOTA.resp * Sm.resp, col: CL.vio, txt: fmtN(redondea(PESOS_NOTA.resp * Sm.resp, 2))}], {W: 560, H: 210, ymax: 5, yfmt: v => fmtN(v), ylab: t('Puntos de la nota final'), titulo: t('Lo que aporta cada parte a la nota final'), ny: 5})
      + lectura([[t('Nota final'), fmtN(redondea(nf, 2))], [t('Nota mínima en la exposición para llegar a 5'), nm <= 0 ? t('ya se llega a 5') : nm > 10 ? t('no se puede llegar a 5') : fmtN(redondea(nm, 1))]])
      + `<p class="help">${esc(t('Nota final = 0,3 × memoria + 0,5 × exposición + 0,2 × respuestas, con los pesos de la ficha de la asignatura. El 5 se toma como referencia de aprobado en la escala de 0 a 10. Las notas reales las pone el comité.'))}</p>`
      + bloqueR(`mem <- ${Sm.mem}; exp <- ${Sm.exp}; resp <- ${Sm.resp}\n0.3 * mem + 0.5 * exp + 0.2 * resp          # final mark\n(5 - 0.3 * mem - 0.2 * resp) / 0.5         # minimum presentation mark to reach 5`);
  };
  enlaza('pitch', box, calc); calc();
}};

/* ══ PORTADA, RUTA Y PROGRESO ══ */
function tarjetaLab(m, D, rec) {
  const Lb = S.labs[m.id], p = domLab(m.id, D), est = !Lb || (!Lb.pre && !Lb.exp) ? t('Sin empezar') : Lb.fase < 3 ? t('Fase {0} de 4: {1}', Lb.fase + 1, t(FASES[Lb.fase])) : hechas().includes(m.id) ? t('Completado') : t('Practicando');
  return `<button type="button" class="fa-lcard${rec ? ' fa-rec' : ''}" style="--c:${m.c}" data-lab="${m.id}"><span class="fa-lt">${ico(m.ico)}${esc(L(m.t))}</span><small>${esc(L(m.d))}</small><span class="fa-row"><span class="fa-chip">${esc(est)}</span><span class="fa-chip vio">${m.temas.join(' · ')}</span></span><span class="fa-bar" role="img" aria-label="${esc(t('Dominio mínimo de sus temas: {0} %', pct(p)))}"><span style="width:${pct(p)}%"></span></span></button>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b && (b.classList.contains('fa-lcard') || b.classList.contains('fa-link'))) go(hubDe(b.dataset.lab)); });
function pintaInicio() {
  const D = dom(); $('inicioLabs').innerHTML = MISIONES.map(m => tarjetaLab(m, D, false)).join('');
  const n = S.log.filter(x => x.v === 'respuesta').length;
  $('inicioProj').innerHTML = n && !MODO_DEMO ? `${esc(t('Llevas {0} respuestas en este navegador.', n))} <button class="btn btn-ghost btn-sm" id="btnCont" type="button">${esc(t('Seguir mi ruta'))}</button>` : '';
  $('inicioRA').innerHTML = `<ul class="fa-ra">${RA.map(r => `<li><b>${r.id}</b> ${esc(L(r.txt))} <span class="fa-chip ${r.literal ? 'ok' : 'aviso'}">${esc(r.literal ? t('literal · {0}', r.fuente) : t('propuesta pendiente de revisión'))}</span><small>${esc(t('Cómo se comprueba aquí:'))} ${esc(L(r.medible))}</small></li>`).join('')}</ul><p class="help">${esc(L(LABS.meta.aviso))}</p>`;
}
$('btnStart').onclick = () => go(1);
document.addEventListener('click', e => { if (e.target.id === 'btnCont') go(1); });
function pintaRuta() {
  const D = dom(), sm = siguienteMision(MISIONES, D, hechas()), m = mision(sm.id), tm = m.temas.reduce((a, x) => D[x].p < D[a].p ? x : a, m.temas[0]);
  const rep = pendientesRepaso(S.cajas);
  $('rutaNext').innerHTML = `<div class="card fa-next" style="--c:${m.c}"><div class="sh-ico" style="--c:${m.c}">${ico(m.ico)}</div><div style="flex:1;min-width:220px"><p class="fa-kicker">${esc(t('Te recomendamos'))}</p><h3 style="margin:0">${esc(L(m.t))}</h3>
    <p>${esc(sm.motivo === 'pendiente_menor_dominio' ? t('Es el laboratorio pendiente con el tema que menos dominas: {0} ({1}), con un {2} % de dominio estimado.', tm, L(temaDe(tm).t), pct(D[tm].p)) : t('Has completado todos: repasa el de menor dominio, {0} ({1} %).', tm, pct(D[tm].p)))}</p></div>
    <button class="btn btn-primary" type="button" data-lab="${m.id}" id="btnIrRec">${esc(t('Ir al laboratorio'))}${ico('right')}</button></div>
    ${rep.length ? `<div class="card"><h3>${ico('refresh')} ${esc(t('Repasos que tocan hoy ({0})', rep.length))}</h3><div class="fa-row">${rep.slice(0, 8).map(k => { const [lb, pl] = k.split('.'); return `<button class="btn btn-ghost btn-sm" type="button" data-rep="${k}">${esc(L(mision(lb).t))} · ${esc(t('caja {0}', S.cajas[k].caja))}</button>`; }).join('')}</div><p class="help">${esc(t('Repaso espaciado (cajas de Leitner): lo que fallas vuelve pronto; lo que aciertas, cada vez más tarde.'))}</p></div>` : ''}`;
  $('rutaLabs').innerHTML = MISIONES.map(x => tarjetaLab(x, D, x.id === m.id)).join('');
  $('btnIrRec').onclick = () => go(hubDe(m.id));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-rep]'); if (!b) return; const [lb, pl] = b.dataset.rep.split('.'), Lb = lab(lb); if (Lb.fase < 3) Lb.fase = 3; if (!Lb.cur || Lb.cur.res) nuevoPost(lb, pl); go(hubDe(lb)); });
function pintaProgreso() {
  const D = dom(), pp = prePost(S.labs), rep = pendientesRepaso(S.cajas);
  $('progPP').innerHTML = `<h3>${ico('target')} ${esc(t('Predicción frente a práctica'))}</h3>${pp.n ? `<div class="fa-read"><div><small>${esc(t('Predicciones (pre)'))}</small><b>${pp.pre} %</b></div><div><small>${esc(t('Práctica (post)'))}</small><b>${pp.post} %</b></div><div><small>${esc(t('Ganancia normalizada'))}</small><b>${pp.g === null ? '—' : fmtN(pp.g)}</b></div></div>
    <p class="help">${esc(t('Calculado con {0} laboratorio(s) que tienen predicción y práctica. Ganancia de Hake: (post − pre) / (100 − pre). Es un indicador de tu progreso, no una nota.', pp.n))}</p>` : `<p class="empty">${esc(t('Completa la predicción y al menos un reto de práctica en un laboratorio para ver este indicador.'))}</p>`}`;
  $('progRep').innerHTML = `<h3>${ico('refresh')} ${esc(t('Repaso espaciado'))}</h3><p>${esc(rep.length ? t('Te tocan {0} repaso(s) hoy.', rep.length) : t('No te toca ningún repaso ahora.'))}</p>${rep.length ? `<button class="btn btn-primary btn-sm" type="button" data-rep="${rep[0]}">${esc(t('Empezar el primero'))}</button>` : ''}<p class="help">${esc(t('Intervalos de 1, 2, 4, 8 y 16 días según la caja.'))}</p>`;
  $('progTemas').innerHTML = `<h3>${ico('chart')} ${esc(t('Dominio estimado por tema'))}</h3>${TEMAS.map(x => barraTema(x.id, D[x.id].p, {A: '#6B4FA8', B: '#2F6E8C', C: '#A66A00'}[x.mod])).join('')}<p class="help">${esc(t('Probabilidad de dominio según tus respuestas (BKT); baja poco a poco si pasan días sin practicar (semivida de 14 días). Empieza en el 20 %.'))}</p>`;
  $('progLabs').innerHTML = `<h3>${ico('grid')} ${esc(t('Laboratorios'))}</h3><div class="fa-tw"><table><thead><tr><th>${esc(t('Laboratorio'))}</th><th>${esc(t('Fase'))}</th><th>${esc(t('Predicción'))}</th><th>${esc(t('Práctica'))}</th></tr></thead><tbody>
    ${MISIONES.map(m => { const Lb = S.labs[m.id]; return `<tr><td><button class="fa-link" type="button" data-lab="${m.id}">${esc(L(m.t))}</button></td><td>${Lb ? Math.min(4, Lb.fase + 1) + '/4' : '—'}</td><td>${Lb && Lb.pre ? (Lb.pre.ok ? '✓' : '✕') : '—'}</td><td>${Lb && Lb.post.length ? Lb.post.filter(x => x.ok).length + '/' + Lb.post.length : '—'}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('progExport').innerHTML = `<h3>${ico('download')} ${esc(t('Tu registro anónimo'))}</h3><p>${esc(t('Si participas en un estudio, puedes descargar tu registro y entregarlo a tu profesorado. Es voluntario: el seudónimo {0} es aleatorio, no lleva la hora exacta y no incluye tus textos salvo que lo marques.', S.pid))}</p>
    <label class="fa-chk"><input type="checkbox" id="expTextos"> ${esc(t('Incluir mis explicaciones escritas (texto libre)'))}</label>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnExport">${esc(t('Descargar mi registro (JSON)'))}</button><button class="btn btn-ghost" type="button" id="btnDicc">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnBorrar">${ico('trash')}${esc(t('Borrar mis datos'))}</button></div>
    <p class="help">${esc(t('Para publicar resultados con estos datos hacen falta la aprobación del OEP de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.'))}</p>`;
  $('btnExport').onclick = () => { const j = registroExport($('expTextos').checked); dl(`umh8715_${S.pid}.json`, JSON.stringify(j, null, 1), 'application/json'); };
  $('btnDicc').onclick = descargaDicc;
  $('btnBorrar').onclick = async () => { if (!confirm(t('¿Borrar todo tu progreso de este navegador? No se puede deshacer.'))) return; S = nuevoS(); await guardaYa(); go(0); toast(t('Datos borrados.')); };
}
function registroExport(conTextos) {
  const r0 = (S.log[0] || {ts: Date.now()}).ts, D = dom(), pp = prePost(S.labs);
  const ev = S.log.map(e => { const o = {t: Math.round((e.ts - r0) / 1000), v: e.v}; ['lab', 'pl', 'tema', 'ok', 'pre', 'ms', 'pistas', 'conf', 'conceptos', 'quitadas'].forEach(k => { if (e[k] !== undefined) o[k] = e[k]; }); return o; });
  if (conTextos) MISIONES.forEach(m => { const x = S.labs[m.id]; if (x && x.expl && x.expl.texto) ev.push({t: null, v: 'explicacion', lab: m.id, texto: x.expl.texto}); });
  const dominio = {}; Object.keys(D).forEach(k => dominio[k] = redondea(D[k].p, 3));
  return {esquema: ESQUEMA, version: 1, app: APP, pid: S.pid, demo: MODO_DEMO || undefined, dia: new Date().toISOString().slice(0, 10), idioma: LANG, eventos: ev, resumen: {pre: pp.pre, post: pp.post, g: pp.g, n_labs: pp.n, dominio}};
}
const descargaDicc = () => dl('umh8715_diccionario.csv', csvDe(['campo', 'tipo', 'descripcion'], DICCIONARIO), 'text/csv;charset=utf-8');

/* ══ PANEL DEL PROFESORADO ══ */
let AGR = null;
function pintaProf() {
  $('profTextos').innerHTML = `<h3>${ico('doc')} ${esc(t('Textos de los laboratorios (labs.json)'))}</h3><p>${esc(t('Todos los textos docentes están en un JSON con los tres idiomas. Descárgalo, corrígelo (sin cambiar las claves ni los huecos {0}, {1}…) y vuelve a cargarlo: la app lo valida y lo guarda en este navegador.'))}</p>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnLabsDl">${ico('download')}${esc(t('Descargar labs.json'))}</button><label class="btn btn-ghost" for="labsUp">${ico('upload')}${esc(t('Cargar un labs.json corregido'))}</label><input type="file" id="labsUp" accept=".json,application/json" hidden><button class="btn btn-ghost" type="button" id="btnLabsReset">${esc(t('Volver a los textos originales'))}</button></div><p class="help" id="labsEst">${esc(LABS_PROPIO ? t('Estás usando textos cargados por el profesorado en este navegador.') : t('Estás usando los textos originales de la app.'))}</p>`;
  $('btnLabsDl').onclick = () => dl('labs.json', JSON.stringify(LABS, null, 1), 'application/json');
  $('labsUp').onchange = async e => { const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch { return ($('labsEst').textContent = t('El fichero no es un JSON válido.')); }
    const err = validaLabs(j); if (err.length) { $('labsEst').innerHTML = esc(t('No se ha cargado: {0} problema(s).', err.length)) + '<br><code>' + esc(err.slice(0, 8).join(' · ')) + '</code>'; return; }
    await kv('readwrite', s => s.put(j, 'labs_custom')); aplicaLabs(j); toast(t('Textos cargados y validados.')); pintaProf(); };
  $('btnLabsReset').onclick = async () => { await kv('readwrite', s => s.delete('labs_custom')); location.reload(); };
  const A = AGR;
  $('profRegistros').innerHTML = `<h3>${ico('chart')} ${esc(t('Registros del alumnado'))}</h3><p>${esc(t('Carga los ficheros JSON que el alumnado te haya entregado voluntariamente. Se analizan aquí mismo; no se envían a ningún sitio.'))}</p>
    <div class="actions"><label class="btn btn-primary" for="regUp">${ico('upload')}${esc(t('Cargar registros (JSON)'))}</label><input type="file" id="regUp" accept=".json,application/json" multiple hidden><button class="btn btn-ghost" type="button" id="btnDicc2">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnPy">${esc(t('Script de análisis (Python)'))}</button></div>
    ${A ? `<div class="fa-read"><div><small>${esc(t('Registros válidos'))}</small><b>${A.n}</b></div><div><small>${esc(t('Pre medio'))}</small><b>${A.pre ?? '—'} %</b></div><div><small>${esc(t('Post medio'))}</small><b>${A.post ?? '—'} %</b></div><div><small>${esc(t('Ganancia media (n)'))}</small><b>${A.g ?? '—'} (${A.nG})</b></div></div>${A.descartados ? `<p class="aviso">${esc(t('{0} fichero(s) descartados por no tener el formato del registro.', A.descartados))}</p>` : ''}
      <h4>${esc(t('Propuestas de mejora (las decide el profesorado)'))}</h4><ul>${A.propuestas.map(p => `<li>${esc(t({dificil: 'Revisar «{0}»: solo acierta el {1} %; puede ser confuso o necesitar más práctica.', facil: '«{0}» lo acierta el {1} %: quizá conviene subir la dificultad.', discrimina: '«{0}» discrimina poco (r = {1}): revisa si mide lo mismo que el resto.', tema: 'El tema {0} tiene un dominio medio del {1} %: refuérzalo en clase.'}[p.tipo], p.k, p.tipo === 'discrimina' ? fmtN(p.v) : pct(p.v)))}</li>`).join('') || `<li>${esc(t('Sin propuestas con los datos actuales (hacen falta al menos 3–5 estudiantes por reto).'))}</li>`}</ul>
      <div class="fa-tw"><table><thead><tr><th>${esc(t('Reto'))}</th><th>n</th><th>${esc(t('Intentos'))}</th><th>${esc(t('Dificultad (p)'))}</th><th>${esc(t('Discriminación (r)'))}</th></tr></thead><tbody>${Object.entries(A.items).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.n}</td><td>${x.intentos}</td><td>${x.p ?? '—'}</td><td>${x.disc ?? '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="actions"><button class="btn btn-ghost" type="button" id="btnAgrCsv">${esc(t('Descargar la tabla (CSV)'))}</button></div>` : ''}
    <p class="help">${esc(t('La app produce el conjunto de datos y el análisis descriptivo; no produce por sí sola evidencia publicable. Para publicar: aprobación del OEP de la UMH, consentimiento informado, RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.'))}</p>`;
  $('regUp').onchange = async e => { const out = []; for (const f of e.target.files) { try { out.push(JSON.parse(await f.text())); } catch { out.push(null); } } AGR = agrega(out); pintaProf(); };
  $('btnDicc2').onclick = descargaDicc;
  $('btnPy').onclick = () => dl('umh8715_analisis.py', SCRIPT_PY, 'text/x-python');
  if ($('btnAgrCsv')) $('btnAgrCsv').onclick = () => dl('umh8715_retos.csv', csvDe(['reto', 'n', 'intentos', 'p', 'r'], Object.entries(AGR.items).map(([k, x]) => [k, x.n, x.intentos, x.p, x.disc])), 'text/csv;charset=utf-8');
}
$('btnProf').onclick = () => go(HPROF);
const SCRIPT_PY = `#!/usr/bin/env python3
"""umh8715: análisis descriptivo de los registros anónimos (solo biblioteca estándar).
Uso:  python3 umh8715_analisis.py carpeta_con_los_json  [salida.csv]
Calcula, por estudiante, el acierto en predicciones (pre) y práctica (post) y la ganancia de Hake;
por reto, la dificultad (p) y la discriminación (correlación ítem-resto). Es descriptivo: para publicar
hacen falta aprobación ética (OEP de la UMH), consentimiento informado y, idealmente, prerregistro (OSF)."""
import json, sys, pathlib, csv, statistics as st
def pearson(x, y):
    if len(x) < 3: return None
    mx, my = st.mean(x), st.mean(y); sxy = sum((a-mx)*(b-my) for a, b in zip(x, y)); sx = sum((a-mx)**2 for a in x); sy = sum((b-my)**2 for b in y)
    return round(sxy/(sx*sy)**0.5, 2) if sx and sy else None
regs = []
for f in sorted(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').glob('*.json')):
    try:
        j = json.loads(f.read_text(encoding='utf-8'))
        if j.get('esquema') == 'umh8715-registro' and not j.get('demo'): regs.append(j)
    except Exception as e: print('descartado', f.name, e)
print('registros válidos:', len(regs))
res = [r.get('resumen', {}) for r in regs]
for k in ('pre', 'post', 'g'):
    v = [x[k] for x in res if isinstance(x.get(k), (int, float))]
    if v: print(f'{k}: media {st.mean(v):.2f}  DE {st.pstdev(v):.2f}  n {len(v)}')
est = []
for r in regs:
    m = {}
    for e in r['eventos']:
        if e.get('v') == 'respuesta': m.setdefault(e['lab'] + '.' + e['pl'], []).append(1 if e.get('ok') else 0)
    est.append(m)
claves = sorted({k for m in est for k in m}); filas = []
for k in claves:
    con = [m for m in est if k in m]; it = [st.mean(m[k]) for m in con]
    resto = [st.mean([v for kk, vv in m.items() if kk != k for v in vv]) if len(m) > 1 else None for m in con]
    par = [(a, b) for a, b in zip(it, resto) if b is not None]
    filas.append([k, len(con), round(st.mean(it), 2), pearson([a for a, _ in par], [b for _, b in par])])
out = sys.argv[2] if len(sys.argv) > 2 else 'umh8715_retos.csv'
with open(out, 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh, delimiter=';'); w.writerow(['reto', 'n', 'p', 'r']); w.writerows(filas)
print('tabla por reto en', out)
`;

/* ══ EJEMPLO (sin clave): un estudiante ficticio con progreso, para ver la ruta y el progreso en marcha ══ */
function estadoDemo() {
  const D = nuevoS(); D.pid = 'demo'; const ahora = Date.now(), dia = 864e5; let ts = ahora - 6 * dia;
  const plan = {mercado: [false, true, true, false, true, true], swot: [true, true, false, true, true], mkt: [false, true, true, true, false, true], flujo: [true, true, true, false, true], riesgo: [false, true, true, true, false], pitch: [true, true, true, true, true, true]};
  Object.entries(plan).forEach(([id, rs]) => {
    const pre = nuevoReto(id, 'pre', hashStr('demo|' + id)), Lb = D.labs[id] = {fase: 3, pre: {resp: null, ok: rs[0], conf: 2, ts}, preResp: null, preConf: 2, exp: 4, expl: {texto: '…', conceptos: []}, cur: null, post: [], sim: {}, ultimaPl: null};
    D.hist.push({tema: pre.tema, ok: rs[0], G: adivina(pre), ts}); D.log.push({ts, v: 'respuesta', lab: id, pl: 'pre', tema: pre.tema, ok: rs[0], pre: true});
    rs.slice(1).forEach((ok, i) => { ts += 3 * 3600e3; const pl = PLANTILLAS[id][i % PLANTILLAS[id].length], r = nuevoReto(id, pl, hashStr('demo|' + id + i)); D.hist.push({tema: r.tema, ok, G: adivina(r), ts}); Lb.post.push({pl, ok, ts}); D.cajas[id + '.' + pl] = {caja: cajaNueva(D.cajas[id + '.' + pl]?.caja, ok), ts}; D.log.push({ts, v: 'respuesta', lab: id, pl, tema: r.tema, ok, pre: false}); });
  });
  D.labs.flujo = {fase: 1, pre: {resp: 0, ok: true, conf: 3, ts}, preResp: 0, preConf: 3, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null};
  return D;
}
async function entraDemo() { if (!MODO_DEMO) await guardaYa(); MODO_DEMO = true; S = estadoDemo(); $('demoBar').hidden = false; go(1); toast(t('Ejemplo de demostración, sin usar la IA')); }
async function saleDemo() { MODO_DEMO = false; S = {...nuevoS(), ...((await cargaEstado('main')) || {})}; $('demoBar').hidden = true; go(0); }
$('btnEjemplo').onclick = entraDemo; $('btnSalirDemo').onclick = saleDemo;

/* ══ textos del profesorado guardados en este navegador ══ */
let LABS_PROPIO = false;
function aplicaLabs(j) { Object.keys(LABS).forEach(k => { LABS[k] = j[k]; }); LABS_PROPIO = true; }
function pintaRefs() { $('refs').innerHTML = REFS.map(r => `<li>${esc(r.txt)}${r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>` : ''}</li>`).join(''); }

/* barra inferior: en los laboratorios, «siguiente» vuelve a la ruta */
$('navNext').onclick = () => { if (step === HPROF) return go(0); if (esHub(step)) return go(1); go(step === STEPS.length - 1 ? 0 : step + 1); };

/* ── arranque: inglés por defecto (decisión del proyecto), salvo que la persona haya elegido otro idioma o venga ?lang= ── */
(async () => {
  try { if (!localStorage.getItem(APP + '_lang')) localStorage.setItem(APP + '_lang', 'en'); } catch {}
  try { const j = await kv('readonly', s => s.get('labs_custom')); if (j && !validaLabs(j).length) aplicaLabs(j); } catch {}
  const p = await cargaEstado('main'); if (p && p.v === 1) S = {...nuevoS(), ...p};
  iniciaUI(); pintaRefs(); window.addEventListener('langchange', pintaRefs);
  const q = new URLSearchParams(location.search).get('lab'); const i = MISIONES.findIndex(m => m.id === q);
  go(i >= 0 ? H0 + i : 0);
})();
