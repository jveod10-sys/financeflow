/*==========================================
    FINANCEFLOW PRO
==========================================*/

/*
    Vetor onde ficarão todas as transações.

    Exemplo:

    {
        descricao:"Salário",
        valor:2500,
        categoria:"Trabalho",
        tipo:"receita",
        data:"2026-08-05"
    }

*/

let transacoes =
    JSON.parse(localStorage.getItem("transacoes")) || [];


/*
    Valor guardado na reserva.

    A reserva NÃO é despesa.
*/

let reserva =
    Number(localStorage.getItem("reserva")) || 0;


/*
    Meta da reserva.
*/

let metaReserva =
    Number(localStorage.getItem("metaReserva")) || 5000;


/*==========================================
    ELEMENTOS HTML
==========================================*/

const saldoTotalEl =
    document.getElementById("saldoTotal");

const saldoDisponivelEl =
    document.getElementById("saldoDisponivel");

const receitasEl =
    document.getElementById("receitas");

const despesasEl =
    document.getElementById("despesas");

const valorReservaEl =
    document.getElementById("valorReserva");

const porcentagemReserva =
    document.getElementById("porcentagemReserva");

const barraReserva =
    document.getElementById("barraReserva");

const listaTransacoes =
    document.getElementById("listaTransacoes");


/*==========================================
    FORMATAR MOEDA
==========================================*/

function formatarMoeda(valor){

    return valor.toLocaleString("pt-BR",{

        style:"currency",

        currency:"BRL"

    });

}


/*==========================================
    SALVAR DADOS
==========================================*/

function salvarDados(){

    localStorage.setItem(

        "transacoes",

        JSON.stringify(transacoes)

    );

    localStorage.setItem(

        "reserva",

        reserva

    );

    localStorage.setItem(

        "metaReserva",

        metaReserva

    );

}


/*==========================================
    ATUALIZAR DASHBOARD
==========================================*/

function atualizarDashboard(){

    let receitas = 0;

    let despesas = 0;


    transacoes.forEach(transacao=>{

        if(transacao.tipo==="receita"){

            receitas += Number(transacao.valor);

        }else{

            despesas += Number(transacao.valor);

        }

    });


    // Saldo verdadeiro

    const saldoTotal =
        receitas - despesas;


    /*
        Saldo disponível

        Aqui está a diferença do seu projeto antigo.

        Não diminuímos a reserva das despesas.

        Apenas escondemos o dinheiro do saldo disponível.
    */

    const saldoDisponivel =
        saldoTotal - reserva;


    saldoTotalEl.textContent =
        formatarMoeda(saldoTotal);

    saldoDisponivelEl.textContent =
        formatarMoeda(saldoDisponivel);

    receitasEl.textContent =
        formatarMoeda(receitas);

    despesasEl.textContent =
        formatarMoeda(despesas);

    valorReservaEl.textContent =
        formatarMoeda(reserva);


    atualizarMeta();

}

/*==========================================
    ADICIONAR TRANSAÇÃO
==========================================*/

function adicionarTransacao(
    descricao,
    valor,
    categoria,
    tipo,
    data
){

    transacoes.push({

        id: Date.now(),

        descricao,

        valor: Number(valor),

        categoria,

        tipo,

        data

    });

    salvarDados();

    renderizarTransacoes();

    atualizarDashboard();

}


/*==========================================
    EXCLUIR TRANSAÇÃO
==========================================*/

function excluirTransacao(id){

    if(!confirm("Deseja realmente excluir esta transação?")){

        return;

    }

    transacoes = transacoes.filter(transacao =>

        transacao.id !== id

    );

    salvarDados();

    renderizarTransacoes();

    atualizarDashboard();

}


/*==========================================
    RENDERIZAR TABELA
==========================================*/

