const ABREV = "Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap".split(" ");
const B = LIVROS;
const separa = t => { const i = t.lastIndexOf(" "); return [t.slice(0, i), +t.slice(i + 1)] };
const day = d => leituraDoDia(d).map(t => { const [n, c] = separa(t); return { b: B.findIndex(l => l[0] == n), n, c } });
const label = d => { const g = []; for (const x of day(d)) { const l = g[g.length - 1]; if (l && l.b == x.b) l.z = x.c; else g.push({ b: x.b, n: x.n, a: x.c, z: x.c }) } return g.map(o => o.n + " " + o.a + (o.z > o.a ? "–" + o.z : "")).join("; ") };

const V = [["Gênesis 1:1", "No princípio criou Deus os céus e a terra."], 
["João 3:16", "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna."], 
["Salmos 23:1", "O Senhor é o meu pastor, nada me faltará."], 
["Salmos 119:105", "Lâmpada para os meus pés é tua palavra, e luz para o meu caminho."], 
["Filipenses 4:13", "Posso todas as coisas em Cristo que me fortalece."], 
["Provérbios 3:5", "Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento."], 
["Mateus 11:28", "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei."], 
["Salmos 46:1", "Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia."], 
["Salmos 37:5", "Entrega o teu caminho ao Senhor; confia nele, e ele o fará."], 
["João 14:6", "Eu sou o caminho, e a verdade, e a vida; ninguém vem ao Pai, senão por mim."], 
["1 Pedro 5:7", "Lançando sobre ele toda a vossa ansiedade, porque ele tem cuidado de vós."], 
["Mateus 6:33", "Mas buscai primeiro o reino de Deus, e a sua justiça, e todas estas coisas vos serão acrescentadas."]];

const $ = id => document.getElementById(id), START = new Date(2027, 0, 1);

const now = new Date(), raw = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - START) / 864e5);
const today = Math.max(0, Math.min(364, raw));
const dateOf = d => new Date(2027, 0, d + 1);
const idx = dt => Math.round((dt - START) / 864e5);
let sel = today, month = dateOf(today).getMonth(), done = new Set(), ready = true, x = 0;
try { done = new Set(JSON.parse(localStorage.getItem("scriptura2027") || "[]")) } catch (e) { }

function render() {
    $("date").textContent = (sel == today && raw < 0 ? "Começa em " : sel == today && raw == today ? "Hoje, " : "") + dateOf(sel).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    $("ref").textContent = label(sel);
    const m = $("mark"); m.disabled = !ready; m.className = done.has(sel) ? "done" : "";
    m.textContent = !ready ? "Carregando…" : done.has(sel) ? "✓ Lido (toque para desmarcar)" : "Marcar como lido";
    let late = 0; for (let d = 0; d < Math.min(raw, 365); d++)if (!done.has(d)) late++;
    let streak = 0, d = done.has(today) ? today : today - 1; while (done.has(d)) { streak++; d-- }
    $("stats").textContent = `${done.size} de 365 dias (${Math.floor(done.size / 3.65)}%). Sequência: ${streak}. Atrasados: ${late}.`;
    $("bar").style.width = done.size / 3.65 + "%";
    $("month").textContent = new Date(2027, month).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    const cal = $("cal"); cal.textContent = "";
    for (const w of "DSTQQSS") { const s = document.createElement("span"); s.className = "soft"; s.textContent = w; cal.append(s) }
    for (let i = 0; i < new Date(2027, month, 1).getDay(); i++)cal.append(document.createElement("span"));
    for (let n = 1; n <= new Date(2027, month + 1, 0).getDate(); n++) {
        const k = idx(new Date(2027, month, n)), b = document.createElement("button");
        b.textContent = n; b.className = [done.has(k) ? "done" : "", k == raw ? "today" : "", k == sel ? "sel" : ""].join(" ");
        b.setAttribute("aria-label", n + ": " + label(k) + (done.has(k) ? ", lido" : ""));
        b.onclick = () => { sel = k; render() }; cal.append(b);
    }
    const read = Array(66).fill(0); for (const k of done) for (const x of day(k)) read[x.b]++;
    $("at").textContent = ""; $("nt").textContent = "";
    B.forEach(([n, c], i) => { const e = document.createElement("i"); e.style.setProperty("--p", read[i] / c * 100 + "%"); e.title = `${n}: ${read[i]}/${c}`; e.setAttribute("aria-label", e.title); const t = document.createElement("span"); t.textContent = ABREV[i]; e.append(t); $(i < 39 ? "at" : "nt").append(e) });
}
$("mark").onclick = () => {
    done.has(sel) ? done.delete(sel) : done.add(sel);
    const list = [...done];
    try { localStorage.setItem("scriptura2027", JSON.stringify(list)) } catch (e) { }
    render();
};
$("prev").onclick = () => { month = (month + 11) % 12; render() };
$("next").onclick = () => { month = (month + 1) % 12; render() };
const VERSICULO_API = "https://scriptura-api.henriquejoao1431.workers.dev/versiculo";
const CHAVE_RECENTES = "scriptura_versiculos_arc2009_recentes";
const LIMITE_RECENTES = 12;

