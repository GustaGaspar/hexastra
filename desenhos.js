// Hexastra - desenhos dos bichos vistos de cima (canvas 2D), estampados nas peças
(function (raiz) {
  'use strict';
  const TAU = Math.PI * 2;

  // mistura duas cores '#rrggbb' (k = 0 fica a, 1 fica b)
  function misturar(a, b, k) {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    const c = s => Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k);
    return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
  }
  function paleta(cor, borda) {
    return { cor, claro: misturar(cor, '#ffffff', 0.55), escuro: misturar(cor, '#000000', 0.45), borda: borda || misturar(cor, '#000000', 0.75), asa: misturar(cor, '#ffffff', 0.7) };
  }
  // cor natural de cada bicho: o jogador é reconhecido pela peça, o bicho pela cor dele
  const COR = {
    S: '#f2b51c', F: '#b8431c', G: '#5aa832', E: '#3a2e3c', C: '#6b3a1e',
    J: '#d8262a', R: '#7d8796', M: '#34323d', L: '#2b98d6', B: '#e5899a',
    T: '#c4561e', A: '#a8642a', Y: '#2f8a76', Q: '#6a2a36'
  };

  function oval(g, x, y, rx, ry, p, rot, fill) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    if (fill) g.fillStyle = fill;
    else {
      const gr = g.createRadialGradient(-rx * 0.35, -ry * 0.35, 1, 0, 0, Math.max(rx, ry) * 1.1);
      gr.addColorStop(0, p.claro); gr.addColorStop(0.55, p.cor); gr.addColorStop(1, p.escuro);
      g.fillStyle = gr;
    }
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
    g.lineWidth = 5; g.strokeStyle = p.borda; g.stroke();
    g.restore();
  }
  // brilho de carapaça (reflexo branco suave)
  function brilho(g, x, y, rx, ry, rot, a) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.fillStyle = 'rgba(255,255,255,' + (a || 0.35) + ')';
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
    g.restore();
  }
  function traco(g, pts, w, cor) {
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.lineWidth = w; g.strokeStyle = cor; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  }
  const espelho = pts => pts.map((v, i) => (i % 2 ? v : -v));
  // perna dos dois lados (lista de pontos do lado direito, espelhada)
  function par(g, pts, w, cor) {
    traco(g, pts, w, cor);
    traco(g, espelho(pts), w, cor);
  }
  // perna com contorno, dos dois lados
  function perna(g, pts, w, p, cor) { par(g, pts, w + 6, p.borda); par(g, pts, w, cor || p.escuro); }
  function asa(g, x, y, rx, ry, rot, p, cor) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.globalAlpha = 0.6; g.fillStyle = cor || p.asa;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
    g.globalAlpha = 0.9; g.lineWidth = 3; g.strokeStyle = p.borda; g.stroke();
    // nervuras
    g.globalAlpha = 0.45; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-rx * 0.9, 0); g.lineTo(rx * 0.9, 0);
    for (let i = -2; i <= 2; i++) { g.moveTo(i * rx * 0.3, 0); g.lineTo(i * rx * 0.3 + rx * 0.12, ry * 0.8); g.moveTo(i * rx * 0.3, 0); g.lineTo(i * rx * 0.3 + rx * 0.12, -ry * 0.8); }
    g.stroke();
    g.restore();
  }
  function bezier(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
  }
  // elipse listrada (abelha, mosquito)
  function listras(g, x, y, rx, ry, faixas, alt, p, corFaixa) {
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip();
    oval(g, x, y, rx, ry, p);
    g.fillStyle = corFaixa || p.borda; for (const f of faixas) g.fillRect(x - rx - 5, f, rx * 2 + 10, alt);
    g.restore();
    g.lineWidth = 5; g.strokeStyle = p.borda; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.stroke();
  }
  function olho(g, x, y, r, cor) {
    g.fillStyle = cor || '#111'; g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.32, 0, TAU); g.fill();
  }

  const BICHOS = {
    S(g, p) { // abelha-rainha: listras amarelas e pretas, asas e coroa
      const preto = '#2a1c08';
      perna(g, [30, -40, 80, -76, 96, -120], 6, p, preto);
      perna(g, [34, -14, 96, -8, 124, 26], 6, p, preto);
      perna(g, [30, 10, 78, 56, 96, 104], 6, p, preto);
      par(g, [14, -150, 30, -196, 60, -214], 6, preto);
      listras(g, 0, 85, 58, 130, [14, 56, 98, 140, 182], 20, p, preto);
      g.fillStyle = preto; g.beginPath(); g.moveTo(-9, 210); g.lineTo(9, 210); g.lineTo(0, 236); g.closePath(); g.fill();
      // tórax peludo
      oval(g, 0, -55, 50, 48, paleta('#7a5220'));
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; traco(g, [Math.cos(a) * 28, -55 + Math.sin(a) * 28, Math.cos(a) * 44, -55 + Math.sin(a) * 44], 3, '#f6d77a'); }
      oval(g, 0, -122, 36, 30, paleta(preto));
      olho(g, -22, -126, 12); olho(g, 22, -126, 12);
      asa(g, 84, -18, 96, 28, 0.5, p, '#e8f4ff'); asa(g, -84, -18, 96, 28, -0.5, p, '#e8f4ff');
      asa(g, 68, 24, 66, 19, 0.85, p, '#e8f4ff'); asa(g, -68, 24, 66, 19, -0.85, p, '#e8f4ff');
      // coroa
      g.fillStyle = '#ffd54a'; g.strokeStyle = '#7a4b00'; g.lineWidth = 5; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-30, -146); g.lineTo(-34, -188); g.lineTo(-15, -166); g.lineTo(0, -200); g.lineTo(15, -166); g.lineTo(34, -188); g.lineTo(30, -146); g.closePath(); g.fill(); g.stroke();
      for (const [x, y] of [[-34, -188], [0, -200], [34, -188]]) { g.fillStyle = '#e8384f'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
    },
    F(g, p) { // formiga: 3 partes bem separadas, cintura fina, antenas dobradas
      perna(g, [16, -72, 76, -116, 100, -184], 6, p);
      perna(g, [20, -46, 104, -48, 150, -10], 6, p);
      perna(g, [16, -22, 84, 36, 112, 124], 6, p);
      par(g, [22, -166, 40, -218, 92, -236], 6, p.borda);
      par(g, [14, -176, 30, -198, 12, -208], 9, p.borda);
      oval(g, 0, 118, 62, 86, p);
      brilho(g, -20, 90, 16, 32, 0.3);
      oval(g, 0, 16, 15, 14, p, 0, p.escuro);
      oval(g, 0, -46, 26, 50, p);
      oval(g, 0, -140, 48, 42, p, 0, p.escuro);
      olho(g, -34, -146, 9); olho(g, 34, -146, 9);
    },
    G(g, p) { // gafanhoto: verde, coxas grandes de pular, antenas longas
      par(g, [12, -150, 40, -205, 60, -250], 4, p.borda);
      perna(g, [24, -76, 70, -100, 84, -142], 5, p);
      perna(g, [28, -40, 84, -32, 106, 4], 5, p);
      // pernas de trás: coxa grossa + canela com espinhos
      for (const s of [1, -1]) {
        traco(g, [s * 104, 122, s * 64, 236], 12, p.borda);
        traco(g, [s * 104, 122, s * 64, 236], 6, p.escuro);
        for (let i = 1; i < 6; i++) { const x = s * (104 - i * 7), y = 122 + i * 19; traco(g, [x, y, x - s * 13, y - 4], 3, p.borda); }
        oval(g, s * 72, 42, 30, 96, p, s * -0.4);
        for (let i = -3; i <= 3; i++) { g.save(); g.translate(s * 72, 42); g.rotate(s * -0.4); traco(g, [-14, i * 22, 0, i * 22 + 10, 14, i * 22], 3, p.escuro); g.restore(); }
      }
      oval(g, 0, 70, 34, 132, p);
      // asas fechadas por cima das costas
      asa(g, -14, 72, 132, 22, Math.PI / 2 - 0.05, p, '#c8b46a'); asa(g, 14, 72, 132, 22, Math.PI / 2 + 0.05, p, '#c8b46a');
      oval(g, 0, -70, 44, 50, p, 0, p.escuro);
      oval(g, 0, -132, 32, 38, p);
      olho(g, -27, -138, 13, '#3a2810'); olho(g, 27, -138, 13, '#3a2810');
    },
    E(g, p) { // aranha: 8 pernas peludas, abdômen grande com ampulheta vermelha
      const pernas = [[30, -66, 104, -150, 122, -234], [40, -46, 150, -96, 222, -70], [40, -24, 150, 10, 216, 74], [32, -6, 112, 82, 130, 176]];
      for (const pts of pernas) {
        perna(g, pts, 11, p, p.cor);
        // pelinhos e juntas
        for (const lado of [pts, espelho(pts)]) {
          for (let j = 0; j < 2; j++) {
            const x0 = lado[j * 2 + 2], y0 = lado[j * 2 + 3];
            g.fillStyle = p.claro; g.beginPath(); g.arc(x0, y0, 7, 0, TAU); g.fill();
            for (let t = 0.25; t < 1; t += 0.25) {
              const x = lado[j * 2] + (lado[j * 2 + 2] - lado[j * 2]) * t, y = lado[j * 2 + 1] + (lado[j * 2 + 3] - lado[j * 2 + 1]) * t;
              traco(g, [x - 6, y - 6, x + 6, y + 6], 2, p.borda);
            }
          }
        }
      }
      par(g, [16, -94, 30, -120, 20, -138], 12, p.borda);
      oval(g, 0, 96, 86, 104, p);
      // ampulheta vermelha
      g.fillStyle = '#e83a24'; g.strokeStyle = '#7a1408'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(-26, 44); g.lineTo(26, 44); g.lineTo(5, 96); g.lineTo(26, 148); g.lineTo(-26, 148); g.lineTo(-5, 96); g.closePath(); g.fill(); g.stroke();
      brilho(g, -38, 50, 18, 30, 0.4, 0.22);
      oval(g, 0, -40, 54, 60, p, 0, p.escuro);
      for (const [x, y, r] of [[-12, -86, 8], [12, -86, 8], [-28, -78, 5.5], [28, -78, 5.5], [-20, -66, 4.5], [20, -66, 4.5], [-6, -72, 4.5], [6, -72, 4.5]]) olho(g, x, y, r, '#0c0a0e');
    },
    C(g, p) { // besouro-veado: pinças enormes na frente, carapaça brilhante, antenas curtas
      perna(g, [42, -70, 96, -92, 112, -138], 7, p);
      perna(g, [56, 4, 120, 14, 144, 60], 7, p);
      perna(g, [50, 76, 104, 128, 118, 192], 7, p);
      // antenas curtas com ponta grossa
      par(g, [26, -148, 54, -164, 66, -186], 4, p.borda);
      oval(g, 68, -190, 8, 10, p, 0, p.borda); oval(g, -68, -190, 8, 10, p, 0, p.borda);
      // pinças (mandíbulas)
      const pinca = '#9a4a20';
      for (const s of [1, -1]) {
        const cam = () => { g.beginPath(); g.moveTo(s * 18, -150); g.bezierCurveTo(s * 70, -186, s * 72, -232, s * 22, -250); };
        cam(); g.lineWidth = 22; g.strokeStyle = p.borda; g.lineCap = 'round'; g.stroke();
        cam(); g.lineWidth = 13; g.strokeStyle = pinca; g.stroke();
        traco(g, [s * 56, -208, s * 34, -206], 8, p.borda);
      }
      oval(g, 0, -138, 44, 30, p, 0, p.escuro);
      oval(g, 0, -80, 64, 42, p, 0, p.escuro);
      brilho(g, -24, -92, 18, 9, -0.3, 0.3);
      // carapaça em duas metades com reflexo
      oval(g, -44, 66, 46, 128, p, 0.03);
      oval(g, 44, 66, 46, 128, p, -0.03);
      brilho(g, -52, 20, 12, 52, 0.08, 0.38); brilho(g, 36, 20, 12, 52, 0.08, 0.38);
      traco(g, [0, -40, 0, 192], 5, p.borda);
    },
    J(g, p) { // joaninha: casco vermelho redondo com bolinhas pretas
      const preto = '#151012';
      par(g, [56, -50, 102, -76, 114, -112], 9, preto);
      par(g, [70, 10, 124, 14, 140, 46], 9, preto);
      par(g, [60, 70, 108, 110, 116, 150], 9, preto);
      par(g, [16, -150, 30, -180, 46, -188], 5, preto);
      oval(g, 0, -130, 42, 30, paleta(preto));
      oval(g, 0, -98, 74, 38, paleta(preto));
      oval(g, -40, -104, 16, 12, p, 0, '#ffffff'); oval(g, 40, -104, 16, 12, p, 0, '#ffffff');
      oval(g, 0, 32, 124, 132, p);
      traco(g, [0, -96, 0, 162], 6, preto);
      g.fillStyle = preto;
      for (const [x, y, r] of [[-60, -20, 24], [60, -20, 24], [-78, 58, 20], [78, 58, 20], [-40, 110, 18], [40, 110, 18], [-26, 32, 14], [26, 32, 14]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      brilho(g, -56, -48, 28, 12, -0.5, 0.45);
    },
    R(g, p) { // tatuzinho: cinza, carapaça de placas, perninhas curtas
      for (let i = 0; i < 7; i++) par(g, [72, -110 + i * 36, 112, -100 + i * 38], 7, p.borda);
      par(g, [30, -170, 60, -212, 96, -222], 7, p.borda);
      oval(g, 0, -10, 106, 180, p);
      g.save(); g.beginPath(); g.ellipse(0, -10, 106, 180, 0, 0, TAU); g.clip();
      for (let y = -130; y < 170; y += 30) {
        g.beginPath(); g.ellipse(0, y, 114, 26, 0, 0, Math.PI);
        g.lineWidth = 6; g.strokeStyle = p.borda; g.stroke();
        g.beginPath(); g.ellipse(0, y - 7, 102, 18, 0, 0.3, Math.PI - 0.3);
        g.lineWidth = 4; g.strokeStyle = p.claro; g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1;
      }
      g.restore();
      g.lineWidth = 5; g.strokeStyle = p.borda; g.beginPath(); g.ellipse(0, -10, 106, 180, 0, 0, TAU); g.stroke();
      oval(g, 0, -170, 64, 26, p, 0, p.escuro);
      olho(g, -28, -174, 8); olho(g, 28, -174, 8);
      for (const s of [1, -1]) oval(g, s * 22, 174, 14, 18, p, 0, p.escuro);
    },
    M(g, p) { // mosquito: preto com listras brancas, pernas longas listradas, ferrão
      const branco = '#f2f2f2';
      const pernas = [[10, -54, 110, -150, 150, -246], [12, -36, 150, -50, 238, -14], [12, -20, 118, 90, 160, 236]];
      for (const pts of pernas) {
        par(g, pts, 8, p.borda);
        g.save(); g.setLineDash([14, 14]); par(g, pts.slice(2), 4, branco); g.restore();
      }
      asa(g, 72, 30, 116, 22, 1.18, p, '#dfe6f2'); asa(g, -72, 30, 116, 22, -1.18, p, '#dfe6f2');
      listras(g, 0, 92, 18, 110, [10, 40, 70, 100, 130, 160], 10, p, branco);
      oval(g, 0, -42, 36, 40, p);
      for (const [x, y] of [[-12, -60], [12, -60], [0, -36]]) { g.fillStyle = branco; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); }
      oval(g, 0, -94, 22, 20, p);
      olho(g, -14, -98, 10, '#5a1010'); olho(g, 14, -98, 10, '#5a1010');
      // ferrão comprido e antenas peludas
      traco(g, [0, -112, 0, -222], 6, p.borda);
      for (const s of [1, -1]) {
        traco(g, [s * 8, -110, s * 36, -168], 3, p.borda);
        for (let i = 1; i < 6; i++) { const x = s * (8 + i * 4.6), y = -110 - i * 9.6; traco(g, [x - 9, y + 2, x + 9, y - 2], 2, p.borda); }
      }
    },
    L(g, p) { // libélula: 4 asas grandes abertas, corpo fino, olhos enormes
      asa(g, 108, -78, 110, 26, -0.08, p, '#d8f0ff'); asa(g, -108, -78, 110, 26, 0.08, p, '#d8f0ff');
      asa(g, 106, -24, 106, 30, 0.1, p, '#d8f0ff'); asa(g, -106, -24, 106, 30, -0.1, p, '#d8f0ff');
      traco(g, [0, -30, 0, 224], 24, p.borda);
      traco(g, [0, -30, 0, 224], 15, p.cor);
      for (let y = 0; y < 220; y += 24) traco(g, [-9, y, 9, y], 4, p.borda);
      oval(g, 0, -60, 30, 40, p);
      oval(g, 0, -108, 26, 20, p, 0, p.escuro);
      oval(g, -22, -118, 22, 22, paleta('#3fcf7a')); oval(g, 22, -118, 22, 22, paleta('#3fcf7a'));
      brilho(g, -28, -126, 7, 5, 0, 0.7); brilho(g, 16, -126, 7, 5, 0, 0.7);
    },
    B(g, p) { // minhoca: rosa, corpo comprido em anéis
      const a = [-110, 190], b = [-220, -10], c = [150, 120], d = [70, -150];
      const caminho = w => { g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(b[0], b[1], c[0], c[1], d[0], d[1]); g.lineWidth = w; g.lineCap = 'round'; };
      caminho(62); g.strokeStyle = p.borda; g.stroke();
      caminho(50); g.strokeStyle = p.cor; g.stroke();
      g.save(); g.translate(-7, -7); caminho(14); g.strokeStyle = p.claro; g.globalAlpha = 0.6; g.stroke(); g.restore();
      // anéis do corpo e a faixa clara
      for (let i = 1; i < 30; i++) {
        const t = i / 30, q = bezier(a, b, c, d, t), r = bezier(a, b, c, d, t + 0.01);
        const ang = Math.atan2(r[1] - q[1], r[0] - q[0]), nx = -Math.sin(ang) * 23, ny = Math.cos(ang) * 23;
        traco(g, [q[0] - nx, q[1] - ny, q[0] + nx, q[1] + ny], i >= 21 && i <= 23 ? 14 : 3, i >= 21 && i <= 23 ? '#f6c4cc' : p.borda);
      }
    },
    T(g, p) { // centopeia: corpo comprido em gomos, um par de patas por gomo, presas na frente
      const n = 9;
      for (let i = 0; i < n; i++) {
        const y = -150 + i * 40, x = Math.sin(i * 0.7) * 10;
        g.save(); g.translate(x, 0);
        par(g, [34, y, 84, y - 14 + (i % 2) * 8, 108, y + 6], 7, p.borda);
        par(g, [34, y, 84, y - 14 + (i % 2) * 8, 108, y + 6], 3, '#f0b070');
        g.restore();
      }
      for (let i = n - 1; i >= 0; i--) {
        const y = -150 + i * 40, x = Math.sin(i * 0.7) * 10;
        oval(g, x, y, 42, 24, p);
        traco(g, [x - 30, y + 2, x + 30, y + 2], 3, p.escuro);
      }
      par(g, [14, -196, 40, -236, 80, -248], 5, p.borda);
      // presas curvas
      for (const s of [1, -1]) { g.beginPath(); g.moveTo(s * 14, -186); g.quadraticCurveTo(s * 40, -212, s * 12, -226); g.lineWidth = 9; g.strokeStyle = p.borda; g.lineCap = 'round'; g.stroke(); }
      oval(g, 0, -184, 34, 26, p, 0, p.escuro);
      olho(g, -16, -188, 7); olho(g, 16, -188, 7);
      par(g, [16, 190, 40, 236], 6, p.borda);
    },
    A(g, p) { // barata: chata e oval, escudo na frente, antenas compridas, patas com espinhos
      const perna3 = [[40, -60, 110, -96, 140, -150], [50, 0, 140, 12, 186, 66], [44, 60, 120, 132, 150, 214]];
      for (const pts of perna3) {
        perna(g, pts, 7, p);
        for (const lado of [pts, espelho(pts)]) for (let t = 0.3; t < 1; t += 0.3) {
          const x = lado[2] + (lado[4] - lado[2]) * t, y = lado[3] + (lado[5] - lado[3]) * t;
          traco(g, [x, y, x + (lado[4] > 0 ? 10 : -10), y - 8], 3, p.borda);
        }
      }
      par(g, [18, -150, 70, -220, 150, -246], 4, p.borda);
      // asas fechadas por cima (duas metades com veios)
      oval(g, 0, 50, 96, 160, p);
      g.save(); g.beginPath(); g.ellipse(0, 50, 96, 160, 0, 0, TAU); g.clip();
      for (let i = -3; i <= 3; i++) traco(g, [i * 24, -80, i * 30, 220], 3, p.escuro);
      g.restore();
      traco(g, [0, -100, 0, 206], 6, p.borda);
      brilho(g, -40, 0, 18, 70, 0.1, 0.3);
      // escudo (pronoto) com mancha
      oval(g, 0, -110, 80, 50, p, 0, p.escuro);
      oval(g, 0, -112, 46, 26, p, 0, p.claro);
      oval(g, 0, -158, 30, 20, paleta('#3a2010'));
      olho(g, -14, -160, 6); olho(g, 14, -160, 6);
    },
    Y(g, p) { // mosca: olhos vermelhos enormes, asas transparentes abertas, corpo metálico
      perna(g, [26, -40, 84, -80, 104, -130], 5, p, '#1a1a1a');
      perna(g, [30, -10, 100, 0, 130, 40], 5, p, '#1a1a1a');
      perna(g, [26, 20, 80, 80, 100, 140], 5, p, '#1a1a1a');
      asa(g, 92, 60, 120, 40, 0.55, p, '#e6f2ff'); asa(g, -92, 60, 120, 40, -0.55, p, '#e6f2ff');
      oval(g, 0, 90, 56, 84, p);
      for (const y of [60, 100, 140]) traco(g, [-44, y, 44, y], 4, p.escuro);
      brilho(g, -20, 70, 12, 30, 0.2, 0.4);
      oval(g, 0, -30, 60, 56, p);
      // pelinhos do tórax
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; traco(g, [Math.cos(a) * 50, -30 + Math.sin(a) * 46, Math.cos(a) * 62, -30 + Math.sin(a) * 58], 3, p.borda); }
      brilho(g, -20, -50, 16, 10, -0.3, 0.45);
      oval(g, 0, -100, 40, 28, p, 0, p.escuro);
      oval(g, -38, -112, 34, 38, paleta('#c8241c')); oval(g, 38, -112, 34, 38, paleta('#c8241c'));
      for (const s of [1, -1]) for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(s * 38 + (i % 3 - 1) * 12, -118 + Math.floor(i / 3) * 16, 4, 0, TAU); g.fill(); }
      brilho(g, -46, -128, 10, 8, 0, 0.6); brilho(g, 30, -128, 10, 8, 0, 0.6);
    },
    Q(g, p) { // carrapato: corpo redondo e inchado, 8 patinhas na frente, cabecinha com ferrão
      const pernas = [[50, -80, 110, -130, 140, -190], [70, -56, 150, -76, 196, -40], [76, -30, 156, 10, 190, 62], [66, -4, 126, 70, 140, 130]];
      for (const pts of pernas) perna(g, pts, 7, p, p.escuro);
      oval(g, 0, 50, 128, 150, p);
      // escudo nas costas e dobrinhas
      oval(g, 0, -40, 70, 56, p, 0, p.escuro);
      g.save(); g.beginPath(); g.ellipse(0, 50, 128, 150, 0, 0, TAU); g.clip();
      for (const [x, y, r] of [[-60, 90, 50], [60, 90, 50], [0, 150, 60]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI); g.lineWidth = 4; g.strokeStyle = p.escuro; g.stroke(); }
      g.restore();
      brilho(g, -50, 10, 26, 50, 0.3, 0.3);
      oval(g, 0, -118, 30, 26, p, 0, p.escuro);
      // ferrão e palpos
      oval(g, 0, -150, 12, 18, p, 0, p.borda);
      for (const s of [1, -1]) oval(g, s * 18, -144, 9, 16, p, s * 0.3, p.escuro);
    }
  };

  // desenha o bicho t num canvas quadrado de tamanho tam (a cor do jogador fica na peça)
  function desenhar(canvas, t) {
    const g = canvas.getContext('2d'), tam = canvas.width;
    g.clearRect(0, 0, tam, tam);
    g.save(); g.translate(tam / 2, tam / 2); g.scale(tam / 512, tam / 512);
    if (BICHOS[t]) BICHOS[t](g, paleta(COR[t]));
    g.restore();
    return canvas;
  }
  const api = { desenhar, misturar, tipos: Object.keys(BICHOS) };
  raiz.Desenhos = api;
})(window);
