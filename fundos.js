// Hexastra - cenários de fundo (céu, chão, luzes e enfeites), escolhidos no menu
(function (raiz) {
  'use strict';
  const TAU = Math.PI * 2;

  const TEMAS = [
    { id: 'espaco', nome: 'Espaço' },
    { id: 'madeira', nome: 'Mesa de madeira' },
    { id: 'jardim', nome: 'Jardim' },
    { id: 'lago', nome: 'Lago' },
    { id: 'por', nome: 'Pôr do sol' },
    { id: 'noite', nome: 'Noite' }
  ];

  // número pseudoaleatório fixo: os enfeites ficam sempre no mesmo lugar
  function sorteio(semente) {
    let s = semente >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function criar(ctx) {
    const { T, cena, render, texCanvas, halo, texBrilho, mesa, ceuMalha, ceuGrupo, hemi, luzSol, luzContra } = ctx;
    const aniso = render.capabilities.getMaxAnisotropy();
    const repetir = (tex, n) => { tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(n, n); tex.anisotropy = aniso; return tex; };

    // ----- texturas pintadas no canvas -----
    function texMadeira() {
      return texCanvas(1024, 1024, (g, w, h) => {
        const r = sorteio(7), tabua = w / 6;
        for (let i = 0; i < 6; i++) {
          const base = ['#8a5a32', '#7b4e2a', '#946338', '#71482a', '#86562f', '#7f5330'][i];
          g.fillStyle = base; g.fillRect(i * tabua, 0, tabua, h);
          // veios da madeira
          for (let j = 0; j < 46; j++) {
            const x0 = i * tabua + r() * tabua, amp = 3 + r() * 9, fase = r() * TAU, freq = 0.004 + r() * 0.01;
            g.strokeStyle = r() < 0.5 ? 'rgba(40,20,8,.22)' : 'rgba(255,220,170,.10)';
            g.lineWidth = 1 + r() * 2.5;
            g.beginPath();
            for (let y = 0; y <= h; y += 16) { const x = x0 + Math.sin(y * freq + fase) * amp; if (y) g.lineTo(x, y); else g.moveTo(x, y); }
            g.stroke();
          }
          // nós
          for (let k = 0; k < 2; k++) {
            const cx = i * tabua + tabua * (0.25 + r() * 0.5), cy = r() * h;
            for (let a = 0; a < 6; a++) {
              g.strokeStyle = 'rgba(45,22,8,' + (0.35 - a * 0.05) + ')'; g.lineWidth = 2;
              g.beginPath(); g.ellipse(cx, cy, 5 + a * 5, 12 + a * 10, 0, 0, TAU); g.stroke();
            }
          }
          // emenda entre tábuas
          g.fillStyle = 'rgba(25,12,4,.75)'; g.fillRect(i * tabua, 0, 4, h);
          g.fillStyle = 'rgba(255,220,170,.12)'; g.fillRect(i * tabua + 4, 0, 2, h);
          const corte = r() * h;
          g.fillStyle = 'rgba(25,12,4,.7)'; g.fillRect(i * tabua, corte, tabua, 4);
        }
      });
    }
    function texGrama() {
      return texCanvas(512, 512, (g, w, h) => {
        const r = sorteio(3);
        g.fillStyle = '#3f7a2a'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 70; i++) {
          g.fillStyle = r() < 0.5 ? 'rgba(30,70,20,.35)' : 'rgba(110,160,60,.22)';
          g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 50, 14 + r() * 40, r() * TAU, 0, TAU); g.fill();
        }
        // folhinhas de grama
        for (let i = 0; i < 4200; i++) {
          const x = r() * w, y = r() * h, l = 6 + r() * 12, a = -Math.PI / 2 + (r() - 0.5) * 1.1;
          const v = r();
          g.strokeStyle = v < 0.35 ? '#2c5e1c' : v < 0.75 ? '#4f9332' : '#7cbf4a';
          g.lineWidth = 1.2 + r() * 1.2;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
          // continua do outro lado para a textura emendar sem costura
          if (x > w - 20 || y < 20) { g.beginPath(); g.moveTo(x - (x > w - 20 ? w : 0), y + (y < 20 ? h : 0)); g.lineTo(x - (x > w - 20 ? w : 0) + Math.cos(a) * l, y + (y < 20 ? h : 0) + Math.sin(a) * l); g.stroke(); }
        }
      });
    }
    function texAgua() {
      return texCanvas(512, 512, (g, w, h) => {
        const r = sorteio(11);
        const gr = g.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, '#1f6f78'); gr.addColorStop(0.5, '#1a6470'); gr.addColorStop(1, '#1f6f78');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        // ondinhas claras
        for (let i = 0; i < 260; i++) {
          const x = r() * w, y = r() * h, rx = 10 + r() * 40;
          g.strokeStyle = 'rgba(170,235,240,' + (0.06 + r() * 0.14) + ')'; g.lineWidth = 1.5 + r() * 2;
          for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
            g.beginPath(); g.ellipse(x + dx, y + dy, rx, rx * 0.35, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
          }
        }
      });
    }
    function texVitoria() { // folha de vitória-régia
      return texCanvas(1024, 1024, (g, w) => {
        const c = w / 2, R = c * 0.96, r = sorteio(5);
        g.save(); g.translate(c, c);
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, 0.12, TAU - 0.12); g.closePath();
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
        gr.addColorStop(0, '#6aa84a'); gr.addColorStop(0.7, '#4a8a32'); gr.addColorStop(0.97, '#3b7426'); gr.addColorStop(1, '#a8463a');
        g.fillStyle = gr; g.fill();
        g.clip();
        // nervuras saindo do centro
        for (let i = 0; i < 26; i++) {
          const a = 0.2 + i / 26 * (TAU - 0.4);
          g.strokeStyle = 'rgba(200,240,150,.14)'; g.lineWidth = 5;
          g.beginPath(); g.moveTo(0, 0);
          g.quadraticCurveTo(Math.cos(a + 0.05) * R * 0.5, Math.sin(a + 0.05) * R * 0.5, Math.cos(a) * R, Math.sin(a) * R); g.stroke();
        }
        for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(30,70,15,' + r() * 0.12 + ')'; g.beginPath(); g.arc((r() - 0.5) * w, (r() - 0.5) * w, 3 + r() * 14, 0, TAU); g.fill(); }
        g.restore();
        g.lineWidth = 10; g.strokeStyle = '#2f6a1c';
        g.beginPath(); g.moveTo(c, c); g.arc(c, c, R, 0.12, TAU - 0.12); g.closePath(); g.stroke();
      });
    }
    // flor vista de cima (pétalas em volta de um miolo)
    function texFlor(petala, miolo, n, longa) {
      return texCanvas(256, 256, (g, w) => {
        const c = w / 2;
        g.translate(c, c);
        for (let i = 0; i < n; i++) {
          g.rotate(TAU / n);
          g.fillStyle = petala; g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3;
          g.beginPath(); g.ellipse(0, -c * (longa ? 0.5 : 0.45), c * (longa ? 0.16 : 0.24), c * (longa ? 0.44 : 0.4), 0, 0, TAU); g.fill(); g.stroke();
        }
        g.fillStyle = miolo; g.beginPath(); g.arc(0, 0, c * 0.2, 0, TAU); g.fill();
        g.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 16; i++) { const a = i * 2.4, rr = (i % 4) * c * 0.04; g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 3, 0, TAU); g.fill(); }
      });
    }
    function texFolhaSolta() {
      return texCanvas(256, 256, (g, w) => {
        const c = w / 2;
        g.translate(c, c); g.rotate(0.6);
        g.fillStyle = '#5f9a2c'; g.strokeStyle = '#33621a'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(0, -c * 0.9); g.quadraticCurveTo(c * 0.55, 0, 0, c * 0.9); g.quadraticCurveTo(-c * 0.55, 0, 0, -c * 0.9); g.fill(); g.stroke();
        g.lineWidth = 3; g.beginPath(); g.moveTo(0, -c * 0.85); g.lineTo(0, c * 0.85); g.stroke();
        for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(0, i * c * 0.2); g.lineTo(c * 0.28, i * c * 0.2 - c * 0.14); g.moveTo(0, i * c * 0.2); g.lineTo(-c * 0.28, i * c * 0.2 - c * 0.14); g.stroke(); }
      });
    }
    function texVinheta() {
      return texCanvas(256, 256, (g, w) => {
        const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
        gr.addColorStop(0, '#000'); gr.addColorStop(0.3, '#000'); gr.addColorStop(0.62, '#666'); gr.addColorStop(0.85, '#fff'); gr.addColorStop(1, '#fff');
        g.fillStyle = gr; g.fillRect(0, 0, w, w);
      }, true);
    }
    function gradienteCeu(paradas) {
      return texCanvas(4, 256, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h);
        for (const [p, c] of paradas) gr.addColorStop(p, c);
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      });
    }

    // ----- peças do cenário -----
    const plano = (r, tex, opt) => {
      const m = new T.Mesh(new T.CircleGeometry(r, 72), new T.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.85, metalness: 0 }, opt)));
      m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
      return m;
    };
    const vinheta = new T.Mesh(new T.CircleGeometry(72, 72), new T.MeshBasicMaterial({ color: 0, alphaMap: texVinheta(), transparent: true, depthWrite: false, toneMapped: false }));
    vinheta.rotation.x = -Math.PI / 2; vinheta.position.y = 0.004; vinheta.renderOrder = -6; vinheta.visible = false;
    cena.add(vinheta);

    // enfeites deitados no chão, longe do meio onde ficam as peças
    function espalhar(grupo, texs, n, rMin, rMax, tam, semente, y) {
      const r = sorteio(semente), geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
      const mats = texs.map(t => new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, roughness: 0.8 }));
      for (let i = 0; i < n; i++) {
        const a = r() * TAU, d = rMin + Math.sqrt(r()) * (rMax - rMin), s = tam[0] + r() * (tam[1] - tam[0]);
        const m = new T.Mesh(geo, mats[i % mats.length]);
        m.userData.enfeite = true;
        m.position.set(Math.cos(a) * d, y || 0.006 + i * 0.0001, Math.sin(a) * d);
        m.rotation.y = r() * TAU; m.scale.setScalar(s); m.receiveShadow = true;
        grupo.add(m);
      }
    }
    // vagalumes: grupos que piscam em tempos diferentes
    function vagalumes(n) {
      const grupo = new T.Group(), r = sorteio(9), lotes = [];
      for (let l = 0; l < 4; l++) {
        const P = new Float32Array(n * 3), base = [];
        for (let i = 0; i < n; i++) {
          const a = r() * TAU, d = 5 + r() * 20;
          base.push([Math.cos(a) * d, 0.6 + r() * 3.5, Math.sin(a) * d, r() * TAU]);
        }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3));
        const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xd8ff7a, size: 0.9, map: texBrilho, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
        grupo.add(pts); lotes.push({ pts, base, fase: l * 1.6 });
      }
      grupo.userData.anim = t => {
        for (const { pts, base, fase } of lotes) {
          const P = pts.geometry.attributes.position.array;
          base.forEach(([x, y, z, f], i) => {
            P[i * 3] = x + Math.sin(t * 0.3 + f) * 1.4; P[i * 3 + 1] = y + Math.sin(t * 0.7 + f * 2) * 0.4; P[i * 3 + 2] = z + Math.cos(t * 0.25 + f) * 1.4;
          });
          pts.geometry.attributes.position.needsUpdate = true;
          pts.material.opacity = 0.15 + Math.pow(Math.max(0, Math.sin(t * 0.9 + fase)), 3) * 0.85;
        }
      };
      return grupo;
    }

    // cada cenário monta suas peças só na primeira vez que é escolhido
    const MONTAR = {
      madeira() {
        const g = new T.Group();
        g.add(plano(72, repetir(texMadeira(), 6), { color: 0xd2c2b2, roughness: 0.55 }));
        return g;
      },
      jardim() {
        const g = new T.Group();
        g.add(plano(72, repetir(texGrama(), 16), { roughness: 0.95 }));
        espalhar(g, [texFlor('#ffffff', '#f2c21a', 14, true), texFlor('#f48fb1', '#ffd54a', 6), texFlor('#b39ddb', '#ffe082', 5), texFlor('#ffd54a', '#8d5a1a', 10, true)], 70, 9, 34, [1.0, 2.0], 21);
        espalhar(g, [texFolhaSolta()], 26, 9, 34, [1.5, 2.6], 22);
        return g;
      },
      lago() {
        const g = new T.Group(), agua = repetir(texAgua(), 9);
        g.add(plano(72, agua, { roughness: 0.15, metalness: 0.25 }));
        const folha = plano(16.5, texVitoria(), { transparent: true, alphaTest: 0.3, roughness: 0.7 });
        folha.position.y = 0.003;
        g.add(folha);
        espalhar(g, [texVitoria()], 12, 20, 44, [4, 8], 31, 0.004);
        espalhar(g, [texFlor('#f8bbd0', '#ffe082', 9, true), texFlor('#ffffff', '#ffd54a', 12, true)], 9, 18, 40, [1.4, 2.2], 32, 0.03);
        g.userData.anim = t => { agua.offset.set(t * 0.006, Math.sin(t * 0.2) * 0.01); };
        return g;
      },
      noite() {
        const g = new T.Group(), grama = repetir(texGrama(), 16);
        g.add(plano(72, grama, { color: 0x7090b0, roughness: 0.95 }));
        const vg = vagalumes(14);
        vg.userData.enfeite = true;
        g.add(vg);
        g.userData.anim = t => { if (vg.visible) vg.userData.anim(t); };
        return g;
      }
    };
    const montados = {};

    // céu (de cima para baixo), luzes e cor da borda de cada cenário
    const CFG = {
      espaco: { ceu: [[0, '#03040b'], [0.4, '#090d27'], [0.55, '#171038'], [0.72, '#0a0c24'], [1, '#03040b']], estrelas: true, nuvens: [0x6a2fd0, 0x0f6fa0], mesa: 0x0b1030,
        luz: [0xa9bcff, 0x15122b, 1.15, 0xfff1dc, 2.5, 0x7868ff, 0.9], expo: 1.1, grade: 0x5868ff },
      madeira: { ceu: [[0, '#140b06'], [0.5, '#2a170c'], [1, '#0d0704']], borda: 0x120904,
        luz: [0xffe6c8, 0x3a2414, 1.0, 0xffd7a0, 2.6, 0xff9a50, 0.35], expo: 1.0, grade: 0xffd9a0 },
      jardim: { ceu: [[0, '#8fd0ff'], [0.48, '#d9f0ff'], [0.52, '#3a6a24'], [1, '#1d3a12']], borda: 0x1f3d14,
        luz: [0xdff2ff, 0x3a5a20, 1.2, 0xfff4dc, 2.6, 0x9fd0ff, 0.45], expo: 1.0, grade: 0xffffff },
      lago: { ceu: [[0, '#9fdcff'], [0.48, '#e0f6ff'], [0.52, '#145560'], [1, '#0a2e36']], borda: 0x0c3640,
        luz: [0xd8f4ff, 0x1a4a50, 1.15, 0xfff6e0, 2.4, 0x80e0ff, 0.55], expo: 1.0, grade: 0xffffff },
      por: { ceu: [[0, '#2a1240'], [0.35, '#7a2f6a'], [0.5, '#ff9a50'], [0.68, '#e8607a'], [0.88, '#7a2a6a'], [1, '#3a1440']], nuvens: [0xff8a3c, 0xe04a8a], nuvemOp: 0.85, mesa: 0x3a1830, mesaOp: 0.55,
        luz: [0xffc0a0, 0x3a1838, 1.1, 0xffa060, 2.4, 0xa060ff, 0.8], expo: 1.05, grade: 0xffb080 },
      noite: { ceu: [[0, '#02040c'], [0.5, '#0a1630'], [1, '#03060e']], estrelas: true, borda: 0x050a16,
        luz: [0x8fa8ff, 0x101a30, 1.0, 0xc8d6ff, 1.9, 0x4060ff, 0.6], expo: 1.05, grade: 0x8fb0ff }
    };

    let atual = null, texCeu = null, leve = false;
    const estrelas = ceuGrupo.children.filter(o => o.isPoints), nuvens = ceuGrupo.children.filter(o => o.isSprite);
    const opNuvem = nuvens.map(o => o.material.opacity);
    function aplicar(id) {
      if (!CFG[id]) id = 'espaco';
      const c = CFG[id];
      if (texCeu) texCeu.dispose();
      texCeu = ceuMalha.material.map = gradienteCeu(c.ceu);
      ceuMalha.material.needsUpdate = true;
      estrelas.forEach(o => { o.visible = !!c.estrelas; });
      nuvens.forEach((o, i) => {
        o.visible = !!c.nuvens && !leve;
        if (c.nuvens) { o.material.color.setHex(c.nuvens[i % c.nuvens.length]); o.material.opacity = c.nuvemOp || opNuvem[i]; }
      });
      // a mesa de vidro só aparece nos cenários de céu aberto
      mesa.visible = !!c.mesa;
      if (c.mesa) { mesa.material.color.setHex(c.mesa); mesa.material.opacity = c.mesaOp || 0.9; }
      for (const k in montados) montados[k].visible = false;
      if (MONTAR[id]) {
        if (!montados[id]) { montados[id] = MONTAR[id](); cena.add(montados[id]); }
        montados[id].visible = true;
        montados[id].traverse(o => { if (o.userData.enfeite) o.visible = !leve; });
      }
      vinheta.visible = c.borda !== undefined;
      if (vinheta.visible) vinheta.material.color.setHex(c.borda);
      const [ceuL, chaoL, hemiI, solC, solI, contraC, contraI] = c.luz;
      hemi.color.setHex(ceuL); hemi.groundColor.setHex(chaoL); hemi.intensity = hemiI;
      luzSol.color.setHex(solC); luzSol.intensity = solI;
      luzContra.color.setHex(contraC); luzContra.intensity = contraI;
      render.toneMappingExposure = c.expo;
      atual = id;
    }
    function anim(t, alvo) {
      vinheta.position.x = alvo.x; vinheta.position.z = alvo.z;
      const m = montados[atual];
      if (m && m.userData.anim) m.userData.anim(t);
    }
    // modo leve: tira nuvens de cor do céu, flores, folhas e vagalumes
    function definirLeve(v) { leve = v; if (atual) aplicar(atual); }
    return { aplicar, anim, leve: definirLeve, get atual() { return atual; }, get corGrade() { return CFG[atual].grade; } };
  }

  raiz.Fundos = { TEMAS, criar };
})(window);
