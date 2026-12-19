// node testes/afinar.js rodadas [profundidade] [processos]
// O bot joga contra si mesmo e ajusta os pesos (SPSA). Em cada rodada, vários pares de versões
// (pesos + e -) jogam ao mesmo tempo, um par por núcleo; os pesos andam para o lado que venceu.
// Salva o andamento em testes/pesos.json (rodar de novo continua de onde parou).
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), R = require('../regras.js'), IA = require('../ia.js');

const caminhos = [];
for (const [k, v] of Object.entries(IA.P)) {
  if (typeof v === 'number') caminhos.push([k]);
  else for (const j of Object.keys(v)) if (!(k === 'perigo' && (j === '0' || j === '6'))) caminhos.push([k, j]);
}
const ler = () => caminhos.map(c => c.length === 1 ? IA.P[c[0]] : IA.P[c[0]][c[1]]);
const por = x => caminhos.forEach((c, i) => { if (c.length === 1) IA.P[c[0]] = x[i]; else IA.P[c[0]][c[1]] = x[i]; });

// partida com abertura sorteada; +1 se A ganhou, -1 se perdeu, 0 empate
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

if (!isMainThread) {
  IA.NIVEIS.treino = { prof: workerData.prof, profN: 1, ruido: 0, tempo: 1e9 };
  parentPort.on('message', async ({ id, mais, menos, sem }) => {
    const r = await partida(mais, menos, true, sem) + await partida(mais, menos, false, sem);
    parentPort.postMessage({ id, r });
  });
} else {
  const rodadas = Number(process.argv[2] || 200), prof = Number(process.argv[3] || 3);
  const nProc = Number(process.argv[4] || 7), saida = __dirname + '/pesos.json';
  let theta = ler(), k0 = 0;
  if (fs.existsSync(saida)) { const j = JSON.parse(fs.readFileSync(saida, 'utf8')); theta = j.theta; k0 = j.rodada; }
  const escala = ler().map(v => Math.max(0.3, Math.abs(v) * 0.15));
  const pool = [...Array(nProc)].map(() => new Worker(__filename, { workerData: { prof } }));
  let seq = 0;
  const pede = (w, msg) => new Promise(res => {
    const id = ++seq, f = m => { if (m.id === id) { w.off('message', f); res(m.r); } };
    w.on('message', f); w.postMessage(Object.assign({ id }, msg));
  });
  (async () => {
    let soma = 0;
    for (let k = k0 + 1; k <= k0 + rodadas; k++) {
      const ck = 1 / Math.pow(k, 0.1), ak = 0.5 / Math.pow(k + 20, 0.6);
      const deltas = pool.map(() => theta.map(() => (Math.random() < 0.5 ? -1 : 1)));
      const rs = await Promise.all(pool.map((w, p) => pede(w, {
        mais: theta.map((v, i) => v + ck * escala[i] * deltas[p][i]),
        menos: theta.map((v, i) => v - ck * escala[i] * deltas[p][i]),
        sem: (Math.random() * 1e9) | 0
      })));
      const g = theta.map((_, i) => rs.reduce((t, r, p) => t + r * deltas[p][i], 0) / nProc);
      theta = theta.map((v, i) => v + ak * escala[i] * g[i] / ck);
      soma += rs.reduce((a, b) => a + b, 0);
      fs.writeFileSync(saida, JSON.stringify({ rodada: k, prof, caminhos, theta }, null, 1));
      if (k % 5 === 0) console.log(new Date().toLocaleTimeString(), 'rodada', k, 'saldo', soma);
    }
    pool.forEach(w => w.terminate());
    por(theta);
    console.log(JSON.stringify(IA.P));
  })();
}
