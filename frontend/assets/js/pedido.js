import { ApiError, escaparHtml, formatarData, formatarMoeda, get, post } from './api.js';
import { bindModal, closeModal, openModal, showToast } from './ui.js';

const UNIDADES = {
    BALDE_10L: 'Balde 10L',
    CAIXA_10KG: 'Caixa 10kg',
    FARDO_12UN: 'Fardo 12un'
};

const CONDICOES = {
    PIX_AVISTA: 'PIX à vista (5% de desconto)',
    FATURADO_15D: 'Faturado 15 dias',
    FATURADO_30D: 'Faturado 30 dias'
};

const listaItens = document.getElementById('lista-itens');
const formComprador = document.getElementById('form-comprador');
const condicao = document.getElementById('comprador-condicao');
const resumoItens = document.getElementById('resumo-itens');
const resumoSubtotal = document.getElementById('resumo-subtotal');
const resumoDesconto = document.getElementById('resumo-desconto');
const resumoTotal = document.getElementById('resumo-total');
const linhaDesconto = document.getElementById('linha-desconto');
const botaoRevisar = document.getElementById('abrir-confirmacao');
const modalConfirmacao = document.getElementById('modal-confirmacao');
const modalSucesso = document.getElementById('modal-sucesso');
const confirmacaoResumo = document.getElementById('confirmacao-resumo');
const sucessoConteudo = document.getElementById('sucesso-conteudo');
const botaoConfirmar = document.getElementById('confirmar-pedido');
const botaoPdf = document.getElementById('baixar-pdf');
const linkRastrear = document.getElementById('link-rastrear');
const toastStack = document.getElementById('toast-stack');

const estado = {
    produtos: [],
    quantidades: new Map(),
    pedidoCriado: null,
    dadosComprador: null
};

function saldoProduto(produto) {
    return Number(produto.estoqueDisponivel ?? 0);
}

function renderizarItens() {
    listaItens.innerHTML = estado.produtos.map((produto) => {
        const saldo = saldoProduto(produto);
        const quantidade = estado.quantidades.get(produto.id) || 0;
        const unidade = UNIDADES[produto.unidadeMedida] || produto.unidadeMedida || '—';
        const desabilitado = saldo <= 0 ? 'disabled' : '';

        return `<div class="item-linha">
            <div class="item-linha__info">
                <span class="item-linha__nome">${escaparHtml(produto.nome)}</span>
                <span class="item-linha__meta">
                    <span>${escaparHtml(unidade)}</span>
                    <span>${saldo} un. disponíveis</span>
                    <span class="item-linha__preco">${formatarMoeda(produto.precoAtacado)}</span>
                </span>
            </div>
            <div class="item-linha__controles">
                <button type="button" class="controle-quantidade" data-acao="diminuir" data-id="${produto.id}" aria-label="Diminuir quantidade" ${quantidade === 0 ? 'disabled' : ''}>−</button>
                <span class="item-linha__quantidade" aria-live="polite">${quantidade}</span>
                <button type="button" class="controle-quantidade" data-acao="aumentar" data-id="${produto.id}" aria-label="Aumentar quantidade" ${quantidade >= saldo ? 'disabled' : ''}>+</button>
            </div>
        </div>`;
    }).join('');
}

function alterarQuantidade(id, delta) {
    const produto = estado.produtos.find((item) => item.id === id);
    if (!produto) {
        return;
    }
    const saldo = saldoProduto(produto);
    const atual = estado.quantidades.get(id) || 0;
    const proximo = Math.max(0, Math.min(saldo, atual + delta));

    if (delta > 0 && proximo === atual) {
        showToast(toastStack, {
            title: 'Limite de estoque atingido',
            message: `Saldo válido disponível: ${saldo} unidade(s).`,
            variant: 'warning'
        });
        return;
    }

    if (proximo === 0) {
        estado.quantidades.delete(id);
    } else {
        estado.quantidades.set(id, proximo);
    }
    renderizarItens();
    atualizarResumo();
}

function calcularResumo() {
    const itens = estado.produtos
        .filter((produto) => (estado.quantidades.get(produto.id) || 0) > 0)
        .map((produto) => {
            const quantidade = estado.quantidades.get(produto.id);
            return {
                produto,
                quantidade,
                subtotal: Number(produto.precoAtacado) * quantidade
            };
        });

    const subtotal = itens.reduce((total, item) => total + item.subtotal, 0);
    const desconto = condicao.value === 'PIX_AVISTA' ? subtotal * 0.05 : 0;
    return { itens, subtotal, desconto, total: subtotal - desconto };
}

