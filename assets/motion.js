/* =========================================================
   DAYALL — Motion 2026 (intro, rolagem presa, contadores, monitor)
   ========================================================= */
'use strict';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

const aoAparecer = (els, fn, threshold = 0.35) => {
  const io = new IntersectionObserver(entradas => entradas.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    fn(e.target);
  }), {threshold});
  els.forEach(el => io.observe(el));
};

const contar = (el, ate, dur = 1400) => {
  const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  if (calmo) { el.textContent = pre + ate.toLocaleString('pt-BR') + suf; return; }
  const ini = performance.now();
  (function passo(agora) {
    const p = Math.min((agora - ini) / dur, 1);
    el.textContent = pre + Math.round((1 - Math.pow(1 - p, 3)) * ate).toLocaleString('pt-BR') + suf;
    if (p < 1) requestAnimationFrame(passo);
  })(ini);
};

/* Intro: frases rápidas alternando preto, branco e vermelho (uma vez por sessão) */
function initIntro() {
  const modelo = document.getElementById('intro-quadros');
  if (!modelo || calmo) return;
  try { if (sessionStorage.getItem('dayall-intro')) return; sessionStorage.setItem('dayall-intro', '1'); } catch {}
  const quadros = [...modelo.content.children];
  const intro = document.createElement('div');
  intro.id = 'intro';
  intro.setAttribute('aria-hidden', 'true');
  document.body.appendChild(intro);
  document.documentElement.style.overflow = 'hidden';
  let i = 0, fim = false;
  const sair = () => {
    if (fim) return;
    fim = true;
    intro.classList.add('sai');
    document.documentElement.style.overflow = '';
    setTimeout(() => intro.remove(), 1000);
  };
  const proximo = () => {
    if (fim) return;
    if (i >= quadros.length) { sair(); return; }
    const q = quadros[i++];
    intro.className = q.dataset.tema || '';
    intro.innerHTML = q.outerHTML + '<span class="pular">toque para pular</span>';
    setTimeout(proximo, +(q.dataset.ms || 650));
  };
  intro.addEventListener('click', sair);
  proximo();
}

/* Palavra que troca dentro da máscara */
function initTroca() {
  document.querySelectorAll('.troca').forEach(box => {
    const itens = [...box.children];
    let i = 0;
    itens[0].classList.add('on');
    if (calmo || itens.length < 2) return;
    setInterval(() => {
      const atual = itens[i];
      atual.classList.remove('on');
      atual.classList.add('saiu');
      setTimeout(() => atual.classList.remove('saiu'), 800);
      i = (i + 1) % itens.length;
      itens[i].classList.add('on');
    }, 2400);
  });
}

/* Seções presas: uma cena por trecho de rolagem */
function initPresa() {
  document.querySelectorAll('.presa').forEach(secao => {
    const tela = secao.querySelector('.presa-tela');
    const cenas = [...secao.querySelectorAll('.cena')];
    const cont = secao.querySelector('.presa-cont');
    const barra = secao.querySelector('.presa-barra');
    const dica = secao.querySelector('.presa-dica');
    secao.style.setProperty('--passos', cenas.length + 1);
    if (calmo) { cenas.forEach(c => { c.classList.add('on'); ativarCena(c); }); return; }
    let atual = -1, pedido = false;
    const atualizar = () => {
      pedido = false;
      const r = secao.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = Math.min(Math.max(-r.top / total, 0), 0.9999);
      if (barra) barra.style.transform = 'scaleX(' + p + ')';
      if (dica) dica.style.opacity = p > 0.04 ? 0 : '';
      const idx = Math.floor(p * cenas.length);
      if (idx === atual) return;
      atual = idx;
      cenas.forEach((c, k) => {
        c.classList.toggle('on', k === idx);
        c.querySelectorAll('video').forEach(v => { if (k === idx) v.play().catch(() => {}); else v.pause(); });
      });
      const cena = cenas[idx];
      tela.classList.remove('claro', 'vermelho');
      if (cena.dataset.tema) tela.classList.add(cena.dataset.tema);
      if (cena.dataset.gx) { tela.style.setProperty('--gx', cena.dataset.gx); tela.style.setProperty('--gy', cena.dataset.gy || '55%'); }
      if (cont) cont.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(cenas.length).padStart(2, '0');
      ativarCena(cena);
    };
    addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(atualizar); } }, {passive: true});
    addEventListener('resize', atualizar);
    atualizar();
  });
}

/* Quebra os títulos das cenas em palavras que sobem uma a uma */
function quebrarTitulos() {
  document.querySelectorAll('.cena h2').forEach(h => {
    let k = 0;
    const embrulhar = no => {
      const s = document.createElement('span');
      s.className = 'p';
      s.style.transitionDelay = (k++ * 70) + 'ms';
      return s;
    };
    [...h.childNodes].forEach(no => {
      if (no.nodeType === 3) {
        const frag = document.createDocumentFragment();
        no.textContent.split(/(\s+)/).forEach(parte => {
          if (!parte) return;
          if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(' ')); return; }
          const s = embrulhar();
          s.textContent = parte;
          frag.appendChild(s);
        });
        h.replaceChild(frag, no);
      } else if (no.nodeName !== 'BR') {
        const s = embrulhar();
        h.replaceChild(s, no);
        s.appendChild(no);
      }
    });
  });
}