function renderizarTransacoes(){

    listaTransacoes.innerHTML = "";

    if(transacoes.length === 0){

        listaTransacoes.innerHTML =

        `
            <tr>

                <td colspan="6" style="text-align:center;padding:25px;">

                    Nenhuma transação cadastrada.

                </td>

            </tr>
        `;

        return;

    }

    transacoes.forEach(transacao=>{

        const linha = document.createElement("tr");

        linha.innerHTML =

        `
            <td>${transacao.descricao}</td>

            <td>${transacao.categoria}</td>

            <td>

                <span class="${
                    transacao.tipo==="receita"
                    ? "receita-texto"
                    : "despesa-texto"
                }">

                    ${
                        transacao.tipo==="receita"
                        ? "Receita"
                        : "Despesa"
                    }

                </span>

            </td>

            <td>${formatarData(transacao.data)}</td>

            <td>

                ${
                    transacao.tipo==="receita"
                    ? "+"
                    : "-"
                }

                ${formatarMoeda(transacao.valor)}

            </td>

            <td>

                <button
                    class="btn-editar"
                    onclick="editarTransacao(${transacao.id})">

                    <i class="fa-solid fa-pen"></i>

                </button>

                <button
                    class="btn-excluir"
                    onclick="excluirTransacao(${transacao.id})">

                    <i class="fa-solid fa-trash"></i>

                </button>

            </td>

        `;

        listaTransacoes.appendChild(linha);

    });

}


/*==========================================
    FORMATAR DATA
==========================================*/

function formatarData(data){

    const novaData = new Date(data);

    return novaData.toLocaleDateString("pt-BR");

}


/*==========================================
    EDITAR TRANSAÇÃO
==========================================*/

function editarTransacao(id){

    const transacao = transacoes.find(

        item => item.id === id

    );

    if(!transacao){

        return;

    }

    document.getElementById("descricao").value =
        transacao.descricao;

    document.getElementById("valor").value =
        transacao.valor;

    document.getElementById("categoria").value =
        transacao.categoria;

    document.getElementById("tipo").value =
        transacao.tipo;

    document.getElementById("data").value =
        transacao.data;

    excluirTransacao(id);

    abrirModal();

}

/*==========================================
    RESERVA FINANCEIRA
==========================================*/

function guardarDinheiro(valor){

    valor = Number(valor);

    const receitas = transacoes
        .filter(t => t.tipo === "receita")
        .reduce((soma, t) => soma + t.valor, 0);

    const despesas = transacoes
        .filter(t => t.tipo === "despesa")
        .reduce((soma, t) => soma + t.valor, 0);

    const saldoDisponivel = receitas - despesas - reserva;

    if(valor <= 0){

        alert("Digite um valor válido.");

        return;

    }

    if(valor > saldoDisponivel){

        alert("Saldo disponível insuficiente.");

        return;

    }

    reserva += valor;

    salvarDados();

    atualizarDashboard();

    atualizarMeta();

}


/*==========================================
    RESGATAR DINHEIRO
==========================================*/

function resgatarDinheiro(valor){

    valor = Number(valor);

    if(valor <= 0){

        alert("Digite um valor válido.");

        return;

    }

    if(valor > reserva){

        alert("Você não possui esse valor guardado.");

        return;

    }

    reserva -= valor;

    salvarDados();

    atualizarDashboard();

    atualizarMeta();

}


/*==========================================
    META DA RESERVA
==========================================*/

function atualizarMeta(){

    let porcentagem = (reserva / metaReserva) * 100;

    if(porcentagem > 100){

        porcentagem = 100;

    }

    barraReserva.style.width = porcentagem + "%";

    porcentagemReserva.textContent =
        porcentagem.toFixed(0) + "%";

}


/*==========================================
    PESQUISAR TRANSAÇÕES
==========================================*/

const campoPesquisa =
    document.getElementById("pesquisa");

campoPesquisa.addEventListener("input", pesquisarTransacoes);

function pesquisarTransacoes(){

    const texto =
        campoPesquisa.value.toLowerCase();

    const linhas =
        listaTransacoes.querySelectorAll("tr");

    linhas.forEach(linha=>{

        if(linha.innerText.toLowerCase().includes(texto)){

            linha.style.display = "";

        }else{

            linha.style.display = "none";

        }

    });

}


/*==========================================
    FORMULÁRIO GUARDAR
==========================================*/

document
.getElementById("formGuardar")
.addEventListener("submit",function(e){

    e.preventDefault();

    guardarDinheiro(

        document.getElementById("valorGuardar").value

    );

    this.reset();

    fecharModalGuardar();

});


/*==========================================
    FORMULÁRIO RESGATAR
==========================================*/

document
.getElementById("formResgatar")
.addEventListener("submit",function(e){

    e.preventDefault();

    resgatarDinheiro(

        document.getElementById("valorResgatar").value

    );

    this.reset();

    fecharModalResgatar();

});

