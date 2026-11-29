import { escaparHtml, formatarData, formatarMoeda, getAuth, putAuth } from '../assets/js/api.js';
import { bindModal, openModal } from '../assets/js/ui.js';
import { adminToast, montarShell } from './admin-shell.js';

const COLUNAS = [
    { status: 'ORCAMENTO', titulo: 'Orçamentos' },
    { status: 'SEPARACAO_CAMARA', titulo: 'Separação — Câmara Fria' },
    { status: 'EM_ROTA', titulo: 'Em Rota de Entrega' },
    { status: 'ENTREGUE', titulo: 'Entregue' }
];

const PROXIMA_ETAPA = {
    ORCAMENTO: 'SEPARACAO_CAMARA',
    SEPARACAO_CAMARA: 'EM_ROTA',
    EM_ROTA: 'ENTREGUE'
};

const ETAPA_ANTERIOR = {
    ENTREGUE: 'EM_ROTA',
    EM_ROTA: 'SEPARACAO_CAMARA',
    SEPARACAO_CAMARA: 'ORCAMENTO'
};

const ROTULOS = {
    ORCAMENTO: 'Orçamento',
    SEPARACAO_CAMARA: 'Separação na câmara',
    EM_ROTA: 'Em rota',
    ENTREGUE: 'Entregue',
    CANCELADO: 'Cancelado'
};

const CONDICOES = {
    PIX_AVISTA: 'PIX 5% OFF',
    FATURADO_15D: '15d',
    FATURADO_30D: '30d'
};

const ATIVOS = ['ORCAMENTO', 'SEPARACAO_CAMARA', 'EM_ROTA'];

const kpis = document.getElementById('kpis');
const kanban = document.getElementById('kanban');
const cancelados = document.getElementById('cancelados');
const canceladosLista = document.getElementById('cancelados-lista');
const mostrarCancelados = document.getElementById('mostrar-cancelados');
const modalDrilldown = document.getElementById('modal-drilldown');
const drilldownConteudo = document.getElementById('drilldown-conteudo');
const conteudo = document.querySelector('.admin-conteudo');

let pedidos = [];

function contar(status) {
    return pedidos.filter((pedido) => pedido.status === status).length;
}

function somar(lista) {
    return lista.reduce((total, pedido) => total + Number(pedido.valorTotal || 0), 0);
}

function cartaoKpi(rotulo, valor, detalhe) {
    return `<article class="kpi-card">
        <span class="kpi-card__rotulo">${escaparHtml(rotulo)}</span>
        <strong class="kpi-card__valor">${valor}</strong>
        <span class="kpi-card__detalhe">${escaparHtml(detalhe)}</span>
    </article>`;
}

function renderizarKpis() {
    const faturado = somar(pedidos.filter((pedido) => pedido.status === 'ENTREGUE'));
    const aReceber = somar(pedidos.filter((pedido) => ATIVOS.includes(pedido.status)));

    kpis.innerHTML = [
        cartaoKpi('Orçamentos pendentes', contar('ORCAMENTO'), 'Aguardando confirmação comercial'),
        cartaoKpi('Em separação — câmara fria', contar('SEPARACAO_CAMARA'), 'Reserva PEPS em andamento'),
        cartaoKpi('Em rota de entrega', contar('EM_ROTA'), 'Pedidos em deslocamento'),
        cartaoKpi('Faturamento realizado', formatarMoeda(faturado), 'Soma dos pedidos entregues'),
        cartaoKpi('Faturamento a receber', formatarMoeda(aReceber), 'Orçamentos, separação e rota')
    ].join('');
}