function versiculoLocalAleatorio() {
    const v = V[Math.floor(Math.random() * V.length)];
    return { texto: v[1], referencia: v[0], traducao: "Seleção local" };
}

function mostrarVersiculo(v) {
    $("verse").textContent = v.texto;
    $("vref").textContent = v.referencia;
    $("vtranslation").textContent = v.traducao || "Almeida Revista e Corrigida · ARC 2009";
}

async function carregarVersiculoDoDia() {
    const dataLocal = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
    // Chave nova para não reutilizar versículos antigos da edição ARC 1911.
    const chaveDoDia = "scriptura_versiculo_arc2009_" + dataLocal;

    try {
        const salvo = localStorage.getItem(chaveDoDia);
        if (salvo) { mostrarVersiculo(JSON.parse(salvo)); return; }
    } catch (e) { /* armazenamento indisponível */ }

    $("verse").textContent = "Buscando uma passagem nas Escrituras…";
    $("vref").textContent = "Almeida Revista e Corrigida (ARC)";

    try {
        let escolhido = null;
        let recentes = [];
        try { recentes = JSON.parse(localStorage.getItem(CHAVE_RECENTES) || "[]"); } catch (e) { }

        // Rejeita referências recentes para reduzir repetições entre os dias.
        for (let tentativa = 0; tentativa < 5; tentativa++) {
            const resposta = await fetch(VERSICULO_API, { cache: "no-store" });
            if (!resposta.ok) throw new Error("O Worker respondeu com status " + resposta.status);

            const dados = await resposta.json();
            if (!dados.success || !dados.text || !dados.reference) {
                throw new Error(dados.error || "Resposta inesperada do Worker.");
            }

            escolhido = {
                texto: dados.text.trim(),
                referencia: dados.reference,
                traducao: dados.translation || "Almeida Revista e Corrigida (ARC)"
            };

            if (!recentes.includes(escolhido.referencia) || tentativa === 4) break;
        }

        localStorage.setItem(chaveDoDia, JSON.stringify(escolhido));
        recentes = [escolhido.referencia, ...recentes.filter(r => r !== escolhido.referencia)].slice(0, LIMITE_RECENTES);
        localStorage.setItem(CHAVE_RECENTES, JSON.stringify(recentes));
        mostrarVersiculo(escolhido);
    } catch (erro) {
        console.warn("Não foi possível obter o versículo do dia:", erro);

        let reserva = null;
        try {
            const chaves = Object.keys(localStorage)
                .filter(k => k.startsWith("scriptura_versiculo_arc2009_"))
                .sort()
                .reverse();
            if (chaves.length) reserva = JSON.parse(localStorage.getItem(chaves[0]));
        } catch (e) { }

        if (reserva) {
            mostrarVersiculo(reserva);
            $("vtranslation").textContent += " · DISPONÍVEL OFFLINE";
        } else {
            $("verse").textContent = "Não foi possível carregar o versículo. Verifique sua conexão e tente novamente.";
            $("vref").textContent = "";
            $("vtranslation").textContent = "ALMEIDA REVISTA E CORRIGIDA · ARC 2009";
        }
    }
}

carregarVersiculoDoDia();
render();
const tabs = [...document.querySelectorAll(".tabs button")];
tabs.forEach(b => b.onclick = () => { tabs.forEach(x => x.removeAttribute("aria-current")); b.setAttribute("aria-current", "page"); document.querySelectorAll(".tab").forEach(t => t.hidden = t.dataset.t != b.textContent); scrollTo(0, 0) });


$("exportar").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify([...done])], { type: "application/json" }));
    a.download = "scriptura-backup.json"; a.click();
};
$("importar").onchange = async e => {
    try {
        const lista = JSON.parse(await e.target.files[0].text());
        if (!Array.isArray(lista) || !lista.every(n => Number.isInteger(n) && n >= 0 && n < 365)) throw 0;
        done = new Set(lista); localStorage.setItem("scriptura2027", JSON.stringify(lista)); render();
    } catch (err) { alert("Arquivo de backup inválido.") }
};
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");