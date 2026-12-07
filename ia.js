// Hexastra - computador (busca com poda e limite de tempo)
(function (raiz) {
  'use strict';
  const R = (typeof module !== 'undefined' && module.exports) ? require('./regras.js') : raiz.Regras;
  const VIZ = R.VIZ;
  const VIT = 100000;
  const PERIGO = [0, 2, 6, 14, 30, 70, 0];
  const LIVRE = { S: 2, F: 5, G: 4, E: 3.5, C: 4, J: 4, R: 4, M: 4.5, L: 3.5, B: 3, T: 4, A: 4, Y: 3.5, Q: 4.5 };
  // prof: 2 lados (duelo e duplas) | profN: todos contra todos (sem poda, então mais raso)
  const NIVEIS = {
    // para crianças e quem está começando: olha só 1 jogada e erra bastante de propósito
    iniciante: { prof: 1, profN: 1, ruido: 30, tempo: 300 },
    facil: { prof: 2, profN: 1, ruido: 9, tempo: 600 },
    normal: { prof: 3, profN: 2, ruido: 2, tempo: 1500 },
    dificil: { prof: 5, profN: 3, ruido: 0.5, tempo: 2500 },
    // o mais forte possível: busca funda, sem erro de propósito e mais tempo para pensar
    impossivel: { prof: 9, profN: 4, ruido: 0, tempo: 6000 },
    // vai direto na sua Rainha: valoriza muito cercar a do rival
    agressivo: { prof: 4, profN: 2, ruido: 1, tempo: 1800, ataque: 2.2 }
  };

  const agora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const pausa = () => new Promise(r => setTimeout(r, 0));
  let prazo = 0, estourou = false, nos = 0, geracao = 0, quemPensa = -1, ataque = 1;

  function distancia(a, b) {
    const A = R.deChave(a), B = R.deChave(b);
    const dq = A[0] - B[0], dr = A[1] - B[1];
    return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
  }

  // Peça guardada na mão vale conforme o bicho: Formiga guardada é ameaça (não se joga cedo), Aranha vale pouco
  const MAO = { F: 3.5, G: 2, E: 1, C: 2.5, J: 1.5, R: 1.5, M: 1.5, L: 1.5, B: 1.5, T: 1.5, A: 1.5, Y: 1.5, Q: 1.5 };
  // bichos que só andam deslizando no chão: sem saída livre ficam presos
  const RASTEJA = { S: true, F: true, E: true, Y: true };
  const P = { mao: MAO, preso: 0.5, solLivre: 2.5 };

  // consegue deslizar para algum vizinho vazio?
  function temSaida(e, k) {
    const oc = x => e.cel.has(x);
    for (let i = 0; i < 6; i++) { const n = k + VIZ[i]; if (!oc(n) && R.desliza(k, n, oc)) return true; }
    return false;
  }

  // Força de cada lado: segurança dos Sóis, peças livres e proximidade do Sol rival
  function forcas(e) {
    const art = R.articulacoes(e), f = new Array(e.n).fill(0), sois = [];
    for (let c = 0; c < e.n; c++) {
      if (!e.vivo[c]) continue;
      for (const ks of e.sois[c]) {
        sois.push(ks, c);
        let viz = 0;
        for (let i = 0; i < 6; i++) if (e.cel.has(ks + VIZ[i])) viz++;
        f[c] -= PERIGO[viz] * (c === quemPensa ? 1 : ataque);
        const presa = art.has(ks) || R.topo(e, ks).t !== 'S' || !temSaida(e, ks);
        if (viz >= 4 || presa) f[c] -= 3 + viz * 1.5;
        if (!presa) f[c] += P.solLivre;
      }
      const mao = e.mao[c];
      for (const t of R.ORDEM) if (t !== 'S') f[c] += P.mao[t] * mao[t];
    }
    e.cel.forEach((pilha, k) => {
      const p = pilha[pilha.length - 1], c = R.dono(e, p);
      if (c === R.NEUTRO || p.t === 'S') return;
      if (R.motivoPreso(e, k, art) || (RASTEJA[p.t] && pilha.length === 1 && !temSaida(e, k))) { f[c] += P.preso; return; }
      f[c] += LIVRE[p.t];
      let perto = 9;
      for (let i = 0; i < sois.length; i += 2) if (sois[i + 1] !== c) { const d = distancia(k, sois[i]); if (d < perto) perto = d; }
      f[c] += Math.max(0, 4 - perto) * 0.7;
    });
    return f;
  }

  function avaliar(e, eu) {
    const f = forcas(e);
    return f[eu] - f[1 - eu];
  }

  // 3 ou 4 lados: cada um quer estar melhor que a média dos outros
  function utilidades(e) {
    const u = new Array(e.n).fill(0);
    if (e.fim !== null) {
      if (e.fim !== R.EMPATE) for (let c = 0; c < e.n; c++) u[c] = e.fim === c ? VIT : -VIT;
      return u;
    }
    const f = forcas(e);
    let vivos = 0, soma = 0;
    for (let c = 0; c < e.n; c++) if (e.vivo[c]) { vivos++; soma += f[c]; }
    for (let c = 0; c < e.n; c++) u[c] = e.vivo[c] ? f[c] - (soma - f[c]) / (vivos - 1) + (e.n - vivos) * 120 : -VIT;
    return u;
  }

  const encostado = (a, b) => { const d = b - a; for (let i = 0; i < 6; i++) if (VIZ[i] === d) return true; return false; };

  function ordenar(e, lista) {
    const meus = e.sois[e.vez], rivais = [];
    for (let c = 0; c < e.n; c++) if (c !== e.vez && e.vivo[c]) for (const k of e.sois[c]) rivais.push(k);
    const toca = (k, sois) => { for (const s of sois) if (encostado(k, s)) return true; return false; };
    for (const a of lista) {
      let n = 0;
      if (a.tipo !== 'passar') {
        if (toca(a.para, rivais)) n += 50;
        if (toca(a.para, meus)) n -= 15;
        if (a.tipo === 'mover') {
          if (toca(a.de, meus)) n += 20;
          if (meus.indexOf(a.de) >= 0) n += 5;
        }
      }
      a.n = n;
    }
    lista.sort((x, y) => y.n - x.n);
  }

  function busca(e, prof, alfa, beta) {
    if (estourou) return 0;
    if ((++nos & 255) === 0 && agora() > prazo) { estourou = true; return 0; }
    if (e.fim !== null) return e.fim === R.EMPATE ? 0 : (e.fim === e.vez ? 1 : -1) * (VIT + prof);
    if (prof <= 0) return avaliar(e, e.vez);
    const lista = R.acoes(e);
    ordenar(e, lista);
    let melhor = -Infinity;
    for (const a of lista) {
      const u = R.aplicar(e, a);
      const v = -busca(e, prof - 1, -beta, -alfa);
      R.desfazer(e, u);
      if (estourou) break;
      if (v > melhor) {
        melhor = v;
        if (v > alfa) { alfa = v; if (alfa >= beta) break; }
      }
    }
    return melhor;
  }

  // 3 ou 4 lados: quem joga escolhe o que é melhor para si mesmo
  function buscaN(e, prof) {
    if (estourou) return null;
    if ((++nos & 255) === 0 && agora() > prazo) { estourou = true; return null; }
    if (e.fim !== null || prof <= 0) return utilidades(e);
    const lista = R.acoes(e), c = e.vez;
    ordenar(e, lista);
    let melhor = null;
    for (const a of lista) {
      const u = R.aplicar(e, a);
      const v = buscaN(e, prof - 1);
      R.desfazer(e, u);
      if (estourou) return null;
      if (!melhor || v[c] > melhor[c]) melhor = v;
    }
    return melhor;
  }

  // Recebe uma CÓPIA do estado (a busca mexe nele) e devolve a ação escolhida
  async function escolher(e, nivel, vistas) {
    const cfg = NIVEIS[nivel] || NIVEIS.normal;
    const minha = ++geracao, eu = e.vez, multi = e.n > 2;
    quemPensa = eu; ataque = cfg.ataque || 1;
    const lista = R.acoes(e);
    if (lista.length <= 1) return lista[0] || null;
    ordenar(e, lista);
    prazo = agora() + cfg.tempo; estourou = false; nos = 0;
    let escolhida = lista[0], fatia = agora();
    const profMax = multi ? cfg.profN : cfg.prof;
    for (let prof = 1; prof <= profMax && !estourou; prof++) {
      const margem = prof === profMax ? cfg.ruido : 0;
      const notas = new Map();
      let alfa = -Infinity, melhorA = null, melhorV = -Infinity;
      for (const a of lista) {
        const u = R.aplicar(e, a);
        // posição repetida: 3ª vez é empate, antes disso perde pontos
        const rep = vistas ? (vistas.get(R.assinatura(e)) || 0) : 0;
        let v = 0;
        if (rep < 2) {
          if (multi) { const vet = buscaN(e, prof - 1); v = vet ? vet[eu] : 0; }
          else v = -busca(e, prof - 1, -Infinity, -(alfa - margem));
          v -= rep * 8;
        }
        R.desfazer(e, u);
        if (estourou) break;
        notas.set(a, v);
        if (v > alfa) alfa = v;
        const vr = v + Math.random() * margem;
        if (vr > melhorV) { melhorV = vr; melhorA = a; }
        if (agora() - fatia > 14) {
          await pausa();
          // outra busca começou (nova partida): esta é descartada
          if (minha !== geracao) return null;
          fatia = agora();
        }
      }
      if (melhorA) escolhida = melhorA;
      if (alfa >= VIT) break;
      lista.sort((x, y) => (notas.has(y) ? notas.get(y) : -Infinity) - (notas.has(x) ? notas.get(x) : -Infinity));
    }
    return escolhida;
  }

  // ---------- análise do lance (só 2 lados) ----------
  const mesma = (a, b) => {
    for (const x in a) if (x !== 'n' && JSON.stringify(a[x]) !== JSON.stringify(b[x])) return false;
    for (const x in b) if (x !== 'n' && !(x in a)) return false;
    return true;
  };
  // nota -> chance de vencer (0 a 1)
  const chance = v => (v >= VIT ? 1 : v <= -VIT ? 0 : 1 / (1 + Math.exp(-v / 18)));
  const vizSol = (e, c) => { let m = 0; for (const ks of e.sois[c]) { let n = 0; for (let i = 0; i < 6; i++) if (e.cel.has(ks + VIZ[i])) n++; if (n > m) m = n; } return m; };
  // peças de um lado que não conseguem se mexer
  function presas(e, c) {
    const art = R.articulacoes(e), s = new Set();
    e.cel.forEach((pilha, k) => { const p = pilha[pilha.length - 1]; if (R.dono(e, p) === c && !R.movimentos(e, k, art).length) s.add(p.id); });
    return s;
  }
  // o rival vence já na próxima jogada?
  function venceJa(e) {
    const c = e.vez;
    for (const a of R.acoes(e)) { const u = R.aplicar(e, a); const v = e.fim === c; R.desfazer(e, u); if (v) return a; }
    return null;
  }
  function retrato(e, eu) {
    return { meu: vizSol(e, eu), dele: vizSol(e, 1 - eu), presoMeu: presas(e, eu), presoDele: presas(e, 1 - eu), fim: e.fim };
  }

  // Compara a jogada feita com a melhor. e = posição ANTES da jogada (cópia).
  async function analisar(e, feita, tempo) {
    if (e.n !== 2) return null;
    const eu = e.vez, lista = R.acoes(e);
    const ia = lista.findIndex(a => mesma(a, feita));
    if (ia < 0) return null;
    const jogada = lista[ia];
    if (lista.length === 1) return { classe: 'unica', perda: 0 };
    ordenar(e, lista);
    lista.splice(lista.indexOf(jogada), 1); lista.unshift(jogada);
    const minha = ++geracao;
    quemPensa = -1; ataque = 1;
    prazo = agora() + (tempo || 2500); estourou = false; nos = 0;
    let fatia = agora(), res = null;
    for (let prof = 1; prof <= 8 && !estourou; prof++) {
      const notas = new Map();
      let v1 = -Infinity, v2 = -Infinity, melhor = null;
      for (const a of lista) {
        const u = R.aplicar(e, a);
        // a feita é medida inteira; as outras só precisam bater as 2 melhores
        const v = a === jogada ? -busca(e, prof - 1, -Infinity, Infinity) : -busca(e, prof - 1, -Infinity, -v2);
        R.desfazer(e, u);
        if (estourou) break;
        notas.set(a, v);
        if (v > v1) { v2 = v1; v1 = v; melhor = a; } else if (v > v2) v2 = v;
        if (agora() - fatia > 14) { await pausa(); if (minha !== geracao) return null; fatia = agora(); }
      }
      if (estourou && prof > 1) break;
      res = { prof, melhor, v1, v2, vj: notas.get(jogada) };
      if (v1 >= VIT || v1 <= -VIT) break;
      const resto = lista.slice(1).sort((x, y) => (notas.has(y) ? notas.get(y) : -Infinity) - (notas.has(x) ? notas.get(x) : -Infinity));
      lista.length = 1; lista.push(...resto);
    }
    if (!res) return null;
    const { melhor, v1, v2, vj } = res;
    const perda = Math.max(0, chance(v1) - chance(vj)), folga = chance(v1) - chance(v2), ehMelhor = mesma(melhor, jogada) || vj >= v1 - 0.01;
    let classe;
    if (ehMelhor) {
      // única boa jogada, que não era óbvia, numa posição que não estava ganha
      if (folga >= 0.2 && res.prof >= 3 && chance(v1) < 0.97 && vj < VIT) classe = 'brilhante';
      else if (folga >= 0.1 && vj < VIT) classe = 'otima';
      else classe = 'melhor';
    } else if (v1 >= VIT && vj < VIT) classe = perda > 0.3 ? 'capivarada' : 'erro';
    else if (vj <= -VIT && v1 > -VIT) classe = 'capivarada';
    else classe = perda <= 0.03 ? 'excelente' : perda <= 0.07 ? 'boa' : perda <= 0.14 ? 'imprecisao' : perda <= 0.28 ? 'erro' : 'capivarada';

    // o porquê: compara antes, depois da feita e depois da melhor
    const antes = retrato(e, eu);
    let u = R.aplicar(e, jogada);
    const depois = retrato(e, eu), ameaca = e.fim === null ? venceJa(e) : null;
    R.desfazer(e, u);
    u = R.aplicar(e, melhor);
    const ideal = retrato(e, eu);
    R.desfazer(e, u);
    const novas = (a, b) => { let n = 0; for (const id of b) if (!a.has(id)) n++; return n; };
    const motivo = {
      vitoriaJa: ideal.fim === eu && depois.fim !== eu,
      perdeJa: !!ameaca,
      ganhava: v1 >= VIT && vj < VIT,
      perdido: vj <= -VIT && v1 > -VIT,
      ganha: vj >= VIT,
      semSaida: v1 <= -VIT,
      lances: vj >= VIT ? Math.ceil((VIT + res.prof - vj) / 2) : 0,
      meuAntes: antes.meu, meuDepois: depois.meu, meuIdeal: ideal.meu,
      deleAntes: antes.dele, deleDepois: depois.dele, deleIdeal: ideal.dele,
      travouDele: novas(antes.presoDele, depois.presoDele), soltouDele: novas(depois.presoDele, antes.presoDele),
      travouMeu: novas(antes.presoMeu, depois.presoMeu), idealTrava: novas(antes.presoDele, ideal.presoDele),
      pecaPresa: jogada.tipo === 'por' ? depois.presoMeu.size > antes.presoMeu.size : false
    };
    return { classe, perda, chance: chance(vj), prof: res.prof, melhor, ehMelhor, motivo };
  }

  const api = { escolher, analisar, avaliar, utilidades, NIVEIS, P, estat: () => ({ nos, estourou }) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.IA = api;
})(typeof window !== 'undefined' ? window : globalThis);