/*==========================================
    MODAIS
==========================================*/

const modalTransacao = document.getElementById("modalTransacao");
const modalGuardar = document.getElementById("modalGuardar");
const modalResgatar = document.getElementById("modalResgatar");

function abrirModal() {
    modalTransacao.classList.add("active");
}

function fecharModal() {
    modalTransacao.classList.remove("active");
}

function abrirModalGuardar() {
    modalGuardar.classList.add("active");
}

function fecharModalGuardar() {
    modalGuardar.classList.remove("active");
}

function abrirModalResgatar() {
    modalResgatar.classList.add("active");
}

function fecharModalResgatar() {
    modalResgatar.classList.remove("active");
}


/*==========================================
    BOTÕES
==========================================*/

document
.getElementById("btnNovaTransacao")
.addEventListener("click", abrirModal);

document
.getElementById("btnGuardar")
.addEventListener("click", abrirModalGuardar);

document
.getElementById("btnResgatar")
.addEventListener("click", abrirModalResgatar);

document
.getElementById("fecharModal")
.addEventListener("click", fecharModal);

document
.getElementById("fecharGuardar")
.addEventListener("click", fecharModalGuardar);

document
.getElementById("fecharResgatar")
.addEventListener("click", fecharModalResgatar);


/*==========================================
    FORMULÁRIO
==========================================*/

document
.getElementById("formTransacao")
.addEventListener("submit", function(e){

    e.preventDefault();

    adicionarTransacao(

        document.getElementById("descricao").value,

        document.getElementById("valor").value,

        document.getElementById("categoria").value,

        document.getElementById("tipo").value,

        document.getElementById("data").value

    );

    this.reset();

    fecharModal();

});


/*==========================================
    CHART.JS
==========================================*/

let graficoFinanceiro;

function atualizarGrafico(){

    const receitas = transacoes
        .filter(t => t.tipo==="receita")
        .reduce((soma,t)=> soma + t.valor,0);

    const despesas = transacoes
        .filter(t => t.tipo==="despesa")
        .reduce((soma,t)=> soma + t.valor,0);

    const ctx =
        document.getElementById("graficoFinanceiro");

    if(graficoFinanceiro){

        graficoFinanceiro.destroy();

    }

    graficoFinanceiro = new Chart(ctx,{

        type:"doughnut",

        data:{

            labels:["Receitas","Despesas"],

            datasets:[{

                data:[receitas,despesas],

                backgroundColor:[

                    "#22c55e",

                    "#ef4444"

                ]

            }]

        },

        options:{

            responsive:true,

            plugins:{

                legend:{

                    labels:{

                        color:"#ffffff"

                    }

                }

            }

        }

    });

}


/*==========================================
    EDITAR TRANSAÇÃO
==========================================*/

let idEditando = null;

function editarTransacao(id){

    const transacao =
        transacoes.find(t=>t.id===id);

    if(!transacao){

        return;

    }

    idEditando = id;

    document.getElementById("descricao").value =
        transacao.descricao;

    document.getElementById("valor").value =
        transacao.valor;

    document.getElementById("categoria").value =
        transacao.categoria;

    document.getElementById("tipo").value =
        transacao.tipo;

    document.getElementById("data").value =
        transacao.data;

    abrirModal();

}


/*==========================================
    MELHORIA NA ADIÇÃO
==========================================*/

const adicionarOriginal = adicionarTransacao;

adicionarTransacao = function(
    descricao,
    valor,
    categoria,
    tipo,
    data
){

    if(idEditando){

        const indice =
            transacoes.findIndex(
                t => t.id === idEditando
            );

        transacoes[indice] = {

            id:idEditando,

            descricao,

            valor:Number(valor),

            categoria,

            tipo,

            data

        };

        idEditando = null;

        salvarDados();

        renderizarTransacoes();

        atualizarDashboard();

        atualizarGrafico();

        return;

    }

    adicionarOriginal(
        descricao,
        valor,
        categoria,
        tipo,
        data
    );

    atualizarGrafico();

};


/*==========================================
    INICIALIZAÇÃO
==========================================*/

renderizarTransacoes();

atualizarDashboard();

atualizarMeta();

atualizarGrafico();