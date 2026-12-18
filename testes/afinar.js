// node testes/afinar.js rodadas  -> o bot joga contra si mesmo e ajusta os pesos (SPSA)
// Em cada rodada: duas versões (pesos + e -) jogam um par de partidas; os pesos andam para o lado que venceu.
const fs = require('fs'), R = require('../regras.js'), IA = require('../ia.js');
const rodadas = Number(process.argv[2] || 200), saida = __dirname + '/pesos.json';
IA.NIVEIS.treino = { prof: 2, profN: 1, ruido: 0, tempo: 1e9 };

// lista plana dos pesos (caminho dentro de IA.P)
const caminhos = [];
for (const [k, v] of Object.entries(IA.P)) {
  if (typeof v === 'number') caminhos.push([k]);
  else for (const j of Object.keys(v)) if (!(k === 'perigo' && (j === '0' || j === '6'))) caminhos.push([k, j]);
}
const ler = () => caminhos.map(c => c.length === 1 ? IA.P[c[0]] : IA.P[c[0]][c[1]]);
const por = x => caminhos.forEach((c, i) => { if (c.length === 1) IA.P[c[0]] = x[i]; else IA.P[c[0]][c[1]] = x[i]; });
let theta = ler();
if (fs.existsSync(saida)) theta = JSON.parse(fs.readFileSync(saida, 'utf8')).theta;

// partida com abertura sorteada; devolve +1 se o lado A ganhou, -1 se perdeu, 0 empate
async function partida(pa, pb, aComeca, semente) {
  const e = R.novoEstado(), vistas = new Map();
  let rnd = semente;
  const sorte = n => { rnd = (rnd * 1103515245 + 12345) & 0x7fffffff; return rnd % n; };
  for (let n = 0; n < 160 && e.fim === null; n++) {
    let a;
    if (n < 4) { const l = R.acoesOrdenadas(e); a = l[sorte(l.length)]; }
    else { por((e.vez === 0) === aComeca ? pa : pb); a = await IA.escolher(R.clonar(e), 'treino', vistas); }
    R.aplicar(e, a);
    const s = R.assinatura(e), v = (vistas.get(s) || 0) + 1;
    vistas.set(s, v);
    if (v >= 3) return 0;
  }
  if (e.fim === null || e.fim === R.EMPATE) return 0;
  return (e.fim === 0) === aComeca ? 1 : -1;
}

(async () => {
  const escala = theta.map(v => Math.max(0.3, Math.abs(v) * 0.15));
  let soma = 0;
  for (let k = 1; k <= rodadas; k++) {
    const ck = 1 / Math.pow(k, 0.1), ak = 0.6 / Math.pow(k + 20, 0.6);
    const delta = theta.map(() => (Math.random() < 0.5 ? -1 : 1));
    const mais = theta.map((v, i) => v + ck * escala[i] * delta[i]);
    const menos = theta.map((v, i) => v - ck * escala[i] * delta[i]);
    const sem = (Math.random() * 1e9) | 0;
    const r = await partida(mais, menos, true, sem) + await partida(mais, menos, false, sem);
    soma += r;
    if (r) theta = theta.map((v, i) => v + ak * r * escala[i] * delta[i] / ck);
    if (k % 10 === 0) {
      fs.writeFileSync(saida, JSON.stringify({ rodada: k, caminhos, theta }, null, 1));
      console.log('rodada', k, 'saldo', soma);
    }
  }
  por(theta);
  console.log(JSON.stringify(IA.P));
})();