function ativarCena(cena) {
  cena.querySelectorAll('[data-conta]').forEach(el => contar(el, +el.dataset.conta, 1600));
  cena.querySelectorAll('[data-digita]').forEach(el => {
    const texto = el.dataset.digita;
    clearInterval(el._t);
    if (calmo) { el.textContent = texto; return; }
    let n = 0;
    el.textContent = '';
    el._t = setInterval(() => { el.textContent = texto.slice(0, ++n); if (n >= texto.length) clearInterval(el._t); }, 55);
  });
}

/* Eco, pódio e contadores de preço */
function initAparecer() {
  aoAparecer(document.querySelectorAll('.eco'), el => el.classList.add('on'), 0.2);
  aoAparecer(document.querySelectorAll('.podio'), el => {
    el.classList.add('anim-visible');
    el.querySelectorAll('[data-conta-podio]').forEach((p, k) => setTimeout(() => contar(p, +p.dataset.contaPodio, 900), 700 + k * 200));
  }, 0.3);
  aoAparecer(document.querySelectorAll('[data-conta-visivel]'), el => contar(el, +el.dataset.contaVisivel));
}

/* Embaralha as letras das tags quando aparecem */
function initScramble() {
  if (calmo) return;
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  aoAparecer(document.querySelectorAll('.tag'), el => {
    const final = el.textContent;
    let quadro = 0;
    const t = setInterval(() => {
      quadro++;
      el.textContent = final.split('').map((ch, k) => (ch === ' ' || k < quadro / 2) ? ch : letras[Math.random() * letras.length | 0]).join('');
      if (quadro / 2 >= final.length) { clearInterval(t); el.textContent = final; }
    }, 28);
  }, 0.6);
}

/* Monitor: troca os projetos */
function initMonitor() {
  document.querySelectorAll('.monitor-tela').forEach(tela => {
    const imgs = [...tela.querySelectorAll('img')];
    const rotulo = tela.querySelector('.monitor-rotulo');
    let i = 0;
    const mostrar = () => {
      imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      if (rotulo) rotulo.textContent = imgs[i].alt;
    };
    mostrar();
    if (calmo || imgs.length < 2) return;
    setInterval(() => { i = (i + 1) % imgs.length; mostrar(); }, 3200);
  });
}

/* Serviços: o nome sobe de dentro da máscara ao aparecer */
function initServicos() {
  aoAparecer(document.querySelectorAll('.serv'), el => el.classList.add('on'), 0.4);
}

/* Processo: a etapa ativa acompanha a camada da marca que está na tela */
function initFases() {
  const camadas = [...document.querySelectorAll('.logo-layer')];
  const fases = [...document.querySelectorAll('.logobuild-phases .phase-item')];
  if (!camadas.length || !fases.length) return;
  const sincronizar = () => {
    const i = camadas.findIndex(c => c.classList.contains('active'));
    fases.forEach((f, k) => f.classList.toggle('ativo', k === i));
  };
  camadas.forEach(c => new MutationObserver(sincronizar).observe(c, {attributes: true, attributeFilter: ['class']}));
}

/* Cena do topo inclina com o mouse */
function initTilt() {
  if (calmo || matchMedia('(pointer:coarse)').matches) return;
  document.querySelectorAll('[data-tilt]').forEach(box => {
    const alvo = box.firstElementChild;
    let r = null, x = 0, y = 0, pedido = false;
    const aplicar = () => { pedido = false; alvo.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; };
    box.addEventListener('mouseenter', () => { r = box.getBoundingClientRect(); alvo.classList.add('inclina'); });
    box.addEventListener('mousemove', e => {
      if (!r) r = box.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5; y = (e.clientY - r.top) / r.height - 0.5;
      if (!pedido) { pedido = true; requestAnimationFrame(aplicar); }
    });
    box.addEventListener('mouseleave', () => { r = null; alvo.style.transform = ''; });
  });
}

/* Fora da tela, nada roda: faixas param e vídeos pausam */
function initPausaForaDaTela() {
  const io = new IntersectionObserver(entradas => entradas.forEach(e => {
    const el = e.target;
    el.classList.toggle('pausado', !e.isIntersecting);
    if (el.tagName === 'VIDEO' && !el.closest('.presa')) {
      if (e.isIntersecting) el.play().catch(() => {}); else el.pause();
    }
  }));
  document.querySelectorAll('.faixas, .hero-cena video, .monitor, .hero').forEach(el => io.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  initPausaForaDaTela();
  initServicos();
  initFases();
  initTilt();
  initIntro();
  initTroca();
  quebrarTitulos();
  initPresa();
  initAparecer();
  initScramble();
  initMonitor();
});
