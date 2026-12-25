document.addEventListener("DOMContentLoaded", () => {
    const WORKER_URL = "https://api-key-aprs-pu5oef.lucafchala.workers.dev/";

    // Sem limite, uma resposta que não chega deixava "Conectando..." para sempre.
    // O `?.` é pelo iOS 15, que não tem AbortSignal.timeout: sem ele o script parava aqui, na mesma frase.
    fetch(WORKER_URL, { signal: AbortSignal.timeout?.(15000) })
        .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
        .then(data => {
            if (data.result === "ok" && data.found > 0) {
                renderAPRSData(data.entries[0]);
            } else {
                document.getElementById("aprs-loading").innerText =
                    "Nenhum dado encontrado para PU5OEF no momento.";
            }
        })
        .catch(err => {
            console.error("Erro APRS:", err);
            document.getElementById("aprs-loading").innerText =
                "Não deu para buscar a posição agora. Recarregue a página ou veja o histórico no aprs.fi, no link abaixo.";
        });
});

// O sinal pode ter dias: "4440 min atrás" não dizia nada a ninguém.
function haQuanto(min) {
    if (min < 1)    return "agora";
    if (min < 60)   return `há ${min} min`;
    const h = Math.round(min / 60);
    if (h < 48)     return `há ${h} h`;
    return `há ${Math.round(min / 1440)} dias`;
}

function renderAPRSData(entry) {
    document.getElementById("aprs-loading").style.display = "none";
    document.getElementById("aprs-data").style.display   = "grid";
    document.getElementById("aprs-led").classList.add("active");

    const ts    = new Date(entry.lasttime * 1000);
    const tsStr = ts.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

    const lat = parseFloat(entry.lat);
    const lng = parseFloat(entry.lng);
    // APRS data comes from over-the-air packets — coerce before HTML interpolation
    const speed = entry.speed != null && !isNaN(Number(entry.speed)) ? Number(entry.speed) : null;

    // "há 5 min" numa página aberta desde ontem seria mentira: a conta é refeita
    // a cada minuto e quando a aba volta à tela.
    const mostraHora = () => {
        const diff = Math.round((Date.now() / 1000 - entry.lasttime) / 60);
        document.getElementById("aprs-time").innerText = `${haQuanto(diff)} (${tsStr})`;
    };
    mostraHora();
    setInterval(mostraHora, 60000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) mostraHora(); });
    document.getElementById("aprs-coords").innerText =
        `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    document.getElementById("aprs-speed").innerText =
        speed != null ? `${speed} km/h` : "parado";
    document.getElementById("aprs-alt").innerText =
        entry.altitude != null ? `${Math.round(entry.altitude)} m` : "—";
    document.getElementById("aprs-path").innerText =
        entry.path    || "Direto";
    document.getElementById("aprs-comment").innerText =
        entry.comment || "Sem comentário";

    // ── Mapa Leaflet ──
    // Sem o Leaflet (unpkg fora do ar ou bloqueado), ficam os dados, sem um quadro vazio.
    if (typeof L === "undefined") return;
    const mapEl = document.getElementById("aprs-map");
    mapEl.style.display = "block";

    const map = L.map("aprs-map", {
        center: [lat, lng],
        zoom: 13,
        zoomControl: true,
        scrollWheelZoom: false, // a roda do mouse rola a página; o zoom fica no + e no −
        attributionControl: true
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
        maxZoom: 19
    }).addTo(map);

    const icon = L.divIcon({
        className: "",
        html: `<div style="
            width:14px; height:14px;
            background:#7dff9c;
            border:2px solid #0a0d0b;
            border-radius:50%;
            box-shadow:0 0 12px #7dff9c;
        "></div>`,
        iconSize:    [14, 14],
        iconAnchor:  [7, 7],
        popupAnchor: [0, -10]
    });

    // `title` dá nome ao marcador: o Leaflet faz dele um botão, e o ponto é um
    // <div> sem texto, que o leitor de tela anunciava só como "botão".
    L.marker([lat, lng], { icon, title: "PU5OEF-1: última posição" })
        .addTo(map)
        .bindPopup(`
            <strong style="color:#7dff9c;font-size:13px;">PU5OEF-1</strong><br>
            ${lat.toFixed(5)}, ${lng.toFixed(5)}<br>
            Velocidade: ${speed != null ? speed + " km/h" : "parado"}<br>
            Altitude: ${entry.altitude != null ? Math.round(entry.altitude) + " m" : "—"}<br>
            ${tsStr}<br><br>
            <a href="https://aprs.fi/info/a/PU5OEF-1" target="_blank">Ver no aprs.fi ↗</a>
        `)
        .openPopup();
}
