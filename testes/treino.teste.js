// confere as lições do treino: posição válida, tarefa possível, demonstrações legais
const R = require('../regras.js');
const T = require('../treino.js');
let falhas = 0;
const falha = (i, m) => { falhas++; console.log('FALHA lição ' + (i + 1) + ': ' + m); };
T.LICOES.forEach((L, i) => {
  const e = T.montar(L);
  // ninho único
  const ks = [...e.cel.keys()];
  if (ks.length) {
    const visto = new Set([ks[0]]), fila = [ks[0]];
    while (fila.length) { const a = fila.pop(); for (const d of R.VIZ) if (e.cel.has(a + d) && !visto.has(a + d)) { visto.add(a + d); fila.push(a + d); } }
    if (visto.size !== ks.length) falha(i, 'ninho partido');
  }
  if (e.fim !== null) falha(i, 'já começa terminada');
  const acoes = R.acoes(e);
  // demonstrações: cada passo tem que ser uma jogada válida
  for (const d of L.demo || []) {
    if (d.so) { const cam = R.caminho(e, T.KK(d.de), T.KK(d.para), 0); if (cam.length < 2 || cam[cam.length - 1] !== T.KK(d.para)) falha(i, 'caminho da demo'); continue; }
    if (!acoes.some(a => a.tipo === 'mover' && a.de === T.KK(d.de) && a.para === T.KK(d.para) && a.leva === undefined && !a.troca && a.ctrl === undefined && a.de2 === undefined)) falha(i, 'demo ilegal ' + d.de + '->' + d.para);
  }
  for (const r of L.rastro || []) {
    if (!acoes.some(a => a.tipo === 'mover' && a.de === T.KK(r.de) && a.para === T.KK(r.para))) falha(i, 'rastro ilegal ' + r.de + '->' + r.para);
    if (r.tipo === 'chao') { const cam = R.caminho(e, T.KK(r.de), T.KK(r.para), r.passos || 0); if (cam.length < 2 || cam[cam.length - 1] !== T.KK(r.para) || (r.passos && cam.length !== r.passos + 1)) falha(i, 'caminho do rastro'); }
  }
  // casas vermelhas: nenhuma jogada termina nelas (menos a regra de colocar)
  for (const n of L.nao || []) {
    const k = T.KK(n);
    if (acoes.some(a => a.para === k || a.poe === k)) falha(i, 'casa vermelha alcançável ' + n);
  }
  if (L.livre) { if (!acoes.some(a => a.tipo === 'mover')) falha(i, 'nada para mover'); return; }
  if (!L.ok) return;
  let boas = 0, ruins = 0;
  for (const a of acoes) {
    const x = R.clonar(e); R.aplicar(x, a);
    if (L.ok(x, a) === true) boas++; else ruins++;
  }
  if (!boas) falha(i, 'tarefa impossível');
  for (const n of L.alvo || []) {
    const k = T.KK(n);
    if (!acoes.some(a => (a.para === k || a.poe === k) && (() => { const x = R.clonar(e); R.aplicar(x, a); return L.ok(x, a) === true; })())) falha(i, 'casa dourada sem jogada certa ' + n);
  }
  console.log(String(i + 1).padStart(2) + ' ' + L.titulo.padEnd(40) + ' certas ' + boas + ', erradas ' + ruins);
});
console.log(falhas ? falhas + ' falha(s)' : 'Treino OK: ' + T.LICOES.length + ' lições');
process.exit(falhas ? 1 : 0);