function cartaoPedido(pedido) {
    const proximo = PROXIMA_ETAPA[pedido.status];
    const anterior = ETAPA_ANTERIOR[pedido.status];
    const podeCancelar = pedido.status !== 'ENTREGUE' && pedido.status !== 'CANCELADO';
    const condicao = CONDICOES[pedido.formaPagamento] || pedido.formaPagamento || '—';

    return `<article class="card kanban-card">
        <span class="kanban-card__codigo">${escaparHtml(pedido.codigoPedido)}</span>
        <span class="kanban-card__nome">${escaparHtml(pedido.nomeEstabelecimento)}</span>
        <div class="kanban-card__meta">
            <span class="badge badge--neutral">${escaparHtml(pedido.cidade || '—')}</span>
            <span class="badge badge--neutral">${escaparHtml(condicao)}</span>
        </div>
        <strong class="kanban-card__valor">${formatarMoeda(pedido.valorTotal)}</strong>
        <p class="section__hint">Entrega prevista: ${formatarData(pedido.dataEntregaPrevista)}</p>
        <div class="kanban-card__acoes">
            ${anterior ? `<button type="button" class="btn btn--voltar btn--sm" data-acao="voltar" data-id="${pedido.id}">Voltar</button>` : ''}
            ${proximo ? `<button type="button" class="btn btn--primary btn--sm" data-acao="avancar" data-id="${pedido.id}">Avançar</button>` : ''}
            ${podeCancelar ? `<button type="button" class="btn btn--ghost btn--sm" data-acao="cancelar" data-id="${pedido.id}">Cancelar</button>` : ''}
            <button type="button" class="btn btn--outline btn--sm" data-acao="detalhes" data-id="${pedido.id}">Ver Lotes / Romaneio</button>
        </div>
    </article>`;
}

function renderizarKanban() {
    kanban.innerHTML = COLUNAS.map((coluna) => {
        const itens = pedidos.filter((pedido) => pedido.status === coluna.status);
        const cartoes = itens.length
            ? itens.map(cartaoPedido).join('')
            : '<p class="kanban-vazio">Nenhum pedido nesta etapa.</p>';
        return `<section class="kanban-coluna" aria-label="${escaparHtml(coluna.titulo)}">
            <header class="kanban-coluna__cabecalho">
                <h3 class="kanban-coluna__titulo">${escaparHtml(coluna.titulo)}</h3>
                <span class="badge badge--neutral">${itens.length}</span>
            </header>
            ${cartoes}
        </section>`;
    }).join('');

    const canceladosEncontrados = pedidos.filter((pedido) => pedido.status === 'CANCELADO');
    canceladosLista.innerHTML = canceladosEncontrados.length
        ? canceladosEncontrados.map(cartaoPedido).join('')
        : '<p class="kanban-vazio">Nenhum pedido cancelado.</p>';
}

function linhaItem(item) {
    return `<tr>
        <td>${escaparHtml(item.produtoNome)}</td>
        <td class="num cell-strong">${escaparHtml(item.codigoLoteSnapshot || '—')}</td>
        <td class="num">${item.quantidade}</td>
        <td class="num">${formatarMoeda(item.precoUnitarioSnapshot)}</td>
        <td class="num">${formatarMoeda(item.subtotal)}</td>
    </tr>`;
}

function abrirDrilldown(pedido) {
    const lotes = (pedido.codigosLotes || []).length
        ? pedido.codigosLotes.map((codigo) => `<span class="badge badge--safe">${escaparHtml(codigo)}</span>`).join('')
        : '<span class="u-muted">Nenhum lote alocado</span>';

    drilldownConteudo.innerHTML = `<div class="drill-blocos">
        <div class="drill-bloco"><span>Código</span><strong>${escaparHtml(pedido.codigoPedido)}</strong></div>
        <div class="drill-bloco"><span>Status</span><strong>${escaparHtml(ROTULOS[pedido.status] || pedido.status)}</strong></div>
        <div class="drill-bloco"><span>Estabelecimento</span><strong>${escaparHtml(pedido.nomeEstabelecimento)}</strong></div>
        <div class="drill-bloco"><span>CNPJ</span><strong>${escaparHtml(pedido.cnpjCliente)}</strong></div>
        <div class="drill-bloco"><span>Contato</span><strong>${escaparHtml(pedido.telefoneContato || '—')}</strong></div>
        <div class="drill-bloco"><span>Cidade</span><strong>${escaparHtml(pedido.cidade || '—')}</strong></div>
        <div class="drill-bloco"><span>Condição</span><strong>${escaparHtml(CONDICOES[pedido.formaPagamento] || pedido.formaPagamento)}</strong></div>
        <div class="drill-bloco"><span>Entrega prevista</span><strong>${formatarData(pedido.dataEntregaPrevista)}</strong></div>
    </div>
    <div>
        <h3 class="card__title">Itens e lotes baixados via PEPS</h3>
        <div class="table-wrap">
            <table class="table">
                <thead><tr>
                    <th scope="col">Produto</th>
                    <th scope="col" class="num">Lote alocado</th>
                    <th scope="col" class="num">Qtd</th>
                    <th scope="col" class="num">Unitário</th>
                    <th scope="col" class="num">Subtotal</th>
                </tr></thead>
                <tbody>${(pedido.itens || []).map(linhaItem).join('')}</tbody>
            </table>
        </div>
    </div>
    <div class="confirmacao-linha"><span>Valor total do pedido</span><span>${formatarMoeda(pedido.valorTotal)}</span></div>
    <div>
        <p class="section__hint">Códigos exatos dos lotes reservados na câmara fria</p>
        <div class="rastreio-lotes">${lotes}</div>
    </div>`;

    openModal(modalDrilldown);
}

