/* Só para o teste de visual: ?tema=claro|escuro escolhe o tema; sem dados, abre os dados de exemplo. */
(function () {
  var p = new URLSearchParams(location.search);
  try {
    if (p.get('tema') === 'claro') localStorage.setItem('livrocaixa:tema', 'claro');
    if (p.get('tema') === 'escuro') localStorage.setItem('livrocaixa:tema', 'escuro');
    if (p.get('tema') === 'auto') localStorage.removeItem('livrocaixa:tema');
  } catch (e) { /* sem armazenamento */ }
  // ?parado: as animações terminam na hora, para as capturas mostrarem a tela pronta.
  if (p.has('parado')) {
    var st = document.createElement('style');
    st.textContent = '*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.01ms!important}';
    document.head.appendChild(st);
  }
  addEventListener('load', function () {
    setTimeout(function () {
      var b = document.querySelector('[data-acao="ver-exemplo"]');
      if (b) b.click();
    }, 50);
  });
})();
