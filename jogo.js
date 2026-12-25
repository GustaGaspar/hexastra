// Hexastra - cena 3D, interface e fluxo da partida
(function () {
  'use strict';
  const R = window.Regras, IA = window.IA, T = window.THREE, D = window.Desenhos;
  const $ = s => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const RAPIDO = params.has('rapido');
  const ALT = 0.42, RAIZ3 = Math.sqrt(3), TAU = Math.PI * 2;
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  const JOG = [
    { nome: 'Branco', corpo: 0xf2eee6, brilho: 0xff8a1e, fig: 0xe04a06, emis: 0.5, halo: 0.4, rug: 0.4, met: 0.05, css: '#f1e6d2' },
    { nome: 'Preto', corpo: 0x17181f, brilho: 0x4fd6ff, fig: 0x4fd6ff, emis: 1.5, halo: 1, rug: 0.34, met: 0.25, css: '#5ad8ff' },
    { nome: 'Laranja', corpo: 0xe8701c, brilho: 0xffa24a, fig: 0xffb366, emis: 0.6, halo: 0.6, rug: 0.38, met: 0.1, css: '#ff8a2a' },
    { nome: 'Amarelo', corpo: 0xf0c020, brilho: 0xffe066, fig: 0xffe680, emis: 0.55, halo: 0.6, rug: 0.38, met: 0.1, css: '#ffd23a' },
    { nome: 'Pulsar', corpo: 0x3a4270, brilho: 0xcfeeff, fig: 0xcfeeff, emis: 1.5, halo: 1, rug: 0.32, met: 0.3, css: '#cfeeff' }
  ];
  // nomes vêm do config.js (o que faltar usa o padrão)
  const PADRAO = {
    S: ['Abelha-rainha', 'Abelhas-rainhas', true], F: ['Formiga', 'Formigas', true], G: ['Gafanhoto', 'Gafanhotos', false],
    E: ['Aranha', 'Aranhas', true], C: ['Besouro', 'Besouros', false], J: ['Joaninha', 'Joaninhas', true],
    R: ['Tatuzinho', 'Tatuzinhos', false], M: ['Mosquito', 'Mosquitos', false], L: ['Libélula', 'Libélulas', true], B: ['Minhoca', 'Minhocas', true],
    T: ['Centopeia', 'Centopeias', true], A: ['Barata', 'Baratas', true], Y: ['Mosca', 'Moscas', true], Q: ['Carrapato', 'Carrapatos', false]
  };
  const CFG = (window.HEXASTRA_CONFIG && window.HEXASTRA_CONFIG.pecas) || {};
  const PC = {};
  for (const t of R.ORDEM) {
    const d = PADRAO[t], c = CFG[t] || {};
    const nome = String(c.nome || d[0]).trim() || d[0];
    PC[t] = {
      nome, plural: String(c.plural || (c.nome ? nome + 's' : d[1])), feminino: c.feminino === undefined ? d[2] : !!c.feminino,
    };
  }
  // {S} nome, {S+} plural, {o:S} artigo/terminação (o/a), também O, seu, um, do, ele, nele
  const FEM = { o: 'a', O: 'A', seu: 'sua', um: 'uma', do: 'da', ele: 'ela', nele: 'nela', dele: 'dela' };
  const preencher = s => s.replace(/\{(?:(o|O|seu|um|do|ele|nele|dele):)?([A-Z])(\+)?\}/g, (_, g, t, p) => {
    if (!PC[t]) return _;
    if (g) return PC[t].feminino ? FEM[g] : g;
    return p ? PC[t].plural : PC[t].nome;
  });
  const INFO = {
    S: 'Anda 1 espaço, deslizando em volta do ninho. Se for cercad{o:S} pelos 6 lados, você perde. Não pode ser a sua 1ª peça e tem que entrar até a sua 4ª jogada; antes disso você não move peças.',
    F: 'Anda quantos espaços quiser por fora do ninho, sempre encostad{o:F} nele. Não passa por frestas apertadas.',
    G: 'Salta em linha reta por cima de uma ou mais peças emendadas e cai no primeiro espaço vazio depois da fila.',
    E: 'Anda exatamente 3 espaços pela borda do ninho, sem voltar para onde saiu e sem passar por cima de peças.',
    C: 'Anda 1 espaço e pode subir em cima de outra peça (cobre e trava a de baixo) ou descer para um espaço vazio ao lado. Não passa entre duas pilhas da altura dele ou mais altas.',
    J: '3 passos: 2 por cima de outras peças e 1 descendo para um espaço vazio.',
    R: 'Ou anda 1 espaço deslizando, ou fica parad{o:R} e muda uma peça vizinha (sozinha no chão) para outro espaço vazio em volta {dele:R}, sem partir o ninho. Clique {nele:R}, depois na peça marcada e no lugar novo dela.',
    M: 'Na sua vez, copia o movimento de qualquer peça encostada {nele:M} (menos outr{o:M} {M}). Copia também os poderes ({R}, {T}, {Q}). Copiando {um:Y} {Y}, anda 2 espaços, ou 1 junto com {um:Y} {Y} sua. Encostad{o:M} n{o:B} {B}, na sua vez também vira {B}. Em cima do ninho, anda como {C}.',
    L: 'Voa por cima do ninho e para exatamente 2 espaços à frente: em cima de uma peça (prende a de baixo) ou no chão encostad{o:L} no ninho.',
    T: 'Fica parad{o:T} e troca de lugar com uma peça vizinha do chão, sem nada em cima, de qualquer cor (vale mesmo em fresta apertada e segurando o ninho). As duas ficam tontas na jogada seguinte. Só anda 1 espaço deslizando se não tiver com quem trocar.',
    A: 'Sobe numa peça sua encostada, anda quantos espaços quiser só por cima de pilhas com peça sua no topo e desce num espaço vazio. Nunca termina em cima do ninho.',
    Y: 'Anda exatamente 2 espaços, sem voltar. Pode passar por cima das peças no caminho, mas tem que terminar no chão (nunca para em cima de peça). Com duas {Y+} na mesa, pode mover cada uma 1 espaço na mesma vez.',
    Q: 'Ou anda 1 espaço deslizando, ou fica parad{o:Q} e faz uma jogada completa com uma peça rival encostada {nele:Q}, com o movimento e o poder dela. A peça controlada fica tonta na jogada seguinte.',
    B: 'Anda 1 espaço, deslizando. Peças rivais encostadas {nele:B} não se movem ({o:S} {S} rival escapa). {C} ou {L} em cima {dele:B} desfaz o nó.'
  };
  for (const t of R.ORDEM) INFO[t] = { nome: PC[t].nome, txt: preencher(INFO[t]) };
  INFO.X = { nome: 'Pulsar', txt: preencher('Neutro. Fica no centro e nunca se move. Conta para cercar {um:S} {S}.') };
  const MOTIVO = {
    ponte: 'Essa peça está segurando o ninho: se sair, ele se parte em dois.',
    gravidade: preencher('Presa: tem {um:B} {B} rival encostad{o:B} nela.'),
    semSol: preencher('Enquanto {o:S} {seu:S} {S} não estiver na mesa, você só pode colocar peças.'),
    morto: 'Peça morta: não tem dono e ninguém move.',
    tonto: 'Essa peça foi mexida por um poder na última jogada: ela não se mexe nesta.',
    semLeva: 'Como não pode sair do lugar, só poderia usar o poder parado, e agora nenhuma peça vizinha serve para isso.',
    semCopia: preencher('{O:M} {M} copia quem encosta {nele:M}, e agora só encosta em outr{o:M} {M}.'),
    semSaida: 'Não tem para onde ir: os espaços em volta estão ocupados ou apertados demais para ela passar.'
  };

  // cores do desenho de cada lado e ícones (reserva, cartão e regras)
  const corHex = n => '#' + n.toString(16).padStart(6, '0');
  const bordaDe = c => (c === 0 ? '#3b1606' : D.misturar(corHex(JOG[c].fig), '#000000', 0.5));
  const ICONES = {};
  function iconeURL(t, c) {
    const ch = t + c;
    if (!ICONES[ch]) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 128;
      ICONES[ch] = D.desenhar(cv, t, corHex(JOG[c].fig), bordaDe(c)).toDataURL();
    }
    return ICONES[ch];
  }
  // textos e ícones da página com os nomes do config.js
  document.querySelectorAll('[data-preencher]').forEach(el => { el.innerHTML = preencher(el.innerHTML); });
  document.querySelectorAll('img[data-ic]').forEach(el => { el.src = iconeURL(el.dataset.ic, 0); });

  // ---------- renderizador e cena ----------
  const canvas = $('#cena');
  // gráficos: leve (celular: sem sombra e sem enfeites), normal, lindo (PC: brilho, reflexo e sombra fina)
  const GRAFICOS = ['leve', 'normal', 'lindo'];
  let graf = matchMedia('(pointer: coarse)').matches ? 'leve' : 'lindo';
  try { const v = localStorage.getItem('hexastra.graficos'); if (GRAFICOS.includes(v)) graf = v; } catch (err) { /* sem armazenamento */ }
  let leve = graf === 'leve';
  let render;
  try { render = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (err) { console.error(err); $('#semGL').style.display = 'flex'; return; }
  render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  render.shadowMap.enabled = !leve;
  render.shadowMap.type = T.PCFSoftShadowMap;
  render.toneMapping = T.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.1;
  const cena = new T.Scene();
  const cam = new T.PerspectiveCamera(40, 1, 0.1, 1500);

  function texCanvas(w, h, desenhar, linear) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    desenhar(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = linear ? T.NoColorSpace : T.SRGBColorSpace;
    return t;
  }
  const texBrilho = texCanvas(128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,.5)');
    gr.addColorStop(0.55, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  function halo(cor, tam, opac) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: texBrilho, color: cor, opacity: opac, transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false }));
    s.scale.setScalar(tam);
    return s;
  }

  // céu, estrelas e duas nuvens de cor ao fundo
  (function () {
    const ceu = new T.Mesh(new T.SphereGeometry(900, 24, 16), new T.MeshBasicMaterial({
      map: texCanvas(4, 256, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#03040b'); gr.addColorStop(0.4, '#090d27'); gr.addColorStop(0.55, '#171038');
        gr.addColorStop(0.72, '#0a0c24'); gr.addColorStop(1, '#03040b');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }), side: T.BackSide, depthWrite: false, toneMapped: false
    }));
    ceu.renderOrder = -30;
    cena.add(ceu);
    cena.userData.ceuMalha = ceu;
    const grupo = new T.Group();
    for (const [n, tam] of [[1700, 4], [240, 8]]) {
      const P = new Float32Array(n * 3), C = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const z = Math.random() * 2 - 1, a = Math.random() * TAU, r = Math.sqrt(1 - z * z);
        P[i * 3] = r * Math.cos(a) * 800; P[i * 3 + 1] = z * 800; P[i * 3 + 2] = r * Math.sin(a) * 800;
        const b = 0.6 + Math.pow(Math.random(), 2) * 0.4, m = Math.random();
        C[i * 3] = b * (m < 0.3 ? 1 : 0.82); C[i * 3 + 1] = b * 0.9; C[i * 3 + 2] = b * (m > 0.6 ? 1 : 0.84);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(P, 3));
      geo.setAttribute('color', new T.BufferAttribute(C, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ size: tam, sizeAttenuation: false, map: texBrilho, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
      pts.renderOrder = -25;
      grupo.add(pts);
    }
    for (const [cor, x, y, z, tam, op] of [[0x6a2fd0, -520, -160, -560, 1000, 0.42], [0x0f6fa0, 600, -260, 380, 900, 0.34]]) {
      const s = halo(cor, tam, op);
      s.material.depthTest = true; s.position.set(x, y, z); s.renderOrder = -26;
      grupo.add(s);
    }
    cena.add(grupo);
    cena.userData.ceu = grupo;
  })();

  // mesa de vidro escuro que some nas bordas
  const mesa = new T.Mesh(new T.CircleGeometry(70, 72), new T.MeshStandardMaterial({
    color: 0x0b1030, roughness: 0.55, metalness: 0.2, transparent: true, opacity: 0.9, depthWrite: false,
    alphaMap: texCanvas(256, 256, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, '#ddd'); gr.addColorStop(0.75, '#333'); gr.addColorStop(1, '#000');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    }, true)
  }));
  mesa.rotation.x = -Math.PI / 2; mesa.position.y = -0.01; mesa.receiveShadow = true; mesa.renderOrder = -10;
  cena.add(mesa);

  const hemi = new T.HemisphereLight(0xa9bcff, 0x15122b, 1.15);
  cena.add(hemi);
  const luzSol = new T.DirectionalLight(0xfff1dc, 2.5);
  luzSol.castShadow = !leve;
  luzSol.shadow.mapSize.setScalar(graf === 'lindo' ? 4096 : 2048);
  Object.assign(luzSol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
  luzSol.shadow.bias = -0.0004; luzSol.shadow.normalBias = 0.03; luzSol.shadow.radius = 4;
  cena.add(luzSol, luzSol.target);
  const luzContra = new T.DirectionalLight(0x7868ff, 0.9);
  cena.add(luzContra, luzContra.target);

  // cenário escolhido no menu (fica salvo no navegador)
  const FUNDO = Fundos.criar({ T, cena, render, texCanvas, halo, texBrilho, mesa, ceuMalha: cena.userData.ceuMalha, ceuGrupo: cena.userData.ceu, hemi, luzSol, luzContra });
  let fundoSalvo = 'espaco';
  try { fundoSalvo = localStorage.getItem('hexastra.fundo') || 'espaco'; } catch (err) { /* sem armazenamento */ }
  FUNDO.aplicar(fundoSalvo);
  FUNDO.leve(leve);

  // ---------- geometrias e materiais ----------
  const GEO = {};
  (function () {
    const bev = 0.05, rt = 0.93, f = new T.Shape();
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, x = Math.cos(a) * (rt - bev), y = Math.sin(a) * (rt - bev);
      if (i) f.lineTo(x, y); else f.moveTo(x, y);
    }
    f.closePath();
    GEO.hex = new T.ExtrudeGeometry(f, { depth: ALT - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3 });
    GEO.hex.rotateX(-Math.PI / 2); GEO.hex.translate(0, bev, 0);
    const plano = g => g.rotateX(-Math.PI / 2);
    GEO.aro = plano(new T.RingGeometry(0.71, 0.765, 6, 1));
    GEO.marcFundo = plano(new T.CircleGeometry(0.8, 6));
    GEO.marcAro = plano(new T.RingGeometry(0.73, 0.86, 6, 1));
    GEO.hoverAro = plano(new T.RingGeometry(0.96, 1.05, 6, 1));
    GEO.esfera = new T.SphereGeometry(1, 28, 18);
    GEO.raio = new T.ConeGeometry(0.075, 0.22, 4).rotateZ(-Math.PI / 2);
    GEO.anelPlaneta = new T.TorusGeometry(0.41, 0.03, 8, 56).rotateX(Math.PI / 2).scale(1, 0.45, 1);
    GEO.cauda = new T.ConeGeometry(0.15, 0.64, 18, 1, true).rotateZ(Math.PI / 2).translate(-0.32, 0, 0);
    GEO.disco = plano(new T.RingGeometry(0.21, 0.52, 56));
    GEO.anelFino = new T.TorusGeometry(0.222, 0.022, 8, 44).rotateX(Math.PI / 2);
    GEO.octa = new T.OctahedronGeometry(1);
    GEO.rocha = new T.IcosahedronGeometry(1, 1);
    const pr = GEO.rocha.attributes.position;
    // tremido pela posição: vértices repetidos recebem o mesmo valor (sem rachaduras)
    for (let i = 0; i < pr.count; i++) {
      const x = pr.getX(i), y = pr.getY(i), z = pr.getZ(i);
      const f = 0.78 + ((Math.sin(Math.round(x * 97) * 12.9898 + Math.round(y * 97) * 78.233 + Math.round(z * 97) * 37.719) * 43758.5453) % 1 + 1) % 1 * 0.38;
      pr.setXYZ(i, x * f, y * f, z * f);
    }
    GEO.rocha.computeVertexNormals();
    GEO.caixa = new T.BoxGeometry(1, 1, 1);
    GEO.jato = new T.CylinderGeometry(0.02, 0.09, 0.8, 12, 1, true).translate(0, 0.4, 0);
    GEO.casca = new T.TorusGeometry(0.3, 0.025, 8, 48).rotateX(Math.PI / 2);
    GEO.feixe = new T.CylinderGeometry(0.2, 0.012, 2.4, 14, 1, true).translate(0, 1.2, 0);
    // lua crescente: círculo grande menos um círculo deslocado
    const R1 = 0.36, R2 = 0.31, d = 0.17;
    const xi = (R1 * R1 - R2 * R2 + d * d) / (2 * d), yi = Math.sqrt(R1 * R1 - xi * xi);
    const a1 = Math.atan2(yi, xi), a2 = Math.atan2(yi, xi - d), lua = new T.Shape();
    lua.absarc(0, 0, R1, a1, TAU - a1, false);
    lua.absarc(d, 0, R2, TAU - a2, a2, true);
    GEO.lua = new T.ExtrudeGeometry(lua, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2, curveSegments: 28 });
    GEO.lua.translate(0.1, 0, 0); GEO.lua.rotateX(-Math.PI / 2);
    GEO.estampa = plano(new T.PlaneGeometry(1.36, 1.36));
  })();

  const texDisco = texCanvas(256, 256, (g, w) => {
    const c = w / 2;
    const gr = g.createRadialGradient(c, c, c * 0.4, c, c, c);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 70; i++) {
      const r = c * (0.42 + Math.random() * 0.56), a0 = Math.random() * TAU;
      g.strokeStyle = `rgba(0,0,0,${0.25 + Math.random() * 0.5})`; g.lineWidth = 1 + Math.random() * 3;
      g.beginPath(); g.arc(c, c, r, a0, a0 + 0.4 + Math.random() * 1.6); g.stroke();
    }
  });

  const MAT = {
    corpo: JOG.map(j => new T.MeshStandardMaterial({ color: j.corpo, roughness: j.rug, metalness: j.met })),
    morto: new T.MeshStandardMaterial({ color: 0x4a4854, roughness: 0.8, metalness: 0 }),
    aroMorto: new T.MeshBasicMaterial({ color: 0x6d6a78 }),
    aro: JOG.map(j => new T.MeshBasicMaterial({ color: j.brilho, toneMapped: false })),
    luz: JOG.map(j => new T.MeshStandardMaterial({ color: j.fig, emissive: j.fig, emissiveIntensity: j.emis, roughness: 0.35 })),
    astro: JOG.map(j => new T.MeshStandardMaterial({ color: j.fig, emissive: j.fig, emissiveIntensity: j.emis * 0.3, roughness: 0.55 })),
    cauda: JOG.map(j => new T.MeshBasicMaterial({ color: j.fig, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide, toneMapped: false })),
    disco: JOG.map(j => new T.MeshBasicMaterial({ color: j.fig, map: texDisco, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })),
    feixe: new T.MeshBasicMaterial({ color: 0x8fd4ff, transparent: true, opacity: 0.1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }),
    preto: new T.MeshBasicMaterial({ color: 0x000000 })
  };
  const malha = (geo, mat, escala) => { const m = new T.Mesh(geo, mat); if (escala) m.scale.setScalar(escala); return m; };

  // ---------- desenho do bicho estampado em cima da peça ----------
  const TEX = {}, MATEST = {};
  function texBicho(t, c) {
    const ch = t + c;
    if (!TEX[ch]) {
      TEX[ch] = texCanvas(512, 512, g => D.desenhar(g.canvas, t, corHex(JOG[c].fig), bordaDe(c)));
      TEX[ch].anisotropy = render.capabilities.getMaxAnisotropy();
    }
    return TEX[ch];
  }
  function matBicho(t, c) {
    const tex = texBicho(t, c);
    return new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: c === 0 ? 0.12 : 0.5, roughness: 0.6, transparent: true, alphaTest: 0.04, depthWrite: false });
  }
  const FIG = {
    X() {
      const g = new T.Group();
      const m = new T.MeshStandardMaterial({ color: 0xcfeeff, emissive: 0x8fd4ff, emissiveIntensity: 1.5, roughness: 0.25 });
      const cristal = new T.Mesh(GEO.octa, m), h = halo(0x8fd4ff, 2.4, 0.35), farol = new T.Group();
      cristal.scale.set(0.24, 0.4, 0.24); cristal.position.y = 0.58; h.position.y = 0.58; farol.position.y = 0.58;
      for (const s of [1, -1]) { const f = new T.Mesh(GEO.feixe, MAT.feixe); f.rotation.z = s * 0.75; farol.add(f); }
      g.add(cristal, h, farol);
      g.userData.anim = t => {
        cristal.rotation.y = t * 1.1; farol.rotation.y = t * 0.8;
        const p = Math.pow(Math.max(0, Math.sin(t * 2.4)), 6);
        m.emissiveIntensity = 1.3 + p * 2.2; h.material.opacity = 0.3 + p * 0.3; h.scale.setScalar(2.4 + p * 0.5);
      };
      g.userData.partes = { m };
      return g;
    }
  };

  function figura(t, c) {
    if (t === 'X') return FIG.X();
    const g = new T.Group(), ch = t + c;
    // a Abelha-rainha tem material próprio porque apaga sozinho no fim
    const m = t === 'S' ? matBicho(t, c) : (MATEST[ch] = MATEST[ch] || matBicho(t, c));
    const est = new T.Mesh(GEO.estampa, m);
    est.position.y = 0.008;
    g.add(est);
    g.userData.anim = () => {};
    if (t === 'S') {
      const opac = 0.45 * JOG[c].halo + 0.15, h = halo(JOG[c].brilho, 1.1, opac);
      h.position.set(0, 0.06, -0.44); // brilho na coroa
      g.add(h);
      g.userData.anim = tm => { const p = 0.7 + Math.pow(Math.sin(tm * 1.8) * 0.5 + 0.5, 3) * 0.6; if (m.emissive.r > 0.05) h.material.opacity = opac * p; };
      g.userData.partes = { m, halo: h, opac, cor: m.color.clone(), em: m.emissive.clone() };
    }
    return g;
  }
  // ---------- animações ----------
  const tweens = [];
  const facil = {
    lin: k => k,
    io: k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
    o: k => 1 - Math.pow(1 - k, 3),
    volta: k => 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2)
  };
  function tween(dur, fn, ease) {
    if (RAPIDO || dur <= 0) { fn(1); return Promise.resolve(); }
    return new Promise(res => tweens.push({ t: 0, dur, fn, ease: ease || facil.io, res }));
  }
  const espera = s => tween(s, () => {}, facil.lin);

  // ---------- estado da partida ----------
  let estado = R.novoEstado();
  let cfg = { jogo: 'duelo', lados: 4, modo: 'cpu', nivel: 'normal', lado: 0 };
  let partida = 0, jogoAtivo = false, ocupado = true, passes = 0, motivoEmpate = '';
  let sel = null, alvos = new Map(), historico = [], vistas = new Map();
  let pendente = null, faltaConfirmar = 0, jogadaPendente = 0; // online: jogada feita e ainda não confirmada
  // online: pré-jogadas (pre = escolhendo, filaPre = fila guardada para as suas próximas vezes)
  let pre = null;
  const filaPre = [];
  let hoverK = null, cartaoHover = null, focoFim = false;
  const pecas = new Map();
  // online: quem criou a sala roda os bots e manda as jogadas deles
  const botDaVez = () => online() && ON.host && !!ON.bots[ON.jogadores[R.assento(estado)]];
  const ehCPU = () => cfg.modo === 'demo' || (cfg.modo === 'cpu' && R.assento(estado) !== cfg.lado) || botDaVez();
  // online: vez do outro jogador (a jogada chega pela conexão)
  const online = () => cfg.modo === 'online';
  const remoto = () => online() && R.assento(estado) !== cfg.lado && !botDaVez();
  const travado = () => ehCPU() || remoto();
  const treino = () => cfg.modo === 'treino';
  const duplas = () => estado.modo === 'duplas';
  const nomeLado = c => (duplas() ? 'Time ' : '') + JOG[c].nome;
  const corAssento = s => (duplas() ? JOG[s % 2].nome + ' ' + (s < 2 ? 1 : 2) : JOG[s].nome);
  // online: usa o nome que cada jogador escolheu
  const nomeAssento = s => (online() ? ON.nomes[ON.jogadores[s]] : cfg.modo === 'cpu' && s === cfg.lado ? limparNome($('#onApelido').value) : cfg.modo === 'cpu' && estado.n === 2 && !duplas() ? nomeBot(cfg.nivel) : '') || corAssento(s);
  // nível do bot que joga com a cor c (null = gente)
  function botDaMao(c) {
    if (cfg.modo === 'demo') return cfg.nivel;
    if (cfg.modo === 'cpu') return c !== minhaCor() ? cfg.nivel : null;
    if (!online()) return null;
    for (const s of duplas() ? [c, c + 2] : [c]) { const n = ON.bots[ON.jogadores[s]]; if (n) return n; }
    return null;
  }
  const obrigaSol = () => R.solObrigatorio(estado, estado.vez);
  const minhaCor = () => (duplas() ? cfg.lado % 2 : cfg.lado);
  const podePremover = () => online() && jogoAtivo && !ON.espectador && cfg.lado >= 0 && estado.fim === null && !pendente && travado();

  // ---------- bots com rosto: cada nível vira um personagem (a força da IA não muda) ----------
  // retratos desenhados aqui mesmo em SVG (nada de fotos)
  const olhos = (y, r) => `<circle cx="27" cy="${y}" r="${r}" fill="#1b1830"/><circle cx="37" cy="${y}" r="${r}" fill="#1b1830"/><circle cx="27.7" cy="${y - 0.7}" r="${r * 0.38}" fill="#fff"/><circle cx="37.7" cy="${y - 0.7}" r="${r * 0.38}" fill="#fff"/>`;
  function retrato(o) {
    const cy = o.cy || 30;
    return `<svg class="rosto" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${o.fundo}"/><circle cx="32" cy="24" r="26" fill="#fff" opacity=".05"/>` + (o.atras || '') +
      `<path d="M5 66c0-13 11-20 27-20s27 7 27 20z" fill="${o.roupa}"/>` + (o.gola || '') + (o.costas || '') +
      `<path d="M27 38h10v9q-5 4-10 0z" fill="${o.pele}"/><path d="M27 41q5 3 10 0v-3H27z" fill="#000" opacity=".16"/>` +
      `<circle cx="${32 - o.rx}" cy="${cy + 1}" r="3.2" fill="${o.pele}"/><circle cx="${32 + o.rx}" cy="${cy + 1}" r="3.2" fill="${o.pele}"/>` +
      `<ellipse cx="32" cy="${cy}" rx="${o.rx}" ry="${o.ry}" fill="${o.pele}"/>` + o.rosto + (o.frente || '') + '</svg>';
  }
  const BOTS = {
    iniciante: { nome: 'Pedrinho', estrelas: 1, txt: 'Pedrinho tem 8 anos e está aprendendo agora. Erra bastante e deixa muita coisa passar.',
      svg: retrato({ fundo: '#2b3a7a', roupa: '#ffc23a', pele: '#e8ac7e', rx: 14, ry: 14, cy: 31,
        gola: '<path d="M26 47l6 5 6-5" fill="none" stroke="#e0941a" stroke-width="2"/>',
        rosto: olhos(31, 2.3) + '<path d="M24.5 26.5q2.5-1.5 5 0M34.5 26.5q2.5-1.5 5 0" stroke="#6b3d1c" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="23.5" cy="36" r="2.6" fill="#ff6b6b" opacity=".35"/><circle cx="40.5" cy="36" r="2.6" fill="#ff6b6b" opacity=".35"/><g fill="#b5764a"><circle cx="24" cy="33.6" r=".6"/><circle cx="26" cy="34.6" r=".6"/><circle cx="38" cy="34.6" r=".6"/><circle cx="40" cy="33.6" r=".6"/></g><path d="M27 37.5q5 5.5 10 0z" fill="#7a2b1f"/><path d="M28.6 37.9h6.8q-3.4 1.6-6.8 0z" fill="#fff"/>',
        frente: '<path d="M18 30c-1-9 5-14 14-14s15 5 14 14c-2-3-4-5-7-5-1 2-4 3-7 2-3 1-6 0-7-2-3 0-5 2-7 5z" fill="#6b3d1c"/><path d="M31 16c0-4 3-6 6-5-2 1-3 3-3 5z" fill="#6b3d1c"/>' }) },
    facil: { nome: 'Bia', estrelas: 2, txt: 'Bia joga por diversão. Conhece as regras, mas se distrai e deixa brechas.',
      svg: retrato({ fundo: '#4a2d6e', roupa: '#2ec4b6', pele: '#8d5a3b', rx: 12.5, ry: 14.5,
        atras: '<circle cx="32" cy="26" r="17" fill="#24160f"/><circle cx="17.5" cy="34" r="7" fill="#24160f"/><circle cx="46.5" cy="34" r="7" fill="#24160f"/>',
        rosto: olhos(30, 1.9) + '<path d="M24.5 26q2.5-1.5 5 0M34.5 26q2.5-1.5 5 0" stroke="#24160f" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M28 36.3q4 3 8 0" stroke="#4a1f14" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="19.5" cy="35" r="1.6" fill="#ffd23a"/><circle cx="44.5" cy="35" r="1.6" fill="#ffd23a"/>',
        frente: '<path d="M20 25c1-7 6-10 12-10s11 3 12 10c-3-2-5-4-6-6-2 2-5 3-8 2-2 2-5 3-10 4z" fill="#24160f"/>' }) },
    normal: { nome: 'Carlos', estrelas: 3, txt: 'Carlos joga no clube toda semana. Não perdoa erro bobo.',
      svg: retrato({ fundo: '#1f4256', roupa: '#3d7bff', pele: '#c68a5e', rx: 13, ry: 15,
        gola: '<path d="M25 46l7 7 7-7-7 3z" fill="#e8ecff"/>',
        rosto: olhos(30, 1.7) + '<path d="M24 24.5h5.5M34.5 24.5h5.5" stroke="#2a2020" stroke-width="1.6" stroke-linecap="round"/><g fill="none" stroke="#1d1d28" stroke-width="1.4"><rect x="22.5" y="26.5" width="9" height="7" rx="2.5"/><rect x="32.5" y="26.5" width="9" height="7" rx="2.5"/><path d="M31.5 29.5h1M22.5 29l-3-1M41.5 29l3-1"/></g><path d="M26 35.5q3-2.5 6-.6 3-1.9 6 .6-3 1.4-6 .4-3 1-6-.4z" fill="#2a2020"/><path d="M29 38.2q3 1.6 6 0" stroke="#5a2a1a" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
        frente: '<path d="M19 26c0-8 6-12 13-12s13 4 13 12c-1-3-3-5-5-5-3 1-13 1-16 0-2 0-4 2-5 5z" fill="#2a2020"/><path d="M19.4 25.6c.5-1.5 1.3-2.6 2.3-3.3M44.6 25.6c-.5-1.5-1.3-2.6-2.3-3.3" stroke="#9a96a6" stroke-width="1.2" fill="none"/>' }) },
    dificil: { nome: 'Marina', estrelas: 4, txt: 'Marina é campeã da cidade. Pensa várias jogadas à frente.',
      svg: retrato({ fundo: '#4b2340', roupa: '#ff7a1e', pele: '#f2c9a6', rx: 12.5, ry: 14.5,
        costas: '<path d="M17 30c0-12 6-17 15-17s15 5 15 17v21c-3 1.5-6 1.5-9 0V38H26v13c-3 1.5-6 1.5-9 0z" fill="#b8402a"/>',
        rosto: olhos(30, 1.8) + '<path d="M24 26.6l5-1.3M40 26.6l-5-1.3" stroke="#8a2e1d" stroke-width="1.5" stroke-linecap="round"/><circle cx="24" cy="34.5" r="2.2" fill="#ff6b6b" opacity=".25"/><circle cx="40" cy="34.5" r="2.2" fill="#ff6b6b" opacity=".25"/><path d="M28.5 36.6q3.5 2 7-.6" stroke="#a33a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="19.5" cy="35" r="1.3" fill="#eef0ff"/>',
        frente: '<path d="M19.5 28c0-9 5-14 12.5-14 7 0 12.5 5 12.5 13-6 0-11-3-14-8-2 5-6 8-11 9z" fill="#d0502f"/>' }) },
    impossivel: { nome: 'Mestre Akira', estrelas: 5, txt: 'Mestre Akira joga há 50 anos. Quase nunca erra.',
      svg: retrato({ fundo: '#2c2350', roupa: '#7a3fb0', pele: '#e9c39a', rx: 12.5, ry: 15, cy: 29,
        gola: '<path d="M22 47l10 14 10-14" fill="none" stroke="#f0d28a" stroke-width="2.4"/>',
        rosto: '<path d="M27 20.5h10M28 22.4h8" stroke="#c49a72" stroke-width=".8"/><path d="M24.5 30q2.5 1.8 5 0M34.5 30q2.5 1.8 5 0" stroke="#2a2030" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M22 27q3-3 7-1.4M42 27q-3-3-7-1.4" stroke="#f4f4f4" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M21 33c1 9 5 16 11 21 6-5 10-12 11-21-3 3-6 4.5-11 4.5S24 36 21 33z" fill="#f2f2f2"/><path d="M25 35.5q4-3 7-.8 3-2.2 7 .8-1 2-3.5 1.6L32 36.4l-3.5.7c-2.5.4-3.5-1.6-3.5-1.6z" fill="#fff"/>',
        frente: '<circle cx="32" cy="13.6" r="3.2" fill="#e8e8e8"/><ellipse cx="27" cy="19.5" rx="3.5" ry="1.6" fill="#fff" opacity=".35"/><path d="M19 29c-2-3-1-7 1-8 0 3 1 5 1 8zM45 29c2-3 1-7-1-8 0 3-1 5-1 8z" fill="#e8e8e8"/>' }) },
    // o mais forte de todos: busca funda que lembra posições (nível 'lenda' na IA)
    lenda: { nome: 'Ômega', estrelas: 5, coroa: true, txt: 'Ômega ninguém sabe quem é. Calcula tudo, lembra de tudo e não tem pressa.',
      svg: retrato({ fundo: '#0c0a1c', roupa: '#1b1733', pele: '#1a1528', rx: 12, ry: 14.5,
        atras: '<path d="M10 60c0-26 8-46 22-48 14 2 22 22 22 48z" fill="#2a2350"/>',
        rosto: '<ellipse cx="27" cy="30" rx="2.6" ry="1.5" fill="#5ff2ff"/><ellipse cx="37" cy="30" rx="2.6" ry="1.5" fill="#5ff2ff"/><ellipse cx="27" cy="30" rx="5" ry="3" fill="#5ff2ff" opacity=".18"/><ellipse cx="37" cy="30" rx="5" ry="3" fill="#5ff2ff" opacity=".18"/>',
        frente: '<path d="M17 44c0-20 6-31 15-32 9 1 15 12 15 32-3-12-8-19-15-19s-12 7-15 19z" fill="#342b63"/><path d="M32 12l-2 5h4z" fill="#ffd23a"/>' }) },
    agressivo: { nome: 'Rex', estrelas: 3, fogo: true, txt: preencher('Rex, o Brigão, só quer cercar {o:S} {seu:S} {S}. Ataca sem parar, mesmo arriscando.'),
      svg: retrato({ fundo: '#4a1712', roupa: '#26232e', pele: '#d99a6c', rx: 13, ry: 14.5,
        gola: '<path d="M22 47l10 9 10-9 4 4-14 12-14-12z" fill="#3a3644"/>',
        rosto: olhos(30.5, 1.8) + '<path d="M23 25.8l6.5 2.4M41 25.8l-6.5 2.4" stroke="#2a1410" stroke-width="2.4" stroke-linecap="round"/><path d="M25.5 35.5h13q-1.5 6-6.5 6-5 0-6.5-6z" fill="#6a1a1a"/><path d="M26 35.5h12l-.4 1.6H26.4z" fill="#fff"/><path d="M38.5 31.2l3 4" stroke="#a5553a" stroke-width="1" stroke-linecap="round"/><circle cx="45.4" cy="34.6" r="1.7" fill="none" stroke="#ffd23a" stroke-width="1"/>',
        frente: '<path d="M19.5 27c0-7 5-12 12.5-12s12.5 5 12.5 12c-2-3-6-5-12.5-5S21.5 24 19.5 27z" fill="#3a2a24" opacity=".55"/><path d="M27 20l1-11 3 6 2-9 2 9 3-6 1 11q-6-2-12 0z" fill="#ff4d2e"/><path d="M31.4 15l1.6-6 1 6z" fill="#ffb347"/>' }) }
  };
  const NIVEL_ORDEM = ['iniciante', 'facil', 'normal', 'dificil', 'impossivel', 'agressivo', 'lenda'];
  const NOME_NIVEL = { iniciante: 'Iniciante', agressivo: 'Agressivo', facil: 'Fácil', normal: 'Normal', dificil: 'Difícil', impossivel: 'Muito difícil', lenda: 'Lenda' };
  const NOME_JOGO = { duelo: 'Clássico', duplas: 'Duplas', todos: 'Todos contra Todos' };
  const FOGO = '<svg class="fogo" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1c1 3 4 4.5 4 8.5A4 4 0 0 1 4 9.5C4 7 5.5 6 6 4c1 1.2 1.3 2.3 1.2 3.3C8.5 6 8.6 3.5 8 1z" fill="#ff5a2a"/><path d="M8 8c.6 1.2 2 1.8 2 3.3a2 2 0 0 1-4 0c0-1 .6-1.6 1-2.3.4.5.6 1 .5 1.6C8 10 8.3 9 8 8z" fill="#ffd23a"/></svg>';
  const estrelas = nivel => { const b = BOTS[nivel] || BOTS.normal; return '<span class="estrelas">' + (b.fogo ? FOGO : '') + (b.coroa ? '<b class="coroa">♛</b>' : '') + '★'.repeat(b.estrelas) + '<i>' + '★'.repeat(5 - b.estrelas) + '</i></span>'; };
  const rostoBot = nivel => (BOTS[nivel] || BOTS.normal).svg;
  const nomeBot = nivel => (BOTS[nivel] || BOTS.normal).nome;

  const pos = (k, nivel) => {
    const qr = R.deChave(k);
    return new T.Vector3(1.5 * qr[0], (nivel || 0) * ALT, RAIZ3 * (qr[1] + qr[0] / 2));
  };

  // ---------- peças ----------
  function criarPeca(p) {
    const g = new T.Group();
    const corpo = new T.Mesh(GEO.hex, MAT.corpo[p.c]);
    corpo.castShadow = true; corpo.receiveShadow = true; corpo.userData.id = p.id;
    const aro = new T.Mesh(GEO.aro, MAT.aro[p.c]);
    aro.position.y = ALT + 0.006;
    const fig = figura(p.t, p.c);
    fig.position.y = ALT;
    fig.rotation.y = (p.id % 6) * TAU / 6;
    g.add(corpo, aro, fig);
    return { g, corpo, aro, fig, p, k: null, nivel: 0, coberto: false, fase: Math.random() * 20, ver: 0 };
  }

  function entrar(o) {
    const fim = pos(o.k, o.nivel);
    o.g.position.copy(fim);
    o.g.scale.setScalar(0.01);
    tween(0.5, x => {
      o.g.scale.setScalar(Math.max(0.01, facil.volta(x)));
      o.g.position.y = fim.y + (1 - facil.o(x)) * 1.8;
    }, facil.lin);
  }

  function sair(o) {
    o.ver++;
    tween(0.3, x => { o.g.scale.setScalar(Math.max(0.01, 1 - x)); }).then(() => {
      cena.remove(o.g);
      const pt = o.fig.userData.partes;
      if (pt) { pt.m.dispose(); if (pt.halo) pt.halo.material.dispose(); }
    });
  }

  function definirCoberto(o, coberto, morto) {
    if (!!o.morto !== morto) {
      o.morto = morto;
      // peça morta vira cinza (com um pulinho); desfazer traz a cor de volta
      const v0 = o.ver, base = pos(o.k, o.nivel), pt = o.fig.userData.partes;
      if (!morto && pt && pt.cor) { pt.m.color.copy(pt.cor); pt.m.emissive.copy(pt.em); pt.halo.material.opacity = pt.opac; }
      tween(0.55, x => {
        if (o.ver === v0) o.g.position.y = base.y + Math.sin(x * Math.PI) * 0.6;
        if (x >= 0.5) { o.corpo.material = morto ? MAT.morto : MAT.corpo[o.p.c]; o.aro.material = morto ? MAT.aroMorto : MAT.aro[o.p.c]; }
      }, facil.lin);
    }
    o.coberto = coberto;
    const oculto = coberto || morto;
    if (!!o.oculto === oculto) return;
    o.oculto = oculto;
    const de = o.fig.scale.x, para = oculto ? 0.001 : 1;
    tween(0.3, x => { const s = de + (para - de) * x; o.fig.scale.setScalar(s); o.aro.scale.setScalar(Math.max(0.001, s)); });
  }

  function irPara(o, alvo, dur) {
    const v = ++o.ver, ini = o.g.position.clone();
    return tween(dur, x => { if (o.ver === v) o.g.position.lerpVectors(ini, alvo, x); });
  }

  // deixa a cena igual ao estado (cria, move e remove peças com animação)
  function sincronizar() {
    const vistos = new Set();
    estado.cel.forEach((pilha, k) => pilha.forEach((p, nivel) => {
      vistos.add(p.id);
      let o = pecas.get(p.id);
      if (!o) {
        o = criarPeca(p); o.k = k; o.nivel = nivel;
        pecas.set(p.id, o); cena.add(o.g); entrar(o);
      } else if (o.k !== k || o.nivel !== nivel) {
        o.k = k; o.nivel = nivel;
        irPara(o, pos(k, nivel), 0.35);
      }
      definirCoberto(o, nivel < pilha.length - 1, p.t !== 'X' && R.dono(estado, p) === R.NEUTRO);
    }));
    pecas.forEach((o, id) => { if (!vistos.has(id)) { sair(o); pecas.delete(id); } });
    refazerGrade();
    enquadrar();
  }

  function limparPecas() {
    pecas.forEach(sair);
    pecas.clear();
  }

  // ---------- grade de espaços vazios perto do ninho ----------
  let grade = null;
  function refazerGrade() {
    const dist = new Map();
    // mesa vazia: mostra a grade em volta do meio
    let borda = estado.cel.size ? [...estado.cel.keys()] : [R.CENTRO];
    borda.forEach(k => dist.set(k, estado.cel.size ? 0 : 1));
    for (let d = 1; d <= 2; d++) {
      const prox = [];
      for (const a of borda) for (const v of R.VIZ) if (!dist.has(a + v)) { dist.set(a + v, d); prox.push(a + v); }
      borda = prox;
    }
    const P = [], C = [], cor = new T.Color(FUNDO.corGrade);
    dist.forEach((d, k) => {
      if (!d) return;
      const c = pos(k, 0), f = d === 1 ? 0.5 : 0.17;
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6, b = (i + 1) * TAU / 6;
        P.push(c.x + Math.cos(a) * 0.97, 0.012, c.z + Math.sin(a) * 0.97, c.x + Math.cos(b) * 0.97, 0.012, c.z + Math.sin(b) * 0.97);
        C.push(cor.r * f, cor.g * f, cor.b * f, cor.r * f, cor.g * f, cor.b * f);
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const mat = new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    const nova = new T.LineSegments(geo, mat), velha = grade;
    cena.add(nova); grade = nova;
    tween(0.4, x => { mat.opacity = x; });
    if (velha) tween(0.4, x => { velha.material.opacity = 1 - x; }).then(() => { cena.remove(velha); velha.geometry.dispose(); velha.material.dispose(); });
  }

  // ---------- câmera ----------
  const visao = { alvo: new T.Vector3(), alvoDes: new T.Vector3(), az: 0.55, el: 0.62, elDes: null, dist: 20, zoom: 0.5, zoomDes: null, ext: 2, giro: true };
  function enquadrar() {
    if (focoFim) return;
    const c = new T.Vector3();
    let n = 0;
    estado.cel.forEach((_, k) => { c.add(pos(k, 0)); n++; });
    if (n) c.multiplyScalar(1 / n);
    let ext = 1;
    estado.cel.forEach((_, k) => { ext = Math.max(ext, pos(k, 0).distanceTo(c) + 1); });
    visao.alvoDes.copy(c); visao.ext = ext;
  }
  function atualizarCamera(dt) {
    const k = 1 - Math.exp(-dt * 3.5);
    visao.alvo.lerp(visao.alvoDes, k);
    const tela = Math.max(1, 1.1 / cam.aspect);
    visao.dist += ((11 + visao.ext * 2.2) * visao.zoom * tela - visao.dist) * k;
    if (visao.giro) visao.az += dt * 0.06;
    if (visao.elDes !== null) { visao.el += (visao.elDes - visao.el) * k; if (Math.abs(visao.elDes - visao.el) < 0.005) visao.elDes = null; }
    if (visao.zoomDes !== null) { visao.zoom += (visao.zoomDes - visao.zoom) * k; if (Math.abs(visao.zoomDes - visao.zoom) < 0.005) visao.zoomDes = null; }
    const ce = Math.cos(visao.el), a = visao.alvo;
    cam.position.set(a.x + visao.dist * ce * Math.sin(visao.az), visao.dist * Math.sin(visao.el), a.z + visao.dist * ce * Math.cos(visao.az));
    cam.lookAt(a);
    luzSol.position.set(a.x + 9, 22, a.z + 7); luzSol.target.position.copy(a);
    luzContra.position.set(a.x - 10, 8, a.z - 12); luzContra.target.position.copy(a);
    mesa.position.x = a.x; mesa.position.z = a.z;
  }
  // ---------- modo lindo: brilho em volta das luzes (bloom) e reflexo nas peças ----------
  const BRILHO = (function () {
    const vs = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const shader = (uniforms, fs, extra) => new T.ShaderMaterial(Object.assign({ uniforms, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false }, extra));
    // só o que passa do limite brilha
    const matClaro = shader({ tex: { value: null }, limiar: { value: 1.35 } },
      'uniform sampler2D tex; uniform float limiar; varying vec2 vUv; void main() { vec3 c = texture2D(tex, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(limiar, limiar + 0.8, l), 1.0); }');
    const matBorrao = shader({ tex: { value: null }, dir: { value: new T.Vector2() } },
      'uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main() { vec3 s = texture2D(tex, vUv).rgb * 0.227027;' +
      ' s += (texture2D(tex, vUv + dir * 1.3846).rgb + texture2D(tex, vUv - dir * 1.3846).rgb) * 0.3162162;' +
      ' s += (texture2D(tex, vUv + dir * 3.2308).rgb + texture2D(tex, vUv - dir * 3.2308).rgb) * 0.0702703; gl_FragColor = vec4(s, 1.0); }');
    const matJuntar = shader({ t0: { value: null }, t1: { value: null }, t2: { value: null }, forca: { value: 0.7 } },
      'uniform sampler2D t0; uniform sampler2D t1; uniform sampler2D t2; uniform float forca; varying vec2 vUv; void main() {' +
      ' vec3 b = texture2D(t0, vUv).rgb * 0.6 + texture2D(t1, vUv).rgb * 0.8 + texture2D(t2, vUv).rgb * 1.0;' +
      ' gl_FragColor = vec4(1.0 - exp(-b * forca), 1.0);\n#include <colorspace_fragment>\n}',
      { transparent: true, blending: T.AdditiveBlending });
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), matClaro);
    quad.frustumCulled = false;
    const cenaQ = new T.Scene(), camQ = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    cenaQ.add(quad);
    const alvo = (w, h) => new T.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: T.HalfFloatType, depthBuffer: false });
    let rtCena = null, niveis = [];
    function passo(mat, de, para) {
      quad.material = mat;
      if (mat === matBorrao || mat === matClaro) mat.uniforms.tex.value = de.texture;
      render.setRenderTarget(para);
      render.render(cenaQ, camQ);
    }
    function liberar() {
      if (rtCena) rtCena.dispose();
      niveis.forEach(n => { n.a.dispose(); n.b.dispose(); });
      rtCena = null; niveis = [];
    }
    function tamanho() {
      liberar();
      const v = render.getDrawingBufferSize(new T.Vector2());
      const w = Math.round(v.x / 2), h = Math.round(v.y / 2);
      rtCena = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType });
      for (let i = 0; i < 3; i++) { const d = 2 ** i; niveis.push({ a: alvo(w / d | 0, h / d | 0), b: alvo(w / d | 0, h / d | 0) }); }
    }
    function desenhar() {
      if (!rtCena) tamanho();
      // a sombra é calculada uma vez só por quadro
      render.shadowMap.needsUpdate = true;
      render.setRenderTarget(rtCena);
      render.render(cena, cam);
      render.shadowMap.autoUpdate = false;
      let de = rtCena;
      niveis.forEach((n, i) => {
        matBorrao.uniforms.dir.value.set(0, 0);
        passo(i === 0 ? matClaro : matBorrao, de, n.a); // nível 0 separa o que brilha; os outros só diminuem
        matBorrao.uniforms.dir.value.set(1 / n.a.width, 0); passo(matBorrao, n.a, n.b);
        matBorrao.uniforms.dir.value.set(0, 1 / n.a.height); passo(matBorrao, n.b, n.a);
        de = n.a;
      });
      render.setRenderTarget(null);
      render.render(cena, cam);
      render.shadowMap.autoUpdate = true;
      matJuntar.uniforms.t0.value = niveis[0].a.texture;
      matJuntar.uniforms.t1.value = niveis[1].a.texture;
      matJuntar.uniforms.t2.value = niveis[2].a.texture;
      quad.material = matJuntar;
      const auto = render.autoClear;
      render.autoClear = false;
      render.render(cenaQ, camQ);
      render.autoClear = auto;
    }
    return { desenhar, liberar, matClaro, matJuntar };
  })();
  // reflexo suave de um estúdio de mentira nas peças (só no modo lindo)
  const envPecas = (function () {
    const c = new T.Scene();
    c.add(new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, map: texCanvas(4, 128, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#c8d4ff'); gr.addColorStop(0.45, '#40486a'); gr.addColorStop(0.55, '#1a1a2a'); gr.addColorStop(1, '#08080f');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }) })));
    for (const [x, y, z, s, cor] of [[6, 6, 4, 4, 0xffffff], [-7, 4, -3, 3, 0xbfd0ff], [0, 8, -6, 5, 0xfff0e0]]) {
      const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: cor, side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); c.add(m);
    }
    const pm = new T.PMREMGenerator(render), tex = pm.fromScene(c, 0.02).texture;
    pm.dispose();
    return tex;
  })();
  function redimensionar() {
    render.setSize(window.innerWidth, window.innerHeight, false);
    cam.aspect = window.innerWidth / window.innerHeight;
    cam.updateProjectionMatrix();
    BRILHO.liberar();
  }
  window.addEventListener('resize', redimensionar);
  redimensionar();
  function aplicarGraficos() {
    leve = graf === 'leve';
    const lindo = graf === 'lindo';
    document.body.classList.toggle('leve', leve);
    render.shadowMap.enabled = !leve;
    luzSol.castShadow = !leve;
    luzSol.shadow.mapSize.setScalar(lindo ? 4096 : 2048);
    if (luzSol.shadow.map) { luzSol.shadow.map.dispose(); luzSol.shadow.map = null; }
    FUNDO.leve(leve);
    MAT.corpo.forEach(m => { m.envMap = lindo ? envPecas : null; m.envMapIntensity = 0.45; });
    // os materiais precisam ser refeitos para trocar sombra e reflexo
    cena.traverse(o => { if (o.material) o.material.needsUpdate = true; });
    redimensionar();
  }
  aplicarGraficos();

  // ---------- marcadores de destino ----------
  const grupoMarc = new T.Group();
  cena.add(grupoMarc);
  const matMarc = {
    fundo: new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    aro: new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false })
  };
  let marcOpac = 0, marcDes = 0;
  function mostrarMarcadores() {
    grupoMarc.clear();
    matMarc.fundo.color.setHex(JOG[estado.vez].brilho);
    matMarc.aro.color.setHex(JOG[estado.vez].brilho);
    alvos.forEach((a, k) => {
      const pilha = estado.cel.get(k), m = new T.Group();
      const fundo = new T.Mesh(GEO.marcFundo, matMarc.fundo);
      fundo.userData.alvo = k;
      m.add(fundo, new T.Mesh(GEO.marcAro, matMarc.aro));
      m.position.copy(pos(k, a.nivel !== undefined ? a.nivel : pilha ? pilha.length : 0));
      m.position.y += 0.035;
      m.userData.k = k;
      grupoMarc.add(m);
    });
    marcOpac = 0; marcDes = 1;
  }
  const anelHover = new T.Mesh(GEO.hoverAro, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  cena.add(anelHover);
  function atualizarMarcadores(t, dt) {
    marcOpac += (marcDes - marcOpac) * (1 - Math.exp(-dt * 14));
    if (marcDes === 0 && marcOpac < 0.02 && grupoMarc.children.length) grupoMarc.clear();
    const pulso = 0.7 + Math.sin(t * 4.2) * 0.3;
    matMarc.fundo.opacity = marcOpac * 0.26 * pulso;
    matMarc.aro.opacity = marcOpac * 0.95;
    for (const m of grupoMarc.children) {
      const des = m.userData.k === hoverK ? 1.13 : 1;
      m.scale.x += (des - m.scale.x) * 0.3; m.scale.z = m.scale.x;
    }
    // aro branco em volta da peça sob o mouse
    const o = hoverK !== null && !alvos.has(hoverK) ? pecaDoTopo(hoverK) : null;
    const des = o ? 0.5 : 0;
    anelHover.material.opacity += (des - anelHover.material.opacity) * 0.25;
    if (o) anelHover.position.set(o.g.position.x, 0.02, o.g.position.z);
  }
  const pecaDoTopo = k => { const p = R.topo(estado, k); return p ? pecas.get(p.id) : null; };

  // ---------- pré-jogadas online (fila, como no chess.com): escolhidas na vez do outro, jogadas uma por vez ----------
  const MAX_PRE = 10;
  const grupoPre = new T.Group();
  cena.add(grupoPre);
  const novoMatPre = () => new T.MeshBasicMaterial({ color: 0xb36bff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const matPre = { fundo: novoMatPre(), aro: novoMatPre(), alvo: novoMatPre(), fantasma: novoMatPre() };
  let preOpac = 0, preDes = 0, spritesPre = [];
  // só lances simples: colocar da reserva ou levar uma peça até uma casa
  const simples = m => m.leva === undefined && m.de2 === undefined && m.ctrl === undefined && !m.troca;
  const acharEm = (e, p) => R.acoes(e).find(x => x.tipo === p.tipo && x.para === p.para && (p.tipo === 'por' ? x.t === p.t : x.de === p.de && simples(x))) || null;
  // mesa de mentira: a de agora com as pré-jogadas da fila aplicadas, e de novo na sua vez
  // passos: para cada pré-jogada, a altura do destino e o bicho (para desenhar)
  function mesaPre(passos) {
    const e = R.clonar(estado), c = minhaCor();
    e.vez = c; e.ult = null;
    for (let i = 0; i < filaPre.length; i++) {
      const p = filaPre[i], a = e.fim === null ? acharEm(e, p) : null;
      if (!a) { e.ruim = i; break; }
      if (passos) passos.push({ k: p.para, nivel: (e.cel.get(p.para) || []).length, t: p.tipo === 'por' ? p.t : R.topo(e, p.de).t });
      R.aplicar(e, a);
      e.vez = c; e.ult = null;
    }
    return e;
  }
  // a mesa mudou: a primeira que ficou ilegal sai, junto com todas as seguintes
  function podarFila() { const e = mesaPre(); if (e.ruim !== undefined) filaPre.length = e.ruim; }
  function alvosPre(p) {
    const e = mesaPre(), c = e.vez;
    if (e.fim !== null) return new Set();
    if (p.tipo === 'mao') return new Set(e.mao[c][p.t] > 0 && !(p.t === 'S' && R.solProibido(e, c)) ? R.locaisPor(e, c) : []);
    const t = R.topo(e, p.k);
    if (!t || R.dono(e, t) !== c || !e.sois[c].length) return new Set();
    return new Set(R.movimentos(e, p.k, R.articulacoes(e)).filter(simples).map(m => m.para));
  }
  function escolherPre(p) {
    if (filaPre.length >= MAX_PRE) { avisar('Limite de ' + MAX_PRE + ' pré-jogadas.'); som('erro'); return; }
    const a = alvosPre(p);
    if (!a.size) { if (p.k !== undefined && pecaDoTopo(p.k)) tremer(p.k); som('erro'); return; }
    sel = null;
    pre = Object.assign(p, { alvos: a });
    desenharPre(); atualizarHUD(); som('sel');
  }
  function guardarPre(k) {
    filaPre.push(pre.tipo === 'mao' ? { tipo: 'por', t: pre.t, para: k } : { tipo: 'mover', de: pre.k, para: k });
    pre = null;
    desenharPre(); atualizarHUD(); som('sel');
  }
  function cancelarPre() {
    if (!pre && !filaPre.length) return false;
    pre = null; filaPre.length = 0;
    desenharPre(); atualizarHUD();
    return true;
  }
  // bicho fantasma com o número da ordem na fila
  const texPre = {};
  function texturaPre(t, c, n) {
    const ch = t + c + '-' + n;
    if (!texPre[ch]) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 128;
      D.desenhar(cv, t, corHex(JOG[c].fig), bordaDe(c));
      const x = cv.getContext('2d');
      x.fillStyle = '#b36bff'; x.beginPath(); x.arc(102, 26, 24, 0, TAU); x.fill();
      x.fillStyle = '#fff'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 102, 28);
      texPre[ch] = new T.CanvasTexture(cv);
    }
    return texPre[ch];
  }
  function marcaPre(k, nivel, mat, ud) {
    const g = new T.Group(), f = new T.Mesh(GEO.marcFundo, mat);
    Object.assign(f.userData, ud);
    g.add(f, new T.Mesh(GEO.marcAro, matPre.aro));
    g.position.copy(pos(k, nivel));
    g.position.y += 0.035;
    grupoPre.add(g);
    return g;
  }
  function desenharPre() {
    // sem nada: só apaga devagar
    if (!pre && !filaPre.length) { preDes = 0; return; }
    grupoPre.clear(); spritesPre = [];
    const passos = [], e = mesaPre(passos), c = minhaCor();
    passos.forEach((s, i) => {
      marcaPre(s.k, s.nivel, matPre.alvo, { filaK: s.k });
      const g = new T.Group(), corpo = new T.Mesh(GEO.hex, matPre.fantasma);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: texturaPre(s.t, c, i + 1), transparent: true, opacity: 0, depthWrite: false }));
      sp.scale.setScalar(0.85); sp.position.y = ALT + 0.45;
      g.add(corpo, sp);
      g.position.copy(pos(s.k, s.nivel));
      grupoPre.add(g); spritesPre.push(sp.material);
    });
    if (pre) pre.alvos.forEach(k => marcaPre(k, (e.cel.get(k) || []).length, matPre.fundo, { alvoPre: k }));
    preOpac = 0; preDes = 1;
  }
  function atualizarPre(t, dt) {
    preOpac += (preDes - preOpac) * (1 - Math.exp(-dt * 12));
    if (preDes === 0 && preOpac < 0.02 && grupoPre.children.length) { grupoPre.clear(); spritesPre = []; }
    const pulso = 0.75 + Math.sin(t * 3.4) * 0.25;
    matPre.fundo.opacity = preOpac * 0.22 * pulso;
    matPre.alvo.opacity = preOpac * 0.5 * pulso;
    matPre.aro.opacity = preOpac * 0.9;
    matPre.fantasma.opacity = preOpac * 0.3;
    for (const m of spritesPre) m.opacity = preOpac * 0.75;
  }
  // clique na vez do outro: escolhe peça/casa da próxima pré-jogada (sobre a mesa já com a fila aplicada)
  function cliquePre(h) {
    if (pre && h && h.pre) { guardarPre(h.k); return; }
    if (h && (h.peca || h.fila)) {
      const e = mesaPre(), p = R.topo(e, h.k);
      if (p && R.dono(e, p) === minhaCor()) {
        if (pre && pre.k === h.k) { pre = null; desenharPre(); atualizarHUD(); } else escolherPre({ tipo: 'peca', k: h.k });
        return;
      }
    }
    // clicar fora: primeiro larga a escolha; sem escolha, apaga a fila
    if (pre) { pre = null; desenharPre(); atualizarHUD(); }
    else if (cancelarPre()) som('sel');
    else if (h && h.peca) { sel = { tipo: 'ver', k: h.k }; atualizarHUD(); }
    else if (sel && sel.tipo === 'ver') { sel = null; atualizarHUD(); }
  }

  // ---------- dicas do treino: casa dourada, X vermelho e caminho em pontinhos ----------
  const grupoDica = new T.Group();
  cena.add(grupoDica);
  const basico = cor => new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const matDica = { ouro: basico(0xffd23a), ouroFundo: basico(0xffd23a), nao: basico(0xff4a4a) };
  const geoDica = { gema: new T.OctahedronGeometry(0.17), ponto: new T.SphereGeometry(0.065, 12, 8), barra: new T.BoxGeometry(0.95, 0.02, 0.13) };
  let dicaOpac = 0, dicaDes = 0;
  const alturaEm = k => { const p = estado.cel.get(k); return p ? p.length : 0; };
  function marcarDicas(d) {
    grupoDica.clear();
    dicaOpac = 0; dicaDes = d ? 1 : 0;
    if (!d) return;
    for (const k of d.alvo || []) {
      const m = new T.Group(), y = pos(k, alturaEm(k)).y;
      m.add(new T.Mesh(GEO.marcFundo, matDica.ouroFundo), new T.Mesh(GEO.marcAro, matDica.ouro));
      const gema = new T.Mesh(geoDica.gema, matDica.ouro);
      gema.userData.gema = y;
      m.position.copy(pos(k, 0)); m.position.y = y + 0.04;
      gema.position.y = 0.7;
      m.add(gema);
      grupoDica.add(m);
    }
    for (const k of d.nao || []) {
      const m = new T.Group();
      m.add(new T.Mesh(GEO.marcAro, matDica.nao));
      for (const g of [1, -1]) { const b = new T.Mesh(geoDica.barra, matDica.nao); b.rotation.y = g * Math.PI / 4; m.add(b); }
      m.position.copy(pos(k, alturaEm(k))); m.position.y += 0.05;
      grupoDica.add(m);
    }
    for (const r of d.rastros || []) {
      // pontos do caminho: pelo chão casa a casa, ou em arco (pulo baixo, voo alto)
      const pts = [];
      if (r.tipo === 'chao') {
        for (let i = 1; i < r.cam.length; i++) {
          const A = pos(r.cam[i - 1], 0), Bv = pos(r.cam[i], 0);
          for (let j = i === 1 ? 1 : 0; j < 4; j++) pts.push(A.clone().lerp(Bv, (j + 1) / 4).setY(0.22));
        }
      } else {
        const A = pos(r.de, alturaEm(r.de)), Bv = pos(r.para, alturaEm(r.para));
        A.y += 0.1; Bv.y += 0.1;
        const alt = r.tipo === 'voo' ? 2.2 : r.tipo === 'pulo' ? 1.1 : 0.6, n = Math.max(8, Math.round(A.distanceTo(Bv) / 0.28));
        for (let i = 1; i <= n; i++) { const x = i / n, p = A.clone().lerp(Bv, x); p.y += Math.sin(x * Math.PI) * alt; pts.push(p); }
      }
      pts.forEach((p, i) => {
        const m = new T.Mesh(geoDica.ponto, basico(0xffe48a));
        m.position.copy(p); m.userData.fase = i / pts.length;
        grupoDica.add(m);
      });
    }
  }
  function atualizarDicas(t, dt) {
    dicaOpac += (dicaDes - dicaOpac) * (1 - Math.exp(-dt * 8));
    const pulso = 0.6 + Math.sin(t * 4) * 0.4;
    matDica.ouro.opacity = dicaOpac * 0.95;
    matDica.ouroFundo.opacity = dicaOpac * 0.3 * pulso;
    matDica.nao.opacity = dicaOpac * 0.9;
    for (const m of grupoDica.children) {
      if (m.userData.fase !== undefined) {
        // uma onda de brilho corre pelo caminho mostrando o sentido
        const f = ((t * 0.7 - m.userData.fase) % 1 + 1) % 1;
        m.material.opacity = dicaOpac * (0.3 + 0.7 * Math.max(0, 1 - f * 4));
      }
      for (const c of m.children) if (c.userData.gema !== undefined) { c.position.y = 0.7 + Math.sin(t * 3) * 0.12; c.rotation.y = t * 1.6; }
    }
  }

  // ---------- seleção ----------
  function levantar(k, sim) {
    const o = pecaDoTopo(k);
    if (!o) return;
    const alvo = pos(o.k, o.nivel);
    if (sim) alvo.y += 0.3;
    irPara(o, alvo, 0.16);
  }
  function tremer(k) {
    const o = pecaDoTopo(k);
    if (!o) return;
    const v = ++o.ver, base = pos(o.k, o.nivel);
    tween(0.34, x => { if (o.ver === v) o.g.position.x = base.x + Math.sin(x * Math.PI * 5) * 0.07 * (1 - x); }, facil.lin);
  }
  function limparSelecao() {
    if (sel && (sel.tipo === 'peca' || sel.tipo === 'leva' || sel.tipo === 'mosca')) levantar(sel.k, false);
    if (sel && sel.x !== undefined) levantar(sel.x, false);
    fecharEscolha();
    sel = null; alvos = new Map(); marcDes = 0; hoverK = null;
    atualizarHUD();
  }
  function selecionarMao(t) {
    if (ocupado || !jogoAtivo || estado.fim !== null || travado()) return;
    const c = estado.vez;
    if (estado.mao[c][t] <= 0) return;
    if (sel && sel.tipo === 'mao' && sel.t === t && !(t === 'S' && obrigaSol())) { limparSelecao(); return; }
    if (obrigaSol() && t !== 'S') { avisar(preencher(estado.sois[c].length ? 'Agora é obrigatório colocar {o:S} segund{o:S} {S} do time.' : 'Esta é a sua 4ª jogada: {o:S} {S} tem que entrar agora.')); som('erro'); return; }
    if (t === 'S' && R.solProibido(estado, c)) { avisar(preencher('{O:S} {S} não pode ser a sua primeira peça. Coloque outro bicho antes.')); som('erro'); return; }
    const locais = R.locaisPor(estado, c);
    if (!locais.length) { avisar('Não há espaço livre para colocar bichos agora.'); som('erro'); return; }
    limparSelecao();
    sel = { tipo: 'mao', t };
    alvos = new Map(locais.map(k => [k, { tipo: 'por', t, para: k }]));
    mostrarMarcadores(); atualizarHUD(); som('sel');
  }
  function selecionarPeca(k) {
    const c = estado.vez;
    const art = R.articulacoes(estado);
    const movs = R.movimentos(estado, k, art);
    if (obrigaSol() || !movs.length) {
      // a peça principal obrigatória continua escolhida
      if (!obrigaSol()) limparSelecao();
      const lista = motivosPeca(k, art, movs);
      if (!obrigaSol()) sel = { tipo: 'ver', k };
      if (treino()) window.Treino.tentou(lista);
      avisar(lista.length > 1 ? ['Essa peça não pode se mexer porque:'].concat(lista) : lista[0]);
      tremer(k); som('erro'); atualizarHUD();
      return;
    }
    limparSelecao();
    const pk = estado.cel.get(k), tp = pk[pk.length - 1].t;
    const carrega = pk.length === 1 && (tp === 'R' || (tp === 'M' && R.VIZ.some(d => { const q = R.topo(estado, k + d); return q && q.t === 'R'; })));
    sel = { tipo: 'peca', k, movs, carrega };
    montarAlvos(movs);
    levantar(k, true); mostrarMarcadores(); atualizarHUD(); som('sel');
  }
  // cada jogada começa clicando numa casa: o destino, a peça a levar ou trocar, ou a peça rival a controlar
  const tipoMov = m => (m.ctrl !== undefined ? 'ctrl' : m.troca ? 'troca' : m.leva !== undefined ? 'leva' : m.de2 !== undefined ? 'dupla' : 'mover');
  const casaMov = m => (m.ctrl !== undefined ? m.de : m.leva !== undefined ? m.leva : m.para);
  const acaoDe = m => Object.assign({ tipo: 'mover', de: sel.k }, m, sel.ctrl !== undefined ? { ctrl: sel.ctrl } : {});
  function montarAlvos(movs) {
    alvos = new Map();
    for (const m of movs) {
      const c = casaMov(m), g = alvos.get(c) || { tipo: 'grupo', ops: {} };
      (g.ops[tipoMov(m)] = g.ops[tipoMov(m)] || []).push(m);
      alvos.set(c, g);
    }
    // jogada simples: o clique já joga
    alvos.forEach((g, c) => {
      const tipos = Object.keys(g.ops);
      if (tipos.length === 1 && (tipos[0] === 'mover' || tipos[0] === 'troca') && g.ops[tipos[0]].length === 1) alvos.set(c, acaoDe(g.ops[tipos[0]][0]));
    });
  }
  const ROTULO = {
    troca: () => 'Trocar de lugar', leva: () => 'Mudar essa peça de lugar', ctrl: () => 'Controlar essa peça',
    dupla: () => preencher('Andar 1 casa e mover outr{o:Y} {Y}')
  };
  function escolherGrupo(c, g) {
    const tipos = Object.keys(g.ops);
    // Mosca: a casa serve para andar 2 e também para andar 1 + a outra Mosca
    if (tipos.length === 2 && g.ops.mover && g.ops.dupla) return dupla(c, g.ops.dupla, acaoDe(g.ops.mover[0]));
    if (tipos.length === 1) return usarTipo(tipos[0], c, g.ops[tipos[0]]);
    mostrarEscolha(tipos.map(t => ({ txt: t === 'mover' ? (estado.cel.has(c) ? 'Subir em cima' : 'Mover para cá') : ROTULO[t](), f: () => usarTipo(t, c, g.ops[t]) })));
  }
  function usarTipo(t, c, ops) {
    if (t === 'mover' || t === 'troca') jogar(acaoDe(ops[0]));
    else if (t === 'leva') etapa({ x: c });
    else if (t === 'ctrl') controle(c, ops);
    else if (t === 'dupla') dupla(c, ops, null);
  }
  // Carrapato: escolheu a peça rival; agora escolhe a jogada dela
  function controle(x, ops) {
    const kq = sel.k;
    levantar(kq, false);
    const movs = ops.map(m => { const n = Object.assign({}, m); delete n.ctrl; delete n.de; return n; });
    sel = { tipo: 'peca', k: x, movs, ctrl: kq };
    montarAlvos(movs);
    levantar(x, true); mostrarMarcadores(); atualizarHUD(); som('sel');
  }
  // Mosca: anda 1 casa (fica marcada) e escolhe a outra Mosca e a casa dela
  function dupla(n, ops, fim) {
    const k = sel.k, o = pecaDoTopo(k);
    sel = { tipo: 'mosca', k, meio: n, movs: ops, fim, ctrl: sel.ctrl };
    if (o) { const p = pos(n, 0); p.y += 0.3; irPara(o, p, 0.2); }
    const parceiras = [...new Set(ops.map(m => m.de2))];
    if (parceiras.length === 1) return parceira(parceiras[0]);
    alvos = new Map(parceiras.map(b => [b, { tipo: 'parceira', b }]));
    mostrarMarcadores(); atualizarHUD(); som('sel');
  }
  function parceira(b) {
    if (sel.x !== undefined) levantar(sel.x, false);
    sel.x = b;
    alvos = new Map();
    for (const m of sel.movs) if (m.de2 === b) alvos.set(m.para2, Object.assign(acaoDe(m), { nivel: 0 }));
    levantar(b, true); mostrarMarcadores(); atualizarHUD(); som('sel');
  }
  // escolha entre jogadas que começam na mesma casa
  function mostrarEscolha(ops, titulo, semCancelar) {
    let el = $('#escolha');
    if (!el) { el = document.createElement('div'); el.id = 'escolha'; el.className = 'vidro'; document.body.appendChild(el); }
    el.textContent = '';
    if (titulo) { const p = document.createElement('p'); p.textContent = titulo; el.appendChild(p); }
    for (const o of semCancelar ? ops : ops.concat([{ txt: 'Cancelar', f: limparSelecao, sec: true }])) {
      const b = document.createElement('button');
      b.textContent = o.txt; if (o.sec) b.className = 'sec';
      b.addEventListener('click', () => { fecharEscolha(); som('sel'); o.f(); });
      el.appendChild(b);
    }
    el.classList.add('ver');
  }
  function fecharEscolha() { const el = $('#escolha'); if (el) el.classList.remove('ver'); }
  // todos os motivos (em texto) de a peça em k não poder se mexer
  function motivosPeca(k, art, movs) {
    const c = estado.vez, lista = [];
    const obriga = obrigaSol();
    if (obriga) lista.push(preencher(estado.sois[c].length ? 'Agora é obrigatório colocar {o:S} segund{o:S} {S} do time.' : 'Esta é a sua 4ª jogada: {o:S} {S} tem que entrar agora.'));
    const ms = R.motivosPreso(estado, k, art);
    for (const m of ms) if (!(obriga && m === 'semSol')) lista.push(MOTIVO[m]);
    if (!movs.length) {
      const pk = estado.cel.get(k), p = pk[pk.length - 1];
      // quem tem poder parado (Tatuzinho, Centopeia, Carrapato, ou o Mosquito copiando)
      const parado = pk.length === 1 && ['R', 'T', 'Q'].some(t => p.t === t || (p.t === 'M' && R.VIZ.some(d => { const q = R.topo(estado, k + d); return q && q.t === t; })));
      if (ms.length === 1 && ms[0] === 'ponte' && parado) lista.push(MOTIVO.semLeva);
      else if (!ms.length) {
        const copia = p.t === 'M' && pk.length === 1 && !R.VIZ.some(d => { const q = R.topo(estado, k + d); return q && q.t !== 'M'; });
        lista.push(copia ? MOTIVO.semCopia : MOTIVO.semSaida);
      }
    }
    return lista;
  }
  // Tatuzinho: escolhe a peça vizinha, depois onde ela fica em volta dele
  function etapa(a) {
    const s = sel, k = s.k;
    sel = { tipo: 'leva', k, x: a.x, movs: s.movs, ctrl: s.ctrl };
    alvos = new Map();
    for (const m of s.movs) if (m.leva === a.x) alvos.set(m.poe, Object.assign(acaoDe(m), { nivel: 0 }));
    levantar(a.x, true);
    mostrarMarcadores(); atualizarHUD(); som('sel');
  }

  // ---------- clique e mouse ----------
  const raio = new T.Raycaster(), ponto = new T.Vector2();
  function apontar(x, y) {
    const r = canvas.getBoundingClientRect();
    ponto.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    raio.setFromCamera(ponto, cam);
    const objs = [];
    cena.updateMatrixWorld();
    if (alvos.size) for (const m of grupoMarc.children) objs.push(m.children[0]);
    if (pre || filaPre.length) for (const m of grupoPre.children) { const f = m.children[0]; if (f && (f.userData.alvoPre !== undefined || f.userData.filaK !== undefined)) objs.push(f); }
    pecas.forEach(o => objs.push(o.corpo));
    // marcação tem prioridade: a peça levantada não pode tapar o destino
    const hits = raio.intersectObjects(objs, false);
    const hit = hits.find(x => x.object.userData.alvo !== undefined || x.object.userData.alvoPre !== undefined) || hits.find(x => x.object.userData.filaK !== undefined) || hits[0];
    if (!hit) return null;
    const ud = hit.object.userData;
    if (ud.alvo !== undefined) return { k: ud.alvo };
    if (ud.alvoPre !== undefined) return { k: ud.alvoPre, pre: true };
    if (ud.filaK !== undefined) return { k: ud.filaK, fila: true };
    const o = pecas.get(ud.id);
    return o ? { k: o.k, peca: true } : null;
  }
  const podeJogar = () => jogoAtivo && !ocupado && estado.fim === null && !travado();

  const MOTIVO_LEVA = {
    pilha: 'O Tatuzinho só leva peça sozinha no chão, sem nada em cima.',
    morto: 'Peça morta não pode ser levada.',
    gravidade: preencher('Essa peça está presa por {um:B} {B} rival encostad{o:B} nela.'),
    acabou: 'Essa peça se mexeu na última jogada (de quem jogou logo antes de você). Só dá para levar a partir da próxima.',
    portao: 'Duas pilhas altas dos lados fecham a passagem por cima do Tatuzinho.',
    ponte: 'Essa peça está segurando o ninho: se sair, ele se parte em dois.',
    semEspaco: 'Não tem espaço vazio em volta do Tatuzinho para deixar a peça.'
  };
  function clique(x, y) {
    const h = apontar(x, y);
    if (h) recolherMaos();
    // online: clicar de novo na peça jogada confirma
    if (pendente) { if (h && h.k === casaPendente()) confirmarJogada(); return; }
    if (!podeJogar()) {
      if (podePremover()) { cliquePre(h); return; }
      // fora da vez ainda dá para consultar uma peça
      if (h && h.peca && jogoAtivo) { sel = { tipo: 'ver', k: h.k }; atualizarHUD(); } else if (sel && sel.tipo === 'ver') { sel = null; atualizarHUD(); }
      return;
    }
    // Mosca andando 1 casa: clicar nela de novo termina ali (quando também dá para andar 2)
    if (sel && sel.tipo === 'mosca' && h && h.peca && h.k === sel.k) { if (sel.fim) jogar(sel.fim); else limparSelecao(); return; }
    if (h && alvos.has(h.k) && !(sel.tipo === 'peca' && sel.k === h.k)) {
      const a = alvos.get(h.k);
      if (a.tipo === 'grupo') escolherGrupo(h.k, a);
      else if (a.tipo === 'parceira') parceira(a.b);
      else jogar(a);
      return;
    }
    if (h && h.peca) {
      if (sel && sel.tipo === 'peca' && sel.k === h.k) { limparSelecao(); return; }
      // Tatuzinho escolhido e a vizinha não pode ser levada: explica por quê (clicar de novo escolhe a peça)
      if (sel && sel.tipo === 'peca' && sel.carrega && R.VIZ.indexOf(h.k - sel.k) >= 0 && sel.avisou !== h.k) {
        const ms = R.motivosNaoLeva(estado, sel.k, h.k);
        if (ms.length) {
          sel.avisou = h.k;
          avisar(ms.length > 1 ? [preencher('{O:R} {R} não pode levar essa peça porque:')].concat(ms.map(m => MOTIVO_LEVA[m])) : MOTIVO_LEVA[ms[0]]);
          tremer(h.k); som('erro'); return;
        }
      }
      const p = R.topo(estado, h.k);
      if (R.dono(estado, p) === estado.vez) { selecionarPeca(h.k); return; }
      limparSelecao();
      sel = { tipo: 'ver', k: h.k };
      atualizarHUD();
      return;
    }
    // a peça principal obrigatória fica sempre selecionada
    if (sel && sel.tipo === 'mao' && sel.t === 'S' && obrigaSol()) return;
    limparSelecao();
  }
  function passarMouse(x, y) {
    let k = null;
    if (podeJogar()) {
      const h = apontar(x, y);
      if (h) {
        if (alvos.has(h.k)) k = h.k;
        else if (h.peca) { const p = R.topo(estado, h.k); if (p && R.dono(estado, p) === estado.vez) k = h.k; }
      }
    } else if (podePremover()) {
      const h = apontar(x, y);
      if (h) {
        if (h.pre || h.fila) k = h.k;
        else if (h.peca) { const p = R.topo(estado, h.k); if (p && R.dono(estado, p) === minhaCor()) k = h.k; }
      }
    }
    hoverK = k;
    canvas.style.cursor = k !== null ? 'pointer' : '';
  }

  const pont = new Map();
  let arrasto = null, pinca = 0;
  const distPont = () => { const v = [...pont.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
  const zoom = f => { visao.zoomDes = null; visao.zoom = limitar(visao.zoom * f, 0.45, 2.6); };
  canvas.addEventListener('pointerdown', ev => {
    try { canvas.setPointerCapture(ev.pointerId); } catch (err) { /* ponteiro sintético */ }
    pont.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pont.size === 1) arrasto = { x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, moveu: false, botao: ev.button };
    else { arrasto = null; pinca = pont.size === 2 ? distPont() : 0; }
  });
  canvas.addEventListener('pointermove', ev => {
    const p = pont.get(ev.pointerId);
    if (p) { p.x = ev.clientX; p.y = ev.clientY; }
    if (pont.size === 2) {
      const d = distPont();
      if (pinca > 0 && d > 0) zoom(pinca / d);
      pinca = d;
      return;
    }
    if (arrasto && p) {
      if (!arrasto.moveu && Math.hypot(ev.clientX - arrasto.x0, ev.clientY - arrasto.y0) > 6) arrasto.moveu = true;
      if (arrasto.moveu) {
        visao.az -= (ev.clientX - arrasto.x) * 0.006;
        visao.el = limitar(visao.el + (ev.clientY - arrasto.y) * 0.005, 0.38, 1.5);
        visao.giro = false; visao.elDes = null;
      }
      arrasto.x = ev.clientX; arrasto.y = ev.clientY;
      return;
    }
    if (ev.pointerType === 'mouse') passarMouse(ev.clientX, ev.clientY);
  });
  const soltar = ev => {
    const era = arrasto;
    pont.delete(ev.pointerId);
    if (pont.size < 2) pinca = 0;
    if (pont.size === 0) {
      arrasto = null;
      if (era && !era.moveu && era.botao === 0 && ev.type === 'pointerup') clique(ev.clientX, ev.clientY);
      // botão direito sem arrastar cancela a pré-jogada
      else if (era && !era.moveu && era.botao === 2 && ev.type === 'pointerup' && cancelarPre()) som('sel');
    }
  };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener('pointerleave', () => { hoverK = null; });
  canvas.addEventListener('wheel', ev => { ev.preventDefault(); zoom(Math.pow(1.0014, ev.deltaY)); }, { passive: false });
  canvas.addEventListener('contextmenu', ev => ev.preventDefault());

  // ---------- som ----------
  // modo do som: tudo (efeitos + música), efeitos ou nada
  let modoSom = 'tudo';
  try {
    const v = localStorage.getItem('hexastra.somModo');
    modoSom = v || (localStorage.getItem('hexastra.som') === '0' ? 'nada' : 'tudo');
  } catch (err) { /* sem armazenamento */ }
  Sons.definirModo(modoSom);
  // o navegador só libera áudio depois do primeiro clique ou tecla
  let houveGesto = false;
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { if (!houveGesto) { houveGesto = true; Sons.liberar(); } }, { capture: true });
  const TREME = { erro: 40, vez: 25, vitoria: [60, 40, 60, 40, 160], derrota: 280, empate: [80, 60, 80] };
  const toque = matchMedia('(pointer: coarse)').matches;
  function som(tipo, bicho) {
    if (RAPIDO || !houveGesto) return;
    if (toque && TREME[tipo] && navigator.vibrate) { try { navigator.vibrate(TREME[tipo]); } catch (err) { /* sem vibração */ } }
    Sons.tocar(tipo, bicho);
  }

  // ---------- interface ----------
  const icone = (t, c) => `<img class="ic" src="${iconeURL(t, c)}" alt="">`;
  const recolhidas = new Set((() => { try { return JSON.parse(localStorage.getItem('hexastra.recolhidas')) || []; } catch (err) { return []; } })());
  // lugar na tela: a minha reserva é sempre a 0 (esquerda no PC, embaixo no celular)
  function lugarMao(c) {
    const eu = (cfg.modo === 'cpu' || cfg.modo === 'replay' || online()) && cfg.lado >= 0 ? (duplas() ? cfg.lado % 2 : cfg.lado) : 0;
    return (c - eu + estado.n) % estado.n;
  }
  function montarMaos() {
    const caixa = $('#maos');
    caixa.innerHTML = '';
    document.body.classList.toggle('multi', estado.n > 2);
    // PC: o tamanho dos bichos depende de quantos tipos cabem na altura da tela
    caixa.style.setProperty('--tipos', R.conjunto(estado.pecas).length);
    for (let c = 0; c < estado.n; c++) {
      const el = document.createElement('aside');
      const lugar = lugarMao(c);
      el.className = 'mao vidro l' + lugar; el.id = 'mao' + c;
      el.style.setProperty('--c', JOG[c].css);
      el.classList.toggle('recolhida', recolhidas.has(lugar));
      const bot = botDaMao(c);
      el.innerHTML = `<button class="cab" title="Mostrar ou esconder as peças"><i></i>${bot ? '<span class="rosto-mini">' + rostoBot(bot) + '</span>' : ''}<span>${nomeLado(c)}</span><img class="sel-ic" alt=""><span class="info-b" role="button" aria-label="Ver o que a peça faz">i</span><span class="rel"></span><small></small><b class="seta">▾</b></button><div class="info"><img class="ic" alt=""><div><b></b><p></p></div></div><div class="lista">` +
        R.conjunto(estado.pecas).map(t => `<button class="astro" data-t="${t}" title="${INFO[t].nome}">${icone(t, c)}<span class="nome">${INFO[t].nome}</span><span class="qtd"></span></button>`).join('') + '</div>';
      el.querySelectorAll('.astro').forEach(b => {
        b.addEventListener('click', () => {
          if (podePremover() && c === minhaCor()) {
            if (pre && pre.tipo === 'mao' && pre.t === b.dataset.t) { pre = null; desenharPre(); atualizarHUD(); } else escolherPre({ tipo: 'mao', t: b.dataset.t });
            if (pre) recolherMaos();
          } else if (c === estado.vez) { selecionarMao(b.dataset.t); if (sel && sel.tipo === 'mao') recolherMaos(); }
        });
        b.addEventListener('mouseenter', () => { cartaoHover = { t: b.dataset.t, c }; atualizarCartao(); });
        b.addEventListener('mouseleave', () => { cartaoHover = null; atualizarCartao(); });
      });
      // celular: o "i" piscando abre/fecha a explicação da peça escolhida
      el.querySelector('.info-b').addEventListener('click', ev => { ev.stopPropagation(); infoAberta = !infoAberta; som('sel'); atualizarCartao(); });
      // tocar no nome esconde/mostra a reserva (libera a tela no celular)
      el.querySelector('.cab').addEventListener('click', () => {
        if (recolhidas.has(lugar)) recolhidas.delete(lugar); else recolhidas.add(lugar);
        el.classList.toggle('recolhida', recolhidas.has(lugar));
        try { localStorage.setItem('hexastra.recolhidas', JSON.stringify([...recolhidas])); } catch (err) { /* sem armazenamento */ }
      });
      caixa.appendChild(el);
    }
  }
  // jogar na mesa ou escolher na reserva recolhe a reserva (só nesta partida; tocar no nome abre de novo)
  const celular = () => matchMedia('(max-width: 900px)').matches;
  function recolherMaos() {
    if (!jogoAtivo || !celular()) return;
    for (let c = 0; c < estado.n; c++) {
      const el = $('#mao' + c);
      if (el && !el.classList.contains('recolhida')) { recolhidas.add(lugarMao(c)); el.classList.add('recolhida'); }
    }
  }
  function iconesEscolha() {
    for (let c = 0; c < estado.n; c++) {
      const img = document.querySelector('#mao' + c + ' .sel-ic');
      if (!img) continue;
      let t = null;
      if (sel && c === estado.vez) t = sel.tipo === 'mao' ? sel.t : sel.k !== undefined && sel.tipo !== 'ver' ? (R.topo(estado, sel.k) || {}).t : null;
      if (t) img.src = iconeURL(t, c);
      img.classList.toggle('ver', !!t);
      const ib = img.nextElementSibling;
      ib.classList.toggle('ver', !!t);
      ib.classList.toggle('aberta', !!t && infoAberta);
    }
  }
  function rotuloMao(c) {
    if (!estado.vivo[c]) return 'eliminado';
    if (cfg.modo === 'demo') return nomeBot(cfg.nivel);
    if (treino()) return c === 0 ? 'você' : 'rival';
    if (online()) return duplas() ? (c === cfg.lado % 2 ? 'seu time' : 'adversários') : c === cfg.lado ? 'você' : nomeAssento(c);
    if (cfg.modo !== 'cpu') return '';
    if (duplas()) return c === cfg.lado % 2 ? 'você + ' + nomeBot(cfg.nivel) : nomeBot(cfg.nivel);
    return c === cfg.lado ? 'você' : nomeBot(cfg.nivel);
  }
  let infoAberta = false, infoDe = null;
  function atualizarCartao() {
    let t = null, c = 0;
    if (cartaoHover) { t = cartaoHover.t; c = cartaoHover.c; }
    else if (sel && sel.tipo === 'mao') { t = sel.t; c = estado.vez; }
    else if (sel) { const p = R.topo(estado, sel.k); if (p) { t = p.t; c = p.t === 'X' ? R.NEUTRO : p.c; } }
    // a explicação aparece dentro da reserva do dono da peça, fora do tabuleiro
    // no celular com 3 ou 4 jogadores só a reserva da vez aparece
    const soVez = estado.n > 2 && matchMedia('(max-width: 900px)').matches;
    const alvo = t && jogoAtivo ? (c < R.NEUTRO && !soVez ? c : estado.vez) : -1;
    // escolheu outra peça: a explicação do celular volta a ficar fechada
    const de = t ? t + (sel ? sel.tipo + sel.k : '') : null;
    if (!cartaoHover && de !== infoDe) { infoDe = de; infoAberta = false; }
    document.querySelectorAll('.mao .info').forEach(x => { x.classList.remove('ver'); x.classList.toggle('aberta', infoAberta || !!cartaoHover); });
    document.querySelectorAll('.mao .info-b').forEach(x => x.classList.toggle('aberta', infoAberta));
    if (alvo < 0) return;
    const el = $('#mao' + alvo + ' .info');
    if (!el) return;
    const morto = c < R.NEUTRO && !estado.vivo[c];
    el.classList.add('ver');
    el.style.setProperty('--cc', morto ? '#8a8796' : JOG[c < R.NEUTRO ? c : alvo].css);
    el.querySelector('img').src = t === 'X' ? '' : iconeURL(t, c < R.NEUTRO ? c : 0);
    el.querySelector('b').textContent = INFO[t].nome + (morto ? ' (peça morta)' : '');
    el.querySelector('p').textContent = INFO[t].txt;
  }
  function atualizarHUD() {
    document.body.classList.toggle('em-jogo', jogoAtivo);
    $('#emotes').classList.toggle('oculto-b', !(online() && jogoAtivo && !ON.espectador));
    $('#chat').classList.toggle('ver', !!(online() && jogoAtivo && CHAT && CHAT.on));
    const v = estado.vez, fim = estado.fim !== null, humano = podeJogar();
    document.body.dataset.vez = fim && estado.fim >= 0 ? estado.fim : v;
    let nome = 'Hexastra', dica = '';
    const quem = nomeAssento(R.assento(estado));
    if (jogoAtivo && fim) nome = 'Fim de jogo';
    else if (jogoAtivo) {
      nome = treino() ? 'Treino' : cfg.modo === 'replay' ? 'Replay: vez de ' + quem : 'Vez de ' + quem;
      if (pendente) { nome = 'Sua jogada'; dica = 'Clique na peça de novo para confirmar (' + faltaConfirmar + ')'; }
      else if (travado()) dica = pre ? 'Pré-jogada: escolha a casa (Esc cancela)' : filaPre.length === 1 ? 'Pré-jogada pronta: vai sozinha na sua vez (Esc cancela)' : filaPre.length ? filaPre.length + ' pré-jogadas na fila, uma por vez (Esc cancela)' : quem + ' está pensando…';
      else if (sel && sel.tipo === 'mao') dica = sel.t === 'S' && obrigaSol() ? preencher(estado.sois[v].length ? 'Coloque {o:S} segund{o:S} {S} do time' : '4ª jogada: coloque {o:S} {seu:S} {S}') : 'Escolha onde colocar: ' + INFO[sel.t].nome;
      else if (sel && sel.tipo === 'peca' && sel.ctrl !== undefined) dica = 'Controlando a peça rival: escolha a jogada dela';
      else if (sel && sel.tipo === 'peca') dica = sel.movs.some(m => m.leva !== undefined || m.troca || m.ctrl !== undefined) ? 'Escolha para onde mover, ou clique numa peça marcada para usar o poder' : 'Escolha para onde mover';
      else if (sel && sel.tipo === 'mosca') dica = sel.x === undefined ? preencher('Escolha a outr{o:Y} {Y} que anda 1 casa') : preencher('Escolha a casa d{o:Y} outr{o:Y} {Y}') + (sel.fim ? ' (ou clique na primeira de novo para parar ali)' : '');
      else if (sel && sel.tipo === 'leva') dica = preencher('Escolha onde deixar a peça, em volta {do:' + R.topo(estado, sel.k).t + '} {' + R.topo(estado, sel.k).t + '}');
      else if (humano) dica = 'Coloque um bicho novo ou mova um dos seus';
    }
    $('#vezNome').textContent = nome;
    $('#vezDica').textContent = dica;
    const podePre = podePremover();
    for (let c = 0; c < estado.n; c++) {
      const el = $('#mao' + c);
      if (!el) continue;
      const preAqui = podePre && c === minhaCor();
      el.classList.toggle('ativa', jogoAtivo && !fim && c === v);
      el.classList.toggle('fora', !estado.vivo[c]);
      el.querySelector('small').textContent = rotuloMao(c);
      el.querySelectorAll('.astro').forEach(b => {
        const t = b.dataset.t, n = estado.mao[c][t];
        b.querySelector('.qtd').textContent = '×' + n;
        b.classList.toggle('vazio', n === 0);
        b.classList.toggle('sel', !!sel && sel.tipo === 'mao' && sel.t === t && c === v);
        b.classList.toggle('pre', preAqui && ((!!pre && pre.tipo === 'mao' && pre.t === t) || filaPre.some(p => p.tipo === 'por' && p.t === t)));
        b.disabled = !(((humano && c === v) || preAqui) && n > 0);
      });
    }
    $('#bDesfazer').disabled = !humano || !historico.length || online();
    $('#bDesfazer').classList.toggle('oculto-b', online() || treino());
    const pode = podeDesistir();
    $('#bDesistir').classList.toggle('oculto-b', !pode);
    $('#bEmpate').classList.toggle('oculto-b', !pode || cfg.modo === 'cpu');
    $('#bEmpate').disabled = !!(online() && EMP && EMP.pedi === estado.jogada);
    iconesEscolha();
    $('#confirmar').classList.toggle('escondido', !pendente);
    atualizarCartao();
  }
  let relogioAviso = 0;
  function avisar(txt) {
    const el = $('#aviso');
    el.textContent = '';
    const lista = Array.isArray(txt);
    el.classList.toggle('lista', lista);
    if (lista) {
      const tit = document.createElement('b'); tit.textContent = txt[0]; el.appendChild(tit);
      const ul = document.createElement('ul');
      for (const t of txt.slice(1)) { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); }
      el.appendChild(ul);
    } else el.textContent = txt;
    el.classList.add('ver');
    clearTimeout(relogioAviso);
    // mais motivos = mais tempo para ler
    relogioAviso = setTimeout(() => el.classList.remove('ver'), lista ? 2600 + 2200 * (txt.length - 1) : 2600);
  }
  const abrir = id => $(id).classList.remove('oculto');
  const fechar = id => $(id).classList.add('oculto');

  // ---------- movimento animado ----------
  async function animarMovimento(a) {
    // Centopeia: as duas peças trocam de lugar ao mesmo tempo
    if (a.troca) {
      const o1 = pecaDoTopo(a.de), o2 = pecaDoTopo(a.para), v1 = ++o1.ver, v2 = ++o2.ver;
      const A1 = o1.g.position.clone(), A2 = o2.g.position.clone(), B1 = pos(a.para, 0), B2 = pos(a.de, 0);
      som('mover', o1.p.t);
      await tween(0.6, x => {
        const s = Math.sin(x * Math.PI);
        if (o1.ver === v1) { o1.g.position.lerpVectors(A1, B1, x); o1.g.position.y += s * 0.75; }
        if (o2.ver === v2) { o2.g.position.lerpVectors(A2, B2, x); o2.g.position.y += s * 0.3; }
      }, facil.io);
      o1.k = a.para; o2.k = a.de;
      return;
    }
    await animarPasso(a);
    // Mosca dupla: depois a outra Mosca anda 1 casa
    if (a.de2 !== undefined) {
      const o = pecaDoTopo(a.de2);
      if (!o) return;
      const v = ++o.ver, ini = o.g.position.clone(), fim = pos(a.para2, 0);
      som('mover', o.p.t);
      await tween(0.32, x => { if (o.ver === v) { o.g.position.lerpVectors(ini, fim, x); o.g.position.y += Math.sin(x * Math.PI) * 0.22; } }, facil.io);
      o.k = a.para2; o.nivel = 0;
    }
  }
  // qual bicho o Mosquito copiou para ir de k até para (só para a animação)
  function tipoCopiado(k, para) {
    const viz = new Set(R.VIZ.map(d => R.topo(estado, k + d)).filter(p => p && p.t !== 'M').map(p => p.t));
    if (viz.has('G')) for (const d of R.VIZ) {
      let n = k + d;
      if (!estado.cel.has(n)) continue;
      while (estado.cel.has(n)) n += d;
      if (n === para) return 'G';
    }
    if (viz.has('L') && R.VIZ.some(d => k + 2 * d === para)) return 'L';
    if (viz.has('J') && caminhoJoaninha(k, para)) return 'J';
    if (viz.has('Y') && caminhoMosca(k, para)) return 'Y';
    if (viz.has('A') && caminhoBarata(k, para, R.dono(estado, R.topo(estado, k)))) return 'A';
    return 'M';
  }
  function caminhoJoaninha(k, para) {
    for (const d1 of R.VIZ) {
      const a = k + d1;
      if (!estado.cel.has(a)) continue;
      for (const d2 of R.VIZ) {
        const b = a + d2;
        if (b !== k && estado.cel.has(b) && R.VIZ.indexOf(para - b) >= 0) return [k, a, b, para];
      }
    }
    return null;
  }
  // Mosca que passa por cima: sobe na peça do meio e desce no chão
  function caminhoMosca(k, para) {
    for (const d of R.VIZ) { const a = k + d; if (estado.cel.has(a) && R.VIZ.indexOf(para - a) >= 0) return [k, a, para]; }
    return null;
  }
  // Barata: menor caminho por cima das pilhas com peça do dono no topo
  function caminhoBarata(k, para, d) {
    const pai = new Map([[k, null]]), fila = [k];
    while (fila.length) {
      const x = fila.shift();
      if (x !== k && R.VIZ.indexOf(para - x) >= 0) {
        const cam = [para];
        for (let n = x; n !== null; n = pai.get(n)) cam.unshift(n);
        return cam;
      }
      for (const dv of R.VIZ) {
        const n = x + dv, p = R.topo(estado, n);
        if (pai.has(n) || !p || R.dono(estado, p) !== d) continue;
        pai.set(n, x); fila.push(n);
      }
    }
    return null;
  }
  async function animarPasso(a) {
    // Tatuzinho parado: só a peça vizinha pula para o outro lado dele
    if (a.leva !== undefined && a.para === a.de) {
      const o2 = pecaDoTopo(a.leva), v2 = ++o2.ver, A = o2.g.position.clone(), B = pos(a.poe, 0);
      som('mover', 'R');
      await tween(0.55, x => {
        if (o2.ver !== v2) return;
        o2.g.position.lerpVectors(A, B, x);
        o2.g.position.y += Math.sin(x * Math.PI) * 0.9;
      }, facil.io);
      o2.g.position.copy(B); o2.k = a.poe; o2.nivel = 0;
      return;
    }
    const o = pecaDoTopo(a.de), t = o.p.t;
    const dest = estado.cel.get(a.para), nivelFim = dest ? dest.length : 0;
    const ini = o.g.position.clone(), fim = pos(a.para, nivelFim);
    const v = ++o.ver, salto = ini.distanceTo(fim);
    const arco = (dur, alt) => tween(dur, x => {
      if (o.ver !== v) return;
      o.g.position.lerpVectors(ini, fim, x);
      o.g.position.y += Math.sin(x * Math.PI) * alt;
    }, facil.io);
    som('mover', t);
    // peça levada vai junto, em arco
    let levada = null;
    if (a.leva !== undefined) {
      const o2 = pecaDoTopo(a.leva), v2 = ++o2.ver, n2 = a.poe === a.para ? 1 : 0, A = o2.g.position.clone(), B = pos(a.poe, n2);
      levada = tween(0.55, x => {
        if (o2.ver !== v2) return;
        o2.g.position.lerpVectors(A, B, x);
        o2.g.position.y += Math.sin(x * Math.PI) * 0.9;
      }, facil.io).then(() => { o2.k = a.poe; o2.nivel = n2; });
    }
    // o Mosquito no chão mostra o movimento do bicho que copiou
    const mt = t === 'M' && o.nivel === 0 ? tipoCopiado(a.de, a.para) : t;
    let cam = null, alto = null;
    // quem anda pelo chão mostra o caminho real, casa por casa (Aranha sempre 3 passos)
    if (o.nivel === 0 && nivelFim === 0 && a.de2 === undefined && (mt === 'F' || mt === 'E' || mt === 'M' || mt === 'Y')) {
      if (mt !== 'F') cam = R.caminho(estado, a.de, a.para, mt === 'Y' ? 2 : 3);
      if (mt !== 'E' && mt !== 'Y' && (!cam || cam.length < 4)) cam = R.caminho(estado, a.de, a.para, 0);
    }
    // Joaninha e Barata andam casa a casa por cima das peças (não pulam)
    if (mt === 'J' && o.nivel === 0) alto = caminhoJoaninha(a.de, a.para);
    if (mt === 'A') alto = caminhoBarata(a.de, a.para, R.dono(estado, o.p));
    // Mosca: se não deu pelo chão, anda por cima de uma peça e desce
    if (mt === 'Y' && a.de2 === undefined && (!cam || cam.length < 3)) { cam = null; alto = caminhoMosca(a.de, a.para); }
    if (alto) {
      const P = alto.map((k, i) => (i === 0 ? ini : i === alto.length - 1 ? fim : pos(k, alturaEm(k))));
      for (let i = 1; i < P.length; i++) {
        const A = P[i - 1], B = P[i];
        await tween(0.26, x => { if (o.ver !== v) return; o.g.position.lerpVectors(A, B, x); o.g.position.y += Math.sin(x * Math.PI) * 0.14; }, facil.io);
      }
    } else if (cam && cam.length > 2) {
      // anda casa a casa pela borda do ninho
      const P = cam.map(k => pos(k, 0));
      P[0] = ini;
      for (let i = 1; i < P.length; i++) {
        const A = P[i - 1], B = P[i];
        await tween(0.16, x => { if (o.ver !== v) return; o.g.position.lerpVectors(A, B, x); o.g.position.y += Math.sin(x * Math.PI) * 0.08; }, facil.lin);
      }
    } else {
      const alt = mt === 'L' ? 1.4 : mt === 'J' || mt === 'A' ? 1.1 : mt === 'G' ? 0.5 + salto * 0.12 : mt === 'C' ? 0.4 : 0.22;
      await arco(limitar(0.3 + salto * 0.06, 0.32, 0.85), alt);
    }
    if (levada) await levada;
    o.g.position.copy(fim);
    o.k = a.para; o.nivel = nivelFim;
  }

  // ---------- fluxo da partida ----------
  // replay: guarda as jogadas que valeram (desfazer tira as que voltaram)
  let registro = [];
  const foto = () => ({ estado: R.clonar(estado), vistas: new Map(vistas), passes, nreg: registro.length });
  // no app Android o endereço da página é interno: links sempre apontam para o site
  const enderecoSite = () => (APP_NATIVO ? 'https://gustagaspar.github.io/hexastra/' : location.origin + location.pathname);
  // o link só existe se refazer as jogadas der exatamente a mesa atual
  function linkReplay() {
    if (!registro.length || treino() || cfg.modo === 'replay') return null;
    let r = null;
    try { r = R.gravarReplay(estado.modo, estado.modo === 'todos' ? estado.n : 4, estado.pecas, registro); } catch (err) { r = null; }
    if (!r || R.mesa(r.estado) !== R.mesa(estado)) return null;
    return enderecoSite() + '?replay=v2-' + [estado.modo, estado.modo === 'todos' ? estado.n : 4, estado.pecas].concat(r.cod).join('-');
  }
  async function executar(a) {
    registro.push(a);
    ocupado = true;
    limparSelecao();
    animando = true;
    if (a.tipo === 'mover') await animarMovimento(a);
    else if (a.tipo === 'tempo') { perdeuTempo = estado.vez; som('empate'); avisar(nomeAssento(R.assento(estado)) + ' ficou sem tempo!'); }
    else som('por', a.t);
    animando = false;
    const vivosAntes = estado.vivo.slice();
    R.aplicar(estado, a);
    const caidos = vivosAntes.map((v, c) => (v && !estado.vivo[c] ? c : -1)).filter(c => c >= 0);
    if (caidos.length && estado.fim === null) {
      som('empate');
      avisar(caidos.map(nomeLado).join(' e ') + (caidos.length > 1 ? ' foram eliminados!' : ' foi eliminado!') + ' As peças viram peças mortas.');
      await Promise.all(caidos.map(c => eclipsar(c, false)));
    }
    const s = R.assinatura(estado), n = (vistas.get(s) || 0) + 1;
    vistas.set(s, n);
    if (n >= 3 && estado.fim === null) { estado.fim = R.EMPATE; motivoEmpate = 'A mesma posição se repetiu 3 vezes.'; }
    sincronizar();
    // a mesa mudou: refaz as casas da pré-jogada
    if (pre || filaPre.length) {
      podarFila();
      if (pre) pre.alvos = alvosPre(pre);
      desenharPre();
    }
    atualizarHUD();
    if (a.tipo === 'por') await espera(0.5);
  }

  async function jogar(a) {
    const id = partida;
    historico.push(foto());
    jogadaPendente = estado.jogada;
    await executar(a);
    if (id !== partida) return;
    if (treino()) { window.Treino.jogou(a); return; }
    // online: a jogada só vai para o outro jogador depois de confirmar
    if (online()) { pendente = a; ocupado = true; contarConfirmacao(); atualizarHUD(); return; }
    proximoTurno();
  }

  // a IA pensa num Worker (outra linha de execução) para a tela não travar
  let trabalhador = null, pedidoIA = 0;
  const respostasIA = new Map();
  try {
    const v = (document.querySelector('script[src^="jogo.js"]').getAttribute('src').split('?')[1] || '');
    trabalhador = new Worker('ia-worker.js' + (v ? '?' + v : ''));
    trabalhador.onmessage = ev => { const f = respostasIA.get(ev.data.id); if (f) { respostasIA.delete(ev.data.id); f(ev.data.acao); } };
    trabalhador.onerror = () => { trabalhador = null; respostasIA.forEach(f => f(undefined)); respostasIA.clear(); };
  } catch (err) { trabalhador = null; }
  async function pensarIA(e, nivel, vistas) {
    if (trabalhador) {
      const id = ++pedidoIA;
      const a = await new Promise(res => { respostasIA.set(id, res); trabalhador.postMessage({ id, estado: e, nivel, vistas }); });
      if (a !== undefined) return a;
    }
    // sem Worker (navegador antigo ou erro): pensa aqui mesmo
    return IA.escolher(e, nivel, vistas);
  }
  // na vez do jogador contra o computador: a IA já começa a pensar na resposta
  function adiantarIA() {
    if (!trabalhador || cfg.modo !== 'cpu' || estado.n !== 2 || online() || estado.fim !== null) return;
    trabalhador.postMessage({ adiantar: true, estado: R.clonar(estado), nivel: cfg.nivel, vistas });
  }

  async function proximoTurno() {
    const id = partida;
    if (estado.fim !== null) return encerrar();
    const lista = R.acoes(estado);
    if (lista[0].tipo === 'passar') {
      if (++passes >= estado.vivo.filter(Boolean).length) { estado.fim = R.EMPATE; motivoEmpate = 'Ninguém tem mais jogadas.'; return encerrar(); }
      ocupado = true; atualizarHUD();
      avisar(nomeAssento(R.assento(estado)) + ' não tem jogadas e passa a vez.');
      await espera(1.3);
      if (id !== partida) return;
      R.aplicar(estado, lista[0]);
      return proximoTurno();
    }
    passes = 0;
    if (cfg.modo === 'replay') {
      ocupado = true; atualizarHUD();
      if (cfg.rp >= cfg.tokens.length) { if (cfg.tocando) { cfg.tocando = false; avisar('Fim do replay.'); } barraReplay(); return; }
      barraReplay();
      if (!cfg.tocando) return;
      await espera(cfg.rp ? 1 : 1.6);
      if (id !== partida || !cfg.tocando) return;
      passoReplay();
      return;
    }
    if (remoto()) {
      ocupado = true; atualizarHUD();
      let a = null;
      while (!a) {
        if (!filaRemota.length) await new Promise(res => { esperandoRemoto = res; });
        if (id !== partida) return;
        a = conferir(filaRemota.shift());
      }
      await executar(a);
      if (id === partida) proximoTurno();
      return;
    }
    if (ehCPU()) {
      ocupado = true; atualizarHUD();
      const t0 = performance.now();
      const nivel = online() ? ON.bots[ON.jogadores[R.assento(estado)]] : cfg.nivel;
      const a = await pensarIA(R.clonar(estado), nivel, vistas);
      if (id !== partida || !a) return;
      await espera(0.55 - (performance.now() - t0) / 1000);
      if (id !== partida) return;
      if (online()) {
        const k = enviar({ t: 'acao', a: Object.assign({}, a, { j: estado.jogada }) });
        if (k) fecharTurno(R.assento(estado), horaChave(k));
      }
      await executar(a);
      if (id === partida) proximoTurno();
      return;
    }
    ocupado = false;
    if (online() && (pre || filaPre.length)) {
      // fila: a 1ª vai agora (se valer) e as outras esperam as próximas vezes; se não valer, some a fila toda
      const a = filaPre.length ? acharEm(estado, filaPre[0]) : null, p = filaPre.length ? null : pre;
      if (a) {
        filaPre.shift(); pre = null;
        await jogar(a);
        if (id === partida && pendente) confirmarJogada();
        return;
      }
      cancelarPre();
      // ainda escolhendo (sem fila): vira a seleção normal
      if (p && !obrigaSol()) {
        if (p.tipo === 'mao') selecionarMao(p.t);
        else {
          const t = R.topo(estado, p.k);
          if (t && R.dono(estado, t) === estado.vez && R.movimentos(estado, p.k, R.articulacoes(estado)).length) selecionarPeca(p.k);
        }
      }
    }
    atualizarHUD();
    // aviso de que chegou a sua vez (contra o computador ou online)
    if (estado.jogada > 0 && cfg.modo !== '2p') som('vez');
    if (obrigaSol()) selecionarMao('S');
    adiantarIA();
  }

  // ---------- replay: tocar, pausar, avançar e voltar ----------
  // v2: posição na lista ordenada (links antigos usavam a ordem interna, que não era confiável)
  const acaoReplay = (e, tok) => (tok === undefined ? null : tok === 'T' ? { tipo: 'tempo', j: e.jogada } : (cfg.v2 ? R.acoesOrdenadas(e) : R.acoes(e))[parseInt(tok, 36)] || null);
  async function passoReplay() {
    if (cfg.passando || cfg.rp >= cfg.tokens.length) return;
    const a = acaoReplay(estado, cfg.tokens[cfg.rp]);
    if (!a) { cfg.tocando = false; cfg.tokens.length = cfg.rp; avisar('Este link de replay está incompleto.'); barraReplay(); return; }
    const id = partida;
    cfg.passando = true; cfg.rp++; barraReplay();
    await executar(a);
    cfg.passando = false;
    if (id === partida) proximoTurno();
  }
  // monta direto (sem animação) a mesa depois de n jogadas
  function irReplay(n) {
    if (cfg.passando) return;
    n = limitar(n, 0, cfg.tokens.length);
    partida++;
    fechar('#mFim'); limparSelecao();
    estado = R.novoEstado(cfg.jogo, cfg.lados, cfg.pecas);
    vistas = new Map(); passes = 0; motivoEmpate = ''; perdeuTempo = null; focoFim = false;
    let i = 0;
    for (; i < n; i++) {
      for (let p = 0; p < 8 && estado.fim === null && R.acoes(estado)[0].tipo === 'passar'; p++) R.aplicar(estado, R.acoes(estado)[0]);
      if (estado.fim !== null) break;
      const a = acaoReplay(estado, cfg.tokens[i]);
      if (!a) break;
      if (a.tipo === 'tempo') perdeuTempo = estado.vez;
      R.aplicar(estado, a);
      const s = R.assinatura(estado), q = (vistas.get(s) || 0) + 1;
      vistas.set(s, q);
      if (q >= 3 && estado.fim === null) { estado.fim = R.EMPATE; motivoEmpate = 'A mesma posição se repetiu 3 vezes.'; }
    }
    cfg.rp = i;
    sincronizar(); atualizarHUD();
    proximoTurno();
  }
  function controleReplay(o) {
    if (cfg.modo !== 'replay' || cfg.passando) return;
    som('sel');
    if (o === 'tocar') {
      cfg.tocando = !cfg.tocando;
      if (cfg.tocando && cfg.rp >= cfg.tokens.length) { irReplay(0); return; }
      partida++;
      if (cfg.tocando) proximoTurno(); else barraReplay();
      return;
    }
    cfg.tocando = false;
    if (o === 'proximo') { partida++; if (cfg.rp < cfg.tokens.length) { fechar('#mFim'); passoReplay(); } else barraReplay(); }
    else irReplay(o === 'inicio' ? 0 : o === 'fim' ? cfg.tokens.length : cfg.rp - 1);
  }
  function barraReplay() {
    const el = $('#barraReplay');
    if (!el) return;
    const on = cfg.modo === 'replay';
    el.classList.toggle('ver', on);
    if (!on) return;
    $('#rpHist').classList.toggle('oculto-b', !cfg.doHist);
    $('#rpNum').textContent = 'Jogada ' + cfg.rp + ' de ' + cfg.tokens.length;
    $('#rpTocar').textContent = cfg.tocando ? '❚❚' : '▶';
    $('#rpTocar').title = cfg.tocando ? 'Pausar' : 'Tocar';
    $('#rpVoltar').disabled = $('#rpInicio').disabled = cfg.rp <= 0;
    $('#rpAvancar').disabled = $('#rpFim').disabled = cfg.rp >= cfg.tokens.length;
  }
  for (const [id, o] of [['#rpInicio', 'inicio'], ['#rpVoltar', 'voltar'], ['#rpTocar', 'tocar'], ['#rpAvancar', 'proximo'], ['#rpFim', 'fim']]) $(id).addEventListener('click', () => controleReplay(o));

  function desfazerJogada() {
    if (!podeJogar() || !historico.length || online() || treino()) return;
    limparSelecao();
    const f = historico.pop();
    estado = f.estado; vistas = f.vistas; passes = f.passes; registro.length = f.nreg;
    sincronizar();
    proximoTurno();
  }

  // a peça principal cercada apaga e os vizinhos pulam em onda
  async function eclipsar(c, focar) {
    const k = estado.sois[c].find(x => R.cercado(estado, x));
    if (k === undefined) return;
    if (focar) { focoFim = true; visao.alvoDes.copy(pos(k, 0)); visao.ext = 2.8; }
    const sol = pecas.get(estado.cel.get(k).find(p => p.t === 'S').id), pt = sol.fig.userData.partes;
    const ondas = R.VIZ.map((d, i) => {
      const o = pecaDoTopo(k + d);
      if (!o) return null;
      const y0 = o.nivel * ALT, v0 = o.ver;
      return tween(0.9, x => { if (o.ver !== v0) return; const t = limitar(x * 1.9 - i * 0.15, 0, 1); o.g.position.y = y0 + Math.sin(t * Math.PI) * 0.5; }, facil.lin);
    });
    const escuro = new T.Color(0x14111d), preto = new T.Color(0);
    // modelo próprio não tem a luz do padrão: só a onda
    if (pt) await tween(1.4, x => {
      pt.m.color.lerpColors(pt.cor, escuro, x);
      pt.m.emissive.lerpColors(pt.em, preto, x);
      pt.halo.material.opacity = pt.opac * (1 - x);
    });
    await Promise.all(ondas);
  }

  // ----- desistir e combinar empate (só partidas de 2 jogadores) -----
  var EMP = { pedi: -1 };
  function podeDesistir() {
    if (!jogoAtivo || estado.fim !== null || treino() || nAssentos() !== 2) return false;
    if (cfg.modo === 'online') return !ON.espectador && cfg.lado >= 0;
    return cfg.modo === 'cpu' || cfg.modo === '2p';
  }
  // termina a partida na hora (para os loops de jogada pendentes)
  function terminarCom(fim, txt) {
    if (!jogoAtivo || estado.fim !== null) return;
    partida++;
    estado.fim = fim;
    if (fim === R.EMPATE) motivoEmpate = txt;
    fecharEscolha();
    encerrar().then(() => { if (fim !== R.EMPATE) $('#fimTexto').textContent = txt; });
  }
  function desistir() {
    if (!podeDesistir()) return;
    const lado = cfg.modo === '2p' ? R.assento(estado) : cfg.lado;
    mostrarEscolha([{ txt: 'Sim, desistir', f: () => {
      if (!podeDesistir()) return;
      if (online()) {
        // partida rápida: grava a derrota antes (o adversário vê e ganha na hora)
        if (cfg.rapida) acertarDuelo(cfg.canal, 'desisto');
        enviar({ t: 'desiste', s: lado });
      }
      terminarCom(1 - lado, cfg.modo === '2p' ? nomeAssento(lado) + ' desistiu.' : 'Você desistiu.');
    } }], cfg.modo === '2p' ? nomeAssento(lado) + ' quer desistir?' : 'Desistir desta partida? Conta como derrota.');
  }
  function pedirEmpate() {
    if (!podeDesistir()) return;
    if (cfg.modo === '2p') { mostrarEscolha([{ txt: 'Sim, empate', f: () => terminarCom(R.EMPATE, 'Empate combinado pelos dois.') }], 'Os dois jogadores aceitam o empate?'); return; }
    if (EMP.pedi === estado.jogada) return;
    EMP.pedi = estado.jogada;
    enviar({ t: 'empatePede', s: cfg.lado, j: estado.jogada });
    avisar('Empate sugerido. Esperando o adversário responder…');
    atualizarHUD();
  }
  function empatePedido(msg) {
    if (ON.espectador || !podeDesistir()) return;
    som('vez');
    mostrarEscolha([
      { txt: 'Aceitar empate', f: () => {
        if (!podeDesistir() || estado.jogada !== msg.j) { avisar('A mesa mudou: o pedido de empate não vale mais.'); return; }
        enviar({ t: 'empateSim', j: msg.j });
        terminarCom(R.EMPATE, 'Empate combinado pelos dois.');
      } },
      { txt: 'Recusar', sec: true, f: () => enviar({ t: 'empateNao' }) }
    ], nomeAssento(msg.s) + ' sugeriu empate.', true);
  }
  // voltou para a partida ou começou a assistir: alguém já tinha desistido ou combinado empate
  function fimCombinado(msgs) {
    for (const m of msgs) {
      if (m.t === 'desiste' && typeof m.s === 'number') return terminarCom(1 - m.s, nomeAssento(m.s) + ' desistiu.');
      if (m.t === 'empateSim') return terminarCom(R.EMPATE, 'Empate combinado pelos dois.');
    }
  }

  let fimDe = -1;
  async function encerrar() {
    // online: o fim pode chegar por dois caminhos (jogada e abandono); só vale o primeiro
    if (online()) { if (fimDe === partida) return; fimDe = partida; }
    cancelarPre();
    const id = partida, f = estado.fim;
    ocupado = true;
    limparSelecao();
    const cercados = estado.modo === 'todos' ? [] : [0, 1].filter(c => R.solCercado(estado, c));
    const meuLado = (cfg.modo === 'cpu' || online()) && cfg.lado >= 0 ? (duplas() ? cfg.lado % 2 : cfg.lado) : null;
    som(f === R.EMPATE ? 'empate' : meuLado !== null && f !== meuLado ? 'derrota' : 'vitoria');
    await Promise.all(cercados.map(c => eclipsar(c, cercados.length === 1)));
    await espera(0.4);
    if (id !== partida) return;
    let titulo, texto;
    if (f === R.EMPATE) {
      titulo = 'Empate';
      texto = cercados.length === 2 ? preencher('{S+} dos dois lados foram cercad{o:S}s na mesma jogada.') : motivoEmpate || 'Os últimos jogadores foram eliminados na mesma jogada.';
    } else if (estado.modo === 'todos') {
      titulo = meuLado === null ? JOG[f].nome + ' venceu!' : f === meuLado ? 'Vitória!' : 'Derrota…';
      texto = (meuLado !== null && f === meuLado ? 'Você foi o último' : JOG[f].nome + ' foi o último') + preencher(' com {o:S} {S} livre.');
    } else {
      const perdedor = 1 - f;
      if (meuLado === null) { titulo = nomeLado(f) + ' venceu!'; texto = preencher(duplas() ? '{O:S} {S} do ' + nomeLado(perdedor) : '{O:S} {S} de ' + JOG[perdedor].nome) + preencher(' foi cercad{o:S} pelos 6 lados.'); }
      else if (f === meuLado) { titulo = 'Vitória!'; texto = preencher('Você cercou ' + (duplas() ? '{um:S} {S} do ' + nomeLado(perdedor) : '{o:S} {S} de ' + JOG[perdedor].nome) + ' pelos 6 lados.'); }
      else { titulo = 'Derrota…'; texto = preencher(duplas() ? '{O:S} {S} do seu time foi cercad{o:S} pelos 6 lados.' : JOG[f].nome + ' cercou {o:S} {seu:S} {S} pelos 6 lados.'); }
    }
    if (perdeuTempo !== null && f !== R.EMPATE && estado.modo !== 'todos') texto = meuLado === perdeuTempo ? 'O seu tempo acabou.' : (duplas() ? 'O tempo do ' + nomeLado(perdeuTempo) : 'O tempo de ' + nomeAssento(perdeuTempo)) + ' acabou.';
    // sala online: qualquer jogador chama todos de volta para a sala (lugares, times e regras)
    $('#bVoltarSala').classList.toggle('oculto-b', !(online() && !ON.rapida && !ON.espectador));
    $('#fimTitulo').textContent = titulo;
    $('#fimTitulo').style.color = f === R.EMPATE ? '' : JOG[f].css;
    $('#fimTexto').textContent = texto;
    $('#bReplay').classList.toggle('oculto-b', !linkReplay());
    $('#replayLink').classList.add('oculto-b');
    $('#fimConf').textContent = ''; $('#fimPontos').textContent = ''; $('#fimPontos').className = '';
    $('#bDeNovo').textContent = online() && cfg.rapida ? 'Procurar outro' : online() ? 'Jogar de novo (trocar cores)' : 'Jogar de novo';
    $('#bDeNovo').title = online() && !cfg.rapida ? 'Mesma sala e mesmas regras; as cores se revezam' : '';
    if (online()) { if (!ON.espectador) conferirFim(meuLado, f); if (ON.host) tirarVivo(); } else { contarPartida(meuLado, f); gravarHist(meuLado, f); }
    $('#bDeNovo').classList.toggle('oculto-b', !!(online() && ON.espectador));
    botaoRevanche();
    abrir('#mFim');
  }

  // refaz sem animação uma jogada já feita (volta de uma partida online)
  function refazerJogada(a) {
    let vazio = 0;
    while (estado.fim === null && R.acoes(estado)[0].tipo === 'passar') {
      if (++vazio >= estado.vivo.filter(Boolean).length) { estado.fim = R.EMPATE; motivoEmpate = 'Ninguém tem mais jogadas.'; return; }
      R.aplicar(estado, R.acoes(estado)[0]);
    }
    if (estado.fim !== null) return;
    a = conferir(a && a.a ? a : { a, t: 0 });
    if (!a) return;
    registro.push(a);
    if (a.tipo === 'tempo') perdeuTempo = estado.vez;
    R.aplicar(estado, a);
    const s = R.assinatura(estado), n = (vistas.get(s) || 0) + 1;
    vistas.set(s, n);
    if (n >= 3 && estado.fim === null) { estado.fim = R.EMPATE; motivoEmpate = 'A mesma posição se repetiu 3 vezes.'; }
  }

  function iniciar(refazer, hora) {
    sairTreino();
    partida++;
    if (EMP) EMP.pedi = -1;
    estado = R.novoEstado(cfg.jogo, cfg.lados, cfg.pecas);
    montarMaos();
    zerarRelogios();
    relBase = hora || agoraServidor(); tempoAvisado = -1;
    historico = []; vistas = new Map(); passes = 0; motivoEmpate = ''; registro = [];
    zerarConferencia(); zerarRevanche(); chaveHist = '';
    if (cfg.modo === 'replay') { cfg.rp = 0; cfg.tocando = true; cfg.passando = false; }
    barraReplay();
    if (Array.isArray(refazer)) for (const a of refazer) refazerJogada(a);
    filaRemota.length = 0; esperandoRemoto = null; pendente = null;
    sel = null; alvos = new Map(); marcDes = 0; focoFim = false;
    pre = null; filaPre.length = 0; desenharPre();
    ligarChat();
    jogoAtivo = true; ocupado = true;
    if (visao.giro) { visao.giro = false; visao.elDes = 0.92; }
    visao.zoomDes = 1;
    limparPecas();
    sincronizar();
    fechar('#mInicio'); fechar('#mFim'); fechar('#mRegras');
    // 1ª partida no celular: explica os toques
    if (toque && (cfg.modo === 'cpu' || cfg.modo === '2p')) { try { if (!localStorage.getItem('hexastra.dicaToque')) { localStorage.setItem('hexastra.dicaToque', '1'); setTimeout(() => avisar(['Como jogar no celular:', 'Toque num bicho da reserva e depois numa casa acesa para colocar.', 'Toque numa peça sua para ver para onde ela anda.', 'Toque no seu nome, embaixo, para abrir ou fechar a reserva.', 'O i piscando mostra o que a peça escolhida faz.']), 900); } } catch (err) { /* sem armazenamento */ } }
    $('#bVoltar').classList.remove('oculto-b');
    atualizarHUD();
    if (!Array.isArray(refazer)) som('inicio');
    proximoTurno();
  }

  // ---------- botões e teclado ----------
  function segmento(id, aoMudar) {
    const el = $(id);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      aoMudar(b.dataset.v);
    });
  }
  const menu = { jogo: 'duelo', lados: 4, modo: 'cpu', nivel: 'normal', lado: 0, pecas: 'todas', tempo: 0, tela: 'modo', aba: 'salas' };
  const DICA_JOGO = {
    duelo: preencher('Um contra um. Vence quem cercar {o:S} {S} rival primeiro.'),
    duplas: preencher('Dois times de 2, peças em dobro e 2 {S+} por time. Basta {um:S} {S} cercad{o:S} para o time perder.') + ' Ordem: Branco 1, Preto 1, Branco 2, Preto 2. Parceiros não combinam jogadas.',
    todos: preencher('Cada um por si. Quem tiver {o:S} {S} cercad{o:S} sai e as peças dele ficam na mesa como peças mortas. Vence o último com {o:S} {S} livre.')
  };
  // ----- peças da partida: Todas ou Personalizar (texto com as letras escolhidas) -----
  const FANMADE = ['L', 'B', 'T', 'A', 'Y', 'Q'], EXPANSAO = ['J', 'R', 'M'];
  const ATALHO = { todas: R.ORDEM, oficiais: R.CONJUNTOS.oficiais, basico: R.CONJUNTOS.basico, fan: ['S', 'F', 'G', 'E', 'C'].concat(FANMADE) };
  const nomePecas = v => (!v || v === 'todas' ? 'Todas as peças' : 'Personalizado (' + R.conjunto(v).length + ' bichos)');
  const listaPecas = v => R.conjunto(v).map(t => INFO[t].nome).join(', ');
  const dicaPecas = v => (R.conjunto(v).length === R.ORDEM.length ? 'Todos os ' + R.ORDEM.length + ' bichos, incluindo os criados pela casa (fanmade).' : 'Na partida: ' + listaPecas(v) + '.');
  // conjuntos conhecidos ganham o nome (a lista de salas online só aceita esses nomes)
  const valorPecas = s => {
    const v = R.ORDEM.filter(t => s.has(t)).join('');
    for (const nome of ['todas', 'oficiais', 'basico']) if (R.CONJUNTOS[nome].join('') === v) return nome;
    return v;
  };
  // lista de salas: sem o campo = peças personalizadas
  const gravarPecasSala = (ref, v) => { ref.child('pecas').set(v || 'todas').catch(() => ref.child('pecas').remove().catch(() => {})); };
  let escolhaPecas = null;
  function desenharPecas() {
    $('#gradePecas').querySelectorAll('.peca-op').forEach(el => el.classList.toggle('on', escolhaPecas.marcadas.has(el.dataset.t)));
  }
  function abrirPecas(atual, pronto) {
    escolhaPecas = { marcadas: new Set(R.conjunto(atual)), pronto };
    $('#gradePecas').innerHTML = R.ORDEM.map(t => `<button type="button" class="peca-op${t === 'S' ? ' fixa' : ''}" data-t="${t}">${icone(t, 0)}<span><b>${INFO[t].nome}</b><small>${R.QTD[t]} por jogador${FANMADE.includes(t) ? ' · fanmade' : EXPANSAO.includes(t) ? ' · expansão' : ''}</small></span><i>✓</i></button>`).join('');
    $('#gradePecas').querySelectorAll('.peca-op').forEach(el => el.addEventListener('click', () => {
      const t = el.dataset.t, m = escolhaPecas.marcadas;
      if (t === 'S') return;
      if (m.has(t)) m.delete(t); else m.add(t);
      som('sel'); desenharPecas();
    }));
    desenharPecas(); abrir('#mPecas');
  }
  $('#atalhoPecas').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    if (!escolhaPecas) return;
    escolhaPecas.marcadas = new Set(ATALHO[b.dataset.v]); som('sel'); desenharPecas();
  }));
  $('#bPecasOk').addEventListener('click', () => {
    fechar('#mPecas'); som('sel');
    if (escolhaPecas) { const f = escolhaPecas.pronto; f(valorPecas(escolhaPecas.marcadas)); escolhaPecas = null; }
  });
  const TITULO_MODO = { cpu: 'Contra o computador', '2p': 'Na mesma tela', online: 'Online', demo: 'Assistir' };
  // menu em duas telas: escolher o modo e depois as opções dele
  function ajustarMenu() {
    const cx = $('#mInicio .caixa'), on = menu.modo === 'online', criar = !on || menu.aba === 'criar', vivo = on && menu.aba === 'vivo';
    cx.dataset.tela = menu.tela;
    $('#tituloModo').textContent = TITULO_MODO[menu.modo];
    $('#segAba').classList.toggle('oculto-b', !on);
    $('#onStatus').classList.toggle('oculto-b', !on);
    $('#rapida').classList.toggle('oculto-b', !on);
    if (!on || menu.tela !== 'config') sairFila();
    $('#gEntrar').classList.toggle('oculto-b', criar || vivo);
    $('#gVivo').classList.toggle('oculto-b', !vivo);
    if (vivo && menu.tela === 'config') ouvirVivo(); else pararVivo();
    $('#gCriar').classList.toggle('oculto-b', !criar || vivo);
    $('#gSala').classList.toggle('oculto-b', !on);
    // online: a sala de todos contra todos tem 4 vagas e pode começar com 3
    $('#gLados').classList.toggle('oculto-b', menu.jogo !== 'todos' || on);
    $('#gTempo').classList.toggle('oculto-b', menu.modo === 'demo');
    $('#gNivel').classList.toggle('oculto-b', menu.modo !== 'cpu' && menu.modo !== 'demo');
    $('#gLado').classList.toggle('oculto-b', menu.modo !== 'cpu');
    if (on && menu.tela === 'config') ouvirSalas(); else pararSalas();
    $('#dicaJogo').textContent = DICA_JOGO[menu.jogo];
    $('#dicaPecas').textContent = dicaPecas(menu.pecas);
    marcarSeg('#segPecas', menu.pecas === 'todas' ? 'todas' : 'pers');
    rotuloJogo('#segJogo', menu.jogo);
    const n = menu.jogo === 'todos' ? menu.lados : 2;
    if (menu.lado >= n) menu.lado = 0;
    const nomes = menu.jogo === 'duplas' ? ['Time Branco', 'Time Preto'] : JOG.slice(0, n).map(j => j.nome);
    $('#segLado').innerHTML = nomes.map((x, i) => `<button data-v="${i}" class="${i === menu.lado ? 'on' : ''}">${x}${i === 0 ? ' (começa)' : ''}</button>`).join('');
    $('#bJogar').textContent = menu.modo === 'demo' ? 'Assistir' : on ? 'Criar sala' : 'Jogar';
  }
  function irOnline() {
    if (menu.modo === 'online' && menu.tela === 'config') return;
    menu.modo = 'online'; menu.tela = 'config';
    ajustarMenu();
  }
  // ----- Jogo: Clássico ou Variantes (as variantes abrem numa tela própria) -----
  const SUB_JOGO = { duplas: '2 contra 2', todos: '3 ou 4 jogadores, cada um por si' };
  const ICONE_VAR = {
    duplas: '<svg viewBox="0 0 32 32"><circle cx="9" cy="10" r="3.5"/><circle cx="9" cy="22" r="3.5"/><circle cx="23" cy="10" r="3.5"/><circle cx="23" cy="22" r="3.5"/><path d="M16 5v22"/></svg>',
    todos: '<svg viewBox="0 0 32 32"><circle cx="16" cy="6" r="3.5"/><circle cx="26" cy="16" r="3.5"/><circle cx="16" cy="26" r="3.5"/><circle cx="6" cy="16" r="3.5"/><path d="M13 13l6 6M19 13l-6 6"/></svg>'
  };
  // marca Clássico/Variantes e escreve a variante escolhida no botão
  function rotuloJogo(id, jogo) {
    const el = $(id), b = el.querySelector('[data-v="var"]'), varia = jogo !== 'duelo';
    el.querySelectorAll('button').forEach(x => x.classList.toggle('on', (x.dataset.v === 'var') === varia));
    const tit = b.querySelector('b');
    if (tit) { tit.textContent = varia ? 'Variantes: ' + NOME_JOGO[jogo] : 'Variantes'; b.querySelector('small').textContent = varia ? SUB_JOGO[jogo] : 'Duplas, Todos contra Todos'; }
    else b.textContent = varia ? 'Variantes: ' + NOME_JOGO[jogo] : 'Variantes';
  }
  let prontoVariante = null;
  function abrirVariantes(atual, pronto) {
    prontoVariante = pronto;
    const lista = $('#listaVariantes');
    lista.innerHTML = ['duplas', 'todos'].map(v => `<button data-v="${v}" class="${v === atual ? 'on' : ''}">${ICONE_VAR[v]}<b>${NOME_JOGO[v]}</b><small class="sub-var">${SUB_JOGO[v]}</small><small>${DICA_JOGO[v]}</small></button>`).join('');
    lista.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      som('sel'); fechar('#mVariantes');
      const f = prontoVariante; prontoVariante = null;
      if (f) f(b.dataset.v);
    }));
    abrir('#mVariantes');
  }
  $('#bVarVoltar').addEventListener('click', () => { som('sel'); prontoVariante = null; fechar('#mVariantes'); });
  $('#segJogo').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    som('sel');
    if (b.dataset.v === 'var') abrirVariantes(menu.jogo, v => { menu.jogo = v; ajustarMenu(); });
    else { menu.jogo = 'duelo'; ajustarMenu(); }
  });
  segmento('#segLados', v => { menu.lados = Number(v); ajustarMenu(); });
  segmento('#segModo', v => {
    som('sel');
    if (v === 'treino') { marcarSeg('#segModo', menu.modo); sairOnline(); window.Treino.abrir(); return; }
    menu.modo = v; menu.tela = 'config'; ajustarMenu();
  });
  segmento('#segAba', v => { menu.aba = v; ajustarMenu(); });
  $('#bIrCriar').addEventListener('click', () => { som('sel'); menu.aba = 'criar'; marcarSeg('#segAba', 'criar'); ajustarMenu(); });
  $('#bVoltarModo').addEventListener('click', () => { som('sel'); menu.tela = 'modo'; ajustarMenu(); });
  // dificuldade = escolher o adversário (cartões com rosto, nome e estrelas)
  $('#segNivel').innerHTML = NIVEL_ORDEM.map(v => `<button data-v="${v}" class="${v === menu.nivel ? 'on' : ''}" title="${NOME_NIVEL[v]}"><span class="av">${rostoBot(v)}</span><b>${nomeBot(v)}</b>${estrelas(v)}<small>${NOME_NIVEL[v]}</small></button>`).join('');
  const dicaNivel = () => { const el = $('#dicaNivel'); el.textContent = BOTS[menu.nivel].txt; el.classList.remove('troca'); void el.offsetWidth; el.classList.add('troca'); };
  dicaNivel();
  segmento('#segNivel', v => { menu.nivel = v; dicaNivel(); });
  segmento('#segTempo', v => { menu.tempo = Number(v); });
  const guardarPecas = v => { menu.pecas = v; try { localStorage.setItem('hexastra.pecas', v); } catch (err) { /* sem armazenamento */ } ajustarMenu(); };
  segmento('#segPecas', v => { if (v === 'todas') guardarPecas('todas'); else abrirPecas(menu.pecas, guardarPecas); });
  try { const v = localStorage.getItem('hexastra.pecas'); if (v && (R.CONJUNTOS[v] || /^[A-Z]+$/.test(v))) menu.pecas = v; } catch (err) { /* sem armazenamento */ }
  segmento('#segLado', v => { menu.lado = Number(v); });
  $('#bJogar').addEventListener('click', () => {
    som('sel');
    if (menu.modo === 'online') { criarSala(); return; }
    sairOnline();
    cfg = Object.assign({}, menu); delete cfg.tela; delete cfg.aba; iniciar();
  });
  $('#bComo').addEventListener('click', () => abrir('#mRegras'));
  $('#bVoltar').addEventListener('click', () => fechar('#mInicio'));
  $('#bRegras').addEventListener('click', () => abrir('#mRegras'));
  $('#bFecharRegras').addEventListener('click', () => fechar('#mRegras'));
  $('#bTreinoRegras').addEventListener('click', () => { som('sel'); fechar('#mRegras'); sairOnline(); window.Treino.abrir(); });
  $('#bMenu').addEventListener('click', () => {
    // sala online: Novo jogo leva todos de volta para a sala (mesmo link), onde o anfitrião muda as regras
    if (online() && jogoAtivo && !ON.rapida && !ON.espectador) {
      if (ON.host) { if (estado.fim !== null || confirm('A partida ainda não acabou. Voltar todos para a sala?')) voltarSala(); return; }
      if (estado.fim !== null) { pedirSala(); return; }
    }
    abrir('#mInicio');
  });
  $('#bVoltarSala').addEventListener('click', () => { som('sel'); if (ON.host) voltarSala(); else pedirSala(); });
  $('#bDesfazer').addEventListener('click', desfazerJogada);
  $('#bDesistir').addEventListener('click', () => { som('sel'); desistir(); });
  $('#bEmpate').addEventListener('click', () => { som('sel'); pedirEmpate(); });
  $('#bDeNovo').addEventListener('click', () => {
    if (!online()) { iniciar(); return; }
    // partida rápida: cada partida é contra um adversário novo
    if (cfg.rapida) { fechar('#mFim'); abrir('#mInicio'); entrarFila(); return; }
    // mesma sala e mesmas regras; as cores se revezam
    const ids = rodarAssentos(ON.jogadores.filter(Boolean));
    const msg = { t: 'novo', ids, nomes: soDe(ON.nomes, ids), bots: ON.bots, jogo: cfg.jogo, lados: cfg.lados, pecas: cfg.pecas, tempo: ON.tempo };
    const k = enviar(msg);
    novaRodada(msg, k ? horaChave(k) : 0);
  });
  $('#bVerMesa').addEventListener('click', () => fechar('#mFim'));
  // compartilhar: mostra o link ali mesmo e já copia
  async function copiarLink() {
    const inp = $('#rlTexto'), b = $('#rlCopiar');
    inp.focus(); inp.select();
    let ok = false;
    try { await navigator.clipboard.writeText(inp.value); ok = true; } catch (err) { try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } }
    b.textContent = ok ? 'Copiado!' : 'Copie o link';
    b.classList.toggle('ok', ok);
    clearTimeout(copiarLink.t);
    copiarLink.t = setTimeout(() => { b.textContent = 'Copiar'; b.classList.remove('ok'); }, 2200);
  }
  $('#bReplay').addEventListener('click', () => {
    const url = linkReplay();
    if (!url) return;
    som('sel');
    $('#rlTexto').value = url;
    $('#replayLink').classList.remove('oculto-b');
    $('#rlEnviar').classList.toggle('oculto-b', !(toque && navigator.share));
    copiarLink();
  });
  $('#rlCopiar').addEventListener('click', () => { som('sel'); copiarLink(); });
  $('#rlTexto').addEventListener('focus', ev => ev.target.select());
  $('#rlEnviar').addEventListener('click', () => { navigator.share({ title: 'Hexastra: replay', text: 'Olha essa partida de Hexastra!', url: $('#rlTexto').value }).catch(() => {}); });
  $('#bFimMenu').addEventListener('click', () => { fechar('#mFim'); abrir('#mInicio'); });
  const NOME_SOM = { tudo: 'Som: com música', efeitos: 'Som: sem música', nada: 'Som: desligado' };
  const rotuloSom = () => { $('#bSom').textContent = NOME_SOM[modoSom]; };
  $('#bSom').addEventListener('click', () => {
    modoSom = modoSom === 'tudo' ? 'efeitos' : modoSom === 'efeitos' ? 'nada' : 'tudo';
    try { localStorage.setItem('hexastra.somModo', modoSom); } catch (err) { /* sem armazenamento */ }
    Sons.definirModo(modoSom);
    rotuloSom(); som('sel');
  });
  rotuloSom();
  const rotuloLeve = () => { $('#bLeve').textContent = 'Gráficos: ' + graf; };
  $('#bLeve').addEventListener('click', () => {
    graf = GRAFICOS[(GRAFICOS.indexOf(graf) + 1) % GRAFICOS.length];
    try { localStorage.setItem('hexastra.graficos', graf); } catch (err) { /* sem armazenamento */ }
    aplicarGraficos(); rotuloLeve(); som('sel');
  });
  rotuloLeve();
  // troca de cenário com a tela escurecendo rapidinho (sem corte seco)
  let trocandoFundo = false;
  function trocarFundo(id) {
    if (id === FUNDO.atual || trocandoFundo) return;
    trocandoFundo = true;
    try { localStorage.setItem('hexastra.fundo', id); } catch (err) { /* sem armazenamento */ }
    marcarSeg('#segFundo', id);
    canvas.style.opacity = '0';
    setTimeout(() => {
      FUNDO.aplicar(id);
      refazerGrade();
      canvas.style.opacity = '1';
      trocandoFundo = false;
    }, 320);
  }
  $('#segFundo').innerHTML = Fundos.TEMAS.map(f => `<button data-v="${f.id}" class="${f.id === FUNDO.atual ? 'on' : ''}">${f.nome}</button>`).join('');
  $('#segFundo').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) { som('sel'); trocarFundo(b.dataset.v); } });
  $('#bFundo').addEventListener('click', () => {
    const l = Fundos.TEMAS, i = l.findIndex(f => f.id === FUNDO.atual);
    som('sel'); trocarFundo(l[(i + 1) % l.length].id);
  });
  document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', ev => {
    if (ev.target !== m) return;
    if (m.id === 'mRegras' || m.id === 'mVariantes' || (m.id === 'mInicio' && jogoAtivo)) m.classList.add('oculto');
  }));
  window.addEventListener('keydown', ev => {
    // replay: setas voltam/avançam, espaço toca/pausa
    if (cfg.modo === 'replay' && jogoAtivo && !ev.target.closest('input')) {
      const o = { ArrowLeft: 'voltar', ArrowRight: 'proximo', ' ': 'tocar', Home: 'inicio', End: 'fim' }[ev.key];
      if (o) { ev.preventDefault(); controleReplay(o); return; }
    }
    if (ev.key === 'Escape') {
      if (!$('#mVariantes').classList.contains('oculto')) fechar('#mVariantes');
      else if (!$('#mRegras').classList.contains('oculto')) fechar('#mRegras');
      else if (jogoAtivo && !$('#mInicio').classList.contains('oculto')) fechar('#mInicio');
      else if (cancelarPre()) som('sel');
      else if (sel && !(sel.tipo === 'mao' && sel.t === 'S' && obrigaSol())) limparSelecao();
    } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !online()) { ev.preventDefault(); desfazerJogada(); }
  });

  // ---------- online: as jogadas passam pelo Firebase (funciona em qualquer rede) ----------
  const ON = { sessao: 0, ref: null, canal: '', lado: 0, id: '', host: false, jogo: 'duelo', lados: 2, vagas: 2, jogadores: [], jogando: false, codigo: null, alvo: null, refSala: null, dadosSala: null, pronta: null, ouvintes: [], prazo: 0, nomes: {}, prontos: {}, nomeSala: '', pecas: 'todas', bots: {}, tempo: 0, vigias: [] };
  const filaRemota = [];
  let esperandoRemoto = null;
  // sem clicar em nada, a jogada é confirmada sozinha depois de 5 segundos
  let relogioConfirmar = 0;
  // casa onde ficou a peça jogada (no poder do Tatuzinho é a peça levada)
  const casaPendente = () => (pendente.de2 !== undefined ? pendente.para2 : pendente.leva !== undefined ? pendente.poe : pendente.para);
  function contarConfirmacao() {
    clearInterval(relogioConfirmar);
    faltaConfirmar = 5;
    levantar(casaPendente(), true);
    relogioConfirmar = setInterval(() => {
      if (!pendente) { clearInterval(relogioConfirmar); return; }
      if (--faltaConfirmar <= 0) { confirmarJogada(); return; }
      atualizarHUD();
    }, 1000);
  }
  function confirmarJogada() {
    clearInterval(relogioConfirmar);
    if (!pendente || !online()) return;
    // sem internet a jogada espera (senão chegaria atrasada e fora de ordem)
    if (ON.conectado === false) {
      if (faltaConfirmar !== -1) { faltaConfirmar = -1; avisar('Sem internet: a jogada vai quando a conexão voltar.'); }
      relogioConfirmar = setTimeout(confirmarJogada, 1000);
      return;
    }
    if (cfg.tempo && agoraServidor() > prazoDe(cfg.lado)) { tempoEsgotado(); return; }
    levantar(casaPendente(), false);
    const k = enviar({ t: 'acao', a: Object.assign({}, pendente, { j: jogadaPendente }) });
    if (k) fecharTurno(cfg.lado, horaChave(k));
    pendente = null;
    som('sel');
    proximoTurno();
  }
  function voltarJogada() {
    clearInterval(relogioConfirmar);
    if (!pendente || !historico.length) return;
    desfazerPendente();
    proximoTurno();
  }
  $('#bVoltarJogada').addEventListener('click', voltarJogada);
  function marcarSeg(id, v) { $(id).querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === v)); }
  const statusOnline = txt => { $('#onStatus').textContent = txt; irOnline(); };
  function carregarScript(src) {
    return new Promise((ok, erro) => {
      const s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = erro;
      document.head.appendChild(s);
    });
  }

  const BANCO = 'https://hexastra-9b819-default-rtdb.firebaseio.com';
  // chave web do projeto no Firebase (vazia = sem login de conta)
  const CHAVE = 'AIzaSyAGnGDWjsBAe4B2L8UyX42WECaWkbm1NxE';
  let db = null, abrindo = null, refLista = null, ouvindo = false;
  function abrirBanco() {
    if (!abrindo) abrindo = (async () => {
      await carregarScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
      await carregarScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js');
      if (CHAVE) await carregarScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js');
      const app = firebase.initializeApp(CHAVE ? { apiKey: CHAVE, authDomain: 'hexastra-9b819.firebaseapp.com', projectId: 'hexastra-9b819', databaseURL: BANCO } : { databaseURL: BANCO });
      db = app.database();
      if (CHAVE) CONTA.pronta = new Promise(ok => firebase.auth().onAuthStateChanged(u => { contaMudou(u); ok(); }));
      // diferença do relógio do aparelho para o do servidor, e se a internet está ligada
      db.ref('.info/serverTimeOffset').on('value', s => { ON.offset = s.val() || 0; });
      db.ref('.info/connected').on('value', s => { ON.conectado = s.val() === true; });
      limparCanaisVelhos();
      return db;
    })().catch(err => { abrindo = null; throw err; });
    return abrindo;
  }
  // partidas antigas criadas neste navegador são apagadas do banco na visita seguinte
  function canaisGuardados() { try { return JSON.parse(localStorage.getItem('hexastra.canais')) || []; } catch (err) { return []; } }
  function guardarCanais(l) { try { localStorage.setItem('hexastra.canais', JSON.stringify(l)); } catch (err) { /* sem armazenamento */ } }
  function limparCanaisVelhos() {
    const agora = Date.now(), fica = [];
    for (const x of canaisGuardados()) {
      if (agora - x.t > 6 * 3600 * 1000) db.ref('partidas/' + x.c).remove().catch(() => {});
      else fica.push(x);
    }
    guardarCanais(fica);
  }
  // o canal da partida sai do código + senha: sem a senha certa ninguém acha a partida
  // (a senha nunca vai para o banco)
  async function canalDe(codigo, senha) {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hexastra|' + codigo + '|' + senha));
    return Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  }

  // ----- conta (login com Google) -----
  var CONTA = { u: null, perfil: null, ref: null, pronta: null, criando: false, carregou: false };
  function contaMudou(u) {
    if (CONTA.ref) CONTA.ref.off();
    for (const C of Object.keys(DUELO.espera)) pararEspera(C);
    CONTA.u = u; CONTA.perfil = null; CONTA.ref = null; CONTA.criando = false; CONTA.carregou = false;
    try { if (u) localStorage.setItem('hexastra.logado', '1'); else localStorage.removeItem('hexastra.logado'); } catch (err) { /* sem armazenamento */ }
    if (u) {
      CONTA.ref = db.ref('usuarios/' + u.uid);
      CONTA.ref.on('value', s => {
        const p = s.val();
        // primeira vez: cria o perfil com o nome do Google (campo a campo: é assim que as regras do banco deixam)
        if (!p || p.pontos === undefined) {
          if (!CONTA.criando) { CONTA.criando = true; CONTA.ref.update({ nome: limparNome(u.displayName || 'Jogador') || 'Jogador', criado: firebase.database.ServerValue.TIMESTAMP, vitorias: 0, derrotas: 0, empates: 0, pontos: 1000 }).catch(() => {}); }
          return;
        }
        CONTA.perfil = p;
        if (!limparNome($('#onApelido').value)) $('#onApelido').value = p.nome;
        mostrarConta();
        // partida rápida que ficou sem acertar os pontos numa visita anterior
        if (!CONTA.carregou) { CONTA.carregou = true; acertarPendentes(); }
      });
    }
    vigiarConta(u);
    mostrarConta();
  }
  function mostrarConta() {
    const b = $('#bConta');
    b.classList.toggle('oculto-b', !CHAVE);
    b.textContent = CONTA.u ? (CONTA.perfil ? CONTA.perfil.nome : '…') : 'Entrar';
    $('#bContaMenu').classList.toggle('oculto-b', !CHAVE);
    $('#bContaMenu').textContent = CONTA.u ? 'Minha conta' : 'Entrar com Google';
    if (!$('#mConta').classList.contains('oculto')) preencherConta();
  }
  function preencherConta() {
    const p = CONTA.perfil, dentro = !!CONTA.u;
    $('#ctFora').classList.toggle('oculto-b', dentro);
    $('#ctDentro').classList.toggle('oculto-b', !dentro);
    if (!dentro || !p) return;
    if (document.activeElement !== $('#ctNome')) $('#ctNome').value = p.nome;
    $('#ctLiga').textContent = ''; $('#ctLiga').appendChild(seloLiga(p.pontos));
    numerosPerfil($('#ctNums'), p);
    $('#ctAdmin').classList.toggle('oculto-b', !ehAdmin());
  }
  async function abrirConta() {
    try { await abrirBanco(); } catch (err) { avisar('Sem conexão com o servidor.'); return; }
    preencherConta(); abrir('#mConta');
    if (CONTA.u) mostrarMeuHist($('#ctHist'));
  }
  $('#bConta').addEventListener('click', abrirConta);
  $('#bContaMenu').addEventListener('click', abrirConta);
  // app Android (Capacitor): popup não funciona no WebView, entra pelo login nativo do Google
  const APP_NATIVO = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  let loginNativoPronto = null;
  async function entrarGoogleNativo() {
    const SL = Capacitor.Plugins && Capacitor.Plugins.SocialLogin;
    const id = window.HEXASTRA_APP && HEXASTRA_APP.webClientId;
    if (!SL || !id || id.indexOf('COLE_AQUI') === 0) { avisar('Login com Google ainda não está disponível no app.'); return; }
    if (!loginNativoPronto) loginNativoPronto = SL.initialize({ google: { webClientId: id, skipAuthOnlyAuthorizationAfterSignIn: true } }).catch(err => { loginNativoPronto = null; throw err; });
    await loginNativoPronto;
    let r;
    try { r = await SL.login({ provider: 'google', options: {} }); }
    catch (err) { if (!/cancel/i.test(String(err && (err.message || err)))) avisar('Não deu para entrar: ' + (err.message || err)); return; }
    const tok = r && r.result && r.result.idToken;
    if (!tok) { avisar('Não deu para entrar: sem token do Google.'); return; }
    await firebase.auth().signInWithCredential(firebase.auth.GoogleAuthProvider.credential(tok));
  }
  async function entrarGoogle() {
    try {
      if (APP_NATIVO) await entrarGoogleNativo();
      else await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
    }
    catch (err) { if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') avisar('Não deu para entrar: ' + (err.code || err.message)); }
  }
  $('#ctGoogle').addEventListener('click', entrarGoogle);
  $('#ctSair').addEventListener('click', () => {
    firebase.auth().signOut();
    if (APP_NATIVO && loginNativoPronto) Capacitor.Plugins.SocialLogin.logout({ provider: 'google' }).catch(() => {});
    fechar('#mConta');
  });
  $('#ctFechar').addEventListener('click', () => fechar('#mConta'));
  $('#ctNome').addEventListener('change', () => {
    const n = limparNome($('#ctNome').value);
    if (n && CONTA.ref) { CONTA.ref.child('nome').set(n).catch(() => {}); $('#onApelido').value = n; }
  });

  // ----- entrada obrigatória e banimento -----
  // Sem conta não se joga nada. Banir bloqueia a conta e os aparelhos em que ela entrou.
  const ADMIN_UID = 'nKQp8Hh0AThsFzpDE86p32W2xUG2';
  const ehAdmin = () => !!CONTA.u && CONTA.u.uid === ADMIN_UID;
  const BAN = { conta: false, aparelho: false, pronto: false };
  let APARELHO = null, refBanConta = null;
  // número do aparelho: no app é o do Android (fica igual se reinstalar); no navegador fica guardado nele
  async function idAparelho() {
    if (APARELHO) return APARELHO;
    try {
      const D = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Device;
      if (D && APP_NATIVO) { const r = await D.getId(); if (r && r.identifier) APARELHO = 'a' + String(r.identifier).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60); }
    } catch (err) { /* sem o plugin */ }
    if (!APARELHO || APARELHO.length < 8) {
      try { APARELHO = localStorage.getItem('hexastra.aparelho'); } catch (err) { APARELHO = null; }
      if (!APARELHO || !/^[A-Za-z0-9_-]{8,64}$/.test(APARELHO)) {
        APARELHO = 'w' + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
        try { localStorage.setItem('hexastra.aparelho', APARELHO); } catch (err) { /* sem armazenamento */ }
      }
    }
    return APARELHO;
  }
  function portao(qual) {
    for (const [id, v] of [['#ptEntrar', 'entrar'], ['#ptCarregando', 'carregando'], ['#ptSemRede', 'semrede'], ['#ptBanido', 'banido']]) $(id).classList.toggle('oculto-b', qual !== v);
    $('#mPortao').classList.toggle('oculto', !qual);
  }
  function atualizarPortao() {
    if (!CHAVE) return portao(null);
    if (BAN.conta || BAN.aparelho) return portao('banido');
    if (!BAN.pronto) return portao('carregando');
    portao(CONTA.u ? null : 'entrar');
  }
  // aparelho banido entrando com outra conta: a conta nova também fica banida
  function vigiarBan() {
    if (!BAN.aparelho || !CONTA.u || BAN.conta) return;
    const uid = CONTA.u.uid;
    idAparelho().then(ap => db.ref('banidos/contas/' + uid).set({ t: firebase.database.ServerValue.TIMESTAMP, ap })).catch(() => {});
  }
  function vigiarConta(u) {
    if (refBanConta) { refBanConta.off(); refBanConta = null; }
    BAN.conta = false;
    if (u) {
      idAparelho().then(ap => { db.ref('aparelhos/' + u.uid + '/' + ap).set(firebase.database.ServerValue.TIMESTAMP).catch(() => {}); vigiarBan(); });
      refBanConta = db.ref('banidos/contas/' + u.uid);
      refBanConta.on('value', x => { BAN.conta = x.exists(); atualizarPortao(); });
    }
    atualizarPortao();
  }
  async function iniciarPortao() {
    if (!CHAVE) return;
    portao('carregando');
    try { await abrirBanco(); await CONTA.pronta; }
    catch (err) { portao('semrede'); return; }
    const ap = await idAparelho();
    db.ref('banidos/aparelhos/' + ap).on('value', x => { BAN.aparelho = x.exists(); vigiarBan(); atualizarPortao(); });
    BAN.pronto = true;
    atualizarPortao();
  }
  $('#ptGoogle').addEventListener('click', entrarGoogle);
  $('#ptDeNovo').addEventListener('click', iniciarPortao);
  $('#ptSair').addEventListener('click', () => {
    firebase.auth().signOut();
    if (APP_NATIVO && loginNativoPronto) Capacitor.Plugins.SocialLogin.logout({ provider: 'google' }).catch(() => {});
  });

  // ----- administrador (só a conta ADMIN_UID; as regras do banco conferem de novo) -----
  async function banir(uid, nome) {
    const aps = Object.keys((await db.ref('aparelhos/' + uid).once('value')).val() || {});
    const up = { ['banidos/contas/' + uid]: { t: firebase.database.ServerValue.TIMESTAMP, nome: nome || '' } };
    for (const a of aps) up['banidos/aparelhos/' + a] = uid;
    await db.ref().update(up);
    return aps.length;
  }
  async function desbanir(uid) {
    const [todos, contas] = await Promise.all(['banidos/aparelhos', 'banidos/contas'].map(p => db.ref(p).once('value').then(x => x.val() || {})));
    const up = { ['banidos/contas/' + uid]: null }, livres = new Set();
    for (const [a, u] of Object.entries(todos)) if (u === uid) { up['banidos/aparelhos/' + a] = null; livres.add(a); }
    // contas que ficaram banidas só por entrar num desses aparelhos também saem
    for (const [c, b] of Object.entries(contas)) if (c !== uid && b && !b.nome && livres.has(b.ap)) up['banidos/contas/' + c] = null;
    await db.ref().update(up);
  }
  // botão Banir/Desbanir (banir pede um segundo clique para confirmar)
  async function botaoBan(b, uid, nome, depois) {
    const pode = ehAdmin() && uid !== ADMIN_UID;
    b.classList.toggle('oculto-b', !pode);
    if (!pode) return;
    let ban = false;
    try { ban = (await db.ref('banidos/contas/' + uid).once('value')).exists(); } catch (err) { /* sem rede */ }
    b.disabled = false; b.dataset.confirma = '';
    b.textContent = ban ? 'Desbanir' : 'Banir conta e aparelhos';
    b.onclick = async () => {
      if (!ban && !b.dataset.confirma) { b.dataset.confirma = '1'; b.textContent = 'Confirmar ban?'; return; }
      b.disabled = true;
      try {
        if (ban) { await desbanir(uid); avisar('Conta desbanida.'); }
        else { const n = await banir(uid, nome); avisar('Conta banida (' + n + (n === 1 ? ' aparelho' : ' aparelhos') + ').'); }
      } catch (err) { avisar('Não deu: ' + (err.code || err.message)); }
      botaoBan(b, uid, nome, depois);
      if (depois) depois();
    };
  }
  async function abrirAdmin() {
    if (!ehAdmin()) return;
    abrir('#mAdmin');
    const L = $('#admLista');
    let us, aps, bans;
    try { [us, aps, bans] = await Promise.all(['usuarios', 'aparelhos', 'banidos/contas'].map(p => db.ref(p).once('value').then(x => x.val() || {}))); }
    catch (err) { L.textContent = 'Não deu para carregar.'; return; }
    L.textContent = '';
    for (const [uid, p] of Object.entries(us).sort((a, b) => (b[1].criado || 0) - (a[1].criado || 0))) {
      const d = document.createElement('div'), nm = document.createElement('b'), info = document.createElement('small');
      d.className = 'adm';
      nm.textContent = p.nome || 'Jogador'; nm.style.cursor = 'pointer'; nm.onclick = () => abrirPerfil(uid, p);
      const n = Object.keys(aps[uid] || {}).length;
      info.textContent = (p.criado ? new Date(p.criado).toLocaleDateString() + ' · ' : '') + n + (n === 1 ? ' aparelho' : ' aparelhos');
      d.append(nm, info);
      if (bans[uid]) { const x = document.createElement('small'); x.className = 'ban'; x.textContent = 'banido'; d.append(x); }
      if (uid !== ADMIN_UID) { const bt = document.createElement('button'); d.append(bt); botaoBan(bt, uid, p.nome, abrirAdmin); }
      L.append(d);
    }
  }
  $('#ctAdmin').addEventListener('click', abrirAdmin);
  $('#admFechar').addEventListener('click', () => fechar('#mAdmin'));
  iniciarPortao();

  // resultado de partida contra o computador (1 contra 1) ou online
  function contarPartida(meu, fim) {
    if (!CONTA.ref || meu === null || cfg.modo === 'replay' || (!online() && estado.n !== 2)) return;
    const campo = fim === R.EMPATE ? 'empates' : fim === meu ? 'vitorias' : 'derrotas';
    CONTA.ref.child(campo).transaction(v => (v || 0) + 1).catch(() => {});
  }

  // ----- online: no fim, todos os jogadores comparam o resultado -----
  // cada um manda o que viu (quem venceu + como a mesa ficou); a partida só conta se ninguém viu diferente
  const CONF = { votos: {}, meu: null, lado: null, fim: null, prazo: 0, feito: false, contado: false };
  function resumoMesa() {
    const txt = R.mesa(estado);
    let h = 2166136261;
    for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36) + '.' + estado.cel.size;
  }
  function zerarConferencia() { clearTimeout(CONF.prazo); CONF.votos = {}; CONF.meu = null; CONF.feito = false; CONF.contado = false; }
  // quem vota: os jogadores de verdade (os bots rodam no aparelho de quem criou a sala)
  const votantes = () => ON.jogadores.map((id, s) => s).filter(s => ON.jogadores[s] && !ON.bots[ON.jogadores[s]]);
  function conferirFim(meuLado, fim) {
    const id = partida;
    CONF.meu = { f: fim === R.EMPATE ? 'E' : fim, h: resumoMesa() }; CONF.lado = meuLado; CONF.fim = fim; CONF.feito = false;
    CONF.votos[ON.lado] = CONF.meu;
    if (!CONF.contado) gravarHist(meuLado, fim);
    enviar({ t: 'fim', s: ON.lado, f: CONF.meu.f, h: CONF.meu.h });
    clearTimeout(CONF.prazo);
    CONF.prazo = setTimeout(() => { if (id === partida) apurar(true); }, 10000);
    apurar(false);
    if (cfg.rapida) declararDuelo(meuLado, fim);
  }
  function apurar(acabouPrazo) {
    if (!CONF.meu || CONF.feito) return;
    const quem = votantes(), votos = quem.map(s => CONF.votos[s]).filter(Boolean), el = $('#fimConf');
    if (!votos.every(v => v.f === CONF.meu.f && v.h === CONF.meu.h)) {
      CONF.feito = true; clearTimeout(CONF.prazo);
      el.className = 'ruim'; el.textContent = '⚠ Os jogadores não viram o mesmo resultado. Esta partida não foi contada.';
      marcarHist(CONF.hist, { anulada: true });
      return;
    }
    if (votos.length < quem.length && !acabouPrazo) { el.className = ''; el.textContent = 'Conferindo o resultado com ' + (quem.length === 2 ? 'o outro jogador' : 'os outros jogadores') + '…'; return; }
    CONF.feito = true; clearTimeout(CONF.prazo);
    el.className = votos.length > 1 ? 'bom' : '';
    el.textContent = quem.length < 2 ? '' : votos.length === quem.length ? '✓ Resultado conferido: os ' + quem.length + ' jogadores viram a mesma partida.' : votos.length > 1 ? '✓ Resultado conferido por ' + votos.length + ' dos ' + quem.length + ' jogadores (os outros saíram).' : 'Ninguém mais ficou na partida para conferir o resultado.';
    if (!CONF.contado) { CONF.contado = true; contarPartida(CONF.lado, CONF.fim); }
  }

  // ----- partida rápida: os pontos só mudam quando os dois gravam o mesmo resultado -----
  // duelos/CANAL/UID = { r: rival, p: meus pontos antes, t: hora, f: quem venceu (uid ou 'E'), h: resumo da mesa ('saiu' = desisti), g: quanto ganho se vencer, pago }
  // as regras do banco conferem os dois registros antes de deixar os pontos mudarem
  const ganho = (meu, dele) => Math.max(1, Math.min(31, 16 + Math.floor((dele - meu + 10000) / 25) - 400));
  const PRAZO_ABANDONO = 30 * 60000;
  var DUELO = { fila: Promise.resolve(), espera: {} };
  const uidLimpo = x => (/^[A-Za-z0-9]{6,60}$/.test(String(x || '')) ? String(x) : '');
  function pendentes() { try { return (JSON.parse(localStorage.getItem('hexastra.duelos')) || []).filter(x => x && x.c && Date.now() - x.t < 24 * 3600000); } catch (err) { return []; } }
  function guardarPendentes(l) { try { localStorage.setItem('hexastra.duelos', JSON.stringify(l)); } catch (err) { /* sem armazenamento */ } }
  const tirarPendente = C => guardarPendentes(pendentes().filter(x => x.c !== C));
  // um acerto de cada vez (todos mexem no mesmo perfil)
  function naFila(f) { DUELO.fila = DUELO.fila.catch(() => {}).then(f); return DUELO.fila; }
  function falarPontos(C, txt, cl, final) {
    if (cfg.canal === C && online() && !$('#mFim').classList.contains('oculto')) { const el = $('#fimPontos'); el.textContent = txt; el.className = cl || ''; }
    else if (txt && final) avisar('Partida rápida: ' + txt);
  }
  // começo da partida: cada um grava contra quem joga e com quantos pontos
  function inscreverDuelo() {
    if (!CONTA.u || !cfg.rivalUid) return;
    const eu = CONTA.u.uid, C = cfg.canal, rival = cfg.rivalUid;
    guardarPendentes(pendentes().filter(x => x.c !== C).concat({ c: C, t: Date.now() }));
    naFila(async () => {
      try {
        await db.ref('duelos/' + C + '/' + eu).set({ r: rival, p: (CONTA.perfil && CONTA.perfil.pontos) || 1000, t: firebase.database.ServerValue.TIMESTAMP });
        CONTA.ref.child('aberta').set(C).catch(() => {});
        CONTA.ref.child('ranqueadas').transaction(v => (v || 0) + 1).catch(() => {});
      } catch (err) { /* já inscrito ou sem internet */ }
    });
    vigiarDuelo();
  }
  // o adversário desistiu (saiu e não voltou para a partida): vitória na hora
  function vigiarDuelo() {
    if (!CONTA.u || !cfg.rivalUid) return;
    const eu = CONTA.u.uid;
    vigiar(db.ref('duelos/' + cfg.canal + '/' + cfg.rivalUid), 'value', s => {
      const v = s.val();
      if (v && v.h === 'saiu' && v.f === eu) vencerPorAbandono('O adversário abandonou a partida.');
    });
  }
  function vencerPorAbandono(txt) {
    if (!cfg.rapida || !jogoAtivo || estado.fim !== null) return;
    estado.fim = cfg.lado;
    encerrar().then(() => { $('#fimTexto').textContent = txt; });
  }
  function declararDuelo(meuLado, fim) {
    if (!CONTA.u || !cfg.rivalUid) return;
    $('#fimPontos').textContent = 'Conferindo o resultado para os pontos…';
    acertarDuelo(cfg.canal, { f: fim === R.EMPATE ? 'E' : fim === meuLado ? CONTA.u.uid : cfg.rivalUid, h: resumoMesa() });
  }
  // decl = o que eu vi no fim ({f, h}); 'desisto' = saí no meio; nada = só acerta o que já dá
  const acertarDuelo = (C, decl) => naFila(() => acertar(C, decl, 0));
  async function acertar(C, decl, vez) {
    if (!CONTA.u || !C) return;
    const eu = CONTA.u.uid, base = db.ref('duelos/' + C);
    const fim = (txt, cl) => {
      tirarPendente(C); pararEspera(C);
      if (CONTA.perfil && CONTA.perfil.aberta === C) CONTA.ref.child('aberta').remove().catch(() => {});
      falarPontos(C, txt, cl, true);
    };
    let d;
    try { d = (await base.once('value')).val() || {}; } catch (err) { return; }
    const meu = d[eu], dele = meu && d[meu.r];
    if (!meu || meu.pago) return fim('');
    if (!dele || dele.r !== eu) {
      // o adversário pode ainda estar gravando a inscrição dele
      if (vez < 4) { await new Promise(ok => setTimeout(ok, 2500)); return acertar(C, decl, vez + 1); }
      return fim('Esta partida não valeu pontos: o adversário não registrou a partida.');
    }
    if (!meu.f) {
      const velha = agoraServidor() - meu.t > PRAZO_ABANDONO;
      // sem resultado meu: só desisto se saí de propósito ou se a partida já passou do tempo máximo
      if (!decl && !velha) return;
      const novo = Object.assign({ g: ganho(meu.p, dele.p) }, decl && decl !== 'desisto' ? decl : { f: meu.r, h: 'saiu' });
      try { await base.child(eu).update(novo); }
      catch (err) { return falarPontos(C, 'Não deu para gravar o resultado agora. O jogo tenta de novo na próxima vez que você abrir.', '', true); }
      Object.assign(meu, novo);
    }
    if (!dele.f) {
      const falta = meu.t + PRAZO_ABANDONO - agoraServidor();
      if (meu.f === eu && falta <= 0) return pagar(C, meu.g, fim);
      esperarDuelo(C, meu.r, meu.f === eu ? falta : 0);
      // normalmente o outro confirma em 1 ou 2 segundos; só avisa se demorar
      setTimeout(() => { if (DUELO.espera[C]) falarPontos(C, meu.f === eu ? 'O adversário ainda não confirmou o resultado. Se ele não voltar, seus pontos entram em até 30 minutos.' : 'O adversário ainda não confirmou o resultado. Os pontos só mudam quando ele confirmar.'); }, 7000);
      return;
    }
    const igual = meu.f === dele.f && (meu.h === dele.h || meu.h === 'saiu' || dele.h === 'saiu');
    if (!igual) { marcarHist(C, { anulada: true }); return fim('⚠ Os dois jogadores não gravaram o mesmo resultado: a partida não valeu pontos.', 'ruim'); }
    if (meu.f === 'E') { marcarHist(C, { pts: 0 }); return fim('✓ Empate confirmado pelos dois: seus pontos continuam os mesmos.', 'bom'); }
    return pagar(C, meu.f === eu ? meu.g : -dele.g, fim);
  }
  async function pagar(C, delta, fim) {
    const eu = CONTA.u.uid;
    for (let i = 0; i < 3; i++) {
      try {
        const p = (await CONTA.ref.once('value')).val() || {};
        // as regras do banco olham "aberta" para saber qual partida está sendo paga
        if (p.aberta !== C) await CONTA.ref.child('aberta').set(C);
        await db.ref().update({ ['usuarios/' + eu + '/pontos']: p.pontos + delta, ['duelos/' + C + '/' + eu + '/pago']: true });
        if (p.aberta && p.aberta !== C) CONTA.ref.child('aberta').set(p.aberta).catch(() => {});
        else CONTA.ref.child('aberta').remove().catch(() => {});
        marcarHist(C, { pts: delta });
        return fim('✓ Resultado confirmado pelos dois. Pontos: ' + (p.pontos + delta) + ' (' + (delta > 0 ? '+' : '−') + Math.abs(delta) + ')', delta > 0 ? 'bom' : 'ruim');
      } catch (err) { await new Promise(ok => setTimeout(ok, 900)); }
    }
    falarPontos(C, 'Não deu para gravar os pontos agora. O jogo tenta de novo na próxima vez que você abrir.', '', true);
  }
  // espera o adversário gravar o resultado dele (ou o prazo do abandono)
  function esperarDuelo(C, rival, falta) {
    pararEspera(C);
    const e = DUELO.espera[C] = { ref: db.ref('duelos/' + C + '/' + rival + '/f'), relogio: 0, fn: null };
    e.fn = s => { if (s.exists() && DUELO.espera[C] === e) { pararEspera(C); acertarDuelo(C); } };
    e.ref.on('value', e.fn);
    if (falta > 0 && falta < 2147000000) e.relogio = setTimeout(() => acertarDuelo(C), falta + 2000);
  }
  function pararEspera(C) {
    const e = DUELO.espera[C];
    if (!e) return;
    delete DUELO.espera[C];
    if (e.fn) e.ref.off('value', e.fn);
    clearTimeout(e.relogio);
  }
  function acertarPendentes() {
    const r = lerRetomar(), lista = pendentes().map(x => x.c);
    if (CONTA.perfil && CONTA.perfil.aberta && lista.indexOf(CONTA.perfil.aberta) < 0) lista.push(CONTA.perfil.aberta);
    // a partida em que estou (ou para a qual ainda posso voltar) fica para depois
    for (const C of lista) if (!(ON.jogando && ON.canal === C) && !(r && r.canal === C)) acertarDuelo(C);
  }
  // ----- ligas: faixa de pontos -----
  const LIGAS = [[1350, 'Diamante', '#7fe3ff'], [1200, 'Platina', '#c7d3e6'], [1050, 'Ouro', '#ffcf4a'], [900, 'Prata', '#d6dde6'], [-1e9, 'Bronze', '#e09a5c']];
  function seloLiga(pontos) {
    const l = LIGAS.find(x => (pontos || 1000) >= x[0]), s = document.createElement('span');
    s.className = 'liga'; s.textContent = l[1]; s.style.setProperty('--cor', l[2]);
    return s;
  }
  function numerosPerfil(el, p) {
    const jogos = (p.vitorias || 0) + (p.derrotas || 0) + (p.empates || 0);
    el.textContent = '';
    for (const [v, r] of [[p.pontos || 1000, 'pontos'], [jogos, 'partidas'], [p.vitorias || 0, 'vitórias'], [p.derrotas || 0, 'derrotas']]) {
      const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small');
      b.textContent = v; s.textContent = r; d.append(b, s); el.appendChild(d);
    }
  }
  // ----- histórico: as últimas 15 partidas, no aparelho e (com conta) em hist/UID/CHAVE -----
  // { t, res (V/D/E), adv, modo, rep (link do replay), pts, anulada }
  // modo = rapida.LADO | duelo.LADO | cpu.duelo.LADO | 2p.duelo.VENCEDOR (os antigos não têm o lado)
  // adv = nomes na ordem da vez depois de mim, separados por ", "; bot = <nivel>
  const MAX_HIST = 15;
  var chaveHist = '';
  function anotarConta(m) { const n = limparNome(m.n); if (n && typeof m.de === 'string') (ON.contas = ON.contas || {})[m.de] = n; }
  function lerHistLocal() { try { const l = JSON.parse(localStorage.getItem('hexastra.hist')); return Array.isArray(l) ? l.filter(x => x && x.k && x.t) : []; } catch (err) { return []; } }
  function guardarHistLocal(l) { try { localStorage.setItem('hexastra.hist', JSON.stringify(l)); } catch (err) { /* sem armazenamento */ } }
  // partidas deste aparelho que valem para quem está usando agora
  const histMeu = x => !x.uid || (!!CONTA.u && x.uid === CONTA.u.uid);
  function gravarHist(meuLado, fim) {
    const on = online();
    if (!on && cfg.modo !== 'cpu' && cfg.modo !== '2p') return;
    if (on && (ON.espectador || meuLado === null)) return;
    const n = nAssentos(), outros = [];
    if (cfg.modo !== '2p') for (let i = 1; i < n; i++) {
      const s = (cfg.lado + i) % n, id = on ? ON.jogadores[s] : '', bot = on ? ON.bots[id] : cfg.nivel;
      outros.push(bot ? '<' + bot + '>' : limparNome((ON.contas || {})[id] || ON.nomes[id] || 'Jogador').replace(/,/g, ' '));
    }
    const lado = cfg.modo === '2p' ? (fim === R.EMPATE ? 0 : fim) : cfg.lado;
    const h = { res: fim === R.EMPATE ? 'E' : meuLado === null || fim === meuLado ? 'V' : 'D', adv: outros.join(', ').slice(0, 80),
      modo: (on ? (cfg.rapida ? 'rapida' : cfg.jogo) : cfg.modo + '.' + cfg.jogo) + '.' + lado };
    const link = linkReplay();
    if (link && link.indexOf('?') > 0 && link.length < 3000) h.rep = link.slice(link.indexOf('?'));
    // desfazer depois do fim e acabar de novo regrava a mesma partida
    const k = chaveHist = chaveHist || (on && cfg.rapida ? cfg.canal : 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    if (on) CONF.hist = k;
    const l = [Object.assign({ k, t: Date.now(), uid: CONTA.u ? CONTA.u.uid : '' }, h)].concat(lerHistLocal().filter(x => x.k !== k));
    let meus = 0;
    guardarHistLocal(l.filter(x => !histMeu(x) || ++meus <= MAX_HIST));
    if (!CONTA.u) return;
    const ref = db.ref('hist/' + CONTA.u.uid);
    ref.child(k).set(Object.assign({ t: firebase.database.ServerValue.TIMESTAMP }, h)).then(() => podarHist(ref)).catch(() => {});
  }
  // passou de 15: as mais antigas somem da conta
  async function podarHist(ref) {
    const h = (await ref.once('value')).val() || {};
    const velhas = Object.keys(h).sort((a, b) => (h[b].t || 0) - (h[a].t || 0)).slice(MAX_HIST);
    await Promise.all(velhas.map(k => ref.child(k).remove()));
  }
  function marcarHist(k, campos) {
    if (!k) return;
    guardarHistLocal(lerHistLocal().map(x => (x.k === k ? Object.assign(x, campos) : x)));
    if (CONTA.u) db.ref('hist/' + CONTA.u.uid + '/' + k).update(campos).catch(() => {});
  }
  async function lerHistConta(uid) {
    const h = (await db.ref('hist/' + uid).orderByChild('t').limitToLast(MAX_HIST).once('value')).val() || {};
    return Object.keys(h).filter(k => h[k] && h[k].t).map(k => Object.assign({ k }, h[k]));
  }
  // o meu: junta o que está no aparelho com o que está na conta
  let pedidoHist = 0;
  async function mostrarMeuHist(el) {
    const pedido = ++pedidoHist;
    const desenhar = conta => {
      const tem = new Set(conta.map(x => x.k));
      desenharHist(el, conta.concat(lerHistLocal().filter(x => histMeu(x) && !tem.has(x.k))), 'Nenhuma partida ainda. Jogue uma e ela aparece aqui.');
    };
    desenhar([]);
    let logado = false;
    try { logado = !!CONTA.u || !!localStorage.getItem('hexastra.logado'); } catch (err) { /* sem armazenamento */ }
    if (!CHAVE || !logado) return;
    try {
      await abrirBanco();
      if (CONTA.pronta) await CONTA.pronta;
      if (!CONTA.u) return;
      const conta = await lerHistConta(CONTA.u.uid);
      if (pedido === pedidoHist) desenhar(conta);
    } catch (err) { /* sem internet: fica o que está no aparelho */ }
  }
  // o de outro jogador (perfil do ranking): só as partidas online
  async function mostrarHist(el, uid) {
    el.innerHTML = '<p class="vazia">Carregando…</p>';
    let l;
    try { await abrirBanco(); l = await lerHistConta(uid); }
    catch (err) { el.innerHTML = '<p class="vazia">Não deu para carregar as partidas.</p>'; return; }
    desenharHist(el, l.filter(x => !/^(cpu|2p)\./.test(x.modo || '')), 'Nenhuma partida online ainda.');
  }
  const doisDig = n => String(n).padStart(2, '0');
  function infoHist(x) {
    const p = String(x.modo || '').split('.'), ult = /^[0-3]$/.test(p[p.length - 1]) && p.length > 1 ? Number(p.pop()) : null;
    const tipo = p[0] === 'cpu' || p[0] === '2p' ? p[0] : p[0] === 'rapida' ? 'rapida' : 'sala';
    const jogo = NOME_JOGO[p[p.length - 1]] ? p[p.length - 1] : 'duelo';
    const rep = typeof x.rep === 'string' && /^[?]replay=v2-[A-Za-z0-9-]+$/.test(x.rep) ? x.rep : '';
    return { tipo, jogo, lado: ult, cor: ult === null ? null : JOG[jogo === 'duplas' ? ult % 2 : ult], rep, jogadas: rep ? rep.split('-').slice(4).filter(t => t && t !== 'T').length : 0,
      nomes: String(x.adv || '').split(', ').filter(Boolean).map(n => { const m = /^<([a-z]+)>$/.exec(n); return m && BOTS[m[1]] ? { bot: m[1], nome: nomeBot(m[1]) } : { nome: n }; }) };
  }
  const TIPO_HIST = { cpu: 'Contra o computador', '2p': 'Na mesma tela', rapida: 'Partida rápida', sala: 'Sala online' };
  function desenharHist(el, l, vazio) {
    l.sort((a, b) => b.t - a.t);
    el.textContent = '';
    const por = (pai, tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; pai.appendChild(e); return e; };
    if (!l.length) { por(el, 'p', 'vazia', vazio); return; }
    for (const x of l.slice(0, MAX_HIST)) {
      const f = infoHist(x), li = por(el, 'div', 'hl'), mesma = f.tipo === '2p';
      const r = por(li, 'b', 'r ' + (mesma ? 'E' : x.res), mesma ? '2' : x.res);
      r.title = mesma ? 'Na mesma tela' : x.res === 'V' ? 'Vitória' : x.res === 'D' ? 'Derrota' : 'Empate';
      const meio = por(li, 'div', 'hm'), tit = por(meio, 'div', 'ht');
      const gente = o => {
        const g = por(tit, 'span', 'hn');
        if (o.bot) por(g, 'span', 'rosto-mini').innerHTML = rostoBot(o.bot);
        const b = por(g, 'b', '', o.nome);
        if (o.bot) por(g, 'em', '', NOME_NIVEL[o.bot]); else b.dataset.i18n = 'nao';
      };
      if (mesma) por(tit, 'b', '', x.res === 'E' ? 'Empate' : f.cor ? f.cor.nome + ' venceu!' : '');
      else {
        // duplas: o segundo depois de mim é o meu parceiro
        const par = f.jogo === 'duplas' && f.lado !== null && f.nomes.length === 3 ? f.nomes[1] : null;
        por(tit, 'span', 'hc', 'contra');
        f.nomes.filter(o => o !== par).forEach(gente);
        if (!f.nomes.length) por(tit, 'b', '', '?');
        if (par) { por(tit, 'span', 'hc', 'em dupla com'); gente(par); }
      }
      const inf = por(meio, 'div', 'hi'), d = new Date(x.t);
      if (f.cor && !mesma) { const c = por(inf, 'span', 'cor', 'Jogou de ' + f.cor.nome); c.style.setProperty('--c', f.cor.css); }
      por(inf, 'span', '', TIPO_HIST[f.tipo]);
      por(inf, 'span', '', NOME_JOGO[f.jogo]);
      if (f.jogadas) por(inf, 'span', '', f.jogadas === 1 ? '1 jogada' : f.jogadas + ' jogadas');
      por(inf, 'span', '', doisDig(d.getDate()) + '/' + doisDig(d.getMonth() + 1) + ' ' + doisDig(d.getHours()) + ':' + doisDig(d.getMinutes()));
      if (x.anulada) por(inf, 'span', 'p', 'anulada').title = 'Os jogadores não viram o mesmo resultado';
      else if (typeof x.pts === 'number') por(inf, 'span', 'p ' + (x.pts > 0 ? 'mais' : x.pts < 0 ? 'menos' : ''), (x.pts > 0 ? '+' : x.pts < 0 ? '−' : '±') + Math.abs(x.pts));
      else if (f.tipo === 'rapida') por(inf, 'span', 'p', '…').title = 'Pontos ainda não confirmados';
      const bts = por(li, 'div', 'hb');
      if (!f.rep) { por(bts, 'small', '', 'sem replay'); continue; }
      por(bts, 'button', 'ver', '▶ Replay').addEventListener('click', () => { som('sel'); verReplay(f); });
      const cp = por(bts, 'button', '', 'Copiar link');
      cp.addEventListener('click', async () => {
        som('sel');
        const url = enderecoSite() + f.rep;
        try { await navigator.clipboard.writeText(url); }
        catch (err) {
          const i = por(li, 'textarea', '', url);
          i.select();
          let ok = false;
          try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
          i.remove();
          if (!ok) { avisar('Não deu para copiar o link.'); return; }
        }
        cp.textContent = 'Copiado!';
        setTimeout(() => { cp.textContent = 'Copiar link'; }, 1800);
      });
    }
  }
  // toca aqui mesmo; com partida em andamento abre em outra aba para não perder a partida
  function verReplay(f) {
    if (online() || ON.jogando || (jogoAtivo && estado.fim === null && (cfg.modo === 'cpu' || cfg.modo === '2p'))) {
      if (APP_NATIVO) avisar('Termine ou saia da partida atual para ver o replay.');
      else window.open(enderecoSite() + f.rep, '_blank');
      return;
    }
    for (const id of ['#mHist', '#mConta', '#mPerfil', '#mRanking']) fechar(id);
    tocarReplay(f.rep.slice('?replay='.length), f.tipo !== '2p' && f.lado !== null ? f.lado : 0, true);
  }
  function abrirHist() { abrir('#mHist'); mostrarMeuHist($('#histLista')); }
  $('#bHist').addEventListener('click', () => { som('sel'); abrirHist(); });
  $('#histFechar').addEventListener('click', () => fechar('#mHist'));
  $('#rpHist').addEventListener('click', () => { som('sel'); if (cfg.tocando) controleReplay('tocar'); abrirHist(); });
  async function abrirPerfil(uid, p) {
    try { await abrirBanco(); } catch (err) { avisar('Sem conexão com o servidor.'); return; }
    if (!p) { try { p = (await db.ref('usuarios/' + uid).once('value')).val(); } catch (err) { p = null; } }
    if (!p) { avisar('Não deu para abrir esse perfil.'); return; }
    $('#pfNome').textContent = p.nome || 'Jogador';
    $('#pfLiga').textContent = ''; $('#pfLiga').appendChild(seloLiga(p.pontos));
    numerosPerfil($('#pfNums'), p);
    abrir('#mPerfil');
    botaoBan($('#pfBanir'), uid, p.nome || 'Jogador');
    mostrarHist($('#pfHist'), uid);
  }
  $('#pfFechar').addEventListener('click', () => fechar('#mPerfil'));

  // ----- ranking -----
  async function abrirRanking() {
    try { await abrirBanco(); } catch (err) { avisar('Sem conexão com o servidor.'); return; }
    const lista = $('#rkLista');
    lista.innerHTML = '<p class="vazia">Carregando…</p>';
    abrir('#mRanking');
    let dados;
    try { dados = (await db.ref('usuarios').orderByChild('pontos').limitToLast(100).once('value')).val() || {}; }
    catch (err) { lista.innerHTML = '<p class="vazia">Não deu para carregar o ranking.</p>'; return; }
    const ids = Object.keys(dados).filter(id => dados[id].ranqueadas > 0).sort((a, b) => dados[b].pontos - dados[a].pontos);
    lista.textContent = '';
    if (!ids.length) { lista.innerHTML = '<p class="vazia">Ninguém jogou a partida rápida ainda. Seja o primeiro!</p>'; return; }
    ids.slice(0, 50).forEach((id, i) => {
      const p = dados[id], l = document.createElement('div'), n = document.createElement('span'), nome = document.createElement('b'), pt = document.createElement('span');
      l.className = 'rk' + (CONTA.u && id === CONTA.u.uid ? ' eu' : '');
      n.textContent = i < 3 ? ['🥇', '🥈', '🥉'][i] : (i + 1) + 'º';
      const nm = document.createElement('i');
      nm.textContent = p.nome; nome.append(nm, seloLiga(p.pontos)); pt.textContent = p.pontos;
      l.title = 'Ver o perfil de ' + p.nome;
      l.addEventListener('click', () => { som('sel'); abrirPerfil(id, p); });
      l.append(n, nome, pt); lista.appendChild(l);
    });
  }
  $('#ctRanking').addEventListener('click', abrirRanking);
  $('#bRanking').addEventListener('click', () => { som('sel'); abrirRanking(); });
  $('#rkFechar').addEventListener('click', () => fechar('#mRanking'));
  // já logado de outra visita: abre o banco para lembrar a conta
  if (CHAVE) { try { if (localStorage.getItem('hexastra.logado')) abrirBanco().catch(() => {}); } catch (err) { /* sem armazenamento */ } }
  mostrarConta();

  // ----- revanche (partida rápida): os dois pedem, quem criou a sala monta outra -----
  const REV = { eu: false, ele: false, feito: false, saiu: false };
  function zerarRevanche() { Object.assign(REV, { eu: false, ele: false, feito: false, saiu: false }); }
  const novoCodigo = () => { let c = ''; while (c.length < 5) c += Math.random().toString(36).slice(2).toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.slice(0, 5); };
  function botaoRevanche() {
    const b = $('#bRevanche'), ver = online() && cfg.rapida && !ON.espectador && estado.fim !== null;
    b.classList.toggle('oculto-b', !ver);
    if (!ver) return;
    b.disabled = REV.eu || REV.saiu || REV.feito;
    b.textContent = REV.saiu ? 'O adversário saiu' : REV.feito ? 'Preparando a revanche…' : REV.eu ? 'Esperando o adversário…' : REV.ele ? 'Aceitar revanche' : 'Revanche';
    b.classList.toggle('primario', REV.ele && !REV.eu && !REV.saiu);
  }
  function pedirRevanche() {
    if (REV.eu || REV.saiu || REV.feito) return;
    REV.eu = true;
    enviar({ t: 'revanche' });
    botaoRevanche();
    checarRevanche();
  }
  function checarRevanche() {
    if (!ON.host || !REV.eu || !REV.ele || REV.feito) return;
    REV.feito = true; botaoRevanche();
    const codigo = novoCodigo();
    enviar({ t: 'revancheVai', codigo });
    // revanche: troca os lados (quem foi branco vai de preto)
    const lado = ON.lado === 0 ? 1 : 0;
    setTimeout(() => { fechar('#mFim'); abrir('#mInicio'); sairOnline(); criarSala({ codigo, lado }); }, 400);
  }
  $('#bRevanche').addEventListener('click', () => { som('sel'); pedirRevanche(); });

  // ----- reações rápidas na partida online -----
  const EMOTES = ['👍 Boa!', '😮 Uau!', '😅 Ops…', '🤔 Hmm…', '😂 kkk', '🤝 GG'];
  let ultimoEmote = 0, semEmotes = false;
  try { semEmotes = localStorage.getItem('hexastra.semEmotes') === '1'; } catch (err) { /* sem armazenamento */ }
  function montarEmotes() {
    const el = $('#emoteLista');
    el.textContent = '';
    EMOTES.forEach((txt, i) => {
      const b = document.createElement('button');
      b.textContent = txt;
      b.addEventListener('click', () => mandarEmote(i));
      el.appendChild(b);
    });
    const s = document.createElement('button');
    s.className = 'silencio';
    s.textContent = semEmotes ? '🔔 Mostrar reações dos outros' : '🔕 Esconder reações dos outros';
    s.addEventListener('click', () => {
      semEmotes = !semEmotes;
      try { localStorage.setItem('hexastra.semEmotes', semEmotes ? '1' : '0'); } catch (err) { /* sem armazenamento */ }
      montarEmotes();
    });
    el.appendChild(s);
  }
  montarEmotes();
  $('#bEmote').addEventListener('click', ev => { ev.stopPropagation(); $('#emoteLista').classList.toggle('aberta'); });
  document.addEventListener('pointerdown', ev => { if (!ev.target.closest('#emotes')) $('#emoteLista').classList.remove('aberta'); });
  function mandarEmote(i) {
    $('#emoteLista').classList.remove('aberta');
    if (Date.now() - ultimoEmote < 2500) { avisar('Calma! Espere um pouco para mandar outra reação.'); return; }
    ultimoEmote = Date.now();
    enviar({ t: 'emote', s: ON.lado, e: i });
    bolha(ON.lado, i);
  }
  function bolha(s, i) {
    const txt = EMOTES[i | 0];
    if (!txt || typeof s !== 'number' || s < 0) return;
    const b = document.createElement('div'), cor = JOG[duplas() ? s % 2 : s];
    b.className = 'bolha vidro';
    b.textContent = (s === cfg.lado ? 'Você' : nomeAssento(s)) + ': ' + txt;
    if (cor) b.style.setProperty('--cor', cor.css);
    const caixa = $('#bolhas');
    while (caixa.children.length > 3) caixa.firstChild.remove();
    caixa.appendChild(b);
    requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('ver')));
    setTimeout(() => { b.classList.remove('ver'); setTimeout(() => b.remove(), 400); }, 2800);
  }

  // ----- chat de texto na partida online: vai pelo mesmo canal das jogadas (espectador só lê) -----
  var CHAT = { on: false, canal: '', ultimo: 0, novas: 0, aberto: !celular() };
  try { const v = localStorage.getItem('hexastra.chatAberto'); if (v !== null && !celular()) CHAT.aberto = v === '1'; } catch (err) { /* sem armazenamento */ }
  function ligarChat() {
    if (!online() || !ON.ref) { desligarChat(); return; }
    if (CHAT.on && CHAT.canal === ON.canal) return;
    desligarChat();
    // mesma sala (voltou do lobby): a conversa continua
    if (CHAT.canal !== ON.canal) $('#chatLista').textContent = '';
    CHAT.on = true; CHAT.canal = ON.canal;
    const inp = $('#chatTexto');
    inp.disabled = !!ON.espectador;
    inp.placeholder = ON.espectador ? 'Só os jogadores escrevem aqui' : 'Escreva e aperte Enter';
    abrirChat(CHAT.aberto);
  }
  function desligarChat() {
    if (!CHAT) return;
    CHAT.on = false; CHAT.novas = 0;
    marcarNovas();
    $('#chat').classList.remove('ver');
  }
  function marcarNovas() {
    const n = $('#chatNovas');
    if (CHAT.novas) n.textContent = CHAT.novas > 9 ? '9+' : String(CHAT.novas);
    n.classList.toggle('ver', CHAT.novas > 0);
  }
  function abrirChat(sim) {
    CHAT.aberto = sim;
    $('#chat').classList.toggle('fechado', !sim);
    if (sim) { CHAT.novas = 0; marcarNovas(); const l = $('#chatLista'); l.scrollTop = l.scrollHeight; }
    try { if (!celular()) localStorage.setItem('hexastra.chatAberto', sim ? '1' : '0'); } catch (err) { /* sem armazenamento */ }
  }
  // voltou para a partida ou começou a assistir: mostra a conversa que já estava no canal
  function refazerChat(msgs) {
    $('#chatLista').textContent = '';
    msgs.filter(m => m.t === 'chat').slice(-50).forEach(m => mostrarChat(m, true));
  }
  function mostrarChat(v, antiga) {
    if (!v || typeof v.x !== 'string' || !v.x.trim()) return;
    const eu = v.de === ON.id, s = typeof v.s === 'number' ? v.s : -1;
    const cor = s >= 0 ? JOG[duplas() ? s % 2 : s] : null;
    const el = document.createElement('div'), b = document.createElement('b'), t = document.createElement('span');
    el.className = 'msg';
    // texto dos jogadores: sempre textContent e sem tradução automática
    b.textContent = eu ? 'Você' : (typeof v.n === 'string' && v.n.trim() ? v.n.slice(0, 24) : s >= 0 ? nomeAssento(s) : '?');
    if (!eu) b.dataset.i18n = 'nao';
    t.dataset.i18n = 'nao';
    t.textContent = v.x.slice(0, 200);
    if (cor) el.style.setProperty('--cm', cor.css);
    el.append(b, t);
    const lista = $('#chatLista');
    const noFim = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 30;
    lista.appendChild(el);
    while (lista.children.length > 50) lista.firstChild.remove();
    if (noFim || eu) lista.scrollTop = lista.scrollHeight;
    if (!eu && !CHAT.aberto && !antiga) { CHAT.novas++; marcarNovas(); }
  }
  function mandarChat() {
    const inp = $('#chatTexto'), x = inp.value.replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!x || !CHAT.on || !ON.ref || ON.espectador) return;
    if (Date.now() - CHAT.ultimo < 1000) { avisar('Calma! Espere um pouco para mandar outra mensagem.'); return; }
    CHAT.ultimo = Date.now();
    inp.value = '';
    const msg = { t: 'chat', s: ON.lado, n: String(nomeAssento(ON.lado) || '').slice(0, 24), x };
    enviar(msg, () => avisar('Não deu para mandar a mensagem.'));
    // a minha própria mensagem não volta pelo canal: mostra já
    mostrarChat(Object.assign({ de: ON.id }, msg));
  }
  $('#bChat').addEventListener('click', () => { som('sel'); abrirChat(!CHAT.aberto); });
  // teclas do chat não chegam nos atalhos do jogo
  $('#chatTexto').addEventListener('keydown', ev => {
    ev.stopPropagation();
    if (ev.key === 'Enter') { ev.preventDefault(); mandarChat(); } else if (ev.key === 'Escape') ev.target.blur();
  });
  $('#chatTexto').addEventListener('keyup', ev => ev.stopPropagation());

  // ----- ao vivo: partidas em andamento que dá para assistir -----
  // aovivo/CODIGO = { nome, jogo, nomes, t } (só salas sem senha; quem criou grava e apaga)
  function publicarVivo(ids) {
    if (!ON.host || ON.senhaSala || !ON.codigo) return;
    tirarVivo();
    const r = db.ref('aovivo/' + ON.codigo);
    ON.refVivo = r;
    r.onDisconnect().remove();
    r.set({ nome: (ON.rapida ? 'Partida rápida' : ON.nomeSala || 'Sala').slice(0, 24), jogo: ON.jogo, nomes: ids.map(id => ON.nomes[id] || 'Bot').join(' × ').slice(0, 80), t: firebase.database.ServerValue.TIMESTAMP }).catch(() => {});
  }
  function tirarVivo() {
    const r = ON.refVivo;
    if (!r) return;
    ON.refVivo = null;
    r.onDisconnect().cancel();
    r.remove().catch(() => {});
  }
  let refVivoLista = null, ouvindoVivo = false;
  async function ouvirVivo() {
    if (ouvindoVivo) return;
    ouvindoVivo = true;
    try { await abrirBanco(); } catch (err) { ouvindoVivo = false; listarVivo(null); return; }
    if (!ouvindoVivo) return;
    refVivoLista = db.ref('aovivo').orderByChild('t').limitToLast(30);
    refVivoLista.on('value', s => listarVivo(s.val() || {}), () => listarVivo(null));
  }
  function pararVivo() {
    ouvindoVivo = false;
    if (refVivoLista) { refVivoLista.off(); refVivoLista = null; }
  }
  function listarVivo(d) {
    const lista = $('#vivoLista');
    lista.textContent = '';
    const vazio = txt => { const p = document.createElement('p'); p.className = 'vazia'; p.textContent = txt; lista.appendChild(p); };
    if (d === null) { vazio('Não deu para carregar as partidas ao vivo.'); return; }
    const limite = agoraServidor() - 3 * 3600 * 1000;
    const ids = Object.keys(d).filter(c => d[c] && d[c].t > limite && c !== ON.codigo).sort((a, b) => d[b].t - d[a].t);
    if (!ids.length) { vazio('Nenhuma partida acontecendo agora.'); return; }
    for (const c of ids) {
      const x = d[c], linha = document.createElement('div'), nome = document.createElement('b'), info = document.createElement('small'), b = document.createElement('button');
      linha.className = 'sala';
      nome.textContent = x.nomes || x.nome;
      info.textContent = (x.nome === 'Partida rápida' ? 'Partida rápida' : (NOME_JOGO[x.jogo] || 'Clássico') + ' · ' + x.nome) + ' · começou há ' + Math.max(1, Math.round((agoraServidor() - x.t) / 60000)) + ' min';
      nome.appendChild(info);
      b.textContent = 'Assistir';
      b.addEventListener('click', () => { som('sel'); assistir(c); });
      linha.append(nome, b);
      lista.appendChild(linha);
    }
  }
  // entra no canal só para ler: refaz as jogadas e acompanha as novas
  async function assistir(codigo, senha, daSala) {
    sairFila(); sairOnline();
    const sessao = ON.sessao;
    statusOnline('Abrindo a partida…');
    let canal, snap;
    try { await abrirBanco(); canal = await canalDe(codigo, senha || ''); snap = await db.ref('partidas/' + canal + '/msgs').orderByKey().once('value'); }
    catch (err) { if (sessao === ON.sessao) statusOnline('Não deu para abrir a partida. Confira a internet.'); return; }
    if (sessao !== ON.sessao) return;
    const msgs = [];
    let ultima = null;
    snap.forEach(s => { ultima = s.key; try { const m = JSON.parse(s.val().m); if (m) { m.chave = s.key; msgs.push(m); } } catch (err) { /* mensagem estragada */ } });
    let ini = -1, sala = -1;
    msgs.forEach((m, i) => { if (m.t === 'inicio' || m.t === 'novo') ini = i; if (m.t === 'lobby') sala = i; });
    if (ini < 0 || sala > ini) { abrir('#mInicio'); statusOnline(daSala ? 'Essa sala está cheia. Quando a partida começar, dá para entrar como espectador.' : 'Essa partida já acabou.'); return; }
    const inicio = baseDaPartida(msgs, ini);
    const acoes = msgs.slice(ini + 1).filter(m => m.t === 'acao' && m.a).map(m => ({ a: m.a, t: horaChave(m.chave) }));
    ON.ref = db.ref('partidas/' + canal); ON.canal = canal; ON.codigo = codigo; ON.lado = -1; ON.id = 'v' + Math.random().toString(36).slice(2, 9);
    ON.host = false; ON.espectador = true; ON.jogando = true; ON.jogadores = inicio.ids || []; ON.nomes = inicio.nomes || {}; ON.bots = inicio.bots || {};
    ON.hostId = inicio.de; ON.tempo = inicio.tempo || 0;
    cfg = { jogo: inicio.jogo || 'duelo', lados: inicio.lados || 2, modo: 'online', nivel: 'normal', lado: -1, pecas: inicio.pecas || 'todas', tempo: inicio.tempo || 0 };
    iniciar(acoes, horaChave(msgs[ini].chave));
    fimCombinado(msgs.slice(ini + 1));
    refazerChat(msgs);
    ouvirMsgs(ultima);
    avisar('Você está assistindo. Os jogadores não veem você.');
  }

  // ----- fila da partida rápida -----
  // fila/UID = { nome, pontos, t, par }; par = código da sala que o outro criou ('eu' = estou montando uma)
  var FILA = { ref: null, sessao: 0, relogio: 0, t0: 0, ocupado: false };
  function mostrarFila(dentro, txt) {
    $('#rpFora').classList.toggle('oculto-b', dentro);
    $('#rpDentro').classList.toggle('oculto-b', !dentro);
    if (txt) $('#rpTexto').textContent = txt;
  }
  function sairFila() {
    if (!FILA) return;
    FILA.sessao++;
    clearInterval(FILA.relogio);
    if (FILA.ref) { const r = FILA.ref; FILA.ref = null; r.child('par').off(); r.onDisconnect().cancel(); r.remove().catch(() => {}); }
    mostrarFila(false);
  }
  async function entrarFila(txt) {
    if (!CONTA.u) { await abrirConta(); avisar('Entre com o Google para jogar a partida rápida.'); return; }
    sairFila(); sairOnline(); irOnline();
    const velha = lerRetomar();
    if (velha && velha.rapida) { apagarRetomar(); acertarDuelo(velha.canal, 'desisto'); }
    const sessao = FILA.sessao, ref = db.ref('fila/' + CONTA.u.uid);
    statusOnline('');
    mostrarFila(true, txt || 'Procurando adversário…');
    $('#bFilaBot').classList.add('oculto-b');
    FILA.ref = ref; FILA.t0 = Date.now(); FILA.ocupado = false;
    try {
      ref.onDisconnect().remove();
      await ref.set({ nome: meuNome(), pontos: (CONTA.perfil && CONTA.perfil.pontos) || 1000, t: firebase.database.ServerValue.TIMESTAMP });
    } catch (err) { if (sessao === FILA.sessao) { sairFila(); statusOnline('Não deu para entrar na fila. Confira a internet.'); } return; }
    if (sessao !== FILA.sessao) return;
    // alguém me escolheu: entro na sala que ele criou
    ref.child('par').on('value', s => {
      const v = s.val();
      if (sessao !== FILA.sessao || !v || v === 'eu') return;
      sairFila();
      som('entrou');
      entrarSala(v, '', true);
    });
    FILA.relogio = setInterval(() => {
      if (sessao !== FILA.sessao) return;
      const seg = Math.floor((Date.now() - FILA.t0) / 1000);
      $('#rpTempo').textContent = Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0');
      if (seg >= 30) { $('#bFilaBot').classList.remove('oculto-b'); $('#rpTexto').textContent = 'Ninguém apareceu ainda…'; }
      if (seg % 2 === 0) procurarPar(sessao, seg);
    }, 1000);
  }
  async function procurarPar(sessao, seg) {
    if (FILA.ocupado || !FILA.ref) return;
    FILA.ocupado = true;
    try {
      const todos = (await db.ref('fila').once('value')).val() || {}, eu = CONTA.u.uid, meu = todos[eu];
      if (sessao !== FILA.sessao || !meu || meu.par) return;
      const folga = 150 + 15 * seg;
      // só quem chegou depois escolhe (evita os dois se escolherem ao mesmo tempo)
      const cand = Object.keys(todos).filter(id => {
        const x = todos[id];
        // sem limite de tempo: quem saiu já some sozinho (onDisconnect); quem não responder cai no prazo de 20s da sala
        return id !== eu && x && !x.par && Math.abs((x.pontos || 1000) - meu.pontos) <= folga && (x.t < meu.t || (x.t === meu.t && id < eu));
      }).sort((a, b) => Math.abs(todos[a].pontos - meu.pontos) - Math.abs(todos[b].pontos - meu.pontos));
      if (!cand.length) return;
      // tranca a minha vaga antes de chamar o outro
      const tranca = await FILA.ref.child('par').transaction(v => (v ? undefined : 'eu'));
      if (sessao !== FILA.sessao || !tranca.committed) return;
      let codigo = '';
      while (codigo.length < 5) codigo += Math.random().toString(36).slice(2).toUpperCase().replace(/[^A-Z0-9]/g, '');
      codigo = codigo.slice(0, 5);
      const r = await db.ref('fila/' + cand[0] + '/par').transaction(v => (v ? undefined : codigo));
      if (sessao !== FILA.sessao) return;
      if (!r.committed) { FILA.ref.child('par').set(null).catch(() => {}); return; }
      sairFila();
      som('entrou');
      criarSala({ codigo, lado: Math.random() < 0.5 ? 0 : 1 });
    } catch (err) { /* tenta de novo no próximo giro */ }
    finally { FILA.ocupado = false; }
  }
  $('#bFila').addEventListener('click', () => { som('sel'); entrarFila(); });
  $('#bFilaSair').addEventListener('click', () => { som('sel'); sairFila(); });
  $('#bFilaBot').addEventListener('click', () => {
    som('sel'); sairFila(); sairOnline();
    cfg = { jogo: 'duelo', lados: 2, modo: 'cpu', nivel: 'normal', lado: 0, pecas: 'todas', tempo: 0 };
    iniciar();
  });

  // ----- lista de salas -----
  async function ouvirSalas() {
    if (ouvindo) return;
    ouvindo = true;
    try { await abrirBanco(); } catch (err) { ouvindo = false; listar(null); return; }
    if (!ouvindo) return;
    refLista = db.ref('salas').orderByChild('criada').limitToLast(30);
    refLista.on('value', snap => listar(snap.val() || {}), () => listar(null));
  }
  function pararSalas() {
    ouvindo = false;
    if (refLista) { refLista.off(); refLista = null; }
  }
  function vazioLista(txt) {
    const p = document.createElement('p');
    p.className = 'vazia'; p.textContent = txt;
    $('#onLista').appendChild(p);
  }
  function listar(salas) {
    $('#onLista').textContent = '';
    if (salas === null) { vazioLista('Não deu para carregar a lista de salas.'); return; }
    // salas muito antigas são de abas que travaram
    const limite = Date.now() - 3 * 3600 * 1000;
    const ids = Object.keys(salas).filter(id => id !== ON.codigo && salas[id].criada > limite)
      .sort((a, b) => salas[b].criada - salas[a].criada);
    if (!ids.length) { vazioLista('Nenhuma sala aberta agora. Crie uma!'); return; }
    for (const id of ids) {
      const sala = salas[id], linha = document.createElement('div'), nome = document.createElement('b'), b = document.createElement('button');
      linha.className = 'sala';
      nome.textContent = (sala.senha ? '🔒 ' : '') + sala.nome;
      const info = document.createElement('small');
      info.textContent = NOME_JOGO[sala.jogo || 'duelo'] + ' · ' + (sala.dentro || 1) + '/' + (sala.vagas || 2) + ' jogadores · ' + (sala.pecas ? nomePecas(sala.pecas) : 'Peças personalizadas');
      nome.appendChild(info);
      nome.title = sala.senha ? 'Sala com senha' : '';
      b.textContent = 'Entrar';
      b.addEventListener('click', () => {
        som('sel');
        if (sala.senha) pedirSenha(id, 'Digite a senha da sala "' + sala.nome + '".');
        else entrarSala(id, '');
      });
      linha.append(nome, b);
      $('#onLista').appendChild(linha);
    }
  }
  function pedirSenha(codigo, txt) {
    ON.alvo = codigo;
    statusOnline(txt);
    $('#entrarSenha').value = '';
    $('#entrarBox').classList.remove('oculto-b');
    $('#entrarSenha').focus();
  }
  function tirarSala() {
    const r = ON.refSala;
    if (!r) return;
    ON.refSala = null;
    r.onDisconnect().cancel();
    r.remove().catch(() => {});
  }

  // ----- canal da partida -----
  // assentos: 0 é quem criou; os outros na ordem em que entraram.
  // pres/N = jogador N conectado; espera/ID = quem entrou e espera a sala encher
  function ouvir(ref, ev, fn) { ref.on(ev, fn); ON.ouvintes.push([ref, ev, fn]); }
  // ouvintes que só valem durante a partida (saem quando todos voltam para a sala)
  function vigiar(ref, ev, fn) { ouvir(ref, ev, fn); ON.vigias.push([ref, ev, fn]); }
  // toda mensagem leva quem mandou (de), para cada um ignorar as próprias
  function enviar(msg, falhou) {
    if (!ON.ref || ON.espectador) return null;
    const r = ON.ref.child('msgs').push({ d: ON.lado, m: JSON.stringify(Object.assign({ de: ON.id }, msg)) });
    r.catch(() => { if (falhou) falhou(); });
    return r.key;
  }
  function sairOnline() {
    ON.sessao++;
    clearTimeout(ON.prazo);
    for (const [r, ev, f] of ON.ouvintes) r.off(ev, f);
    ON.ouvintes = [];
    tirarSala();
    tirarVivo();
    if (ON.ref && !ON.espectador) {
      if (ON.jogando) {
        // saiu de propósito: avisa os outros, que podem continuar se for 1 contra 1… ou esperar
        if (ON.rapida && cfg.canal === ON.canal && estado.fim === null) acertarDuelo(ON.canal, 'desisto');
        apagarRetomar();
        enviar({ t: 'saiu', s: ON.lado });
        const meu = ON.ref.child('pres/' + ON.lado);
        meu.onDisconnect().cancel(); meu.remove().catch(() => {});
        if (ON.host) { const h = ON.ref.child('h'); h.onDisconnect().cancel(); h.remove().catch(() => {}); }
      } else if (ON.host) {
        // quem criou desistiu antes de começar: a sala acaba
        ON.ref.child('h').onDisconnect().cancel();
        ON.ref.remove().catch(() => {});
      } else if (ON.id) {
        const esp = ON.ref.child('espera/' + ON.id);
        esp.onDisconnect().cancel(); esp.remove().catch(() => {});
      }
    }
    desligarChat();
    ON.rapida = false; ON.espectador = false; ON.senhaSala = false;
    ON.contas = {};
    ON.ref = null; ON.codigo = null; ON.jogando = false; ON.pronta = null; ON.dadosSala = null; ON.host = false; ON.jogadores = []; ON.prontos = {}; ON.bots = {}; ON.vigias = [];
    fechar('#mSala');
  }
  // depois: chave da última mensagem já lida (ao voltar para a partida)
  function ouvirMsgs(depois) {
    const msgs = ON.ref.child('msgs');
    ouvir(depois ? msgs.orderByKey().startAfter(depois) : msgs, 'child_added', s => {
      const v = s.val();
      if (!v) return;
      let msg;
      try { msg = JSON.parse(v.m); } catch (err) { return; }
      // as minhas mensagens voltam para mim: ignora
      if (msg && msg.de === ON.id) return;
      receber(msg, s.key);
    });
  }
  // na partida: pres/N = jogador N conectado (some se a aba fechar, volta depois de uma queda)
  function ligarPresenca() {
    const meu = ON.ref.child('pres/' + ON.lado);
    vigiar(db.ref('.info/connected'), 'value', s => {
      if (s.val() !== true) return;
      meu.onDisconnect().remove();
      meu.set(true).catch(() => {});
    });
  }
  // quem criou: h = a sala está viva (vale na sala e na partida, em qualquer lugar que ele sente)
  function ligarHost() {
    const h = ON.ref.child('h'), sessao = ON.sessao;
    ouvir(db.ref('.info/connected'), 'value', s => {
      if (s.val() !== true) return;
      h.onDisconnect().remove();
      h.set(true).catch(() => {});
      const sala = ON.refSala;
      if (!sala) { if (sessao === ON.sessao && ON.pronta) { const f = ON.pronta; ON.pronta = null; f(); } return; }
      sala.onDisconnect().remove();
      sala.set(ON.dadosSala).then(() => {
        // conjunto de peças vai à parte: se as regras do banco recusarem, a sala continua valendo
        gravarPecasSala(sala, ON.pecas); if (sessao === ON.sessao && ON.pronta) { const f = ON.pronta; ON.pronta = null; f(); } }, () => {});
    });
  }
  // na partida: avisa quando alguém cai e quando volta
  function vigiarJogadores(total) {
    for (let s = 0; s < total; s++) {
      if (s === ON.lado || ON.bots[ON.jogadores[s]]) continue;
      let visto = false;
      vigiar(ON.ref.child('pres/' + s), 'value', snap => {
        const nome = online() ? nomeAssento(s) : 'Um jogador';
        if (snap.val() === true) { if (visto === 'fora') avisar(nome + ' voltou.'); visto = true; }
        else if (visto === true) { visto = 'fora'; avisar(nome + ' desconectou. Se voltar, a partida continua.'); }
      });
    }
  }
  const vagasDe = (jogo, lados) => (jogo === 'duplas' ? 4 : jogo === 'todos' ? (lados === 3 ? 3 : 4) : 2);
  function comecarPartida(jogo, lados, ids, pecas, nomes, hora) {
    clearTimeout(ON.prazo);
    ON.jogando = true; ON.jogadores = ids;
    if (nomes) ON.nomes = nomes;
    fechar('#mSala');
    cfg = { jogo, lados, modo: 'online', nivel: 'normal', lado: ON.lado, pecas: pecas || 'todas', tempo: ON.tempo || 0 };
    if (ON.rapida) { cfg.rapida = true; cfg.rivalUid = ON.rivalUid; cfg.canal = ON.canal; inscreverDuelo(); }
    salvarRetomar();
    vigiarJogadores(ids.length);
    iniciar(null, hora);
    // conta: o nome da conta de cada um, para o histórico (o nick da sala pode ser outro)
    if (CONTA.perfil && CONTA.perfil.nome) enviar({ t: 'conta', n: CONTA.perfil.nome });
  }
  // quem criou a sala manda a lista para todos; a partida só começa quando ele clicar em Iniciar
  function atualizarEspera() {
    const n = ocupados();
    for (const id of Object.keys(ON.prontos)) if (ON.jogadores.indexOf(id) < 0) delete ON.prontos[id];
    enviar({ t: 'sala', ids: ON.jogadores, vagas: ON.vagas, nomes: soDe(ON.nomes, ON.jogadores), prontos: ON.prontos, sala: ON.nomeSala, jogo: ON.jogo, lados: ON.lados, pecas: ON.pecas, bots: ON.bots, tempo: ON.tempo });
    if (ON.dadosSala) { ON.dadosSala.dentro = n; if (ON.refSala) ON.refSala.child('dentro').set(n).catch(() => {}); }
    desenharSala();
  }
  // a lista tem uma posição por vaga; vaga vazia = null
  const ocupados = () => ON.jogadores.filter(Boolean).length;
  const minimoSala = () => (ON.jogo === 'todos' ? 3 : ON.vagas);
  const vagaLivre = () => { for (let s = 0; s < ON.vagas; s++) if (!ON.jogadores[s]) return s; return -1; };
  const soDe = (obj, ids) => { const o = {}; for (const id of ids) if (obj[id]) o[id] = obj[id]; return o; };
  const limparNome = x => String(x || '').replace(/[<>]/g, '').trim().slice(0, 16);
  function meuNome() { return limparNome($('#onApelido').value) || 'Jogador'; }
  function iniciarSala() {
    if (!ON.host || ON.jogando) return;
    // todos contra todos começa com 3 ou 4; as vagas vazias somem e os lugares se juntam
    const ids = ON.jogadores.filter(Boolean);
    const prontos = ON.rapida || ids.every(id => id === ON.id || ON.prontos[id] || ON.bots[id]);
    if (ids.length < minimoSala() || !prontos) return;
    const lados = ON.jogo === 'todos' ? ids.length : ON.lados;
    tirarSala();
    const nomes = soDe(ON.nomes, ids);
    const k = enviar({ t: 'inicio', ids, jogo: ON.jogo, lados, pecas: ON.pecas, nomes, bots: ON.bots, tempo: ON.tempo, uid: CONTA.u ? CONTA.u.uid : '' });
    ON.lado = ids.indexOf(ON.id);
    ligarPresenca();
    publicarVivo(ids);
    comecarPartida(ON.jogo, lados, ids, ON.pecas, nomes, k ? horaChave(k) : 0);
  }
  // ----- tela da sala: jogadores, pronto e iniciar -----
  function desenharSala() {
    if (ON.jogando || !ON.ref || ON.rapida) return;
    abrir('#mSala'); fechar('#mInicio');
    const ehDuplas = ON.jogo === 'duplas';
    $('#salaNome').textContent = ON.nomeSala || 'Sala';
    $('#salaInfo').innerHTML = [NOME_JOGO[ON.jogo] || 'Clássico', ON.jogo === 'todos' ? '3 ou 4 jogadores' : ON.vagas + ' jogadores', ON.pecas && ON.pecas !== 'todas' ? 'Peças: ' + listaPecas(ON.pecas) : 'Todas as peças', ON.tempo ? ON.tempo + ' min cada' : 'Sem limite de tempo', 'Código ' + (ON.codigo || '')].map(x => '<span>' + x + '</span>').join('');
    $('#salaRegras').classList.toggle('oculto-b', !ON.host);
    if (ON.host) { rotuloJogo('#salaJogo', ON.jogo); marcarSeg('#salaPecas', ON.pecas === 'todas' ? 'todas' : 'pers'); marcarSeg('#salaTempo', String(ON.tempo || 0)); }
    $('#salaLink').value = enderecoSite() + '?sala=' + (ON.codigo || '');
    const lista = $('#salaLista');
    lista.textContent = '';
    // em duplas as vagas aparecem agrupadas por time (0 e 2 juntos, 1 e 3 juntos)
    const ordem = ehDuplas ? [0, 2, 1, 3] : [...Array(ON.vagas).keys()];
    for (const s of ordem) {
      const id = ON.jogadores[s], cor = ehDuplas ? JOG[s % 2] : JOG[s];
      if (ehDuplas && (s === 0 || s === 1)) {
        const tit = document.createElement('div');
        tit.className = 'time-tit';
        tit.style.setProperty('--c', cor.css);
        tit.textContent = 'Time ' + cor.nome + (s === 0 ? ' · começa' : '');
        lista.appendChild(tit);
      }
      const li = document.createElement('div');
      li.className = 'vaga' + (id ? '' : ' livre') + (id === ON.id ? ' eu' : '');
      li.style.setProperty('--c', cor.css);
      const ponto = document.createElement('i');
      const txt = document.createElement('div');
      const nome = document.createElement('b');
      nome.textContent = id ? (ON.nomes[id] || 'Jogador') : 'Esperando jogador…';
      const sub = document.createElement('small');
      sub.textContent = (ehDuplas ? (id ? '' : 'Vaga livre') : cor.nome + (s === 0 ? ' · começa' : '')) + (id === ON.id ? (ehDuplas ? 'Você' : ' · você') : '');
      txt.append(nome, sub);
      const est = document.createElement('span');
      est.className = 'estado';
      if (id && ON.bots[id]) {
        est.textContent = 'Bot';
        est.classList.add('ok');
      } else if (id) {
        const ok = id === ON.hostId || !!ON.prontos[id];
        est.textContent = id === ON.hostId ? 'Anfitrião' : ok ? '✓ Pronto' : 'Não está pronto';
        est.classList.toggle('ok', ok);
      }
      li.append(ponto, txt, est);
      if (id && ON.bots[id]) {
        sub.textContent = (ehDuplas ? 'Computador' : cor.nome + ' · computador') + ' · ' + NOME_NIVEL[ON.bots[id]];
        const av = document.createElement('span');
        av.className = 'rosto-mini'; av.innerHTML = rostoBot(ON.bots[id]);
        ponto.after(av);
      }
      const botao = (txt, titulo, fn, classe) => {
        const b = document.createElement('button');
        b.textContent = txt; b.title = titulo; b.className = classe || '';
        b.addEventListener('click', fn);
        return b;
      };
      const caixa = document.createElement('div');
      caixa.className = 'addbot';
      // só quem criou a sala põe e tira bots; os outros escolhem o lugar (e o time)
      if (ON.host && id && ON.bots[id]) li.appendChild(botao('✕', 'Tirar o bot', () => removerBot(id), 'tirabot'));
      else if (ON.host && id && id !== ON.id) li.appendChild(botao('✕', 'Tirar da sala', () => expulsar(id), 'tirabot'));
      if (s !== ON.lado && ON.lado >= 0) caixa.appendChild(botao(!id ? 'Sentar aqui' : ON.bots[id] ? 'Trocar com o bot' : 'Trocar de lugar', ehDuplas ? 'Ir para o time ' + cor.nome : 'Jogar com ' + cor.nome, () => mudarLugar(s), 'lugar'));
      if (ON.host && !id) {
        const rot = document.createElement('span');
        rot.className = 'rot'; rot.textContent = 'Pôr bot:';
        caixa.appendChild(rot);
        for (const v of NIVEL_ORDEM) {
          const b = botao('', 'Adicionar bot ' + NOME_NIVEL[v], () => adicionarBot(v, s), 'bot-op');
          b.innerHTML = '<span class="rosto-mini">' + rostoBot(v) + '</span>' + nomeBot(v);
          caixa.appendChild(b);
        }
      }
      if (caixa.children.length) { li.classList.add('combot'); li.appendChild(caixa); }
      lista.appendChild(li);
    }
    const faltam = minimoSala() - ocupados();
    const naoProntos = ON.jogadores.filter(id => id && id !== ON.hostId && !ON.prontos[id] && !ON.bots[id]).length;
    let dica;
    if (faltam > 0) dica = 'Esperando ' + faltam + (faltam > 1 ? ' jogadores entrarem.' : ' jogador entrar.') + ' Mande o link ou espere aparecerem pela lista.';
    else if (naoProntos) dica = naoProntos > 1 ? 'Esperando ' + naoProntos + ' jogadores ficarem prontos.' : 'Esperando 1 jogador ficar pronto.';
    else if (ocupados() < ON.vagas) dica = ON.host ? 'Dá para começar com ' + ocupados() + ' jogadores ou esperar mais alguém.' : 'Esperando o anfitrião iniciar (ou mais alguém entrar).';
    else dica = ON.host ? 'Todos prontos! Pode iniciar a partida.' : 'Todos prontos! Esperando o anfitrião iniciar.';
    $('#salaDica').textContent = dica;
    if (document.activeElement !== $('#salaApelido')) $('#salaApelido').value = ON.nomes[ON.id] || '';
    const bI = $('#bIniciar'), bP = $('#bPronto');
    bI.classList.toggle('oculto-b', !ON.host);
    bI.disabled = faltam > 0 || naoProntos > 0;
    bP.classList.toggle('oculto-b', ON.host);
    const eu = !!ON.prontos[ON.id];
    bP.textContent = eu ? 'Cancelar pronto' : 'Estou pronto';
    bP.classList.toggle('primario', !eu);
  }
  // ----- depois da partida: todos voltam para a mesma sala -----
  // Jogar de novo: o último vira o primeiro (duelo troca as cores; duplas mantém os times e troca a cor)
  const rodarAssentos = ids => (ids.length > 1 ? [ids[ids.length - 1]].concat(ids.slice(0, -1)) : ids.slice());
  function novaRodada(msg, hora) {
    const ids = Array.isArray(msg.ids) && msg.ids.length === ON.jogadores.length && msg.ids.every(id => ON.jogadores.indexOf(id) >= 0) ? msg.ids : null;
    if (ids) {
      ON.jogadores = ids.slice();
      if (msg.nomes) Object.assign(ON.nomes, msg.nomes);
      const antes = ON.lado;
      if (!ON.espectador && ids.indexOf(ON.id) >= 0) {
        ON.lado = ids.indexOf(ON.id); cfg.lado = ON.lado;
        // mudou de assento: a presença vai junto (sem apagar a de quem sentou no lugar antigo)
        if (ON.lado !== antes) {
          for (const [r, ev, f] of ON.vigias) r.off(ev, f);
          ON.vigias = [];
          ON.ref.child('pres/' + antes).onDisconnect().cancel();
          ligarPresenca(); vigiarJogadores(ids.length);
        }
        salvarRetomar();
      }
    }
    if (ON.host) publicarVivo(ON.jogadores.filter(Boolean));
    fechar('#mFim');
    iniciar(null, hora);
  }
  // convidado: pede ao anfitrião para levar todos para a sala
  function pedirSala() {
    if (!online() || ON.host || ON.espectador || !ON.ref) return;
    enviar({ t: 'pedirSala' });
    avisar('Pedido enviado: o anfitrião vai levar todos para a sala.');
  }
  function voltarSala() {
    if (!online() || !ON.host || !ON.ref) return;
    enviar({ t: 'lobby' });
    entrarLobby();
  }
  function entrarLobby() {
    if (!online() || !ON.ref) return;
    partida++;
    jogoAtivo = false; ocupado = true; pendente = null; clearInterval(relogioConfirmar);
    cancelarPre();
    filaRemota.length = 0; esperandoRemoto = null;
    fechar('#mFim'); fechar('#mInicio');
    limparSelecao();
    apagarRetomar();
    for (const [r, ev, f] of ON.vigias) r.off(ev, f);
    ON.vigias = [];
    ON.jogando = false; ON.prontos = {};
    const ids = ON.jogadores.filter(Boolean);
    ON.jogadores = Array(ON.vagas).fill(null);
    ids.forEach((id, i) => { ON.jogadores[i] = id; });
    ON.lado = ids.indexOf(ON.id);
    if (ON.host) {
      tirarVivo();
      const meu = ON.ref.child('pres/' + ON.lado);
      meu.onDisconnect().cancel(); meu.remove().catch(() => {});
      // a sala volta para a lista de salas abertas
      const sala = db.ref('salas/' + ON.codigo);
      ON.refSala = sala;
      ON.dadosSala.dentro = ids.length;
      sala.onDisconnect().remove();
      sala.set(ON.dadosSala).then(() => { if (ON.refSala) gravarPecasSala(ON.refSala, ON.pecas); }).catch(() => {});
      atualizarEspera();
    } else {
      const meu = ON.ref.child('pres/' + ON.lado);
      meu.onDisconnect().cancel(); meu.remove().catch(() => {});
      const esp = ON.ref.child('espera/' + ON.id);
      esp.onDisconnect().remove(); esp.set(true).catch(() => {});
      desenharSala();
    }
    atualizarHUD();
  }
  // quem criou muda as regras dentro da sala
  function mudarRegraSala(campo, v) {
    if (!ON.host || ON.jogando) return;
    if (campo === 'jogo' && v !== ON.jogo) {
      const vagas = vagasDe(v, 4), ids = ON.jogadores.filter(Boolean);
      // sobrou gente: tira bots primeiro
      while (ids.length > vagas) {
        const b = ids.slice().reverse().find(id => ON.bots[id]);
        if (!b) break;
        ids.splice(ids.indexOf(b), 1); delete ON.bots[b]; delete ON.nomes[b];
      }
      if (ids.length > vagas) { desenharSala(); $('#salaDica').textContent = 'Tem gente demais para esse jogo: tire alguém da sala antes.'; return; }
      ON.jogo = v; ON.lados = v === 'duelo' ? 2 : 4; ON.vagas = vagas;
      ON.jogadores = Array(vagas).fill(null);
      ids.forEach((id, i) => { ON.jogadores[i] = id; });
      if (ON.dadosSala) { ON.dadosSala.jogo = v; ON.dadosSala.vagas = vagas; }
      if (ON.refSala) { ON.refSala.child('jogo').set(v).catch(() => {}); ON.refSala.child('vagas').set(vagas).catch(() => {}); }
    } else if (campo === 'pecas') {
      ON.pecas = v;
      if (ON.refSala) gravarPecasSala(ON.refSala, v);
    } else if (campo === 'tempo') ON.tempo = Number(v);
    // regra nova: todos confirmam de novo
    ON.prontos = {};
    som('sel');
    atualizarEspera();
  }
  $('#salaJogo').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || !ON.host) return;
    if (b.dataset.v === 'var') { som('sel'); abrirVariantes(ON.jogo, v => mudarRegraSala('jogo', v)); } else mudarRegraSala('jogo', 'duelo');
    rotuloJogo('#salaJogo', ON.jogo);
  });
  segmento('#salaPecas', v => { if (v === 'todas') mudarRegraSala('pecas', 'todas'); else abrirPecas(ON.pecas, x => mudarRegraSala('pecas', x)); });
  segmento('#salaTempo', v => mudarRegraSala('tempo', v));
  function adicionarBot(nivel, s) {
    if (!ON.host || ON.jogando || !(s >= 0 && s < ON.vagas) || ON.jogadores[s]) return;
    const id = 'b' + Math.random().toString(36).slice(2, 6);
    const iguais = Object.values(ON.bots).filter(v => v === nivel).length;
    ON.jogadores[s] = id;
    ON.bots[id] = nivel;
    ON.nomes[id] = nomeBot(nivel) + (iguais ? ' ' + (iguais + 1) : '');
    som('entrou');
    atualizarEspera();
  }
  function removerBot(id) {
    const i = ON.jogadores.indexOf(id);
    if (!ON.host || ON.jogando || i < 0 || !ON.bots[id]) return;
    ON.jogadores[i] = null;
    delete ON.bots[id]; delete ON.nomes[id];
    som('sel');
    atualizarEspera();
  }
  // quem criou a sala tira um jogador; ele volta para o menu
  function expulsar(id) {
    const i = ON.jogadores.indexOf(id);
    if (!ON.host || ON.jogando || i < 0 || id === ON.id || ON.bots[id]) return;
    if (!confirm('Tirar ' + (ON.nomes[id] || 'o jogador') + ' da sala?')) return;
    ON.jogadores[i] = null;
    delete ON.prontos[id];
    enviar({ t: 'expulso', id });
    som('sel');
    atualizarEspera();
  }
  // pede para ir a uma vaga livre ou trocar de lugar com um bot ou com outro jogador
  function mudarLugar(s) {
    if (!ON.ref || ON.jogando) return;
    som('sel');
    if (ON.host) { trocarLugar(ON.id, s); ON.lado = ON.jogadores.indexOf(ON.id); desenharSala(); }
    else enviar({ t: 'lugar', id: ON.id, s });
  }
  function trocarLugar(id, s) {
    const i = ON.jogadores.indexOf(id), alvo = ON.jogadores[s];
    if (i < 0 || !(s >= 0 && s < ON.vagas) || s === i) return;
    ON.jogadores[i] = alvo || null;
    ON.jogadores[s] = id;
    ON.lado = ON.jogadores.indexOf(ON.id);
    // trocou com gente: os dois confirmam de novo
    if (alvo && !ON.bots[alvo]) { delete ON.prontos[alvo]; delete ON.prontos[id]; }
    atualizarEspera();
  }
  $('#bIniciar').addEventListener('click', () => { som('sel'); iniciarSala(); });
  $('#bPronto').addEventListener('click', () => {
    if (ON.host || !ON.ref || ON.jogando) return;
    const v = !ON.prontos[ON.id];
    ON.prontos[ON.id] = v;
    som('sel');
    enviar({ t: 'pronto', id: ON.id, v });
    desenharSala();
  });
  $('#bSairSala').addEventListener('click', () => { som('sel'); sairOnline(); abrir('#mInicio'); statusOnline('Você saiu da sala.'); });
  $('#bCopiarSala').addEventListener('click', () => {
    const el = $('#salaLink');
    el.select();
    const ok = () => { $('#bCopiarSala').textContent = 'Copiado!'; setTimeout(() => { $('#bCopiarSala').textContent = 'Copiar link'; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(el.value).then(ok, () => {}); else { document.execCommand('copy'); ok(); }
  });
  try { $('#onApelido').value = localStorage.getItem('hexastra.nome') || ''; } catch (err) { /* sem armazenamento */ }
  function salvarNick() {
    try { localStorage.setItem('hexastra.nome', limparNome($('#onApelido').value)); } catch (err) { /* sem armazenamento */ }
    if (jogoAtivo) atualizarHUD();
  }
  $('#onApelido').addEventListener('input', salvarNick);
  // trocar o nick dentro da sala: o anfitrião repassa para todos
  function trocarNick() {
    const nome = limparNome($('#salaApelido').value);
    if (!nome || !ON.ref || ON.jogando) return;
    $('#onApelido').value = nome; salvarNick();
    ON.nomes[ON.id] = nome;
    som('sel');
    if (ON.host) atualizarEspera(); else { enviar({ t: 'nome', id: ON.id, nome }); desenharSala(); }
    $('#bTrocarNome').textContent = 'Trocado!';
    setTimeout(() => { $('#bTrocarNome').textContent = 'Trocar nick'; }, 1200);
  }
  $('#bTrocarNome').addEventListener('click', trocarNick);
  $('#salaApelido').addEventListener('keydown', ev => { if (ev.key === 'Enter') { trocarNick(); ev.target.blur(); } });
  function receber(msg, chave) {
    const hora = chave ? horaChave(chave) : 0;
    if (!msg || typeof msg !== 'object') return;
    if (ON.host && msg.t === 'entrar') {
      if (ON.jogadores.indexOf(msg.id) >= 0) return;
      const s = vagaLivre();
      if (ON.jogando || s < 0) { enviar({ t: 'ocupada', id: msg.id }); return; }
      ON.jogadores[s] = msg.id;
      ON.nomes[msg.id] = limparNome(msg.nome) || 'Jogador ' + (s + 1);
      if (ON.rapida) ON.rivalUid = uidLimpo(msg.uid);
      som('entrou');
      atualizarEspera();
      // partida rápida: começa assim que o adversário entra
      if (ON.rapida && ocupados() === ON.vagas) iniciarSala();
    } else if (ON.host && msg.t === 'lugar' && !ON.jogando) {
      trocarLugar(msg.id, Number(msg.s));
    } else if (ON.host && msg.t === 'nome' && !ON.jogando) {
      if (ON.jogadores.indexOf(msg.id) < 0 || msg.id === ON.id) return;
      ON.nomes[msg.id] = limparNome(msg.nome) || ON.nomes[msg.id];
      atualizarEspera();
    } else if (ON.host && msg.t === 'pronto' && !ON.jogando) {
      if (ON.jogadores.indexOf(msg.id) < 0 || msg.id === ON.id) return;
      ON.prontos[msg.id] = !!msg.v;
      atualizarEspera();
    } else if (!ON.host && !ON.jogando) {
      const dentro = msg.ids && msg.ids.indexOf(ON.id) >= 0;
      if (msg.t === 'expulso' && msg.id === ON.id) {
        sairOnline();
        abrir('#mInicio');
        statusOnline('Quem criou a sala tirou você da sala.');
      } else if (msg.t === 'sala' && dentro) {
        clearTimeout(ON.prazo);
        // alguém entrou (ou eu mesmo acabei de entrar)
        const n = msg.ids.filter(Boolean).length;
        if (n !== ON.vistos) { ON.vistos = n; som('entrou'); }
        ON.lado = msg.ids.indexOf(ON.id); ON.hostId = msg.de;
        ON.jogadores = msg.ids; ON.vagas = msg.vagas || 2; ON.nomes = msg.nomes || {}; ON.prontos = msg.prontos || {}; ON.bots = msg.bots || {};
        ON.nomeSala = msg.sala || ''; ON.jogo = msg.jogo || 'duelo'; ON.lados = msg.lados || 2; ON.pecas = msg.pecas || 'todas'; ON.tempo = msg.tempo || 0;
        statusOnline('Você entrou na sala.');
        desenharSala();
      } else if (msg.t === 'inicio' && dentro) {
        const esp = ON.ref.child('espera/' + ON.id);
        esp.onDisconnect().cancel(); esp.remove().catch(() => {});
        ON.lado = msg.ids.indexOf(ON.id);
        ON.bots = msg.bots || {}; ON.tempo = msg.tempo || 0; ON.hostId = msg.de;
        if (ON.rapida) ON.rivalUid = uidLimpo(msg.uid);
        ligarPresenca();
        comecarPartida(msg.jogo || 'duelo', msg.lados || 2, msg.ids, msg.pecas, msg.nomes, hora);
      } else if (msg.t === 'inicio' || (msg.t === 'ocupada' && msg.id === ON.id)) {
        // sala cheia ou partida já começou: entra como espectador
        if (!ON.rapida) { assistir(ON.codigo, ON.senhaEntrada); return; }
        sairOnline();
        abrir('#mInicio');
        statusOnline('Essa sala já está cheia ou a partida já começou.');
      }
    } else if (!ON.jogando) return;
    else if (msg.t === 'novo') { if (!cfg.rapida) novaRodada(msg, hora); }
    else if (msg.t === 'pedirSala') {
      if (ON.host && !ON.rapida && estado.fim !== null) { avisar((ON.nomes[msg.de] || 'Um jogador') + ' chamou todos para a sala.'); voltarSala(); }
    }
    else if (msg.t === 'fim') { if (typeof msg.s === 'number') { CONF.votos[msg.s] = { f: msg.f, h: msg.h }; apurar(false); } }
    else if (msg.t === 'lobby' && msg.de === ON.hostId) {
      if (ON.espectador) { sairOnline(); abrir('#mInicio'); statusOnline('A partida acabou e os jogadores voltaram para a sala.'); }
      else entrarLobby();
    }
    else if (msg.t === 'chat') mostrarChat(msg);
    else if (msg.t === 'conta') anotarConta(msg);
    else if (msg.t === 'emote') { if (!semEmotes && typeof msg.s === 'number') bolha(msg.s, msg.e); }
    else if (msg.t === 'revanche') { if (cfg.rapida && !ON.espectador) { if (!REV.ele && !REV.eu) avisar('O adversário quer revanche!'); REV.ele = true; botaoRevanche(); checarRevanche(); } }
    else if (msg.t === 'revancheVai') {
      if (cfg.rapida && !ON.espectador && msg.de === ON.hostId && /^[A-Z0-9]{5}$/.test(msg.codigo || '')) {
        REV.feito = true;
        fechar('#mFim'); abrir('#mInicio'); sairOnline();
        entrarSala(msg.codigo, '', true);
      }
    }
    else if (msg.t === 'desiste' && typeof msg.s === 'number') terminarCom(1 - msg.s, (msg.s === cfg.lado ? 'Você' : nomeAssento(msg.s)) + ' desistiu.');
    else if (msg.t === 'empatePede' && typeof msg.s === 'number') empatePedido(msg);
    else if (msg.t === 'empateSim') { if (ON.espectador || (EMP.pedi === msg.j && estado.jogada === msg.j)) terminarCom(R.EMPATE, 'Empate combinado pelos dois.'); }
    else if (msg.t === 'empateNao') { if (EMP.pedi === estado.jogada) avisar('O adversário recusou o empate.'); }
    else if (msg.t === 'saiu') {
      if (REV.feito) return;
      avisar(nomeAssento(msg.s) + ' saiu da partida.');
      if (estado.fim !== null && cfg.rapida) { REV.saiu = true; botaoRevanche(); }
      // partida rápida: quem sai perde
      vencerPorAbandono('O adversário saiu da partida.');
    }
    else if (msg.t === 'acao' && msg.a) {
      const item = { a: msg.a, t: hora };
      // o meu tempo acabou e outro jogador avisou antes de mim
      if (msg.a.tipo === 'tempo' && (pendente || (!ocupado && R.assento(estado) === cfg.lado))) { tempoRecebido(item); return; }
      filaRemota.push(item);
      if (esperandoRemoto) { const f = esperandoRemoto; esperandoRemoto = null; f(); }
    }
  }
  async function criarSala(rap) {
    statusOnline(rap ? 'Adversário encontrado! Preparando a partida…' : 'Criando a sala…');
    $('#entrarBox').classList.add('oculto-b');
    $('#onLinkBox').classList.add('oculto-b');
    sairOnline();
    const sessao = ON.sessao;
    let codigo = '';
    while (codigo.length < 5) codigo += Math.random().toString(36).slice(2).toUpperCase().replace(/[^A-Z0-9]/g, '');
    codigo = rap ? rap.codigo : codigo.slice(0, 5);
    const nome = rap ? 'Partida rápida' : ($('#onNome').value.trim() || 'Sala ' + codigo).slice(0, 24), senha = rap ? '' : $('#onSenha').value;
    let canal;
    try { await abrirBanco(); canal = await canalDe(codigo, senha); }
    catch (err) { if (sessao === ON.sessao) statusOnline('Não deu para carregar o modo online. Confira a internet.'); return; }
    if (sessao !== ON.sessao) return;
    ON.codigo = codigo; ON.lado = 0; ON.id = 'h' + Math.random().toString(36).slice(2, 8); ON.canal = canal; ON.host = true; ON.hostId = ON.id; ON.senhaSala = !!senha;
    ON.jogo = menu.jogo; ON.lados = menu.jogo === 'todos' ? 4 : menu.jogo === 'duplas' ? 4 : 2; ON.tempo = menu.tempo || 0;
    ON.vagas = vagasDe(ON.jogo, ON.lados); ON.jogadores = Array(ON.vagas).fill(null); ON.jogadores[0] = ON.id; ON.pecas = menu.pecas;
    ON.nomes = { [ON.id]: meuNome() }; ON.prontos = {}; ON.bots = {}; ON.nomeSala = nome;
    ON.ref = db.ref('partidas/' + canal);
    ON.refSala = db.ref('salas/' + codigo);
    ON.dadosSala = { nome, senha: !!senha, criada: firebase.database.ServerValue.TIMESTAMP, jogo: ON.jogo, vagas: ON.vagas, dentro: 1 };
    ON.pronta = () => {
      clearTimeout(ON.prazo);
      statusOnline('Sala "' + nome + '" criada.');
      desenharSala();
    };
    if (rap) {
      // partida rápida (vale pontos): duelo, peças oficiais com expansões, 10 min, fora da lista de salas
      ON.rapida = true; ON.jogo = 'duelo'; ON.lados = 2; ON.vagas = 2; ON.tempo = 10; ON.pecas = 'oficiais';
      ON.lado = rap.lado === 1 ? 1 : 0; ON.jogadores = ON.lado ? [null, ON.id] : [ON.id, null]; ON.refSala = null; ON.dadosSala = null;
      ON.pronta = () => {
        clearTimeout(ON.prazo);
        statusOnline('Esperando o adversário entrar…');
        // o adversário sumiu: volta para a fila
        ON.prazo = setTimeout(() => { if (sessao === ON.sessao && !ON.jogando) { sairOnline(); entrarFila('O adversário não entrou. Procurando outro…'); } }, 20000);
      };
    }
    ON.prazo = setTimeout(() => {
      if (sessao !== ON.sessao || !ON.pronta) return;
      sairOnline();
      statusOnline('Não deu para criar a sala. Confira a internet e tente de novo.');
    }, 15000);
    const guardados = canaisGuardados();
    guardados.push({ c: canal, t: Date.now() });
    guardarCanais(guardados);
    ouvirMsgs();
    ligarHost();
    // quem estava esperando e fechou a aba sai da sala
    ouvir(ON.ref.child('espera'), 'child_removed', snap => {
      if (ON.jogando || sessao !== ON.sessao) return;
      const i = ON.jogadores.indexOf(snap.key);
      if (i >= 0 && snap.key !== ON.id) { ON.jogadores[i] = null; delete ON.prontos[snap.key]; atualizarEspera(); }
    });
  }
  async function entrarSala(codigo, senha, rap) {
    irOnline();
    $('#entrarBox').classList.add('oculto-b');
    statusOnline('Entrando na sala…');
    sairOnline();
    ON.alvo = codigo;
    const sessao = ON.sessao;
    ON.prazo = setTimeout(() => {
      if (sessao !== ON.sessao || ON.jogando) return;
      sairOnline();
      statusOnline('Não deu para entrar: a sala não respondeu. Confira a internet e tente de novo.');
    }, 15000);
    try {
      await abrirBanco();
      const canal = await canalDe(codigo, senha || ''), ref = db.ref('partidas/' + canal);
      let viva = (await ref.child('h').once('value')).val() === true;
      for (let i = 0; rap && !viva && i < 8 && sessao === ON.sessao; i++) {
        await new Promise(ok => setTimeout(ok, 1000));
        viva = (await ref.child('h').once('value')).val() === true;
      }
      if (sessao !== ON.sessao) return;
      if (rap && !viva) { clearTimeout(ON.prazo); entrarFila('O adversário não respondeu. Procurando outro…'); return; }
      if (!viva) {
        // senha errada cai num canal vazio; sala fechada já saiu da lista
        const sala = (await db.ref('salas/' + codigo).once('value')).val();
        if (sessao !== ON.sessao) return;
        clearTimeout(ON.prazo);
        if (sala && sala.senha) pedirSenha(codigo, senha ? 'Senha errada. Digite de novo.' : 'Essa sala tem senha. Digite para entrar.');
        else statusOnline(sala ? 'Essa sala não está respondendo. Tente de novo daqui a pouco.' : 'Sala não encontrada: ela fechou ou a partida já começou.');
        return;
      }
      ON.ref = ref; ON.lado = -1; ON.canal = canal; ON.codigo = codigo; ON.senhaEntrada = senha || ''; ON.host = false; ON.vistos = 0; ON.rapida = !!rap;
      ON.id = Math.random().toString(36).slice(2, 10);
      const esp = ref.child('espera/' + ON.id);
      esp.onDisconnect().remove();
      esp.set(true).catch(() => {});
      // quem criou fechou a sala enquanto eu esperava
      ouvir(ref.child('h'), 'value', snap => {
        if (snap.val() !== true && !ON.jogando && sessao === ON.sessao) { sairOnline(); abrir('#mInicio'); statusOnline('Quem criou a sala saiu. Escolha outra sala.'); }
      });
      let ultima = null;
      (await ref.child('msgs').orderByKey().limitToLast(1).once('value')).forEach(m => { ultima = m.key; });
      if (sessao !== ON.sessao) return;
      ouvirMsgs(ultima);
      enviar({ t: 'entrar', id: ON.id, nome: meuNome(), uid: CONTA.u ? CONTA.u.uid : '' });
    } catch (err) {
      if (sessao !== ON.sessao) return;
      clearTimeout(ON.prazo);
      statusOnline('Não deu para carregar o modo online. Confira a internet.');
    }
  }
  // ----- voltar para a partida depois de fechar ou recarregar a página -----
  // dados da partida atual: o último início (o "novo" com lugares rodados vale por cima)
  function baseDaPartida(msgs, ini) {
    const inicio = msgs.slice(0, ini + 1).filter(m => m.t === 'inicio').pop() || {};
    const novo = msgs[ini];
    return novo && novo.t === 'novo' && Array.isArray(novo.ids) ? Object.assign({}, inicio, novo, { nomes: Object.assign({}, inicio.nomes, novo.nomes), de: inicio.de }) : inicio;
  }
  function lerRetomar() {
    try {
      const r = JSON.parse(localStorage.getItem('hexastra.retomar'));
      return r && Date.now() - r.t < 6 * 3600 * 1000 ? r : null;
    } catch (err) { return null; }
  }
  function salvarRetomar() {
    try { localStorage.setItem('hexastra.retomar', JSON.stringify({ canal: ON.canal, lado: ON.lado, id: ON.id, host: ON.host, codigo: ON.codigo, jogo: cfg.jogo, lados: cfg.lados, pecas: cfg.pecas, total: ON.jogadores.length, rapida: cfg.rapida, rivalUid: cfg.rivalUid, t: Date.now() })); } catch (err) { /* sem armazenamento */ }
    $('#retomarBox').classList.add('oculto-b');
  }
  function apagarRetomar() {
    try { localStorage.removeItem('hexastra.retomar'); } catch (err) { /* sem armazenamento */ }
    $('#retomarBox').classList.add('oculto-b');
  }
  async function retomar() {
    const r = lerRetomar();
    $('#retomarBox').classList.add('oculto-b');
    if (!r) return;
    irOnline();
    $('#entrarBox').classList.add('oculto-b');
    statusOnline('Voltando para a partida…');
    sairOnline();
    const sessao = ON.sessao;
    let snap;
    try {
      await abrirBanco();
      if (CONTA.pronta) await CONTA.pronta;
      snap = await db.ref('partidas/' + r.canal + '/msgs').orderByKey().once('value');
    } catch (err) {
      if (sessao === ON.sessao) { statusOnline('Não deu para voltar: confira a internet e tente de novo.'); $('#retomarBox').classList.remove('oculto-b'); }
      return;
    }
    if (sessao !== ON.sessao) return;
    // refaz a partida com todas as jogadas guardadas desde o último início
    const msgs = [];
    let ultima = null;
    snap.forEach(s => {
      ultima = s.key;
      try { const m = JSON.parse(s.val().m); if (m) { m.chave = s.key; msgs.push(m); } } catch (err) { /* mensagem estragada */ }
    });
    let ini = -1;
    let sala = -1;
    msgs.forEach((m, i) => { if (m.t === 'inicio' || m.t === 'novo') ini = i; if (m.t === 'lobby') sala = i; });
    if (ini < 0 || sala > ini) { apagarRetomar(); statusOnline('Essa partida não existe mais.'); return; }
    const acoes = msgs.slice(ini + 1).filter(m => m.t === 'acao' && m.a).map(m => ({ a: m.a, t: horaChave(m.chave) }));
    const inicio = baseDaPartida(msgs, ini);
    const jogo = inicio.jogo || r.jogo || 'duelo', lados = inicio.lados || r.lados || 2, ids = inicio.ids || [];
    // depois de "Jogar de novo" as cores rodam: o meu lugar vem da lista
    if (ids.indexOf(r.id) >= 0) r.lado = ids.indexOf(r.id);
    ON.ref = db.ref('partidas/' + r.canal); ON.canal = r.canal; ON.lado = r.lado; ON.id = r.id; ON.host = !!r.host;
    ON.codigo = r.codigo; ON.jogando = true; ON.jogadores = ids; ON.nomes = inicio.nomes || {}; ON.bots = inicio.bots || {};
    cfg = { jogo, lados, modo: 'online', nivel: 'normal', lado: r.lado, pecas: inicio.pecas || r.pecas || 'todas', tempo: inicio.tempo || 0, rapida: r.rapida, rivalUid: r.rivalUid, canal: r.canal };
    ON.rapida = !!r.rapida;
    ON.hostId = inicio.de;
    iniciar(acoes, horaChave(msgs[ini].chave));
    // votos do fim que já estavam no canal (se o meu está lá, esta partida já foi contada)
    for (const m of msgs.slice(ini + 1)) if (m.t === 'fim' && typeof m.s === 'number') { CONF.votos[m.s] = { f: m.f, h: m.h }; if (m.de === ON.id) CONF.contado = true; }
    if (cfg.rapida) vigiarDuelo();
    fimCombinado(msgs.slice(ini + 1));
    refazerChat(msgs);
    msgs.forEach(m => { if (m.t === 'conta') anotarConta(m); });
    ouvirMsgs(ultima);
    ligarPresenca();
    if (ON.host) ligarHost();
    vigiarJogadores(ids.length || r.total || vagasDe(jogo, lados));
    avisar('Você voltou para a partida.');
  }
  $('#bRetomar').addEventListener('click', () => { som('sel'); retomar(); });
  $('#bDescartar').addEventListener('click', () => {
    som('sel');
    const r = lerRetomar();
    apagarRetomar();
    // descartar uma partida rápida = desistir dela
    if (r && r.rapida) abrirBanco().then(() => CONTA.pronta).then(() => acertarDuelo(r.canal, 'desisto')).catch(() => {});
  });
  if (lerRetomar() && !params.has('sala')) $('#retomarBox').classList.remove('oculto-b');

  const entrarComSenha = () => { if (ON.alvo) entrarSala(ON.alvo, $('#entrarSenha').value); };
  $('#bEntrarSenha').addEventListener('click', entrarComSenha);
  $('#entrarSenha').addEventListener('keydown', ev => { if (ev.key === 'Enter') entrarComSenha(); });
  $('#bCopiar').addEventListener('click', () => {
    const el = $('#onLink');
    el.select();
    const ok = () => { $('#bCopiar').textContent = 'Copiado!'; setTimeout(() => { $('#bCopiar').textContent = 'Copiar'; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(el.value).then(ok, () => {}); else { document.execCommand('copy'); ok(); }
  });

  // ---------- relógio: tempo total de cada jogador, como no xadrez ----------
  let tempos = [], animando = false, perdeuTempo = null, relAntes = null;
  const nAssentos = () => (duplas() ? 4 : estado.n);
  // o computador não tem relógio
  function temRelogio(s) {
    if (!cfg.tempo || cfg.modo === 'demo') return false;
    if (cfg.modo === 'cpu') return s === cfg.lado;
    if (online()) return !ON.bots[ON.jogadores[s]];
    return true;
  }
  // só quem joga naquele lugar decide que o tempo dele acabou (online, cada um cuida do seu)
  const relogioMeu = s => cfg.modo === '2p' || ((cfg.modo === 'cpu' || online()) && s === cfg.lado);
  function zerarRelogios() { tempos = Array.from({ length: nAssentos() }, () => (cfg.tempo || 0) * 60000); perdeuTempo = null; }
  const formatar = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const pausado = () => !online() && (!$('#mInicio').classList.contains('oculto') || !$('#mRegras').classList.contains('oculto'));
  function escreverRelogio(el, ms) {
    const txt = ms === null ? '' : formatar(ms);
    if (el.textContent !== txt) { el.textContent = txt; el.classList.toggle('pouco', ms !== null && ms < 20000); return true; }
    return false;
  }
  // online: a chave de cada mensagem traz a hora do servidor. Todos contam o tempo pelas mesmas horas,
  // então o relógio é igual para todos e continua correndo com o jogador fora ou desconectado
  const LETRAS_CHAVE = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
  function horaChave(k) { let t = 0; for (let i = 0; i < 8; i++) t = t * 64 + LETRAS_CHAVE.indexOf(k.charAt(i)); return t; }
  const agoraServidor = () => Date.now() + (ON.offset || 0);
  const FOLGA = 2000; // cada vez ganha 2 s de cortesia (animação e internet)
  let relBase = 0, tempoAvisado = -1;
  const prazoDe = s => relBase + FOLGA + tempos[s];
  // com jogada esperando confirmação, o relógio ainda é o meu
  const assentoRelogio = () => (pendente ? cfg.lado : R.assento(estado));
  function fecharTurno(s, t) {
    if (temRelogio(s)) tempos[s] = Math.max(0, tempos[s] - Math.max(0, t - relBase - FOLGA));
    relBase = t;
  }
  // confere uma jogada que chegou (ou que está sendo refeita) com a vez e o relógio; null = ignorar
  function conferir(item) {
    let a = item.a;
    if (a.j !== undefined && a.j !== estado.jogada) return null; // repetida ou atrasada
    if (!online() || !item.t) return a;
    const s = R.assento(estado);
    if (temRelogio(s)) {
      const prazo = prazoDe(s);
      if (a.tipo === 'tempo') { if (item.t < prazo - 800) return null; }
      else if (item.t > prazo) a = { tipo: 'tempo', j: estado.jogada }; // chegou depois do tempo acabar
    } else if (a.tipo === 'tempo') return null;
    fecharTurno(s, item.t);
    return a;
  }
  function restante(s) {
    if (online() && jogoAtivo && estado.fim === null && s === assentoRelogio()) return Math.max(0, tempos[s] - Math.max(0, agoraServidor() - relBase - FOLGA));
    return tempos[s];
  }
  function andarRelogio(agora) {
    const dt = relAntes === null ? 0 : Math.max(0, agora - relAntes);
    relAntes = agora;
    const ativo = cfg.tempo && jogoAtivo && estado.fim === null;
    const s = ativo ? assentoRelogio() : -1;
    if (ativo && temRelogio(s)) {
      if (online()) vigiarPrazo(s);
      else if (!animando && !pausado() && tempos[s] > 0) {
        tempos[s] = Math.max(0, tempos[s] - dt);
        if (tempos[s] === 0 && relogioMeu(s) && !ocupado) tempoEsgotado();
      }
    }
    const rs = ativo && temRelogio(s) ? restante(s) : null;
    const mudou = escreverRelogio($('#vezTempo'), rs);
    if (mudou && rs !== null && relogioMeu(s) && rs > 0 && rs <= 10000) som('tique');
    // nas reservas (em duplas a reserva é do time, então fica só no topo)
    for (let c = 0; c < estado.n; c++) {
      const el = $('#mao' + c + ' .rel');
      if (el) escreverRelogio(el, cfg.tempo && jogoAtivo && !duplas() && temRelogio(c) ? restante(c) : null);
    }
  }
  // online: zerou o tempo de alguém, a jogada "acabou o tempo" vai para todos
  function vigiarPrazo(s) {
    const passou = agoraServidor() - prazoDe(s);
    if (passou < 0 || tempoAvisado === estado.jogada || ON.espectador) return;
    if (s === cfg.lado) { if (pendente || !ocupado) tempoEsgotado(); return; }
    // de outro jogador (mesmo fora da partida): quem criou avisa logo, os outros esperam um pouco
    const espera = ON.host ? 1500 : 3500 + Math.max(0, cfg.lado) * 800;
    if (passou < espera || !remoto() || !esperandoRemoto) return;
    tempoAvisado = estado.jogada;
    const a = { tipo: 'tempo', j: estado.jogada };
    const k = enviar({ t: 'acao', a });
    filaRemota.push({ a, t: k ? horaChave(k) : agoraServidor() });
    const f = esperandoRemoto; esperandoRemoto = null; f();
  }
  function desfazerPendente() {
    clearInterval(relogioConfirmar);
    levantar(casaPendente(), false);
    pendente = null;
    const f = historico.pop();
    estado = f.estado; vistas = f.vistas; passes = f.passes; registro.length = f.nreg;
    sincronizar();
  }
  async function tempoEsgotado() {
    const id = partida;
    if (pendente) desfazerPendente();
    limparSelecao();
    const a = { tipo: 'tempo', j: estado.jogada };
    tempoAvisado = estado.jogada;
    if (online()) { const k = enviar({ t: 'acao', a }); fecharTurno(R.assento(estado), k ? horaChave(k) : agoraServidor()); }
    historico.push(foto());
    await executar(a);
    if (id === partida) proximoTurno();
  }
  // outro jogador avisou que o meu tempo acabou
  async function tempoRecebido(item) {
    const id = partida, base = pendente ? jogadaPendente : estado.jogada;
    if (item.a.j !== undefined && item.a.j !== base) return;
    if (item.t && item.t < prazoDe(cfg.lado) - 800) return;
    if (pendente) desfazerPendente();
    const a = conferir(item);
    if (!a) return;
    tempoAvisado = estado.jogada;
    limparSelecao();
    historico.push(foto());
    await executar(a);
    if (id === partida) proximoTurno();
  }

  // ---------- laço principal ----------
  let ultimo = null, tempo = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro);
    // dt nunca negativo: o relógio do 1º quadro pode vir antes do carregamento
    const dt = ultimo === null ? 0 : limitar((agora - ultimo) / 1000, 0, 0.05);
    ultimo = agora; tempo += dt;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const w = tweens[i];
      w.t += dt;
      const k = Math.min(1, w.t / w.dur);
      w.fn(w.ease(k));
      if (k >= 1) { tweens.splice(i, 1); w.res(); }
    }
    pecas.forEach(o => o.fig.userData.anim(tempo + o.fase));
    cena.userData.ceu.rotation.y = tempo * 0.004;
    FUNDO.anim(tempo, visao.alvo);
    atualizarCamera(dt);
    atualizarMarcadores(tempo, dt);
    atualizarPre(tempo, dt);
    atualizarDicas(tempo, dt);
    andarRelogio(agora);
    if (graf === 'lindo') BRILHO.desenhar(); else render.render(cena, cam);
  }

  // ninho de enfeite atrás do menu
  for (let i = 0; i < 15; i++) {
    const lista = R.acoes(estado).filter(a => a.tipo === 'por');
    if (!lista.length) break;
    R.aplicar(estado, lista[Math.floor(Math.random() * lista.length)]);
  }

  // ---------- modo treino: a lição monta a posição e confere cada jogada ----------
  function carregarTreino(e) {
    partida++;
    cfg = { jogo: 'duelo', lados: 4, modo: 'treino', nivel: 'facil', lado: 0, pecas: e.pecas };
    estado = e;
    historico = []; vistas = new Map(); passes = 0; motivoEmpate = ''; perdeuTempo = null;
    filaRemota.length = 0; esperandoRemoto = null; pendente = null;
    sel = null; alvos = new Map(); marcDes = 0; focoFim = false;
    pre = null; filaPre.length = 0; desenharPre();
    jogoAtivo = true; ocupado = true;
    if (visao.giro) { visao.giro = false; visao.elDes = 0.92; }
    visao.zoomDes = 1;
    fecharEscolha();
    limparPecas();
    montarMaos();
    // reserva vazia não aparece
    for (let c = 0; c < estado.n; c++) $('#mao' + c).classList.toggle('sem', !R.ORDEM.some(t => estado.mao[c][t] > 0));
    sincronizar();
    fechar('#mInicio'); fechar('#mFim'); fechar('#mRegras');
    $('#bVoltar').classList.remove('oculto-b');
    document.body.classList.add('treino');
    atualizarHUD();
  }
  function sairTreino() {
    if (!document.body.classList.contains('treino')) return;
    document.body.classList.remove('treino');
    marcarDicas(null);
    window.Treino.fechar();
  }
  // a jogada errada volta (com animação) para tentar de novo
  function voltarTreino() {
    if (!historico.length) return;
    const f = historico.pop();
    estado = f.estado; vistas = f.vistas;
    sincronizar();
    ocupado = false; atualizarHUD();
  }
  async function demonstrarTreino(a) {
    const id = partida, f = foto();
    await executar(Object.assign({ tipo: 'mover' }, a));
    if (id !== partida) return;
    await espera(1);
    if (id !== partida) return;
    estado = f.estado; vistas = f.vistas;
    sincronizar(); atualizarHUD();
    await espera(0.5);
  }
  if (window.Treino) window.Treino.ligar({
    get estado() { return estado; },
    carregar: carregarTreino, marcar: marcarDicas, voltar: voltarTreino, demonstrar: demonstrarTreino,
    preencher, icone: (t, c) => iconeURL(t, c), som: t => som(t),
    eclipsar: c => eclipsar(c, true),
    liberar: sim => { ocupado = !sim; if (!sim) limparSelecao(); atualizarHUD(); },
    menu: () => { menu.tela = 'modo'; ajustarMenu(); abrir('#mInicio'); },
    jogarBot: (nivel, pecas) => { sairOnline(); cfg = { jogo: 'duelo', lados: 4, modo: 'cpu', nivel, lado: 0, pecas: pecas || 'basico', tempo: 0 }; iniciar(); }
  });

  montarMaos();
  ajustarMenu();
  sincronizar();
  atualizarHUD();
  requestAnimationFrame(quadro);

  // gancho para testes automáticos
  window.__hx = {
    R, pos, cam, visao, pecas, executar,
    get estado() { return estado; }, get ocupado() { return ocupado; }, get tempos() { return tempos; }, get sel() { return sel; }, get alvos() { return alvos; },
    iniciar: c => { cfg = Object.assign({ jogo: 'duelo', lados: 4, modo: '2p', nivel: 'normal', lado: 0 }, c); iniciar(); },
    selecionarMao, clique, jogar, desfazerJogada, linkReplay, acertarDuelo, ganho, tempoEsgotado, encerrar, get on() { return ON; }, get cfg() { return cfg; },
    get pre() { return pre; }, get fila() { return filaPre; }, get pendente() { return pendente; }, escolherPre, guardarPre, cancelarPre, mostrarChat,
    chegou: a => { filaRemota.push({ a, t: 0 }); if (esperandoRemoto) { const f = esperandoRemoto; esperandoRemoto = null; f(); } }
  };
  if (params.has('sala')) {
    const codigo = params.get('sala').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), r = lerRetomar();
    // recarregou a página do link: volta direto para a partida
    if (r && r.codigo === codigo) retomar(); else entrarSala(codigo, '');
  }
  function tocarReplay(txt, lado, doHist) {
    const p = txt.split('-'), v2 = p[0] === 'v2';
    if (v2) p.shift();
    const jogo = ['duelo', 'duplas', 'todos'].includes(p[0]) ? p[0] : 'duelo';
    cfg = { jogo, lados: Number(p[1]) || 4, modo: 'replay', nivel: 'normal', lado, doHist, pecas: p[2] || 'todas', tempo: 0, v2, tokens: p.slice(3).filter(x => /^(T|[0-9a-z]+)$/.test(x)) };
    iniciar();
  }
  if (params.has('replay')) tocarReplay(params.get('replay'), 0, false);
  if (params.has('demo')) { cfg = { jogo: params.get('jogo') || 'duelo', lados: Number(params.get('lados') || 4), modo: 'demo', nivel: params.get('demo') || 'normal', lado: 0 }; iniciar(); }
})();