async function avancarPedido(id) {
    const pedido = pedidos.find((item) => item.id === id);
    const proximo = pedido && PROXIMA_ETAPA[pedido.status];
    if (!proximo) {
        return;
    }
    try {
        await putAuth(`/admin/pedidos/${id}/status`, { status: proximo });
        adminToast('Etapa atualizada', `${pedido.codigoPedido} avançou para ${ROTULOS[proximo]}.`);
        await carregar();
    } catch (erro) {
        adminToast('Falha ao avançar pedido', erro.message, 'danger');
    }
}

async function voltarPedido(id) {
    const pedido = pedidos.find((item) => item.id === id);
    const anterior = pedido && ETAPA_ANTERIOR[pedido.status];
    if (!anterior) {
        return;
    }
    try {
        await putAuth(`/admin/pedidos/${id}/status`, { status: anterior });
        adminToast('Etapa atualizada', `${pedido.codigoPedido} voltou para ${ROTULOS[anterior]}.`);
        await carregar();
    } catch (erro) {
        adminToast('Falha ao voltar pedido', erro.message, 'danger');
    }
}

async function cancelarPedido(id) {
    const pedido = pedidos.find((item) => item.id === id);
    if (!pedido || !window.confirm('Deseja realmente cancelar este pedido e estornar os lotes reservados?')) {
        return;
    }
    try {
        await putAuth(`/admin/pedidos/${id}/status`, { status: 'CANCELADO' });
        adminToast('Pedido cancelado', `${pedido.codigoPedido} teve os lotes estornados.`);
        await carregar();
    } catch (erro) {
        adminToast('Falha ao cancelar pedido', erro.message, 'danger');
    }
}

function configurarEventos() {
    conteudo.addEventListener('click', (evento) => {
        const botao = evento.target.closest('[data-acao]');
        if (!botao) {
            return;
        }
        const id = Number(botao.dataset.id);
        if (botao.dataset.acao === 'avancar') {
            avancarPedido(id);
        } else if (botao.dataset.acao === 'voltar') {
            voltarPedido(id);
        } else if (botao.dataset.acao === 'cancelar') {
            cancelarPedido(id);
        } else if (botao.dataset.acao === 'detalhes') {
            const pedido = pedidos.find((item) => item.id === id);
            if (pedido) {
                abrirDrilldown(pedido);
            }
        }
    });

    mostrarCancelados.addEventListener('change', () => {
        cancelados.hidden = !mostrarCancelados.checked;
    });
}

async function carregar() {
    pedidos = await getAuth('/admin/pedidos');
    renderizarKpis();
    renderizarKanban();
}

if (montarShell({
    titulo: 'Expedição & Pedidos',
    pagina: 'kanban',
    aoAtualizar: carregar
})) {
    bindModal(modalDrilldown);
    configurarEventos();
    carregar().catch((erro) => adminToast('Falha ao carregar pedidos', erro.message, 'danger'));
}
