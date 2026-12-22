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
document.querySelector('.copy-btn').addEventListener('click', copyPix);
