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
  function traco(g, pts, w, cor) {
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.lineWidth = w; g.strokeStyle = cor; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  }
  // perna dos dois lados (lista de pontos do lado direito, espelhada)
  function par(g, pts, w, cor) {
    traco(g, pts, w, cor);
    traco(g, pts.map((v, i) => (i % 2 ? v : -v)), w, cor);
  }
  function asa(g, x, y, rx, ry, rot, p) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.globalAlpha = 0.55; g.fillStyle = p.asa;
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
  // perna com contorno, dos dois lados
  function perna(g, pts, w, p) { par(g, pts, w + 6, p.borda); par(g, pts, w, p.escuro); }
  // abdômen listrado (abelha)
  function listras(g, x, y, rx, ry, faixas, alt, p) {
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip();
    oval(g, x, y, rx, ry, p);
    g.fillStyle = p.borda; for (const f of faixas) g.fillRect(x - rx - 5, f, rx * 2 + 10, alt);
    g.restore();
    g.lineWidth = 5; g.strokeStyle = p.borda; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.stroke();
  }

  const BICHOS = {
    S(g, p) { // abelha-rainha
      par(g, [30, -40, 80, -76, 96, -120], 9, p.borda);
      par(g, [34, -14, 96, -8, 124, 26], 9, p.borda);
      par(g, [30, 10, 78, 56, 96, 104], 9, p.borda);
      par(g, [14, -150, 30, -196, 60, -214], 6, p.borda);
      // abdômen comprido de rainha com listras
      listras(g, 0, 85, 56, 128, [10, 52, 94, 136], 18, p);
      g.fillStyle = p.borda; g.beginPath(); g.moveTo(-9, 208); g.lineTo(9, 208); g.lineTo(0, 232); g.closePath(); g.fill();
      oval(g, 0, -55, 50, 48, p, 0, p.escuro);
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; traco(g, [Math.cos(a) * 30, -55 + Math.sin(a) * 30, Math.cos(a) * 40, -55 + Math.sin(a) * 40], 3, p.claro); }
      oval(g, 0, -122, 36, 30, p);
      oval(g, -22, -126, 12, 17, p, 0, p.borda); oval(g, 22, -126, 12, 17, p, 0, p.borda);
      // coroa
      g.fillStyle = '#ffd54a'; g.strokeStyle = p.borda; g.lineWidth = 4; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-28, -146); g.lineTo(-32, -184); g.lineTo(-14, -164); g.lineTo(0, -194); g.lineTo(14, -164); g.lineTo(32, -184); g.lineTo(28, -146); g.closePath(); g.fill(); g.stroke();
      asa(g, 82, -20, 92, 26, 0.5, p); asa(g, -82, -20, 92, 26, -0.5, p);
      asa(g, 66, 20, 64, 18, 0.85, p); asa(g, -66, 20, 64, 18, -0.85, p);
    },
    F(g, p) { // formiga-operária
      perna(g, [18, -72, 76, -112, 104, -176], 7, p);
      perna(g, [22, -46, 100, -46, 146, -10], 7, p);
      perna(g, [18, -22, 82, 34, 116, 118], 7, p);
      par(g, [24, -160, 46, -214, 92, -230], 6, p.borda);
      par(g, [16, -170, 30, -194, 10, -204], 8, p.borda);
      oval(g, 0, 110, 60, 82, p);
      for (const y of [80, 115, 150]) traco(g, [-44, y, 44, y], 3, p.escuro);
      oval(g, 0, 16, 16, 14, p, 0, p.escuro);
      oval(g, 0, -46, 28, 50, p);
      oval(g, 0, -138, 50, 44, p, 0, p.escuro);
      oval(g, -34, -146, 10, 14, p, 0, p.borda); oval(g, 34, -146, 10, 14, p, 0, p.borda);
    },
    G(g, p) { // gafanhoto
      par(g, [24, -82, 76, -108, 94, -152], 7, p.borda);
      par(g, [28, -46, 84, -36, 112, -2], 7, p.borda);
      // pernas de trás, grossas e dobradas para o salto
      for (const s of [1, -1]) {
        oval(g, s * 62, 70, 22, 76, p, s * -0.42);
        traco(g, [s * 92, 136, s * 58, 228], 8, p.borda);
        for (let i = 0; i < 4; i++) traco(g, [s * (86 - i * 8), 152 + i * 18, s * (96 - i * 8), 156 + i * 18], 3, p.borda);
      }
      oval(g, 0, 60, 38, 140, p);
      for (let y = 0; y < 190; y += 26) traco(g, [-28, y, 28, y], 3, p.escuro);
      asa(g, -16, 70, 130, 20, Math.PI / 2 - 0.05, p); asa(g, 16, 70, 130, 20, Math.PI / 2 + 0.05, p);
      oval(g, 0, -72, 46, 48, p, 0, p.escuro);
      oval(g, 0, -134, 34, 36, p);
      oval(g, -24, -140, 11, 15, p, 0, p.borda); oval(g, 24, -140, 11, 15, p, 0, p.borda);
      par(g, [10, -166, 34, -216, 62, -248], 4, p.borda);
    },
    E(g, p) { // aranha
      perna(g, [30, -66, 104, -150, 120, -232], 8, p);
      perna(g, [40, -46, 150, -96, 216, -70], 8, p);
      perna(g, [40, -24, 150, 10, 210, 70], 8, p);
      perna(g, [32, -6, 112, 80, 128, 170], 8, p);
      par(g, [16, -92, 30, -118, 20, -136], 10, p.borda);
      oval(g, 0, 92, 80, 98, p);
      // desenho no dorso
      g.fillStyle = p.claro;
      for (const [x, y, r] of [[0, 46, 12], [-30, 86, 10], [30, 86, 10], [0, 112, 10], [-22, 146, 8], [22, 146, 8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      oval(g, 0, -40, 54, 60, p, 0, p.escuro);
      for (const [x, y, r] of [[-12, -86, 8], [12, -86, 8], [-28, -78, 5], [28, -78, 5], [-20, -68, 4], [20, -68, 4], [-6, -72, 4], [6, -72, 4]]) oval(g, x, y, r, r, p, 0, p.claro);
    },
    C(g, p) { // besouro
      perna(g, [40, -78, 98, -110, 116, -170], 8, p);
      perna(g, [56, -6, 122, 4, 156, 56], 8, p);
      perna(g, [52, 60, 112, 120, 128, 194], 8, p);
      par(g, [18, -160, 40, -196, 72, -206], 6, p.borda);
      oval(g, -44, 62, 46, 130, p, 0.04);
      oval(g, 44, 62, 46, 130, p, -0.04);
      traco(g, [-30, -10, -36, 140], 6, p.claro); traco(g, [58, -10, 52, 140], 6, p.claro);
      oval(g, 0, -86, 76, 48, p, 0, p.escuro);
      oval(g, 0, -142, 40, 28, p, 0, p.borda);
      // chifre
      g.fillStyle = p.escuro; g.strokeStyle = p.borda; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-16, -150); g.quadraticCurveTo(-8, -220, 10, -236); g.quadraticCurveTo(4, -200, 16, -150); g.closePath(); g.fill(); g.stroke();
    },
    J(g, p) { // joaninha
      par(g, [56, -50, 102, -76, 114, -112], 9, p.borda);
      par(g, [70, 10, 124, 14, 140, 46], 9, p.borda);
      par(g, [60, 70, 108, 110, 116, 150], 9, p.borda);
      par(g, [16, -150, 30, -180, 46, -188], 5, p.borda);
      oval(g, 0, -130, 42, 30, p, 0, p.borda);
      oval(g, 0, -98, 74, 38, p, 0, p.borda);
      oval(g, -40, -104, 16, 12, p, 0, '#ffffff'); oval(g, 40, -104, 16, 12, p, 0, '#ffffff');
      oval(g, 0, 32, 124, 132, p);
      traco(g, [0, -96, 0, 162], 6, p.borda);
      g.fillStyle = p.borda;
      for (const [x, y, r] of [[-60, -20, 24], [60, -20, 24], [-78, 58, 20], [78, 58, 20], [-40, 110, 18], [40, 110, 18], [-26, 32, 14], [26, 32, 14]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(-56, -50, 26, 12, -0.5, 0, TAU); g.fill();
    },
    R(g, p) { // tatuzinho
      for (let i = 0; i < 7; i++) par(g, [70, -110 + i * 36, 108, -100 + i * 38], 7, p.borda);
      par(g, [30, -170, 60, -212, 96, -222], 7, p.borda);
      oval(g, 0, -10, 104, 178, p);
      // placas da carapaça, uma sobre a outra
      g.save(); g.beginPath(); g.ellipse(0, -10, 104, 178, 0, 0, TAU); g.clip();
      for (let y = -130; y < 170; y += 30) {
        g.beginPath(); g.ellipse(0, y, 112, 26, 0, 0, Math.PI);
        g.lineWidth = 5; g.strokeStyle = p.borda; g.stroke();
        g.beginPath(); g.ellipse(0, y - 6, 100, 18, 0, 0.3, Math.PI - 0.3);
        g.lineWidth = 3; g.strokeStyle = p.claro; g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1;
      }
      g.restore();
      g.lineWidth = 5; g.strokeStyle = p.borda; g.beginPath(); g.ellipse(0, -10, 104, 178, 0, 0, TAU); g.stroke();
      oval(g, 0, -168, 62, 26, p, 0, p.escuro);
      oval(g, -28, -172, 8, 8, p, 0, p.borda); oval(g, 28, -172, 8, 8, p, 0, p.borda);
      for (const s of [1, -1]) oval(g, s * 22, 172, 14, 18, p, 0, p.escuro);
    },
    M(g, p) { // mosquito
      par(g, [10, -54, 110, -150, 150, -246], 6, p.borda);
      par(g, [12, -36, 150, -50, 238, -14], 6, p.borda);
      par(g, [12, -20, 118, 90, 160, 236], 6, p.borda);
      asa(g, 70, 30, 112, 20, 1.18, p); asa(g, -70, 30, 112, 20, -1.18, p);
      traco(g, [0, -10, 0, 196], 32, p.borda);
      traco(g, [0, -10, 0, 196], 22, p.cor);
      for (let y = 20; y < 190; y += 28) traco(g, [-10, y, 10, y], 5, p.escuro);
      oval(g, 0, -42, 34, 40, p, 0, p.escuro);
      oval(g, 0, -94, 22, 20, p);
      oval(g, -14, -98, 9, 12, p, 0, p.borda); oval(g, 14, -98, 9, 12, p, 0, p.borda);
      // ferrão comprido e antenas peludas
      traco(g, [0, -112, 0, -214], 5, p.borda);
      for (const s of [1, -1]) {
        traco(g, [s * 8, -110, s * 34, -166], 3, p.borda);
        for (let i = 1; i < 6; i++) { const x = s * (8 + i * 4.3), y = -110 - i * 9.3; traco(g, [x - 8, y + 2, x + 8, y - 2], 2, p.borda); }
      }
    },
    L(g, p) { // libélula
      asa(g, 108, -78, 108, 26, -0.08, p); asa(g, -108, -78, 108, 26, 0.08, p);
      asa(g, 106, -24, 104, 30, 0.1, p); asa(g, -106, -24, 104, 30, -0.1, p);
      traco(g, [0, -30, 0, 222], 24, p.borda);
      traco(g, [0, -30, 0, 222], 15, p.cor);
      for (let y = 0; y < 220; y += 24) traco(g, [-9, y, 9, y], 4, p.borda);
      oval(g, 0, -60, 30, 40, p);
      oval(g, 0, -108, 26, 20, p, 0, p.escuro);
      oval(g, -20, -116, 20, 20, p, 0, p.claro); oval(g, 20, -116, 20, 20, p, 0, p.claro);
    },
    B(g, p) { // minhoca
      const a = [-110, 190], b = [-220, -10], c = [150, 120], d = [70, -150];
      const caminho = w => { g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(b[0], b[1], c[0], c[1], d[0], d[1]); g.lineWidth = w; g.lineCap = 'round'; };
      caminho(62); g.strokeStyle = p.borda; g.stroke();
      caminho(50); g.strokeStyle = p.cor; g.stroke();
      g.save(); g.translate(-7, -7); caminho(14); g.strokeStyle = p.claro; g.globalAlpha = 0.6; g.stroke(); g.restore();
      // anéis do corpo e a faixa clara
      for (let i = 1; i < 30; i++) {
        const t = i / 30, q = bezier(a, b, c, d, t), r = bezier(a, b, c, d, t + 0.01);
        const ang = Math.atan2(r[1] - q[1], r[0] - q[0]), nx = -Math.sin(ang) * 23, ny = Math.cos(ang) * 23;
        traco(g, [q[0] - nx, q[1] - ny, q[0] + nx, q[1] + ny], i >= 21 && i <= 23 ? 14 : 3, i >= 21 && i <= 23 ? p.claro : p.borda);
      }
    }
  };

  // desenha o bicho t num canvas quadrado de tamanho tam
  function desenhar(canvas, t, cor, borda) {
    const g = canvas.getContext('2d'), tam = canvas.width;
    g.clearRect(0, 0, tam, tam);
    g.save(); g.translate(tam / 2, tam / 2); g.scale(tam / 512, tam / 512);
    if (BICHOS[t]) BICHOS[t](g, paleta(cor, borda));
    g.restore();
    return canvas;
  }
  const api = { desenhar, misturar, tipos: Object.keys(BICHOS) };
  raiz.Desenhos = api;
})(window);
