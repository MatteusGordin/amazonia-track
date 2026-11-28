import { ApiError, escaparHtml, formatarData, formatarMoeda, get, normalizarTexto } from './api.js';
import { bindModal, closeModal, openModal, showToast } from './ui.js';

const UNIDADES = {
    BALDE_10L: 'Balde 10L',
    CAIXA_10KG: 'Caixa 10kg',
    FARDO_12UN: 'Fardo 12un'
};

const CATEGORIAS = {
    ACAI: 'Açaí',
    POLPA_REGIONAL: 'Polpa Regional',
    MIX_SORVETE: 'Mix Sorvete'
};

const STATUS = {
    ORCAMENTO: { classe: 'badge--neutral', rotulo: 'Orçamento' },
    SEPARACAO_CAMARA: { classe: 'badge--alert', rotulo: 'Separação na câmara' },
    EM_ROTA: { classe: 'badge--alert', rotulo: 'Em rota' },
    ENTREGUE: { classe: 'badge--safe', rotulo: 'Entregue' },
    CANCELADO: { classe: 'badge--critical', rotulo: 'Cancelado' }
};

const grid = document.getElementById('catalogo-grid');
const vazio = document.getElementById('estado-vazio');
const busca = document.getElementById('busca-produtos');
const toastStack = document.getElementById('toast-stack');
const modalRastreio = document.getElementById('modal-rastreio');
const formRastreio = document.getElementById('form-rastreio');
const codigoRastreio = document.getElementById('codigo-rastreio');
const resultadoRastreio = document.getElementById('rastreio-resultado');

let produtos = [];
let categoriaAtiva = 'TODOS';
let termoBusca = '';

function visualTecnico() {
    return `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M26 38h68l-7 58H33z"></path>
        <path d="M22 34h76"></path>
        <path d="M33 26h54"></path>
        <path d="M52 18h16"></path>
        <path d="M42 55h36"></path>
        <path d="M42 66h28"></path>
        <path d="M42 77h34"></path>
    </svg>`;
}

function visualProduto(produto) {
    if (!produto.imagemBase64) {
        return visualTecnico();
    }
    const imagem = produto.imagemBase64;
    const fonte = /^data:/.test(imagem) ? imagem : `data:image/png;base64,${imagem}`;
    return `<img src="${escaparHtml(fonte)}" alt="Embalagem de ${escaparHtml(produto.nome)}">`;
}

function indicadorEstoque(saldo) {
    if (saldo <= 0) {
        return '<span class="indicador indicador--esgotado">Esgotado</span>';
    }
    if (saldo <= 20) {
        return `<span class="indicador indicador--atencao">${saldo} un. — baixo</span>`;
    }
    return `<span class="indicador indicador--ok">${saldo} un. disponíveis</span>`;
}

function cartaoProduto(produto) {
    const saldo = Number(produto.estoqueDisponivel ?? 0);
    const unidade = UNIDADES[produto.unidadeMedida] || produto.unidadeMedida || '—';
    const categoria = CATEGORIAS[produto.categoria] || produto.categoria || '—';
    const temperatura = escaparHtml(produto.temperaturaIdeal || '-18°C');
    const desabilitado = saldo <= 0 ? 'disabled' : '';

    return `<article class="card produto-card">
        <div class="produto-card__visual">${visualProduto(produto)}</div>
        <div class="produto-card__corpo">
            <h3 class="produto-card__titulo">${escaparHtml(produto.nome)}</h3>
            <div class="produto-card__tags">
                <span class="badge badge--neutral">${temperatura}</span>
                <span class="badge badge--neutral">${escaparHtml(unidade)}</span>
            </div>
            <p class="u-muted section__hint">${escaparHtml(categoria)}</p>
            <div class="produto-card__linha">
                <span class="u-muted">Saldo válido</span>
                ${indicadorEstoque(saldo)}
            </div>
            <div class="produto-card__linha">
                <span class="u-muted">Preço atacado</span>
                <span class="produto-card__preco">${formatarMoeda(produto.precoAtacado)}</span>
            </div>
        </div>
        <footer class="produto-card__rodape">
            <button type="button" class="btn btn--primary" data-adicionar="${produto.id}" ${desabilitado}>Adicionar ao Pedido</button>
        </footer>
    </article>`;
}

function renderizarCatalogo() {
    const lista = produtos.filter((produto) => {
        const categoriaOk = categoriaAtiva === 'TODOS' || produto.categoria === categoriaAtiva;
        const nomeOk = !termoBusca || normalizarTexto(produto.nome).includes(termoBusca);
        return categoriaOk && nomeOk;
    });

    grid.innerHTML = lista.map(cartaoProduto).join('');
    grid.hidden = lista.length === 0;
    vazio.hidden = lista.length > 0;
}

async function carregarCatalogo() {
    try {
        produtos = await get('/catalogo');
        renderizarCatalogo();
    } catch (erro) {
        grid.innerHTML = '';
        grid.hidden = true;
        vazio.hidden = false;
        vazio.textContent = erro.message;
        showToast(toastStack, {
            title: 'Não foi possível carregar o catálogo',
            message: erro.message,
            variant: 'danger'
        });
    }
}

