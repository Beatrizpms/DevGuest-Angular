(() => {
    const PERFIL_KEY = "devquest_angular_perfil_v1";
    const ATV1_KEY = "devquest_angular_atv1_estado";
    const ATV2_KEY = "devquest_angular_atividade2_progresso_v1";
    const ATV3_KEY = "devquest_angular_atividade3_progresso_v1";
    const ATIVIDADES = [
        {
            nome: "Atividade 1 — Fundamentos do Angular",
            total: 8,
            href: "atividade1.html",
            contar: () => contarAtividade1(ATV1_KEY, 8),
        },
        {
            nome: "Atividade 2 — Comunicação, Formulários, Services e Pipes",
            total: 8,
            href: "atividade2.html",
            contar: () => contarAtividadePadrao(ATV2_KEY, 8),
        },
        {
            nome: "Atividade 3 — Rotas, Guards, Ciclo de Vida e Desempenho",
            total: 8,
            href: "atividade3.html",
            contar: () => contarAtividadePadrao(ATV3_KEY, 8),
        },
    ];
    function lerJSON(chave) {
        try {
            const bruto = localStorage.getItem(chave);
            return bruto ? JSON.parse(bruto) : null;
        } catch {
            return null;
        }
    }
    function salvarJSON(chave, valor) {
        try {
            localStorage.setItem(chave, JSON.stringify(valor));
        } catch {
        }
    }
    function contarAtividade1(chave, total) {
        const dados = lerJSON(chave);
        if (!dados) return 0;

        if (Array.isArray(dados.concluidas)) {
            return Math.min(total, dados.concluidas.length);
        }
        const okEscrita = Object.values(dados.escrita || {}).filter((i) => i?.correta).length;
        const okMultipla = Object.values(dados.multipla || {}).filter((i) => i?.correta === true).length;
        return Math.min(total, okEscrita + okMultipla);
    }
    function contarAtividadePadrao(chave, total) {
        const dados = lerJSON(chave);
        if (!dados) return 0;

        if (Array.isArray(dados.concluidas)) {
            return Math.min(total, dados.concluidas.length);
        }
        const okEscrita = Object.values(dados.escrita || {}).filter((i) => i?.correta).length;
        const okMultipla = Object.values(dados.multipla || {}).filter((i) => i?.correta === true).length;
        return Math.min(total, okEscrita + okMultipla);
    }
    function obterIniciais(nome) {
        const partes = (nome || "").trim().split(/\s+/).filter(Boolean);
        if (partes.length === 0) return "?";
        return partes
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() || "")
            .join("") || "?";
    }
    function renderizarPerfil() {
        const perfil = lerJSON(PERFIL_KEY) || {
            nome: "Seu nome",
            titulo: "Explorador(a) de Angular",
            frase: "Aprendendo um desafio de cada vez.",
        };
        const avatarEl = document.getElementById("avatarPerfil");
        const nomeEl = document.getElementById("perfilNome");
        const tituloSpanEl = document.querySelector("#perfilTitulo span");
        const fraseEl = document.getElementById("perfilFrase");
        if (avatarEl) avatarEl.textContent = obterIniciais(perfil.nome);
        if (nomeEl) nomeEl.textContent = perfil.nome;
        if (tituloSpanEl) tituloSpanEl.textContent = perfil.titulo || "Explorador(a) de Angular";
        if (fraseEl) fraseEl.textContent = perfil.frase || "Aprendendo um desafio de cada vez.";
        const campoNome = document.getElementById("campoNome");
        const campoTitulo = document.getElementById("campoTitulo");
        const campoFrase = document.getElementById("campoFrase");
        if (campoNome) campoNome.value = perfil.nome === "Seu nome" ? "" : perfil.nome;
        if (campoTitulo) campoTitulo.value = perfil.titulo || "";
        if (campoFrase) campoFrase.value = perfil.frase || "";
    }
    function renderizarProgresso() {
        const listaEl = document.getElementById("listaAtividadesProgresso");
        const textoEl = document.getElementById("progressoTexto");
        const barraEl = document.getElementById("barraGeral");
        let totalGeral = 0;
        let concluidosGeral = 0;
        if (listaEl) {
            listaEl.innerHTML = "";
        }
        ATIVIDADES.forEach((atv) => {
            const feitos = atv.contar();
            const pct = atv.total > 0 ? Math.round((feitos / atv.total) * 100) : 0;
            totalGeral += atv.total;
            concluidosGeral += feitos;
            if (listaEl) {
                const li = document.createElement("li");
                li.className = "mb-2";
                li.innerHTML = `
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 small mb-1">
            <a href="${atv.href}" class="fw-semibold text-decoration-none">${atv.nome}</a>
            <span>${feitos} de ${atv.total} (${pct}%)</span>
          </div>
          <div class="progress" style="height: 8px;">
            <div class="progress-bar mp-barra-laranja" style="width: ${pct}%"></div>
          </div>
        `;
                listaEl.appendChild(li);
            }
        });
        const percentualGeral =
            totalGeral > 0 ? Math.round((concluidosGeral / totalGeral) * 100) : 0;
        if (textoEl) {
            textoEl.textContent = `${concluidosGeral} de ${totalGeral} desafios concluídos`;
        }
        if (barraEl) {
            barraEl.style.width = `${percentualGeral}%`;
            barraEl.textContent = `${percentualGeral}%`;
            barraEl.parentElement?.setAttribute("aria-valuenow", String(percentualGeral));
        }
    }
    function configurarFormularioPerfil() {
        const form = document.getElementById("formPerfil");
        if (!form) return;
        const campoNome = document.getElementById("campoNome");
        const campoTitulo = document.getElementById("campoTitulo");
        const campoFrase = document.getElementById("campoFrase");
        campoNome?.addEventListener("input", () => {
            campoNome.classList.remove("is-invalid");
        });
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const nome = (campoNome?.value || "").trim();
            if (nome.length < 2) {
                campoNome?.classList.add("is-invalid");
                campoNome?.focus();
                return;
            }
            campoNome?.classList.remove("is-invalid");
            const novoPerfil = {
                nome,
                titulo: (campoTitulo?.value || "").trim() || "Explorador(a) de Angular",
                frase: (campoFrase?.value || "").trim() || "Aprendendo um desafio de cada vez.",
            };
            salvarJSON(PERFIL_KEY, novoPerfil);
            renderizarPerfil();
            const modalEl = document.getElementById("modalPerfil");
            if (modalEl && window.bootstrap) {
                const instancia = window.bootstrap.Modal.getInstance(modalEl);
                instancia?.hide();
            }
        });
    }
    document.addEventListener("DOMContentLoaded", () => {
        renderizarPerfil();
        renderizarProgresso();
        configurarFormularioPerfil();
    });
    window.addEventListener("storage", () => {
        renderizarPerfil();
        renderizarProgresso();
    });
    window.addEventListener("pageshow", () => {
        renderizarPerfil();
        renderizarProgresso();
    });
})();