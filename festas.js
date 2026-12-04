/* Finanças G&L — enfeites de fim de ano: neve, pisca-pisca, árvore, gorro, Papai Noel e fogos.
   Tudo é vetor (SVG) ou desenhado em canvas na resolução da tela, sem imagens.
   O app chama Festas.decorar() depois de cada desenho; os enfeites dentro do #app são refeitos ali,
   e a neve do fundo e o relógio do voo do trenó continuam de onde estavam. */
(function () {
  'use strict';

  const CHAVE = 'livrocaixa:festas';
  const ESCOLHAS = ['auto', 'natal', 'ano-novo', 'nao'];
  const calmo = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const inicio = performance.now();
  let escolhaMemoria = null; // se o armazenamento estiver bloqueado, vale só nesta visita
  let seq = 0; // ids únicos dos degradês de cada SVG

  /* ---------- quando aparece ---------- */
  function escolha() {
    try {
      const v = localStorage.getItem(CHAVE);
      if (ESCOLHAS.includes(v)) return v;
    } catch (e) { /* segue a memória */ }
    return escolhaMemoria || 'auto';
  }

  function escolher(v) {
    if (!ESCOLHAS.includes(v)) return;
    escolhaMemoria = v;
    try {
      if (v === 'auto') localStorage.removeItem(CHAVE);
      else localStorage.setItem(CHAVE, v);
    } catch (e) { /* vale só nesta visita */ }
  }

  // Natal de 1º a 25 de dezembro; Ano Novo de 26 de dezembro ao Dia de Reis.
  function faseDaData(d = new Date()) {
    const m = d.getMonth() + 1;
    const dia = d.getDate();
    if (m === 12 && dia <= 25) return 'natal';
    if ((m === 12 && dia >= 26) || (m === 1 && dia <= 6)) return 'ano-novo';
    return null;
  }

  function fase() {
    const e = escolha();
    if (e === 'nao') return null;
    if (e === 'natal' || e === 'ano-novo') return e;
    return faseDaData();
  }

  // A saudação segue o calendário de verdade, não a prévia escolhida em Ajustes.
  function saudacao(d = new Date()) {
    if (escolha() === 'nao') return null;
    const m = d.getMonth() + 1;
    const dia = d.getDate();
    if (m === 12 && (dia === 24 || dia === 25)) return 'Feliz Natal';
    if ((m === 12 && dia === 31) || (m === 1 && dia === 1)) return 'Feliz Ano Novo';
    return null;
  }

  /* ---------- desenhos em SVG ---------- */
  const CORES = [
    { c: '#ff4f4f', claro: '#ffd6d1', escuro: '#b3161f' },
    { c: '#ffd24a', claro: '#fff7d1', escuro: '#c98800' },
    { c: '#3fe08f', claro: '#d8ffea', escuro: '#11864a' },
    { c: '#4fb6ff', claro: '#e0f3ff', escuro: '#186cc0' },
  ];
  const n1 = (v) => (Math.round(v * 10) / 10).toString();

  function defsCores(id) {
    return CORES.map((k, i) => `
      <radialGradient id="${id}v${i}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${k.claro}"/><stop offset=".45" stop-color="${k.c}"/><stop offset="1" stop-color="${k.escuro}"/></radialGradient>
      <radialGradient id="${id}h${i}"><stop offset="0" stop-color="${k.c}" stop-opacity=".75"/><stop offset=".45" stop-color="${k.c}" stop-opacity=".28"/><stop offset="1" stop-color="${k.c}" stop-opacity="0"/></radialGradient>`).join('');
  }

  /* Pisca-pisca: um fio que cai entre os pontos de apoio, com lâmpadas penduradas que piscam em sequência. */
  function svgLuzes(largura, altura, o = {}) {
    const id = 'fl' + (++seq);
    const vao = o.vao || 80;
    const queda = o.queda || 8;
    const topo = 1.5;
    const n = Math.max(2, Math.round(largura / vao));
    const passo = largura / n;
    let fio = `M0 ${topo}`;
    let lampadas = '';
    let k = 0;
    for (let i = 0; i < n; i++) {
      const x0 = i * passo;
      const x1 = x0 + passo;
      const cx = x0 + passo / 2;
      const cy = topo + queda * 2;
      fio += ` Q${n1(cx)} ${n1(cy)} ${n1(x1)} ${topo}`;
      for (const t of [0.2, 0.5, 0.8]) {
        const u = 1 - t;
        const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
        const y = u * u * topo + 2 * u * t * cy + t * t * topo;
        const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx);
        const dy = 2 * u * (cy - topo) + 2 * t * (topo - cy);
        const ang = (Math.atan2(dy, dx) * 180) / Math.PI * 0.55;
        const cor = k % 4;
        const atraso = -((k % 4) * 0.6 + (Math.floor(k / 4) % 3) * 0.2);
        lampadas += `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(ang)})" style="--d:${atraso.toFixed(2)}s">
          <circle class="festa-halo" cy="6.6" r="8" fill="url(#${id}h${cor})"/>
          <rect x="-1.8" y="-.8" width="3.6" height="3.4" rx=".9" fill="#24332d"/>
          <path class="festa-vidro" d="M0 2.2C3.1 2.2 3.5 6.4 3 8.7C2.4 10.8-2.4 10.8-3 8.7C-3.5 6.4-3.1 2.2 0 2.2Z" fill="url(#${id}v${cor})"/>
          <ellipse cx="-1.1" cy="5.4" rx=".7" ry="1.6" fill="#fff" opacity=".55"/>
        </g>`;
        k++;
      }
    }
    return `<svg viewBox="0 0 ${largura} ${altura}" width="${largura}" height="${altura}" focusable="false"><defs>${defsCores(id)}</defs>
      <path d="${fio}" fill="none" stroke="var(--festa-fio)" stroke-width="1.4" stroke-linecap="round"/>${lampadas}</svg>`;
  }

  function pontoQuad(p0, c, p1, t) {
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
  }

  function caminhoEstrela(cx, cy, R, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const raio = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + n1(cx + raio * Math.cos(a)) + ' ' + n1(cy + raio * Math.sin(a));
    }
    return d + 'Z';
  }

  /* Árvore com estrela, bolas que balançam, festão que corre e luzinhas. Com presentes, para a barra lateral. */
  function svgArvore(comPresentes) {
    const id = 'fa' + (++seq);
    const vb = comPresentes ? '0 0 140 154' : '18 0 104 138';
    const camadas = [
      'M70 20C75 32 83 44 94 55C86 59 78 57 70 60C62 57 54 59 46 55C57 44 65 32 70 20Z',
      'M70 38C77 54 88 70 106 86C95 91 83 88 70 92C57 88 45 91 34 86C52 70 63 54 70 38Z',
      'M70 62C79 82 93 100 118 119C104 125 87 122 70 127C53 122 36 125 22 119C47 100 61 82 70 62Z',
    ];
    const festoes = [
      [[55, 47], [70, 57], [86, 44]],
      [[45, 77], [70, 90], [94, 71]],
      [[34, 109], [70, 126], [106, 102]],
    ];
    const bolas = [
      [58, 52, 3, 0], [83, 49, 2.7, 3], [80, 67, 2.6, 0], [50, 84, 3.1, 1], [70, 87, 3.1, 0],
      [90, 82, 3, 3], [60, 101, 2.9, 1], [40, 117, 3.4, 3], [58, 120, 3.4, 0], [84, 118, 3.4, 1], [104, 113, 3.2, 0],
    ];
    let luzes = '';
    let k = 0;
    festoes.forEach(([a, c, b]) => {
      [0.1, 0.3, 0.5, 0.7, 0.9].forEach((t) => {
        const [x, y] = pontoQuad(a, c, b, t);
        const cor = CORES[k % 4].c;
        luzes += `<g class="festa-luz" style="--d:${(-(k % 5) * 0.36).toFixed(2)}s"><circle cx="${n1(x)}" cy="${n1(y)}" r="3.4" fill="${cor}" opacity=".35"/><circle cx="${n1(x)}" cy="${n1(y)}" r="1.5" fill="${cor}"/><circle cx="${n1(x - 0.4)}" cy="${n1(y - 0.5)}" r=".55" fill="#fff"/></g>`;
        k++;
      });
    });
    const presentes = comPresentes ? `
      <ellipse cx="70" cy="149" rx="54" ry="3.6" fill="#000" opacity=".22"/>
      <g class="festa-presente-pula">
        <rect x="22" y="128" width="28" height="20" rx="2" fill="url(#${id}pv)"/>
        <rect x="20" y="124.5" width="32" height="6.5" rx="1.6" fill="#c3202b"/>
        <rect x="33.5" y="124.5" width="5" height="23.5" fill="url(#${id}ou)"/>
        <g class="festa-laco"><path d="M36 125C30 117 24.5 120.5 29 125ZM36 125C42 117 47.5 120.5 43 125Z" fill="url(#${id}ou)"/></g>
      </g>
      <rect x="90" y="131" width="24" height="17" rx="2" fill="url(#${id}pg)"/>
      <rect x="88" y="127.5" width="28" height="6" rx="1.5" fill="#0f7a43"/>
      <rect x="100" y="127.5" width="4" height="20.5" fill="#e23b45"/>
      <g class="festa-laco" style="animation-delay:-1.1s"><path d="M102 128C97 121.5 92.5 124.5 96.5 128ZM102 128C107 121.5 111.5 124.5 107.5 128Z" fill="#e23b45"/></g>
      <rect x="50" y="137" width="20" height="11" rx="1.6" fill="url(#${id}pa)"/>
      <rect x="58" y="137" width="3.4" height="11" fill="#f4f7fb"/>
      <rect x="50" y="140.5" width="20" height="3" fill="#f4f7fb" opacity=".9"/>` : '';
    return `<svg viewBox="${vb}" focusable="false"><defs>
        <linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#43c97c"/><stop offset=".5" stop-color="#1c8b4c"/><stop offset="1" stop-color="#0b4a29"/></linearGradient>
        <linearGradient id="${id}t" x1="0" x2="1"><stop offset="0" stop-color="#8a5a35"/><stop offset="1" stop-color="#4e301a"/></linearGradient>
        <linearGradient id="${id}ou" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#f5c542"/><stop offset="1" stop-color="#c48a12"/></linearGradient>
        <radialGradient id="${id}eh"><stop offset="0" stop-color="#fff6c4" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd24a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd24a" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}pv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset="1" stop-color="#a5121c"/></linearGradient>
        <linearGradient id="${id}pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#36c977"/><stop offset="1" stop-color="#0b6b38"/></linearGradient>
        <linearGradient id="${id}pa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6cc4ff"/><stop offset="1" stop-color="#1d5fae"/></linearGradient>
        ${defsCores(id)}
      </defs>
      <g class="festa-balanco">
        <rect x="63" y="118" width="14" height="18" rx="2" fill="url(#${id}t)"/>
        ${camadas.slice().reverse().map((d, i) => `${i ? `<path d="${d}" transform="translate(0 2.6)" fill="#000" opacity=".25"/>` : ''}<path d="${d}" fill="url(#${id}f)"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width=".8"/>`).join('')}
        ${festoes.map(([a, c, b]) => `<path class="festa-festao" d="M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}" fill="none" stroke="url(#${id}ou)" stroke-width="1.5" stroke-linecap="round"/>`).join('')}
        ${bolas.map(([x, y, r, cor], i) => `<g class="festa-bola" style="--d:${(-i * 0.47).toFixed(2)}s"><rect x="${n1(x - 0.9)}" y="${n1(y - r - 1.2)}" width="1.8" height="1.6" rx=".4" fill="#d9c27a"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}v${cor})"/></g>`).join('')}
        ${luzes}
        <circle class="festa-estrela-halo" cx="70" cy="15" r="15" fill="url(#${id}eh)"/>
        <g class="festa-raios"><path d="M70 0V30M55 15H85M60 5L80 25M80 5L60 25" stroke="#fff3b8" stroke-width=".8" stroke-linecap="round" opacity=".55"/></g>
        <path d="${caminhoEstrela(70, 15, 9.5, 4)}" fill="url(#${id}ou)" stroke="#fff6cf" stroke-width=".6" stroke-linejoin="round"/>
      </g>
      ${presentes}
    </svg>`;
  }

  /* Gorro de Papai Noel que balança e mexe o pompom. */
  function svgGorro() {
    const id = 'fg' + (++seq);
    return `<svg class="festa-gorro" viewBox="0 0 44 36" aria-hidden="true" focusable="false"><defs>
        <linearGradient id="${id}v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a62"/><stop offset=".55" stop-color="#d42a2a"/><stop offset="1" stop-color="#8e1218"/></linearGradient>
        <radialGradient id="${id}b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#eef2f5"/><stop offset="1" stop-color="#c4cfd6"/></radialGradient>
      </defs>
      <g class="festa-gorro-corpo">
        <path d="M7 27C8 15 17 5 29 6C35 6.5 38.5 11 38 17.5C33 13 27 14 25 27Z" fill="url(#${id}v)"/>
        <g class="festa-pompom"><circle cx="38" cy="19.5" r="4.6" fill="url(#${id}b)"/></g>
        <rect x="3" y="24" width="27" height="9" rx="4.5" fill="url(#${id}b)"/>
      </g>
    </svg>`;
  }

  /* Uma rena virada para a direita, em coordenadas próprias (cerca de 64 × 62). */
  function rena(id, x, y, atraso, rudolph) {
    const corpo = `url(#${id}rc)`;
    return `<g transform="translate(${x} ${y})"><g class="festa-rena" style="--d:${atraso}s">
      <g class="festa-perna tras longe"><path d="M15 47Q11 55 5 59" stroke="#4a2c17" stroke-width="3" stroke-linecap="round" fill="none"/></g>
      <g class="festa-perna frente longe"><path d="M39 47Q46 52 44 60" stroke="#4a2c17" stroke-width="3" stroke-linecap="round" fill="none"/></g>
      <path d="M9.5 40Q4 37 5.2 33.5Q8.5 35 11 38.5Z" fill="#f3e6d3"/>
      <ellipse cx="27" cy="43.5" rx="19" ry="9.5" fill="${corpo}"/>
      <path d="M13 46Q27 56 41 46Q27 51.5 13 46Z" fill="#e3c39b" opacity=".85"/>
      <g class="festa-perna tras"><path d="M18 49Q14 57 8 61" stroke="#6b4426" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>
      <g class="festa-perna frente"><path d="M40 49Q47.5 55 44.5 62" stroke="#6b4426" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>
      <path d="M37 39C40.5 32.5 44 27 48.5 23L55 27C51 31 47 37.5 45.5 45.5Z" fill="${corpo}"/>
      <path d="M50 18C49 12 46 9 42 7M46.4 11.3L42.4 12.6M48.8 14.4C49.4 10 51.6 7.6 53.4 6M51.3 9.4L55 9.6" stroke="#e6cba0" stroke-width="1.7" stroke-linecap="round" fill="none"/>
      <ellipse cx="47.5" cy="19.5" rx="3.6" ry="1.6" transform="rotate(-32 47.5 19.5)" fill="#5a381f"/>
      <ellipse cx="54" cy="23" rx="8.6" ry="5.5" transform="rotate(18 54 23)" fill="${corpo}"/>
      <ellipse cx="59.6" cy="25.6" rx="3.6" ry="3" fill="#e3c39b"/>
      <circle cx="52.8" cy="21.4" r="1.1" fill="#1d120b"/><circle cx="53.2" cy="21" r=".35" fill="#fff"/>
      ${rudolph ? `<circle class="festa-nariz" cx="62.6" cy="26.2" r="6.5" fill="url(#${id}nz)"/><circle cx="62.6" cy="26.2" r="2.2" fill="#ff3b30"/><circle cx="62" cy="25.6" r=".6" fill="#fff" opacity=".8"/>`
        : '<circle cx="62.6" cy="26.2" r="1.9" fill="#2e1c10"/>'}
      <path d="M38.5 35.5C42.5 40.5 42.5 48 38 53" stroke="#c4262c" stroke-width="2.6" fill="none"/>
      <circle class="festa-sino" cx="41.3" cy="49" r="1.9" fill="url(#${id}ou)"/>
    </g></g>`;
  }

  /* Trenó com o Papai Noel acenando, presentes atrás e duas renas (a da frente com o nariz aceso). */
  function svgTreno() {
    const id = 'ft' + (++seq);
    return `<svg viewBox="0 0 256 94" focusable="false"><defs>
        <linearGradient id="${id}tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4b4f"/><stop offset=".55" stop-color="#c41e27"/><stop offset="1" stop-color="#7c0d14"/></linearGradient>
        <linearGradient id="${id}rv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a62"/><stop offset=".6" stop-color="#d0262c"/><stop offset="1" stop-color="#8e1218"/></linearGradient>
        <linearGradient id="${id}ou" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#f5c542"/><stop offset="1" stop-color="#b9821c"/></linearGradient>
        <radialGradient id="${id}pl" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffe2cc"/><stop offset="1" stop-color="#eaa47c"/></radialGradient>
        <radialGradient id="${id}br" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#eef2f5"/><stop offset="1" stop-color="#c4cfd6"/></radialGradient>
        <linearGradient id="${id}rc" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#c08452"/><stop offset=".55" stop-color="#8d5732"/><stop offset="1" stop-color="#5a361d"/></linearGradient>
        <radialGradient id="${id}nz"><stop offset="0" stop-color="#ff6a5a" stop-opacity=".95"/><stop offset=".45" stop-color="#ff3b30" stop-opacity=".4"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#36c977"/><stop offset="1" stop-color="#0b6b38"/></linearGradient>
        <linearGradient id="${id}pa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6cc4ff"/><stop offset="1" stop-color="#1d5fae"/></linearGradient>
      </defs>
      <path d="M114 57C128 64 138 62 148 55M162 50C178 57 192 54 204 47" stroke="#6b3d1e" stroke-width="1.3" fill="none"/>
      ${rena(id, 124, 20, '-.25', false)}
      ${rena(id, 190, 12, '0', true)}
      <g class="festa-presentes-treno">
        <rect x="4" y="33" width="14" height="14" rx="1.6" fill="url(#${id}pa)"/><rect x="9.6" y="33" width="2.8" height="14" fill="#f4f7fb"/>
        <rect x="13" y="24" width="20" height="20" rx="2" fill="url(#${id}pg)"/><rect x="21.4" y="24" width="3.2" height="20" fill="url(#${id}ou)"/><rect x="13" y="31.5" width="20" height="3" fill="url(#${id}ou)"/>
        <path d="M23 24.5C19 19 15 21.5 18.5 24.5ZM23 24.5C27 19 31 21.5 27.5 24.5Z" fill="url(#${id}ou)"/>
        <rect x="28" y="18" width="13" height="12" rx="1.5" transform="rotate(12 34.5 24)" fill="url(#${id}ou)"/><rect x="33" y="18" width="3" height="12" transform="rotate(12 34.5 24)" fill="#d42a2a"/>
      </g>
      <path d="M47 66C45 45 52 34 62 34C72 34 79 45 79 66Z" fill="url(#${id}rv)"/>
      <path d="M71.5 38C75.5 44 77.5 52 77.5 62" stroke="url(#${id}br)" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M48 56.5H78.5" stroke="#1e1a1a" stroke-width="3.6"/><rect x="66" y="54" width="5" height="5" rx="1" fill="none" stroke="url(#${id}ou)" stroke-width="1.3"/>
      <circle cx="65" cy="26" r="7.6" fill="url(#${id}pl)"/>
      <path d="M57.5 26C56 35 60 41.5 66 42.5C72 41.5 75.2 34.5 73.6 26.5C70 30.2 61 30.2 57.5 26Z" fill="url(#${id}br)"/>
      <path d="M62 29.2C64.2 27.6 66.8 27.6 69.8 29.6C67.2 31.2 64.2 31.2 62 29.2Z" fill="#fff"/>
      <circle cx="69.6" cy="27.6" r="1.9" fill="#ff9c8a" opacity=".55"/>
      <circle cx="68.4" cy="27" r="1.5" fill="#ec8c72"/>
      <circle cx="66.8" cy="24" r=".95" fill="#2a1c14"/>
      <path d="M58.2 19C58.2 11 64 7 70 9C74 10.5 75.2 14 74.6 19Z" fill="url(#${id}rv)"/>
      <g class="festa-ponta-gorro"><path d="M60.5 12.5C56 9 50 9 46 13C50 12.6 54 13.6 58.4 16.5Z" fill="url(#${id}rv)"/><circle cx="45.6" cy="13.6" r="3.1" fill="url(#${id}br)"/></g>
      <rect x="56.4" y="17.4" width="18.6" height="5.2" rx="2.6" fill="url(#${id}br)"/>
      <g class="festa-aceno"><path d="M72 41C77 39 80.5 33.5 82.4 27.5" stroke="url(#${id}rv)" stroke-width="5.2" stroke-linecap="round" fill="none"/><circle cx="83" cy="25.6" r="3.3" fill="url(#${id}br)"/></g>
      <path d="M8 42C4 42 3 47 5 51L14 72C16 76 19 78 24 78H96C108 78 116 70 117 60C117.6 53 112 50 107 53C103 55.5 103 60 98 62H36L30 46C29 43 26 42 22 42Z" fill="url(#${id}tr)"/>
      <path d="M30.5 46.5L36.5 62H98" stroke="#fff" stroke-opacity=".28" stroke-width="1.2" fill="none"/>
      <path d="M10 50L18 70C19.5 73 21.5 74 25 74H96C105 74 111 68 112 61" stroke="url(#${id}ou)" stroke-width="2.2" fill="none"/>
      <path d="M52 69C55 63.5 63 63.5 65 69C66.4 72.6 61 74 59.4 71" stroke="url(#${id}ou)" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M30 78V86M58 78V86M86 78V86" stroke="url(#${id}ou)" stroke-width="2.4"/>
      <path d="M10 86H104C114 86 120 82 121 75C121.6 70 117 68 114 71" stroke="url(#${id}ou)" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  /* ---------- canvas: neve, rastro do trenó e fogos ---------- */
  const PALETA_FOGOS = ['#ffd24a', '#ff5a5f', '#3fe08f', '#58b9ff', '#c58bff', '#ff8ad8', '#fff4d6'];
  const sorteia = (lista) => lista[Math.floor(Math.random() * lista.length)];

  function criarSprite(rgb) {
    const s = document.createElement('canvas');
    s.width = s.height = 48;
    const g = s.getContext('2d');
    const gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, `rgba(${rgb},1)`);
    gr.addColorStop(0.3, `rgba(${rgb},.85)`);
    gr.addColorStop(0.6, `rgba(${rgb},.22)`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 48, 48);
    return s;
  }
  const spriteOuro = criarSprite('255,226,150');
  // Brilho na ponta de cada faísca dos fogos, um por cor.
  const spritesCor = {};
  function spriteDaCor(hex) {
    if (!spritesCor[hex]) {
      const v = parseInt(hex.slice(1), 16);
      spritesCor[hex] = criarSprite(`${v >> 16},${(v >> 8) & 255},${v & 255}`);
    }
    return spritesCor[hex];
  }

  function novaCena(o) {
    return {
      canvas: null, ctx: null, host: null, w: 0, h: 0, medir: true, visivel: true,
      flocos: [], faiscas: [], foguetes: [], claroes: [], proximoFogo: 0.6, proximoAno: 3, acumulo: 0, base: 0,
      corNeve: '', sprite: null, treno: null, voando: false, fogos: false, ...o,
    };
  }

  function ligarCanvas(c, canvas, host) {
    c.canvas = canvas;
    c.ctx = canvas.getContext('2d');
    c.host = host;
    c.medir = true;
  }

  function medirCena(c) {
    c.medir = false;
    const w = c.host ? c.host.clientWidth : window.innerWidth;
    const h = c.host ? c.host.clientHeight : window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.w = w;
    c.h = h;
    const quadros = c.host && c.host.querySelector('.numeros');
    c.base = quadros ? quadros.offsetTop : h * 0.65;
    c.canvas.width = Math.max(1, Math.round(w * dpr));
    c.canvas.height = Math.max(1, Math.round(h * dpr));
    c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const alvo = Math.round(Math.max(c.minNeve, Math.min(c.maxNeve, (w * h) / c.areaPorFloco)));
    while (c.flocos.length < alvo) c.flocos.push(novoFloco(c, false));
    if (c.flocos.length > alvo) c.flocos.length = alvo;
  }

  function novoFloco(c, noTopo) {
    const perto = Math.random() < 0.08; // alguns flocos grandes e desfocados dão profundidade
    const r = perto ? 3.6 + Math.random() * 3 : 0.7 + Math.pow(Math.random(), 2) * 2.3;
    return {
      x: Math.random() * c.w,
      y: noTopo ? -12 - Math.random() * 30 : Math.random() * c.h,
      r,
      vy: (perto ? 34 : 9) + r * (perto ? 6 : 11) + Math.random() * 8,
      amp: 4 + Math.random() * 14,
      freq: 0.35 + Math.random() * 0.8,
      fase: Math.random() * 6.28,
      a: perto ? 0.1 + Math.random() * 0.1 : 0.32 + (r / 3) * 0.5,
    };
  }

  function desenharNeve(c, dt, t) {
    const ctx = c.ctx;
    const vento = Math.sin(t * 0.13) * 9 + Math.sin(t * 0.41) * 4;
    for (const f of c.flocos) {
      f.y += f.vy * dt;
      f.x += vento * dt * (0.5 + f.r / 4);
      if (f.y > c.h + 14) Object.assign(f, novoFloco(c, true));
      if (f.x < -24) f.x += c.w + 48;
      else if (f.x > c.w + 24) f.x -= c.w + 48;
      const x = f.x + Math.sin(t * f.freq + f.fase) * f.amp;
      const s = f.r * 4.2;
      ctx.globalAlpha = f.a;
      ctx.drawImage(c.sprite, x - s / 2, f.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }

  /* O voo segue um relógio único: redesenhar a tela não faz o trenó recomeçar. */
  const VOO = { periodo: 26000, atraso: 2500 };

  function atualizarTreno(c, dt, agora) {
    const el = c.treno;
    const tw = el.offsetWidth;
    const th = el.offsetHeight;
    const duracao = Math.max(8, Math.min(13, (c.w + tw) / 85)) * 1000;
    const tempo = agora - inicio - VOO.atraso;
    const fase = tempo % VOO.periodo;
    if (tempo < 0 || fase > duracao || !tw) {
      if (c.voando) { el.classList.remove('voando'); c.voando = false; }
      return;
    }
    if (!c.voando) { el.classList.add('voando'); c.voando = true; }
    const dir = Math.floor(tempo / VOO.periodo) % 2 === 0 ? 1 : -1;
    const caminho = (p) => {
      const x = dir > 0 ? -tw + (c.w + tw) * p : c.w - (c.w + tw) * p;
      const y = c.h * (0.3 - 0.2 * p) + Math.sin(p * Math.PI * 2.2) * c.h * 0.035 - th / 2;
      return [x, y];
    };
    const p = fase / duracao;
    const [x, y] = caminho(p);
    const [x2, y2] = caminho(Math.min(1, p + 0.01));
    const ang = Math.max(-12, Math.min(12, (Math.atan2(y2 - y, Math.abs(x2 - x) || 1) * 180) / Math.PI)) * dir;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${ang.toFixed(2)}deg) scaleX(${dir})`;

    // Rastro de purpurina saindo de trás dos patins.
    c.acumulo += dt * 46;
    const ex = x + tw * (dir > 0 ? 0.05 : 0.95);
    const ey = y + th * 0.9;
    while (c.acumulo >= 1) {
      c.acumulo -= 1;
      const vida = 0.8 + Math.random() * 0.9;
      c.faiscas.push({
        x: ex + (Math.random() - 0.5) * 6, y: ey + (Math.random() - 0.5) * 5,
        vx: -dir * Math.random() * 18, vy: 6 + Math.random() * 16, g: 12, arrasto: 1.4,
        vida, max: vida, tam: 0.8 + Math.random() * 1.3, ponto: true, cintila: true,
        cor: Math.random() < 0.7 ? '#ffe39a' : '#ffffff',
      });
    }
  }

  function lancarFoguete(c) {
    const alvo = c.h * (0.12 + Math.random() * 0.3);
    const g = c.h * 1.0;
    // No cartão do saldo, os estouros ficam à direita, longe do valor.
    const faixa = c.host ? 0.52 + Math.random() * 0.4 : 0.12 + Math.random() * 0.76;
    c.foguetes.push({
      x: c.w * faixa, y: c.h + 4,
      vx: (Math.random() - 0.5) * c.w * 0.04, vy: -Math.sqrt(2 * g * (c.h + 4 - alvo)), g,
      cor: sorteia(PALETA_FOGOS), rastro: [],
    });
  }

  function explodir(c, x, y, cor) {
    const sorte = Math.random();
    const tipo = sorte < 0.2 ? 'anel' : sorte < 0.42 ? 'salgueiro' : 'peonia';
    const base = Math.min(c.w, c.h) * c.tamanhoFogos;
    const n = Math.round((tipo === 'anel' ? 38 : 58) * c.densidadeFogos);
    const segunda = Math.random() < 0.5 ? '#fff4d6' : sorteia(PALETA_FOGOS);
    const corBase = tipo === 'salgueiro' ? '#ffcf6b' : cor;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + Math.random() * 0.12;
      const vel = tipo === 'anel' ? base * (0.95 + Math.random() * 0.1) : base * Math.sqrt(0.15 + Math.random() * 0.85);
      const vida = tipo === 'salgueiro' ? 1.8 + Math.random() * 0.9 : 1.05 + Math.random() * 0.7;
      c.faiscas.push({
        x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
        g: c.h * (tipo === 'salgueiro' ? 0.34 : 0.2), arrasto: tipo === 'salgueiro' ? 1.25 : 1.9,
        vida, max: vida, tam: 1.3 + Math.random() * 0.9, rabo: tipo === 'salgueiro' ? 0.12 : 0.07,
        cor: Math.random() < 0.18 ? segunda : corBase, cintila: Math.random() < 0.35,
      });
    }
    c.claroes.push({ x, y, vida: 0.32, max: 0.32, r: base * 0.55, cor: corBase });
  }

  /* O ano que está chegando, escrito com faíscas. Em janeiro, é o que acabou de começar. */
  function anoQueChega(d = new Date()) {
    return String(d.getMonth() === 0 ? d.getFullYear() : d.getFullYear() + 1);
  }

  // Pontos que preenchem o texto, medidos a partir do centro dele.
  function pontosDoTexto(texto, altura) {
    const tela = document.createElement('canvas');
    const g = tela.getContext('2d', { willReadFrequently: true });
    const fonte = `700 ${altura * 1.35}px "Bricolage Grotesque", "Segoe UI", sans-serif`;
    g.font = fonte;
    const w = (tela.width = Math.ceil(g.measureText(texto).width) + 4);
    const h = (tela.height = Math.ceil(altura * 1.5));
    g.font = fonte;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(texto, w / 2, h / 2);
    const d = g.getImageData(0, 0, w, h).data;
    // Pontos sorteados dentro de cada célula: em grade exata, o número pareceria um letreiro de pixels.
    const passo = Math.max(2.4, altura / 17);
    const pontos = [];
    for (let y = 0; y < h - passo; y += passo) {
      for (let x = 0; x < w - passo; x += passo) {
        const px = x + Math.random() * passo;
        const py = y + Math.random() * passo;
        if (d[(Math.floor(py) * w + Math.floor(px)) * 4 + 3] > 128) pontos.push([px - w / 2, py - h / 2]);
      }
    }
    return pontos;
  }

  const alturaDoAno = (c) => Math.max(30, Math.min(58, c.w * 0.1));

  // Sobe no espaço livre à direita do saldo, logo acima dos três quadros.
  function lancarAno(c) {
    const alvo = Math.min(c.h * 0.42, c.base - alturaDoAno(c) / 2 - 14);
    const g = c.h;
    c.foguetes.push({ x: c.w * 0.78, y: c.h + 4, vx: 0, vy: -Math.sqrt(2 * g * (c.h + 4 - alvo)), g, cor: '#ffd24a', rastro: [], texto: anoQueChega() });
  }

  function escreverAno(c, x, y, texto) {
    const arrasto = 3.4; // com esse freio, cada faísca para exatamente no seu ponto do desenho
    for (const [dx, dy] of pontosDoTexto(texto, alturaDoAno(c))) {
      const vida = 2.7 + Math.random() * 0.7;
      c.faiscas.push({
        x, y, vx: dx * arrasto, vy: dy * arrasto, g: 5, arrasto, vida, max: vida,
        tam: 0.9 + Math.random() * 0.7, rabo: 0.04, cor: Math.random() < 0.25 ? '#fff4d6' : '#ffd24a', cintila: Math.random() < 0.3, segura: true,
      });
    }
    c.claroes.push({ x, y, vida: 0.35, max: 0.35, r: alturaDoAno(c) * 1.6, cor: '#ffd24a' });
  }

  function atualizarFogos(c, dt) {
    c.proximoFogo -= dt;
    c.proximoAno -= dt;
    if (c.proximoFogo <= 0) {
      const [a, b] = c.intervaloFogos;
      c.proximoFogo = a + Math.random() * (b - a);
      if (c.escreveAno && c.proximoAno <= 0) {
        lancarAno(c);
        c.proximoAno = 15;
        c.proximoFogo = 4; // deixa o ano sozinho no céu, para dar tempo de ler
      } else {
        lancarFoguete(c);
        if (Math.random() < 0.25) c.proximoFogo *= 0.3; // às vezes saem dois quase juntos
      }
    }
    const ctx = c.ctx;
    for (let i = c.foguetes.length - 1; i >= 0; i--) {
      const r = c.foguetes[i];
      r.vy += r.g * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.rastro.push(r.x, r.y);
      if (r.rastro.length > 20) r.rastro.splice(0, 2);
      for (let k = 2; k < r.rastro.length; k += 2) {
        ctx.globalAlpha = (k / r.rastro.length) * 0.55;
        ctx.strokeStyle = '#ffe3a3';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(r.rastro[k - 2], r.rastro[k - 1]);
        ctx.lineTo(r.rastro[k], r.rastro[k + 1]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(spriteOuro, r.x - 4, r.y - 4, 8, 8);
      if (r.vy >= -c.h * 0.04) {
        if (r.texto) escreverAno(c, r.x, r.y, r.texto);
        else explodir(c, r.x, r.y, r.cor);
        c.foguetes.splice(i, 1);
      }
    }
  }

  function desenharFaiscas(c, dt) {
    const ctx = c.ctx;
    for (let i = c.claroes.length - 1; i >= 0; i--) {
      const f = c.claroes[i];
      f.vida -= dt;
      if (f.vida <= 0) { c.claroes.splice(i, 1); continue; }
      const gr = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      gr.addColorStop(0, f.cor);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = (f.vida / f.max) * 0.35;
      ctx.fillStyle = gr;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    for (let i = c.faiscas.length - 1; i >= 0; i--) {
      const p = c.faiscas[i];
      p.vida -= dt;
      if (p.vida <= 0) { c.faiscas.splice(i, 1); continue; }
      const k = Math.exp(-p.arrasto * dt);
      p.vx *= k;
      p.vy = p.vy * k + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      // As faíscas do ano ficam acesas até perto do fim, para dar tempo de ler.
      let a = p.segura ? Math.min(1, (p.vida / p.max) * 2.4) : Math.pow(p.vida / p.max, 1.4);
      if (p.cintila && p.vida < p.max * 0.5 && Math.random() < 0.45) a *= 0.15;
      ctx.globalAlpha = a;
      if (p.ponto) {
        const s = p.tam * 5;
        ctx.drawImage(spriteOuro, p.x - s / 2, p.y - s / 2, s, s);
      } else {
        ctx.strokeStyle = p.cor;
        ctx.lineWidth = p.tam;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * p.rabo, p.y - p.vy * p.rabo);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        const s = p.tam * 4.5;
        ctx.drawImage(spriteDaCor(p.cor), p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  function passoCena(c, dt, agora) {
    if (c.medir) medirCena(c);
    if (!c.w || !c.h || !c.visivel) return;
    const ctx = c.ctx;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, c.w, c.h);
    desenharNeve(c, dt, agora / 1000);
    ctx.globalCompositeOperation = 'lighter';
    if (c.treno) atualizarTreno(c, dt, agora);
    if (c.fogos) atualizarFogos(c, dt);
    desenharFaiscas(c, dt);
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- laço de animação ---------- */
  let ceuGlobal = null;
  let cenaHeroi = null;
  let laco = 0;
  let ultimo = 0;

  const heroiAtivo = () => cenaHeroi && cenaHeroi.host && cenaHeroi.host.isConnected;

  function quadro(agora) {
    laco = 0;
    const dt = Math.min(0.05, Math.max(0, (agora - ultimo) / 1000));
    ultimo = agora;
    if (ceuGlobal) passoCena(ceuGlobal, dt, agora);
    if (heroiAtivo()) passoCena(cenaHeroi, dt, agora);
    if (ceuGlobal || heroiAtivo()) laco = requestAnimationFrame(quadro);
  }

  function ligarLaco() {
    if (laco || !(ceuGlobal || heroiAtivo())) return;
    ultimo = performance.now();
    laco = requestAnimationFrame(quadro);
  }

  /* Quem muda de tamanho: o pisca-pisca se refaz e o canvas se remede. */
  const aoMudar = new WeakMap();
  const observador = 'ResizeObserver' in window
    ? new ResizeObserver((itens) => itens.forEach((i) => { const f = aoMudar.get(i.target); if (f) f(); }))
    : null;
  const vigia = 'IntersectionObserver' in window
    ? new IntersectionObserver((itens) => itens.forEach((i) => { if (cenaHeroi && i.target === cenaHeroi.host) cenaHeroi.visivel = i.isIntersecting; }))
    : null;

  const observados = new Set();
  function observar(el, f) {
    aoMudar.set(el, f);
    observados.add(el);
    if (observador) observador.observe(el);
  }
  // Cada desenho troca o conteúdo do #app: para de observar o que saiu da tela.
  function esquecerSoltos() {
    observados.forEach((el) => {
      if (el.isConnected) return;
      if (observador) observador.unobserve(el);
      if (vigia) vigia.unobserve(el);
      observados.delete(el);
    });
  }

  function pintarLuzes(el, o) {
    const w = Math.round(el.clientWidth);
    if (!w || Math.abs(w - (el.festaLargura || 0)) < 6) return;
    el.festaLargura = w;
    el.innerHTML = svgLuzes(w, el.clientHeight || 30, o);
  }

  function pendurarLuzes(el, o) {
    pintarLuzes(el, o);
    observar(el, () => pintarLuzes(el, o));
  }

  function corDaNeve() {
    return getComputedStyle(document.body).getPropertyValue('--festa-neve').trim() || '255,255,255';
  }

  function garantirCeuGlobal(f) {
    if (!ceuGlobal) {
      const canvas = document.createElement('canvas');
      canvas.className = 'festa-ceu-global';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      ceuGlobal = novaCena({ areaPorFloco: 17000, minNeve: 16, maxNeve: 75, tamanhoFogos: 0.34, densidadeFogos: 0.8, intervaloFogos: [3, 6.5] });
      ligarCanvas(ceuGlobal, canvas, null);
      window.addEventListener('resize', () => { if (ceuGlobal) ceuGlobal.medir = true; });
    }
    const cor = corDaNeve();
    if (cor !== ceuGlobal.corNeve) { ceuGlobal.corNeve = cor; ceuGlobal.sprite = criarSprite(cor); }
    ceuGlobal.fogos = f === 'ano-novo';
  }

  function montarHeroi(heroi, f, mexe) {
    heroi.insertAdjacentHTML('afterbegin', `<div class="festa-heroi" aria-hidden="true">${mexe ? '<canvas></canvas>' : ''}${mexe && f === 'natal' ? `<div class="festa-treno">${svgTreno()}</div>` : ''}</div><div class="festa-luzes" aria-hidden="true"></div>`);
    pendurarLuzes(heroi.querySelector('.festa-luzes'), { vao: 74, queda: 7 });
    if (!mexe) return;
    // A cena continua a mesma entre um desenho e outro: a neve não recomeça do zero.
    if (!cenaHeroi) {
      cenaHeroi = novaCena({ areaPorFloco: 7000, minNeve: 16, maxNeve: 48, tamanhoFogos: 0.62, densidadeFogos: 1, fogos: true, escreveAno: true });
      cenaHeroi.corNeve = '255,255,255';
      cenaHeroi.sprite = criarSprite(cenaHeroi.corNeve);
    }
    ligarCanvas(cenaHeroi, heroi.querySelector('.festa-heroi canvas'), heroi);
    cenaHeroi.treno = heroi.querySelector('.festa-treno');
    cenaHeroi.voando = false;
    // No Natal os fogos dividem o céu com o trenó, então saem mais espaçados.
    cenaHeroi.intervaloFogos = f === 'natal' ? [2.2, 4.4] : [0.9, 2.3];
    cenaHeroi.visivel = true;
    observar(heroi, () => { if (cenaHeroi && cenaHeroi.host === heroi) cenaHeroi.medir = true; });
    if (vigia) vigia.observe(heroi);
  }

  function desligar() {
    delete document.body.dataset.festa;
    if (laco) cancelAnimationFrame(laco);
    laco = 0;
    if (ceuGlobal) ceuGlobal.canvas.remove();
    ceuGlobal = null;
    cenaHeroi = null;
  }

  /* ---------- montagem em cada tela ---------- */
  function decorar(vista) {
    esquecerSoltos();
    const f = fase();
    if (!f) { desligar(); return; }
    document.body.dataset.festa = f;
    const mexe = !calmo.matches;
    if (mexe) garantirCeuGlobal(f);
    else if (ceuGlobal) { ceuGlobal.canvas.remove(); ceuGlobal = null; }

    const heroi = document.querySelector('.heroi');
    if (heroi && !heroi.querySelector('.festa-heroi')) montarHeroi(heroi, f, mexe);

    const principal = document.querySelector('.principal');
    if (principal && vista && vista !== 'inicio' && !principal.querySelector('.festa-guirlanda')) {
      principal.classList.add('festa-com-guirlanda');
      principal.insertAdjacentHTML('afterbegin', '<div class="festa-guirlanda" aria-hidden="true"></div>');
      pendurarLuzes(principal.querySelector('.festa-guirlanda'), { vao: 96, queda: 9 });
    }

    const rodape = document.querySelector('.navegacao .rodape-lateral');
    if (rodape && !document.querySelector('.festa-arvore-lateral')) {
      rodape.insertAdjacentHTML('beforebegin', `<div class="festa-arvore-lateral" aria-hidden="true">${svgArvore(true)}</div>`);
    }

    const titulo = vista === 'inicio' && document.querySelector('.topo h1');
    if (titulo && !titulo.querySelector('.festa-arvorezinha')) {
      titulo.insertAdjacentHTML('beforeend', `<span class="festa-arvorezinha" aria-hidden="true">${svgArvore(false)}</span>`);
    }

    const fab = document.querySelector('.fab');
    if (fab && !fab.querySelector('.festa-gorro')) fab.insertAdjacentHTML('afterbegin', svgGorro());
    const avatar = document.querySelector('.perfil-lateral .avatar');
    if (avatar && !avatar.querySelector('.festa-gorro')) avatar.insertAdjacentHTML('beforeend', svgGorro());

    ligarLaco();
  }

  window.Festas = { decorar, fase, faseDaData, escolha, escolher, saudacao };
})();