function configurarFiltros() {
    document.querySelectorAll('.filtro').forEach((botao) => {
        botao.addEventListener('click', () => {
            document.querySelectorAll('.filtro').forEach((outro) => outro.classList.remove('is-ativo'));
            botao.classList.add('is-ativo');
            categoriaAtiva = botao.dataset.categoria;
            renderizarCatalogo();
        });
    });

    busca.addEventListener('input', () => {
        termoBusca = normalizarTexto(busca.value.trim());
        renderizarCatalogo();
    });
}

function configurarAdicao() {
    grid.addEventListener('click', (evento) => {
        const botao = evento.target.closest('[data-adicionar]');
        if (!botao) {
            return;
        }
        window.location.href = `pedido.html?produto=${encodeURIComponent(botao.dataset.adicionar)}`;
    });
}

function linhaItem(item) {
    return `<tr>
        <td>${escaparHtml(item.produtoNome)}</td>
        <td class="num">${item.quantidade}</td>
        <td class="num">${formatarMoeda(item.precoUnitarioSnapshot)}</td>
        <td class="num">${formatarMoeda(item.subtotal)}</td>
        <td class="num cell-strong">${escaparHtml(item.codigoLoteSnapshot || '—')}</td>
    </tr>`;
}

function renderizarRastreio(pedido) {
    const status = STATUS[pedido.status] || { classe: 'badge--neutral', rotulo: pedido.status };
    const lotes = (pedido.codigosLotes || []).length
        ? pedido.codigosLotes.map((codigo) => `<span class="badge badge--safe">${escaparHtml(codigo)}</span>`).join('')
        : '<span class="u-muted">Nenhum lote alocado</span>';

    resultadoRastreio.innerHTML = `<div class="rastreio-cabecalho">
            <span class="rastreio-codigo">${escaparHtml(pedido.codigoPedido)}</span>
            <span class="badge ${status.classe}">${escaparHtml(status.rotulo)}</span>
        </div>
        <div class="rastreio-blocos">
            <div class="rastreio-bloco"><span>Estabelecimento</span><strong>${escaparHtml(pedido.nomeEstabelecimento)}</strong></div>
            <div class="rastreio-bloco"><span>Condição comercial</span><strong>${escaparHtml(pedido.formaPagamento)}</strong></div>
            <div class="rastreio-bloco"><span>Valor total</span><strong>${formatarMoeda(pedido.valorTotal)}</strong></div>
            <div class="rastreio-bloco"><span>Entrega prevista</span><strong>${formatarData(pedido.dataEntregaPrevista)}</strong></div>
        </div>
        <div>
            <h3 class="card__title">Itens e lotes sanitários alocados</h3>
            <div class="table-wrap">
                <table class="table">
                    <thead><tr><th scope="col">Produto</th><th scope="col" class="num">Qtd</th><th scope="col" class="num">Unitário</th><th scope="col" class="num">Subtotal</th><th scope="col" class="num">Lote PEPS</th></tr></thead>
                    <tbody>${(pedido.itens || []).map(linhaItem).join('')}</tbody>
                </table>
            </div>
        </div>
        <div>
            <p class="section__hint">Códigos exatos dos lotes reservados na câmara fria</p>
            <div class="rastreio-lotes">${lotes}</div>
        </div>`;
    resultadoRastreio.hidden = false;
}

function configurarRastreio() {
    bindModal(modalRastreio);
    document.querySelectorAll('[data-abrir-rastreio]').forEach((botao) => {
        botao.addEventListener('click', () => openModal(modalRastreio));
    });

    formRastreio.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const codigo = codigoRastreio.value.trim().toUpperCase();
        resultadoRastreio.hidden = true;

        if (!/^PED-\d{4}-\d{3}$/.test(codigo)) {
            resultadoRastreio.innerHTML = '<p class="rastreio-erro">Informe um código no formato PED-2026-001.</p>';
            resultadoRastreio.hidden = false;
            return;
        }

        try {
            const pedido = await get(`/pedidos/rastrear/${encodeURIComponent(codigo)}`);
            renderizarRastreio(pedido);
        } catch (erro) {
            const mensagem = erro instanceof ApiError ? erro.message : 'Falha ao consultar o pedido.';
            resultadoRastreio.innerHTML = `<p class="rastreio-erro">${escaparHtml(mensagem)}</p>`;
            resultadoRastreio.hidden = false;
            showToast(toastStack, {
                title: 'Rastreio não concluído',
                message: mensagem,
                variant: 'danger'
            });
        }
    });

    const codigoInicial = new URLSearchParams(window.location.search).get('rastrear');
    if (codigoInicial) {
        codigoRastreio.value = codigoInicial.toUpperCase();
        openModal(modalRastreio);
        formRastreio.requestSubmit();
    }
}

closeModal(modalRastreio);
configurarFiltros();
configurarAdicao();
configurarRastreio();
carregarCatalogo();
