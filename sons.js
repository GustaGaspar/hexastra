// Hexastra - sons gerados na hora (Web Audio): efeitos, voz de cada bicho e música de fundo
(function (raiz) {
  'use strict';
  let ctx = null, mestre, efeitos, musica, eco, ruidoBuf;
  let modo = 'tudo'; // tudo | efeitos | nada

  function abrir() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (err) { return false; }
    mestre = ctx.createGain(); mestre.gain.value = 0.9; mestre.connect(ctx.destination);
    efeitos = ctx.createGain(); efeitos.connect(mestre);
    musica = ctx.createGain(); musica.gain.value = 0; musica.connect(mestre);
    // eco suave só para a música
    eco = ctx.createDelay(1); eco.delayTime.value = 0.42;
    const volta = ctx.createGain(); volta.gain.value = 0.38;
    const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 2200;
    eco.connect(filtro); filtro.connect(volta); volta.connect(eco); filtro.connect(musica);
    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  // ----- blocos básicos -----
  function env(g, t, ataque, vol, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function tom(o) { // o: {f, f2, dur, vol, onda, t, ataque, saida, vib, vibF}
    const t = o.t, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.onda || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    if (o.vib) {
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = o.vibF || 6; lg.gain.value = o.vib;
      lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t); lfo.stop(t + o.dur + 0.05);
    }
    env(g, t, o.ataque || 0.01, o.vol, o.dur);
    let fim = g;
    if (o.filtro) { const f = ctx.createBiquadFilter(); f.type = o.filtro[0]; f.frequency.value = o.filtro[1]; f.Q.value = o.filtro[2] || 1; g.connect(f); fim = f; }
    osc.connect(g); fim.connect(o.saida || efeitos);
    osc.start(t); osc.stop(t + o.dur + 0.05);
    return g;
  }
  function ruido(o) { // o: {dur, vol, tipo, f, f2, q, t, ataque, am, amF}
    const t = o.t, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruidoBuf; s.loop = true;
    f.type = o.tipo || 'bandpass'; f.frequency.setValueAtTime(o.f, t); f.Q.value = o.q || 1;
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    env(g, t, o.ataque || 0.004, o.vol, o.dur);
    s.connect(f); f.connect(g);
    let fim = g;
    if (o.am) { // tremido (asas, rolar)
      const am = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      am.gain.value = 1 - o.am; lfo.frequency.value = o.amF; lg.gain.value = o.am;
      lfo.connect(lg); lg.connect(am.gain); g.connect(am); fim = am;
      lfo.start(t); lfo.stop(t + o.dur + 0.05);
    }
    fim.connect(efeitos);
    s.start(t, Math.random() * 0.5); s.stop(t + o.dur + 0.05);
  }
  // peça batendo na mesa
  function toc(t, forca) {
    const k = forca || 1;
    ruido({ t, dur: 0.07, vol: 0.32 * k, f: 1500, q: 1.2 });
    tom({ t, f: 170, f2: 90, dur: 0.16, vol: 0.32 * k, onda: 'sine' });
  }

  // ----- voz de cada bicho -----
  const VOZ = {
    S(t) { // zumbido de abelha
      tom({ t, f: 210, f2: 240, dur: 0.6, vol: 0.09, onda: 'sawtooth', ataque: 0.06, vib: 14, vibF: 28, filtro: ['lowpass', 1300, 2] });
      tom({ t, f: 422, f2: 470, dur: 0.55, vol: 0.03, onda: 'sawtooth', ataque: 0.06, filtro: ['lowpass', 1800] });
    },
    F(t) { // passinhos rápidos
      for (let i = 0; i < 5; i++) ruido({ t: t + i * 0.055, dur: 0.025, vol: 0.12, f: 3800 + i * 150, q: 6 });
    },
    G(t) { // cri-cri
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) tom({ t: t + r * 0.22 + i * 0.035, f: 4300, dur: 0.025, vol: 0.06, onda: 'square', filtro: ['bandpass', 4300, 8] });
    },
    E(t) { // corridinha de 8 patas + nota sombria
      for (let i = 0; i < 8; i++) ruido({ t: t + i * 0.03, dur: 0.02, vol: 0.09, f: 2200 - i * 80, q: 5 });
      tom({ t: t + 0.05, f: 330, f2: 155, dur: 0.5, vol: 0.06, onda: 'triangle', vib: 10, vibF: 9 });
    },
    C(t) { // pinças fechando
      ruido({ t, dur: 0.03, vol: 0.28, f: 2400, q: 4 });
      ruido({ t: t + 0.11, dur: 0.04, vol: 0.3, f: 1800, q: 4 });
      tom({ t: t + 0.11, f: 120, f2: 70, dur: 0.14, vol: 0.18, onda: 'triangle' });
    },
    J(t) { // plim fofinho
      tom({ t, f: 1318, dur: 0.25, vol: 0.06 });
      tom({ t: t + 0.08, f: 1760, dur: 0.35, vol: 0.06 });
    },
    R(t) { // rolando
      ruido({ t, dur: 0.45, vol: 0.2, tipo: 'lowpass', f: 380, q: 0.8, ataque: 0.05, am: 0.7, amF: 16 });
    },
    M(t) { // zzzz fino
      tom({ t, f: 620, f2: 700, dur: 0.6, vol: 0.05, onda: 'sawtooth', ataque: 0.15, vib: 18, vibF: 11, filtro: ['bandpass', 900, 3] });
    },
    L(t) { // bater de asas
      ruido({ t, dur: 0.45, vol: 0.18, f: 1300, q: 1.5, ataque: 0.04, am: 0.85, amF: 38 });
    },
    B(t) { // escorregadio
      tom({ t, f: 330, f2: 110, dur: 0.32, vol: 0.12, onda: 'sine', vib: 25, vibF: 14, filtro: ['lowpass', 700] });
    },
    T(t) { // muitas patinhas em onda
      for (let i = 0; i < 12; i++) ruido({ t: t + i * 0.028, dur: 0.018, vol: 0.08, f: 2600 + Math.sin(i) * 500, q: 6 });
    },
    A(t) { // correria estalada
      for (let i = 0; i < 6; i++) ruido({ t: t + i * 0.045, dur: 0.03, vol: 0.14, f: 1500 + i * 90, q: 3 });
      tom({ t: t + 0.05, f: 180, f2: 120, dur: 0.12, vol: 0.06, onda: 'triangle' });
    },
    Y(t) { // bzzz grave
      tom({ t, f: 150, f2: 170, dur: 0.5, vol: 0.07, onda: 'sawtooth', ataque: 0.05, vib: 20, vibF: 40, filtro: ['lowpass', 900, 2] });
    },
    Q(t) { // gotinha que gruda
      tom({ t, f: 520, f2: 260, dur: 0.18, vol: 0.08, onda: 'sine' });
      tom({ t: t + 0.12, f: 300, f2: 420, dur: 0.16, vol: 0.06, onda: 'triangle' });
    }
  };

  function tocar(tipo, bicho) {
    if (modo === 'nada' || !abrir()) return;
    const t = ctx.currentTime + 0.01;
    if (tipo === 'sel') tom({ t, f: 880, dur: 0.07, vol: 0.05, onda: 'triangle' });
    else if (tipo === 'erro') { tom({ t, f: 180, dur: 0.12, vol: 0.08, onda: 'square', filtro: ['lowpass', 900] }); tom({ t: t + 0.12, f: 140, dur: 0.16, vol: 0.08, onda: 'square', filtro: ['lowpass', 800] }); }
    else if (tipo === 'por') { toc(t, 1); if (VOZ[bicho]) VOZ[bicho](t + 0.05); }
    else if (tipo === 'mover') {
      ruido({ t, dur: 0.4, vol: 0.06, f: 700, f2: 1800, q: 0.8, ataque: 0.1 });
      if (VOZ[bicho]) VOZ[bicho](t);
      toc(t + 0.45, 0.7);
    } else if (tipo === 'vitoria') {
      [523, 659, 784, 1047].forEach((f, i) => { tom({ t: t + i * 0.13, f, dur: 0.5, vol: 0.08, onda: 'triangle' }); tom({ t: t + i * 0.13, f: f * 2, dur: 0.35, vol: 0.025 }); });
      tom({ t: t + 0.55, f: 1047, dur: 1.4, vol: 0.06, onda: 'triangle', vib: 5, vibF: 5 });
      tom({ t: t + 0.55, f: 659, dur: 1.4, vol: 0.05, onda: 'triangle' });
    } else if (tipo === 'derrota') [392, 349, 311, 262].forEach((f, i) => tom({ t: t + i * 0.2, f, dur: 0.55, vol: 0.07, onda: 'triangle' }));
    else if (tipo === 'tique') tom({ t, f: 1250, dur: 0.035, vol: 0.035, onda: 'square', filtro: ['lowpass', 2600] });
    else if (tipo === 'entrou') [659, 880].forEach((f, i) => tom({ t: t + i * 0.11, f, dur: 0.22, vol: 0.06, onda: 'triangle' }));
    else if (tipo === 'inicio') {
      [392, 523, 659, 784].forEach((f, i) => tom({ t: t + i * 0.09, f, dur: 0.3, vol: 0.06, onda: 'triangle' }));
      tom({ t: t + 0.36, f: 1047, dur: 0.7, vol: 0.05, onda: 'triangle', vib: 4, vibF: 5 });
    } else if (tipo === 'vez') { tom({ t, f: 988, dur: 0.18, vol: 0.05, onda: 'sine' }); tom({ t: t + 0.13, f: 1319, dur: 0.32, vol: 0.05, onda: 'sine' }); }
    else if (tipo === 'empate') [440, 392, 440].forEach((f, i) => tom({ t: t + i * 0.18, f, dur: 0.45, vol: 0.06, onda: 'triangle' }));
  }

  // ----- música de fundo: acordes suaves e notinhas soltas -----
  const ACORDES = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392]];
  const ESCALA = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7];
  let relogio = 0, proximo = 0, passo = 0;
  function agendar() {
    if (!ctx || modo !== 'tudo') return;
    while (proximo < ctx.currentTime + 1.5) {
      const t = proximo, ac = ACORDES[Math.floor(passo / 4) % ACORDES.length];
      if (passo % 4 === 0) for (const f of ac) {
        tom({ t, f: f / 2, dur: 8.6, vol: 0.022, onda: 'triangle', ataque: 1.8, saida: musica });
        tom({ t, f: f / 2 * 1.004, dur: 8.6, vol: 0.016, onda: 'sine', ataque: 2.2, saida: musica });
      }
      // notinha de vez em quando, dentro do acorde ou da escala
      if (Math.random() < 0.55) {
        const f = Math.random() < 0.6 ? ac[Math.floor(Math.random() * ac.length)] * 2 : ESCALA[Math.floor(Math.random() * ESCALA.length)];
        const g = tom({ t: t + Math.random() * 0.3, f, dur: 1.6, vol: 0.03, onda: 'sine', saida: musica });
        g.connect(eco);
      }
      proximo += 2.1; passo++;
    }
  }
  function ajustarMusica() {
    if (!ctx) return;
    const t = ctx.currentTime, alvo = modo === 'tudo' ? 0.55 : 0;
    musica.gain.cancelScheduledValues(t);
    musica.gain.setValueAtTime(musica.gain.value, t);
    musica.gain.linearRampToValueAtTime(alvo, t + 2);
    if (alvo && !relogio) { proximo = Math.max(proximo, t + 0.1); agendar(); relogio = setInterval(agendar, 500); }
    if (!alvo && relogio) { clearInterval(relogio); relogio = 0; }
  }
  // o navegador só libera o áudio depois de um clique ou tecla
  function liberar() { if (modo !== 'nada' && abrir()) ajustarMusica(); }
  function definirModo(m) { modo = m; if (m !== 'nada') liberar(); else ajustarMusica(); }

  raiz.Sons = { tocar, liberar, definirModo, get modo() { return modo; } };
})(window);