function atualizarResumo() {
    const resumo = calcularResumo();

    resumoItens.innerHTML = resumo.itens.length
        ? resumo.itens.map((item) => `<div class="resumo-item">
            <span>${escaparHtml(item.produto.nome)} · ${item.quantidade}x</span>
            <span>${formatarMoeda(item.subtotal)}</span>
        </div>`).join('')
        : '<p class="section__hint">Nenhum item selecionado.</p>';

    resumoSubtotal.textContent = formatarMoeda(resumo.subtotal);
    resumoDesconto.textContent = resumo.desconto > 0 ? `- ${formatarMoeda(resumo.desconto)}` : '—';
    resumoTotal.textContent = formatarMoeda(resumo.total);
    linhaDesconto.hidden = resumo.desconto === 0;
    botaoRevisar.disabled = resumo.itens.length === 0;
}

function dadosFormulario() {
    return {
        nomeEstabelecimento: document.getElementById('comprador-nome').value.trim(),
        cnpjCliente: document.getElementById('comprador-cnpj').value.replace(/\D/g, ''),
        telefoneContato: document.getElementById('comprador-telefone').value.trim(),
        cidade: document.getElementById('comprador-cidade').value.trim()
    };
}

function dataEntrega() {
    const data = new Date();
    data.setDate(data.getDate() + 3);
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
}

function abrirConfirmacao() {
    if (!formComprador.reportValidity()) {
        return;
    }
    const resumo = calcularResumo();
    const comprador = dadosFormulario();

    confirmacaoResumo.innerHTML = `<div class="confirmacao-bloco">
        <div class="rastreio-blocos">
            <div class="rastreio-bloco"><span>Estabelecimento</span><strong>${escaparHtml(comprador.nomeEstabelecimento)}</strong></div>
            <div class="rastreio-bloco"><span>CNPJ</span><strong>${escaparHtml(comprador.cnpjCliente)}</strong></div>
            <div class="rastreio-bloco"><span>Contato</span><strong>${escaparHtml(comprador.telefoneContato)}</strong></div>
            <div class="rastreio-bloco"><span>Cidade</span><strong>${escaparHtml(comprador.cidade)}</strong></div>
        </div>
        <div class="table-wrap">
            <table class="table">
                <thead><tr><th scope="col">Produto</th><th scope="col" class="num">Qtd</th><th scope="col" class="num">Subtotal</th></tr></thead>
                <tbody>${resumo.itens.map((item) => `<tr>
                    <td>${escaparHtml(item.produto.nome)}</td>
                    <td class="num">${item.quantidade}</td>
                    <td class="num">${formatarMoeda(item.subtotal)}</td>
                </tr>`).join('')}</tbody>
            </table>
        </div>
        <div class="confirmacao-linha"><span>Condição comercial</span><span>${escaparHtml(CONDICOES[condicao.value])}</span></div>
        <div class="confirmacao-linha"><span>Subtotal</span><span>${formatarMoeda(resumo.subtotal)}</span></div>
        <div class="confirmacao-linha"><span>Desconto comercial</span><span>${resumo.desconto > 0 ? `- ${formatarMoeda(resumo.desconto)}` : '—'}</span></div>
        <div class="confirmacao-linha"><span>Total do pedido</span><span>${formatarMoeda(resumo.total)}</span></div>
    </div>`;

    openModal(modalConfirmacao);
}

async function confirmarPedido() {
    const resumo = calcularResumo();
    const comprador = dadosFormulario();
    const corpo = {
        clienteB2BId: null,
        nomeEstabelecimento: comprador.nomeEstabelecimento,
        cnpjCliente: comprador.cnpjCliente,
        telefoneContato: comprador.telefoneContato,
        cidade: comprador.cidade,
        formaPagamento: condicao.value,
        dataEntregaPrevista: dataEntrega(),
        itens: resumo.itens.map((item) => ({ produtoId: item.produto.id, quantidade: item.quantidade }))
    };

    botaoConfirmar.disabled = true;
    try {
        const pedido = await post('/pedidos/novo', corpo);
        estado.pedidoCriado = pedido;
        estado.dadosComprador = { ...comprador, formaPagamento: condicao.value };
        closeModal(modalConfirmacao);
        renderizarSucesso(pedido);
        openModal(modalSucesso);
    } catch (erro) {
        const mensagem = erro instanceof ApiError ? erro.message : 'Não foi possível registrar o pedido.';
        showToast(toastStack, {
            title: 'Falha ao registrar pedido',
            message: mensagem,
            variant: 'danger'
        });
    } finally {
        botaoConfirmar.disabled = false;
    }
}

