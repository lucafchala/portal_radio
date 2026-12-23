// "Voltar" só aparece quando há para onde voltar: quem abre o link errado direto não tem histórico.
(function () {
    var voltar = document.getElementById('voltar');
    if (!voltar || history.length < 2) return;
    voltar.hidden = false;
    voltar.addEventListener('click', function (e) { e.preventDefault(); history.back(); });
})();
