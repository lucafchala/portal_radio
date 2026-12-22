var modal = document.getElementById('pix-modal');
var card  = document.querySelector('.method-card');

function openPix() {
    modal.style.display = 'flex';
    document.querySelector('.copy-btn').focus();
}
function closePix() {
    modal.style.display = 'none';
    card.focus();
}

modal.addEventListener('click', function(e) {
    if (e.target === modal) closePix();
});

// O cartão é um <div>: sem isto, só o mouse ou o toque abriam a chave.
card.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPix(); }
});
modal.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { closePix(); return; }
    // O Tab não sai do diálogo aberto.
    var botoes = modal.querySelectorAll('button'), ultimo = botoes[botoes.length - 1];
    if (e.key === 'Tab' && document.activeElement === (e.shiftKey ? botoes[0] : ultimo)) {
        e.preventDefault();
        (e.shiftKey ? ultimo : botoes[0]).focus();
    }
});

// "Copiado!" só depois de copiar de verdade: navegadores dentro de aplicativos
// recusam a área de transferência, e quem doa colaria no banco o que já estava lá.
// Sem conseguir copiar, a chave fica selecionada para copiar à mão.
function copyPix() {
    var chave = document.querySelector('.pix-key');
    var btn = document.querySelector('.copy-btn');
    function avisa(texto) {
        btn.textContent = texto;
        setTimeout(function() { btn.textContent = 'Copiar chave'; }, 2500);
    }
    function aMao() {
        window.getSelection().selectAllChildren(chave);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { /* segue para o aviso */ }
        avisa(ok ? 'Copiado!' : 'Copie a chave acima');
    }
    if (!navigator.clipboard) { aMao(); return; }
    navigator.clipboard.writeText(chave.textContent).then(function() { avisa('Copiado!'); }, aMao);
}