function renderizarSucesso(pedido) {
    const lotes = (pedido.codigosLotes || []).length
        ? pedido.codigosLotes.map((codigo) => `<span class="badge badge--safe">${escaparHtml(codigo)}</span>`).join('')
        : '<span class="u-muted">Nenhum lote alocado</span>';

    sucessoConteudo.innerHTML = `<div class="confirmacao-bloco">
        <div>
            <p class="section__hint">Código do pedido</p>
            <span class="sucesso-codigo">${escaparHtml(pedido.codigoPedido)}</span>
        </div>
        <div class="confirmacao-linha"><span>Estabelecimento</span><span>${escaparHtml(pedido.nomeEstabelecimento)}</span></div>
        <div class="confirmacao-linha"><span>Condição comercial</span><span>${escaparHtml(CONDICOES[pedido.formaPagamento] || pedido.formaPagamento)}</span></div>
        <div class="confirmacao-linha"><span>Valor total</span><span>${formatarMoeda(pedido.valorTotal)}</span></div>
        <div>
            <p class="section__hint">Lotes PEPS reservados na câmara fria</p>
            <div class="sucesso-lotes">${lotes}</div>
        </div>
    </div>`;

    linkRastrear.href = `index.html?rastrear=${encodeURIComponent(pedido.codigoPedido)}`;
    botaoPdf.disabled = false;
}

