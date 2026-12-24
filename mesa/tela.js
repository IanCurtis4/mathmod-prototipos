// Desenha a tela a partir do <template id="tela"> e a atualiza a cada clique.
// Marcas aceitas no modelo: {{ caminho }}, <sc-if value>, <sc-for list as>.
const MARCA = /\{\{\s*([\w.]+)\s*\}\}/g, SO_MARCA = /^\{\{\s*([\w.]+)\s*\}\}$/;
const ler = (dados, caminho) => caminho.split('.').reduce((o, k) => o == null ? undefined : o[k], dados);
const texto = (t, dados) => t.replace(MARCA, (_, c) => ler(dados, c) ?? '');

function montar(origem, destino, dados) {
  for (const no of origem.childNodes) {
    if (no.nodeType === 3) { destino.append(texto(no.data, dados)); continue; }
    if (no.nodeType !== 1) continue;
    const valor = a => ler(dados, SO_MARCA.exec(no.getAttribute(a))[1]);
    if (no.localName === 'sc-if') { if (valor('value')) montar(no, destino, dados); continue; }
    if (no.localName === 'sc-for') {
      for (const item of valor('list') || []) montar(no, destino, { ...dados, [no.getAttribute('as')]: item });
      continue;
    }
    const novo = no.cloneNode(false);
    for (const { name, value } of no.attributes) {
      const so = SO_MARCA.exec(value);
      if (name === 'onclick') { novo.removeAttribute(name); novo.onclick = ler(dados, so[1]); }
      else if (name === 'disabled') novo.toggleAttribute(name, !!(so ? ler(dados, so[1]) : true));
      else if (value.includes('{{')) novo.setAttribute(name, texto(value, dados));
    }
    montar(no, novo, dados);
    destino.append(novo);
  }
}

// Aproveita os elementos que já estão na página, para o foco e as imagens não piscarem.
function trocar(velho, novo) {
  if (velho.nodeType !== novo.nodeType || velho.nodeName !== novo.nodeName) { velho.replaceWith(novo); return; }
  if (velho.nodeType === 3) { if (velho.data !== novo.data) velho.data = novo.data; return; }
  for (const { name } of [...velho.attributes]) if (!novo.hasAttribute(name)) velho.removeAttribute(name);
  for (const { name, value } of novo.attributes) if (velho.getAttribute(name) !== value) velho.setAttribute(name, value);
  velho.onclick = novo.onclick;
  filhos(velho, novo);
}
function filhos(velho, novo) {
  const a = [...velho.childNodes], b = [...novo.childNodes];
  b.forEach((n, i) => a[i] ? trocar(a[i], n) : velho.append(n));
  a.slice(b.length).forEach(n => n.remove());
}

// A tela tem largura fixa, como no jogo. Aqui ela encolhe até caber; em telas muito estreitas, rola de lado.
function ajustar() {
  const palco = document.getElementById('palco');
  const encaixar = () => {
    const raiz = palco.querySelector('.root');
    if (!raiz) return;
    const escala = Math.max(0.5, Math.min(1, document.documentElement.clientWidth / raiz.offsetWidth));
    raiz.style.transform = escala === 1 ? '' : `scale(${escala})`;
    palco.style.width = raiz.offsetWidth * escala + 'px';
    palco.style.height = raiz.offsetHeight * escala + 'px';
    palco.style.overflow = 'hidden';
  };
  addEventListener('resize', encaixar);
  encaixar();
  return encaixar;
}

class Tela {
  iniciar() { this.desenhar(); this.encaixar = ajustar(); }
  setState(parte) { this.state = { ...this.state, ...parte }; this.desenhar(); this.encaixar(); }
  desenhar() {
    const novo = document.createElement('div');
    montar(document.getElementById('tela').content, novo, this.renderVals());
    filhos(document.getElementById('palco'), novo);
  }
}
