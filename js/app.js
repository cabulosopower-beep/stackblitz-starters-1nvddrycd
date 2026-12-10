/* ==========================================================
   NAVEGAÇÃO E INICIALIZAÇÃO DO APP
========================================================== */

const TELAS_SUB = [
    "telaDetalheMeta",
    "telaCategorias",
    "telaFormasPagamento",
    "telaAjuda"
];

const MAPA_VOLTAR_SUBTELAS = {
    telaDetalheMeta: "telaMetas",
    telaCategorias: "telaConfiguracoes",
    telaFormasPagamento: "telaConfiguracoes",
    telaAjuda: "telaConfiguracoes"
};

let telaAtualId = "telaInicio";
let nivelAtual = 0;

function atualizarBotaoTopoEsquerdo(id) {
    const btn = document.getElementById("btnTopoEsquerdo");
    if (!btn) return;

    if (id === "telaInicio") {
        btn.style.display = "inline-flex";
        btn.innerText = "?";
        btn.title = "Como usar o app";
        btn.setAttribute("aria-label", "Como usar o app");
        btn.onclick = () => mostrarTela("telaAjuda");
    } else if (TELAS_SUB.includes(id)) {
        btn.style.display = "inline-flex";
        btn.innerHTML = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`;
        btn.title = "Voltar";
        btn.setAttribute("aria-label", "Voltar");
        btn.onclick = () => {
            if (nivelAtual > 0) {
                history.back();
            } else {
                mostrarTela(MAPA_VOLTAR_SUBTELAS[id] || "telaInicio");
            }
        };
    } else {
        btn.style.display = "none";
        btn.onclick = null;
    }
}

function mostrarTela(id, botao = null) {
    if (id === "telaInicio") {
        if (nivelAtual > 0) {
            history.go(-nivelAtual);
            return;
        }
        exibirTela("telaInicio", botao);
        return;
    }

    if (TELAS_SUB.includes(id)) {
        const novoNivel = nivelAtual + 1;
        history.pushState({ tela: id, nivel: novoNivel, anterior: telaAtualId }, "");
        nivelAtual = novoNivel;
    } else if (nivelAtual === 0) {
        history.pushState({ tela: id, nivel: 1, anterior: "telaInicio" }, "");
        nivelAtual = 1;
    } else {
        history.replaceState({ tela: id, nivel: nivelAtual, anterior: "telaInicio" }, "");
    }

    exibirTela(id, botao);
}

function voltarPara(idPai) {
    const estado = history.state;
    if (estado && estado.anterior === idPai && nivelAtual > 0) {
        history.back();
    } else {
        mostrarTela(idPai);
    }
}

window.addEventListener("popstate", (evento) => {
    if (typeof ignorarPopstateModal !== "undefined" && ignorarPopstateModal) {
        ignorarPopstateModal = false;
        return;
    }

    const modalEdicao = document.getElementById("modalEdicao");
    if (modalEdicao && modalEdicao.style.display === "flex") {
        fecharModalEdicao(true);
        return;
    }

    const estado = evento.state;
    if (estado && estado.tela) {
        nivelAtual = estado.nivel || 0;
        exibirTela(estado.tela);
    } else {
        nivelAtual = 0;
        exibirTela("telaInicio");
    }
});

function exibirTela(id, botao = null) {
    telaAtualId = id;

    document.querySelectorAll(".tela").forEach(tela => {
        tela.classList.remove("ativa");
    });

    if (id === "telaInicio") atualizarInicio();
    if (id === "telaResumo") renderizar();
    if (id === "telaMetas") renderizarMetas();
    if (id === "telaDetalheMeta") renderizarDetalheMeta();
    if (id === "telaCategorias") renderizarCategorias();
    if (id === "telaFormasPagamento") renderizarFormasPagamento();

    const tela = document.getElementById(id);
    if (tela) {
        tela.classList.add("ativa");
    }

    atualizarBotaoTopoEsquerdo(id);

    document.querySelectorAll(".itemMenu").forEach(item => {
        item.classList.remove("ativo");
    });

    if (botao) {
        botao.classList.add("ativo");
    } else {
        const mapa = {
            telaInicio: 0,
            telaResumo: 1,
            telaLancamentos: 2,
            telaMetas: 3,
            telaDetalheMeta: 3,
            telaConfiguracoes: 4,
            telaCategorias: 4,
            telaFormasPagamento: 4,
            telaAjuda: 4
        };

        const indice = mapa[id];
        if (indice !== undefined) {
            document.querySelectorAll(".itemMenu")[indice].classList.add("ativo");
        }
    }
}

function iniciarApp() {
    if (inputDescricao) inputDescricao.maxLength = LIMITES_TEXTO.descricao;
    if (inputObservacao) inputObservacao.maxLength = LIMITES_TEXTO.observacao;

    inputDataLancamento.value = dataHojeLocal();

    const hoje = new Date();
    filtroMes.value =
        hoje.getFullYear() +
        "-" +
        String(hoje.getMonth() + 1).padStart(2, "0");

    mesInicioAtual = filtroMes.value;

    history.replaceState({ tela: "telaInicio", nivel: 0, anterior: null }, "");
    nivelAtual = 0;
    telaAtualId = "telaInicio";

    atualizarBotaoTopoEsquerdo("telaInicio");
    atualizarCategoriasLancamento();
    atualizarFormasPagamentoLancamento();
    atualizarMesExibido();
    gerarRecorrenciasDoMes();
    atualizarInicio();
    atualizarResumoInteligente();
    renderizar();

    if (!localStorage.getItem("viu_aviso_dados")) {
        localStorage.setItem("viu_aviso_dados", "sim");
        abrirModalAviso(
            "Seus lançamentos ficam salvos apenas na memória deste aparelho e navegador.\n\n" +
            "Para abrir em outro dispositivo ou não perder seus dados, faça sempre o Backup em Configurações.\n\n" +
            "Você pode consultar o passo a passo completo a qualquer momento no botão ? lá em cima!",
            "👋 Bem-vindo ao Controle Financeiro"
        );
    }
}

iniciarApp();