function gerarRomaneio(pedido, comprador) {
    const JsPDF = window.jspdf?.jsPDF;
    if (!JsPDF) {
        showToast(toastStack, {
            title: 'PDF indisponível',
            message: 'A biblioteca de geração de PDF não foi carregada.',
            variant: 'danger'
        });
        return;
    }

    const doc = new JsPDF({ unit: 'mm', format: 'a4' });
    const largura = doc.internal.pageSize.getWidth();
    const margem = 16;
    const util = largura - margem * 2;
    let y = 40;

    const garantirEspaco = (altura) => {
        if (y + altura > 272) {
            doc.addPage();
            y = 22;
        }
    };

    const escrever = (texto, x, lapso = 5) => {
        const linhas = doc.splitTextToSize(String(texto ?? ''), util);
        for (const linha of linhas) {
            garantirEspaco(lapso);
            doc.text(linha, x, y);
            y += lapso;
        }
    };

    doc.setProperties({
        title: `Romaneio ${pedido.codigoPedido}`,
        subject: 'Certificado de Rastreabilidade B2B',
        author: 'Amazônia Track'
    });

    doc.setFillColor(59, 13, 54);
    doc.rect(0, 0, largura, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('AMAZONIA TRACK', margem, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Rastreabilidade de Lotes & Distribuicao B2B', margem, 18);
    doc.text(`Romaneio Oficial e Certificado de Rastreabilidade - ${pedido.codigoPedido}`, margem, 24);

    doc.setTextColor(15, 23, 42);
    garantirEspaco(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    escrever('Dados do cliente', margem, 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    escrever(`Estabelecimento: ${comprador.nomeEstabelecimento}`, margem);
    escrever(`CNPJ: ${comprador.cnpjCliente}`, margem);
    escrever(`Telefone/WhatsApp: ${comprador.telefoneContato}`, margem);
    escrever(`Cidade: ${comprador.cidade}`, margem);
    escrever(`Condicao comercial: ${CONDICOES[comprador.formaPagamento] || comprador.formaPagamento}`, margem);
    escrever(`Entrega prevista: ${formatarData(pedido.dataEntregaPrevista)}`, margem);
    y += 4;

    const colunas = [
        { titulo: 'Produto', x: margem, largura: 66 },
        { titulo: 'Lote PEPS', x: margem + 68, largura: 32 },
        { titulo: 'Qtd', x: margem + 102, largura: 16, alinhar: 'right' },
        { titulo: 'Unitario', x: margem + 120, largura: 26, alinhar: 'right' },
        { titulo: 'Subtotal', x: margem + 148, largura: 30, alinhar: 'right' }
    ];

    const cabecalhoTabela = () => {
        garantirEspaco(10);
        doc.setFillColor(248, 250, 252);
        doc.rect(margem, y - 4, util, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        for (const coluna of colunas) {
            doc.text(coluna.titulo, coluna.x, y, { align: coluna.alinhar || 'left' });
        }
        y += 8;
        doc.setFont('helvetica', 'normal');
    };

    escrever('Itens e lotes sanitarios alocados', margem, 6);
    cabecalhoTabela();

    for (const item of pedido.itens || []) {
        const nomeLinhas = doc.splitTextToSize(item.produtoNome || '', colunas[0].largura - 2);
        const altura = Math.max(8, nomeLinhas.length * 4 + 3);
        garantirEspaco(altura);
        doc.setFontSize(8);
        nomeLinhas.forEach((linha, indice) => doc.text(linha, margem, y + indice * 4));
        doc.text(String(item.codigoLoteSnapshot || '—'), colunas[1].x, y);
        doc.text(String(item.quantidade), colunas[2].x, y, { align: 'right' });
        doc.text(formatarMoeda(item.precoUnitarioSnapshot), colunas[3].x, y, { align: 'right' });
        doc.text(formatarMoeda(item.subtotal), colunas[4].x, y, { align: 'right' });
        y += altura;
        doc.setDrawColor(226, 232, 240);
        doc.line(margem, y - 2, margem + util, y - 2);
    }

    y += 6;
    garantirEspaco(24);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Condicao de pagamento: ${CONDICOES[pedido.formaPagamento] || pedido.formaPagamento}`, margem, y);
    y += 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(`Valor total: ${formatarMoeda(pedido.valorTotal)}`, margem, y);
    y += 9;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    escrever('Certificado emitido eletronicamente. Lotes reservados por PEPS (Primeiro que Entra, Primeiro que Sai), com bloqueio de validade vencida e cadeia termica de -18C.', margem, 4);

    const paginas = doc.getNumberOfPages();
    for (let pagina = 1; pagina <= paginas; pagina += 1) {
        doc.setPage(pagina);
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(8);
        doc.text(`Amazônia Track · Pedido ${pedido.codigoPedido} · ${formatarData(new Date().toISOString())}`, margem, 287);
        doc.text(`Pagina ${pagina} de ${paginas}`, largura - margem, 287, { align: 'right' });
    }

    doc.save(`Romaneio-${pedido.codigoPedido}.pdf`);
}

function configurarEventos() {
    listaItens.addEventListener('click', (evento) => {
        const botao = evento.target.closest('[data-acao]');
        if (!botao) {
            return;
        }
        const id = Number(botao.dataset.id);
        alterarQuantidade(id, botao.dataset.acao === 'aumentar' ? 1 : -1);
    });

    condicao.addEventListener('change', atualizarResumo);
    botaoRevisar.addEventListener('click', abrirConfirmacao);
    botaoConfirmar.addEventListener('click', confirmarPedido);
    botaoPdf.addEventListener('click', () => {
        if (estado.pedidoCriado && estado.dadosComprador) {
            gerarRomaneio(estado.pedidoCriado, estado.dadosComprador);
        }
    });

    document.getElementById('comprador-cnpj').addEventListener('input', (evento) => {
        evento.target.value = evento.target.value.replace(/\D/g, '').slice(0, 14);
    });
}

async function carregarCatalogo() {
    try {
        estado.produtos = await get('/catalogo');
        const preselecionado = Number(new URLSearchParams(window.location.search).get('produto'));
        const produto = estado.produtos.find((item) => item.id === preselecionado);
        if (produto && saldoProduto(produto) > 0) {
            estado.quantidades.set(produto.id, 1);
        }
        renderizarItens();
        atualizarResumo();
    } catch (erro) {
        listaItens.innerHTML = `<p class="rastreio-erro">${escaparHtml(erro.message)}</p>`;
        showToast(toastStack, {
            title: 'Não foi possível carregar o catálogo',
            message: erro.message,
            variant: 'danger'
        });
    }
}

bindModal(modalConfirmacao);
bindModal(modalSucesso);
botaoPdf.disabled = true;
configurarEventos();
carregarCatalogo();
