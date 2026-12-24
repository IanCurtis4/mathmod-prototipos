// Cada página tem um endereço só, o da pasta: "mesa/", e não "mesa/index.html".
if (location.protocol === 'file:') {
  // Aberto direto do computador, sem servidor, o navegador precisa do nome do arquivo.
  for (const a of document.querySelectorAll('a[href$="/"]')) a.href = a.getAttribute('href') + 'index.html';
} else if (location.pathname.endsWith('/index.html')) {
  history.replaceState(null, '', location.pathname.slice(0, -'index.html'.length) + location.search + location.hash);
}
