(() => {
    const STORAGE_KEY = 'devquest_angular_atividade2_progresso_v1';
    const respostasEscrita = {
        '1.1': {
            validar: (texto) => {
                const limpo = (texto || '')
                    .replace(/["“”]/g, "'")
                    .replace(/\s+/g, ' ')
                    .trim()
                    .toLowerCase();
                return (
                    limpo.includes('titulo') &&
                    limpo.includes('=') &&
                    limpo.includes('input') &&
                    limpo.includes('(') &&
                    limpo.includes(')')
                );
            },
            mensagemCorreta: 'Muito bem! Você declarou a entrada reativa titulo com input().',
            mensagemErro: 'Confira a sintaxe: declare titulo recebendo input(...) com o tipo ou valor inicial.'
        },
        '2.1': {
            validar: (texto) => {
                const normalizado = normalizarCodigo(texto);
                return normalizado === 'validators.required' || normalizado.endsWith('validators.required');
            },
            mensagemCorreta: 'Correto! Validators.required exige o preenchimento do campo.',
            mensagemErro: 'Quase lá! Confira a escrita de Validators.required.'
        },
        '3.1': {
            validar: (texto) => {
                const normalizado = normalizarCodigo(texto);
                return normalizado.includes('inject(') && normalizado.includes('authservice');
            },
            mensagemCorreta: 'Boa! Você injetou AuthService usando inject().',
            mensagemErro: 'Revise a chamada: utilize inject(AuthService) para obter a instância do serviço.'
        },
        '4.1': {
            validar: (texto) => {
                const normalizado = normalizarCodigo(texto);
                return (
                    normalizado.includes('curso') &&
                    normalizado.includes('|') &&
                    normalizado.includes('uppercase')
                );
            },
            mensagemCorreta: 'Perfeito! O pipe uppercase formata curso em letras maiúsculas no template.',
            mensagemErro: 'Confira a expressão: use curso | uppercase dentro de {{ ... }}.'
        }
    };
    const gabaritoMultipla = {
        '1.2': {
            correta: 'B',
            mensagemCorreta: 'Correto! output() permite que o componente filho emita eventos para o componente pai.',
            mensagemErro: 'Não é essa. Para emitir eventos do filho para o pai, o recurso indicado é output().'
        },
        '2.2': {
            correta: 'A',
            mensagemCorreta: 'Isso mesmo! Checar invalid junto com touched ou dirty evita mostrar erros antes da interação.',
            mensagemErro: 'Tente novamente: procure a condição que combina campo inválido com interação (touched ou dirty).'
        },
        '3.2': {
            correta: 'A',
            mensagemCorreta: 'Exato! providedIn: "root" registra o service na aplicação e apoia o tree-shaking.',
            mensagemErro: 'Quase! providedIn: "root" define o escopo e disponibilidade do service na aplicação.'
        },
        '4.2': {
            correta: 'A',
            mensagemCorreta: 'Acertou! O pipe async resolve Observable ou Promise no template e gerencia a assinatura.',
            mensagemErro: 'Não exatamente. Para lidar com Observable ou Promise no template, o pipe correto é o async.'
        }
    };
    const estadoInicial = () => ({
        escrita: {},
        multipla: {},
        etapaDesbloqueada: 1
    });
    let estado = carregarEstado();
    function normalizarCodigo(valor) {
        return (valor || '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, ' ');
    }
    function carregarEstado() {
        try {
            const salvo = localStorage.getItem(STORAGE_KEY);
            if (!salvo) return estadoInicial();
            const parsed = JSON.parse(salvo);
            return {
                escrita: parsed.escrita || {},
                multipla: parsed.multipla || {},
                etapaDesbloqueada: Number(parsed.etapaDesbloqueada) || 1
            };
        } catch {
            return estadoInicial();
        }
    }
    function salvarEstado() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
        } catch {
        }
    }
    function definirFeedback(idElemento, mensagem, tipo) {
        const el = document.getElementById(idElemento);
        if (!el) return;
        el.textContent = mensagem;
        el.classList.remove('text-success', 'text-danger');
        if (tipo === 'sucesso') el.classList.add('text-success');
        if (tipo === 'erro') el.classList.add('text-danger');
    }
    function etapaConcluida(numeroEtapa) {
        const qEscrita = `${numeroEtapa}.1`;
        const qMultipla = `${numeroEtapa}.2`;
        return Boolean(estado.escrita[qEscrita]?.correta) && estado.multipla[qMultipla]?.correta === true;
    }
    function atualizarEtapasNaTela() {
        let maiorEtapaValida = 1;
        for (let etapa = 1; etapa <= 4; etapa++) {
            if (etapaConcluida(etapa)) {
                maiorEtapaValida = Math.min(4, etapa + 1);
            } else {
                break;
            }
        }
        if (maiorEtapaValida > estado.etapaDesbloqueada) {
            estado.etapaDesbloqueada = maiorEtapaValida;
            salvarEstado();
        }
        document.querySelectorAll('section[data-etapa]').forEach((secao) => {
            const numero = Number(secao.getAttribute('data-etapa'));
            secao.classList.toggle('d-none', numero > estado.etapaDesbloqueada);
        });
        const todasConcluidas = [1, 2, 3, 4].every((num) => etapaConcluida(num));
        let resumoEl = document.getElementById('resumoAtividade2');
        if (todasConcluidas && !resumoEl) {
            const containerPrincipal = document.querySelector('main .col-12');
            const botaoReiniciarContainer = document.getElementById('reiniciarAtividade2')?.parentElement;
            if (containerPrincipal && botaoReiniciarContainer) {
                resumoEl = document.createElement('section');
                resumoEl.id = 'resumoAtividade2';
                resumoEl.className = 'card card_atv1 mb-4';
                resumoEl.innerHTML = `
          <div class="card-body p-4">
            <h2 class="h4 fw-bold mb-2">
              <i class="bi bi-check-circle-fill text-success me-2"></i>Atividade 2 concluída!
            </h2>
            <p class="mb-0">
              Você concluiu todas as etapas de Comunicação, Formulários, Services e Pipes.
            </p>
          </div>
        `;
                containerPrincipal.insertBefore(resumoEl, botaoReiniciarContainer);
            }
        } else if (!todasConcluidas && resumoEl) {
            resumoEl.remove();
        }
    }
    function verificarEscrita(codigoAtividade) {
        const config = respostasEscrita[codigoAtividade];
        const input = document.getElementById(`resposta${codigoAtividade.replace('.', '_')}`);
        const feedbackId = `feedback${codigoAtividade.replace('.', '_')}`;
        if (!config || !input) return;
        const texto = input.value;
        if (!texto.trim()) {
            definirFeedback(feedbackId, 'Digite uma resposta antes de verificar.', 'erro');
            return;
        }
        const acertou = config.validar(texto);
        estado.escrita[codigoAtividade] = { valor: texto, correta: acertou };
        salvarEstado();
        definirFeedback(
            feedbackId,
            acertou ? config.mensagemCorreta : config.mensagemErro,
            acertou ? 'sucesso' : 'erro'
        );
        if (acertou) {
            atualizarEtapasNaTela();
        }
    }
    function selecionarMultipla(codigoAtividade, opcaoEscolhida) {
        const config = gabaritoMultipla[codigoAtividade];
        if (!config) return;
        const acertou = opcaoEscolhida === config.correta;
        estado.multipla[codigoAtividade] = { opcao: opcaoEscolhida, correta: acertou };
        salvarEstado();
        aplicarVisualMultipla(codigoAtividade, opcaoEscolhida, acertou);
        definirFeedback(
            `feedback${codigoAtividade.replace('.', '_')}`,
            acertou ? config.mensagemCorreta : config.mensagemErro,
            acertou ? 'sucesso' : 'erro'
        );
        atualizarEtapasNaTela();
    }
    function aplicarVisualMultipla(codigoAtividade, opcaoEscolhida, acertou) {
        const botoes = document.querySelectorAll(`button.btnalt[data-atividade="${codigoAtividade}"]`);
        botoes.forEach((btn) => {
            btn.classList.remove('active', 'btn-success', 'btn-danger', 'text-white');
            if (btn.getAttribute('data-opcao') === opcaoEscolhida) {
                btn.classList.add('active', acertou ? 'btn-success' : 'btn-danger', 'text-white');
            }
        });
    }
    function restaurarEstadoNaTela() {
        Object.entries(estado.escrita).forEach(([codigo, dados]) => {
            const input = document.getElementById(`resposta${codigo.replace('.', '_')}`);
            if (input && typeof dados.valor === 'string') {
                input.value = dados.valor;
            }
            if (typeof dados.correta === 'boolean') {
                const config = respostasEscrita[codigo];
                definirFeedback(
                    `feedback${codigo.replace('.', '_')}`,
                    dados.correta ? config?.mensagemCorreta : config?.mensagemErro,
                    dados.correta ? 'sucesso' : 'erro'
                );
            }
        });
        Object.entries(estado.multipla).forEach(([codigo, dados]) => {
            if (dados?.opcao) {
                aplicarVisualMultipla(codigo, dados.opcao, Boolean(dados.correta));
                const config = gabaritoMultipla[codigo];
                definirFeedback(
                    `feedback${codigo.replace('.', '_')}`,
                    dados.correta ? config?.mensagemCorreta : config?.mensagemErro,
                    dados.correta ? 'sucesso' : 'erro'
                );
            }
        });
        atualizarEtapasNaTela();
    }
    function reiniciarAtividade() {
        estado = estadoInicial();
        salvarEstado();
        document.querySelectorAll('textarea[id^="resposta"], input[id^="resposta"]').forEach((campo) => {
            campo.value = '';
        });
        document.querySelectorAll('[id^="feedback"]').forEach((fb) => {
            fb.textContent = '';
            fb.classList.remove('text-success', 'text-danger');
        });
        document.querySelectorAll('button.btnalt').forEach((btn) => {
            btn.classList.remove('active', 'btn-success', 'btn-danger', 'text-white');
        });
        atualizarEtapasNaTela();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    document.addEventListener('click', (event) => {
        const btnVerificar = event.target.closest('button[data-verificar]');
        if (btnVerificar) {
            verificarEscrita(btnVerificar.getAttribute('data-verificar'));
            return;
        }
        const btnAlternativa = event.target.closest('button.btnalt[data-atividade][data-opcao]');
        if (btnAlternativa) {
            selecionarMultipla(
                btnAlternativa.getAttribute('data-atividade'),
                btnAlternativa.getAttribute('data-opcao')
            );
            return;
        }
        const btnReiniciar = event.target.closest('#reiniciarAtividade2');
        if (btnReiniciar) {
            reiniciarAtividade();
        }
    });
    document.addEventListener('DOMContentLoaded', restaurarEstadoNaTela);
})();