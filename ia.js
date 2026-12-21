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
    // Lenda: mesma ideia, mas lembra posições já calculadas e pensa bem mais longe
    lenda: { prof: 30, profN: 5, ruido: 0, tempo: 8000, forte: true, lmr: false },
    agressivo: { prof: 4, profN: 2, ruido: 1, tempo: 1800, ataque: 2.2 }
  };

  const agora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const pausa = () => new Promise(r => setTimeout(r, 0));
  let prazo = 0, estourou = false, nos = 0, profFeita = 0, geracao = 0, quemPensa = -1, ataque = 1, lmr = true;

  function distancia(a, b) {
    const A = R.deChave(a), B = R.deChave(b);
    const dq = A[0] - B[0], dr = A[1] - B[1];
    return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
  }

  let W = null;

  // Peça guardada na mão vale conforme o bicho: Formiga guardada é ameaça (não se joga cedo), Aranha vale pouco
  const MAO = { F: 3.5, G: 2, E: 1, C: 2.5, J: 1.5, R: 1.5, M: 1.5, L: 1.5, B: 1.5, T: 1.5, A: 1.5, Y: 1.5, Q: 1.5 };
  // bichos que só andam deslizando no chão: sem saída livre ficam presos
  const RASTEJA = { S: true, F: true, E: true };
  // todos os pesos juntos: o treino (testes/afinar.js) mexe aqui
  const P = { mao: MAO, preso: 0.5, solLivre: 2.5, perigo: PERIGO, livre: LIVRE, perto: 0.7, presa: 3, presaViz: 1.5, tatu: 0, tatuAtaque: 0 };
  W = P;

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
        let viz = 0, tatu = false;
        for (let i = 0; i < 6; i++) {
          const pv = e.cel.get(ks + VIZ[i]);
          if (!pv) continue;
          viz++;
          // Tatuzinho meu colado no Sol: pode tirar quem está cercando
          if (pv.length === 1 && pv[0].t === 'R' && R.dono(e, pv[0]) === c) tatu = true;
        }
        if (tatu) f[c] += W.tatu * (viz >= 3 ? 2 : 1);
        f[c] -= W.perigo[viz] * (c === quemPensa ? 1 : ataque);
        const presa = art.has(ks) || R.topo(e, ks).t !== 'S' || !temSaida(e, ks);
        if (viz >= 4 || presa) f[c] -= W.presa + viz * W.presaViz;
        if (!presa) f[c] += W.solLivre;
      }
      const mao = e.mao[c];
      for (const t of R.ORDEM) if (t !== 'S') f[c] += W.mao[t] * mao[t];
    }
    e.cel.forEach((pilha, k) => {
      const p = pilha[pilha.length - 1], c = R.dono(e, p);
      if (c === R.NEUTRO || p.t === 'S') return;
      if (R.motivoPreso(e, k, art) || (RASTEJA[p.t] && pilha.length === 1 && !temSaida(e, k))) { f[c] += W.preso; return; }
      f[c] += W.livre[p.t];
      let perto = 9;
      for (let i = 0; i < sois.length; i += 2) if (sois[i + 1] !== c) { const d = distancia(k, sois[i]); if (d < perto) perto = d; }
      f[c] += Math.max(0, 4 - perto) * W.perto;
      // Tatuzinho colado no Sol rival: pode jogar peças em volta dele
      if (p.t === 'R' && perto === 1) f[c] += W.tatuAtaque;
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

  function ordenar(e, lista, semSort) {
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
    if (!semSort) lista.sort((x, y) => y.n - x.n);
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

  // ---------- busca forte (Lenda) ----------
  // TT: posições já vistas | killers: jogadas que cortaram na mesma altura | hist: jogadas boas em geral
  let TT = new Map(), killers = [], hist = new Map();
  const kA = a => a.tipo + (a.t || '') + a.de + '>' + a.para + '|' + (a.leva ?? '') + '|' + (a.poe ?? '') + '|' + (a.de2 ?? '') + '|' + (a.para2 ?? '') + (a.troca ? 'x' : '') + (a.ctrl ?? '');
  // número da posição sem ordenar nada: soma misturada de cada peça (casa, altura, dono, bicho)
  const mix = x => { x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); return (x ^ (x >>> 16)) >>> 0; };
  function chave(e) {
    let a = e.vez * 7919 + 1, b = e.vez + 3;
    e.cel.forEach((pilha, k) => {
      for (let j = 0; j < pilha.length; j++) {
        const p = pilha[j], x = (k * 64 + j * 8 + p.c) * 64 + p.t.charCodeAt(0);
        a = (a + mix(x)) >>> 0; b = (b ^ mix(x + 0x9e3779b9)) >>> 0;
      }
    });
    for (let c = 0; c < e.n; c++) if (!e.vivo[c]) a ^= mix(c + 777);
    let s = a * 2097152 + (b & 2097151);
    if (e.ult && e.ult.tonto && e.ult.tonto.length) s = s + '#' + e.ult.tonto.join('.');
    return s;
  }
  function ordenarForte(e, lista, melhorK, ply) {
    ordenar(e, lista, true);
    const kl = killers[ply] || [];
    for (const a of lista) {
      const k = kA(a); a.k = k;
      if (k === melhorK) a.n += 100000;
      else if (k === kl[0]) a.n += 5000;
      else if (k === kl[1]) a.n += 4000;
      a.n += Math.min(3000, hist.get(k) || 0);
    }
    lista.sort((x, y) => y.n - x.n);
  }
  function buscaForte(e, prof, alfa, beta, ply) {
    if (estourou) return 0;
    if ((++nos & 255) === 0 && agora() > prazo) { estourou = true; return 0; }
    if (e.fim !== null) return e.fim === R.EMPATE ? 0 : (e.fim === e.vez ? 1 : -1) * (VIT + prof);
    if (prof <= 0) return avaliar(e, e.vez);
    const k = chave(e), t = TT.get(k), a0 = alfa;
    let melhorK = null;
    if (t) {
      if (t.p >= prof) {
        if (t.f === 0) return t.v;
        if (t.f === 1 && t.v >= beta) return t.v;
        if (t.f === 2 && t.v <= alfa) return t.v;
      }
      melhorK = t.m;
    }
    const lista = R.acoes(e);
    ordenarForte(e, lista, melhorK, ply);
    let melhor = -Infinity, mk = null, primeiro = true, i = 0;
    for (const a of lista) {
      const u = R.aplicar(e, a);
      let v;
      if (primeiro) v = -buscaForte(e, prof - 1, -beta, -alfa, ply + 1);
      else {
        // jogadas do fim da lista: olha mais raso primeiro; só aprofunda se parecerem boas
        const red = lmr && prof >= 3 && i >= 3 && a.n < 4000 && e.fim === null ? (i >= 10 && prof >= 5 ? 2 : 1) : 0;
        if (red) { v = -buscaForte(e, prof - 1 - red, -alfa - 1, -alfa, ply + 1); if (v <= alfa) { R.desfazer(e, u); if (estourou) break; i++; if (v > melhor) { melhor = v; mk = a.k; } continue; } }
        // janela nula: só confere se é melhor; se for, busca de novo direito
        v = -buscaForte(e, prof - 1, -alfa - 1, -alfa, ply + 1);
        if (v > alfa && v < beta && !estourou) v = -buscaForte(e, prof - 1, -beta, -alfa, ply + 1);
      }
      R.desfazer(e, u);
      if (estourou) break;
      primeiro = false; i++;
      if (v > melhor) {
        melhor = v; mk = a.k;
        if (v > alfa) {
          alfa = v;
          if (alfa >= beta) {
            const kl = killers[ply] || (killers[ply] = []);
            if (kl[0] !== a.k) { kl[1] = kl[0]; kl[0] = a.k; }
            hist.set(a.k, (hist.get(a.k) || 0) + prof * prof);
            break;
          }
        }
      }
    }
    if (!estourou) {
      if (TT.size > 300000) TT.clear();
      TT.set(k, { p: prof, v: melhor, f: melhor <= a0 ? 2 : melhor >= beta ? 1 : 0, m: mk });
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
  async function escolher(e, nivel, vistas, tempoMax) {
    const cfg = NIVEIS[nivel] || NIVEIS.normal;
    const minha = ++geracao, eu = e.vez, multi = e.n > 2;
    quemPensa = eu; ataque = cfg.ataque || 1; lmr = cfg.lmr !== false; W = cfg.pesos || P;
    const lista = R.acoes(e);
    if (lista.length <= 1) return lista[0] || null;
    ordenar(e, lista);
    const t0 = agora(), tempo = tempoMax ? Math.min(tempoMax, cfg.tempo) : cfg.tempo;
    prazo = t0 + tempo; estourou = false; nos = 0;
    let escolhida = lista[0], fatia = agora(), igual = 0;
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
          else if (cfg.forte) v = -buscaForte(e, prof - 1, -Infinity, -(alfa - margem), 1);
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
      if (melhorA) { igual = melhorA === escolhida ? igual + 1 : 0; escolhida = melhorA; }
      if (!estourou) profFeita = prof;
      if (alfa >= VIT) break;
      // parar cedo quando a escolha já está clara
      if (!estourou && prof >= 2) {
        const gasto = agora() - t0;
        // só uma jogada não perde: não adianta pensar mais
        let salvam = 0;
        notas.forEach(v => { if (v > -VIT / 2) salvam++; });
        if (salvam <= 1) break;
        // a próxima profundidade demora bem mais: se já passou da metade do tempo, não termina
        if (gasto > tempo * 0.5) break;
        // a mesma jogada venceu 3 profundidades seguidas
        if (prof >= 4 && igual >= 2 && gasto > tempo * 0.2) break;
      }
      lista.sort((x, y) => (notas.has(y) ? notas.get(y) : -Infinity) - (notas.has(x) ? notas.get(x) : -Infinity));
    }
    return escolhida;
  }

  const api = { escolher, avaliar, utilidades, NIVEIS, P, estat: () => ({ nos, estourou, prof: profFeita, tt: TT.size }) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.IA = api;
})(typeof window !== 'undefined' ? window : globalThis);
