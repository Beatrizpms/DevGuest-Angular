document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "devquest_angular_atv1_estado";
  const etapas = Array.from(document.querySelectorAll("section[data-etapa]"));
  const barraProgresso = document.getElementById("barraProgresso");
  const textoProgresso = document.getElementById("textoProgresso");
  const progressContainer = barraProgresso?.closest('[role="progressbar"]');
  const btnReiniciar = document.getElementById("reiniciarAtividade");
  const questoes = {
    compQ1: { etapaIndex: 0, concluida: false },
    compQ2: { etapaIndex: 0, concluida: false },
    bindQ1: { etapaIndex: 1, concluida: false },
    bindQ2: { etapaIndex: 1, concluida: false },
    fluxoQ1: { etapaIndex: 2, concluida: false },
    fluxoQ2: { etapaIndex: 2, concluida: false },
    signalQ1: { etapaIndex: 3, concluida: false },
    signalQ2: { etapaIndex: 3, concluida: false },
  };
  function normalizarCodigo(texto) {
    return (texto || "")
      .replace(/["“”]/g, "'")
      .replace(/;\s*$/, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }
  function definirFeedback(elemento, tipo, mensagem) {
    if (!elemento) return;
    const classeAlerta =
      tipo === "sucesso" ? "alert alert-success py-2 mb-0" : "alert alert-danger py-2 mb-0";
    elemento.innerHTML = `<div class="${classeAlerta}" role="alert">${mensagem}</div>`;
  }
  function limparFeedback(elemento) {
    if (elemento) elemento.innerHTML = "";
  }
  function salvarEstado() {
    const concluidas = Object.keys(questoes).filter((chave) => questoes[chave].concluida);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ concluidas }));
  }
  function etapaCompleta(etapaIndex) {
    return Object.values(questoes)
      .filter((q) => q.etapaIndex === etapaIndex)
      .every((q) => q.concluida);
  }
  function calcularEtapaDesbloqueada() {
    let maxima = 0;
    for (let i = 0; i < etapas.length - 1; i++) {
      if (etapaCompleta(i)) {
        maxima = i + 1;
      } else {
        break;
      }
    }
    return maxima;
  }
  function atualizarVisibilidadeEtapas(rolarParaNova = false) {
    const etapaMaxima = calcularEtapaDesbloqueada();
    let ultimaRevelada = null;
    etapas.forEach((secao, indice) => {
      const deveExibir = indice <= etapaMaxima;
      const jaEstavaVisivel = !secao.classList.contains("d-none");
      secao.classList.toggle("d-none", !deveExibir);
      if (deveExibir && !jaEstavaVisivel) {
        ultimaRevelada = secao;
      }
    });
    if (rolarParaNova && ultimaRevelada) {
      ultimaRevelada.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  function atualizarProgresso() {
    const totalEtapas = etapas.length || 1;
    let etapasConcluidas = 0;
    for (let i = 0; i < totalEtapas; i++) {
      if (etapaCompleta(i)) {
        etapasConcluidas++;
      }
    }
    const percentual = Math.round((etapasConcluidas / totalEtapas) * 100);
    if (barraProgresso) {
      barraProgresso.style.width = `${percentual}%`;
      barraProgresso.textContent = `${percentual}%`;
    }
    if (textoProgresso) {
      textoProgresso.textContent = `${percentual}%`;
    }
    if (progressContainer) {
      progressContainer.setAttribute("aria-valuenow", String(percentual));
    }
  }
  function marcarQuestaoConcluida(chave, feedbackEl, mensagemSucesso) {
    questoes[chave].concluida = true;
    definirFeedback(feedbackEl, "sucesso", mensagemSucesso);
    salvarEstado();
    atualizarProgresso();
    atualizarVisibilidadeEtapas(true);
  }
  function configurarMultiplaEscolha(seletorBotoes, resultadoEl, chaveQuestao, msgAcerto, msgErro) {
    const botoes = document.querySelectorAll(seletorBotoes);
    botoes.forEach((botao) => {
      botao.addEventListener("click", () => {
        const correta = botao.dataset.resposta === "correta";
        if (correta) {
          botoes.forEach((b) => {
            b.classList.remove("active");
            if (b === botao) b.classList.add("active");
          });
          marcarQuestaoConcluida(chaveQuestao, resultadoEl, msgAcerto);
        } else {
          definirFeedback(resultadoEl, "erro", msgErro);
        }
      });
    });
  }
  const inputCompQ1 = document.getElementById("respostaComponenteQ1");
  const btnVerCompQ1 = document.getElementById("verificarComponenteQ1");
  const btnLimparCompQ1 = document.getElementById("limparComponenteQ1");
  const resCompQ1 = document.getElementById("resultadoComponenteQ1");
  btnVerCompQ1?.addEventListener("click", () => {
    const valor = normalizarCodigo(inputCompQ1?.value);
    const aceitos = [
      "selector: 'app-card'",
      "selector:'app-card'",
      "@component({ selector: 'app-card' })",
    ];
    if (aceitos.some((item) => valor.includes(item))) {
      marcarQuestaoConcluida(
        "compQ1",
        resCompQ1,
        "Correto! O selector 'app-card' define a tag do componente."
      );
    } else {
      definirFeedback(
        resCompQ1,
        "erro",
        "Quase lá! Verifique se escreveu <code>selector: 'app-card'</code>."
      );
    }
  });
  btnLimparCompQ1?.addEventListener("click", () => {
    if (inputCompQ1) inputCompQ1.value = "";
    limparFeedback(resCompQ1);
  });
  configurarMultiplaEscolha(
    ".alternativa-comp-q2",
    document.getElementById("resultadoComponenteQ2"),
    "compQ2",
    "Correto! A propriedade <code>templateUrl</code> aponta para um arquivo HTML externo.",
    "Não é essa. Revise como o componente aponta para um arquivo HTML externo."
  );
  configurarMultiplaEscolha(
    ".alternativa-bind-q1",
    document.getElementById("resultadoBindingQ1"),
    "bindQ1",
    "Correto! Chaves duplas <code>{{ usuario }}</code> exibem o valor no template.",
    "Tente novamente! Qual sintaxe faz interpolação de texto no HTML?"
  );
  const inputBindQ2 = document.getElementById("respostaBindingQ2");
  const btnVerBindQ2 = document.getElementById("verificarBindingQ2");
  const resBindQ2 = document.getElementById("resultadoBindingQ2");
  btnVerBindQ2?.addEventListener("click", () => {
    const valor = normalizarCodigo(inputBindQ2?.value);
    if (valor === "[disabled]='desativado'" || valor === "disabled") {
      marcarQuestaoConcluida(
        "bindQ2",
        resBindQ2,
        "Correto! <code>[disabled]=\"desativado\"</code> vincula a propriedade ao estado do componente."
      );
    } else {
      definirFeedback(
        resBindQ2,
        "erro",
        "Verifique a sintaxe: use <code>[disabled]=\"desativado\"</code>."
      );
    }
  });
  configurarMultiplaEscolha(
    ".alternativa-fluxo-q1",
    document.getElementById("resultadoFluxoQ1"),
    "fluxoQ1",
    "Correto! O bloco <code>@if</code> renderiza o conteúdo quando a condição é verdadeira.",
    "Não é esse bloco. Veja qual estrutura avalia uma condição booleana."
  );
  const inputFluxoQ2 = document.getElementById("respostaFluxoQ2");
  const btnVerFluxoQ2 = document.getElementById("verificarFluxoQ2");
  const resFluxoQ2 = document.getElementById("resultadoFluxoQ2");
  btnVerFluxoQ2?.addEventListener("click", () => {
    const valor = normalizarCodigo(inputFluxoQ2?.value);
    const temLoop = valor.includes("@for") && valor.includes("tarefa of tarefas");
    const temTrack = valor.includes("track tarefa.id");

    if (temLoop && temTrack) {
      marcarQuestaoConcluida(
        "fluxoQ2",
        resFluxoQ2,
        "Correto! <code>@for (tarefa of tarefas; track tarefa.id)</code> percorre a lista com rastreamento."
      );
    } else {
      definirFeedback(
        resFluxoQ2,
        "erro",
        "Confira o formato: <code>@for (tarefa of tarefas; track tarefa.id)</code>."
      );
    }
  });
  const inputSignalQ1 = document.getElementById("respostaSignalQ1");
  const btnVerSignalQ1 = document.getElementById("verificarSignalQ1");
  const resSignalQ1 = document.getElementById("resultadoSignalQ1");
  btnVerSignalQ1?.addEventListener("click", () => {
    const valor = normalizarCodigo(inputSignalQ1?.value);
    if (valor.includes("contador") && valor.includes("signal(0)")) {
      marcarQuestaoConcluida(
        "signalQ1",
        resSignalQ1,
        "Correto! <code>signal(0)</code> cria um signal inicializado com 0."
      );
    } else {
      definirFeedback(
        resSignalQ1,
        "erro",
        "Verifique a declaração: algo como <code>const contador = signal(0);</code>."
      );
    }
  });
  configurarMultiplaEscolha(
    ".alternativa-signal-q2",
    document.getElementById("resultadoSignalQ2"),
    "signalQ2",
    "Correto! <code>.set(novoValor)</code> define um novo valor diretamente no signal.",
    "Quase lá! Qual método substitui o valor de um signal por um novo valor?"
  );
  btnReiniciar?.addEventListener("click", () => {
    Object.keys(questoes).forEach((chave) => {
      questoes[chave].concluida = false;
    });
    localStorage.removeItem(STORAGE_KEY);
    document.querySelectorAll("textarea, input").forEach((campo) => {
      campo.value = "";
    });
    document.querySelectorAll('[id^="resultado"]').forEach((res) => {
      res.innerHTML = "";
    });
    document.querySelectorAll(".btn.active").forEach((btn) => {
      btn.classList.remove("active");
    });
    atualizarProgresso();
    atualizarVisibilidadeEtapas(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  try {
    const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (salvo && Array.isArray(salvo.concluidas)) {
      salvo.concluidas.forEach((chave) => {
        if (questoes[chave]) questoes[chave].concluida = true;
      });
    }
  } catch (_) {
  }
  etapas.forEach((secao, indice) => {
    if (indice > 0) secao.classList.add("d-none");
  });
  atualizarProgresso();
  atualizarVisibilidadeEtapas(false);
});