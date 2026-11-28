import { escaparHtml, formatarData, formatarMoeda, getAuth } from '../assets/js/api.js';
import { adminToast, montarShell } from './admin-shell.js';

const KPI_COR = {
    receitas: 'var(--color-valid-safe-fg)',
    aReceber: 'var(--color-valid-alert-fg)',
    despesas: 'var(--color-valid-critical-fg)',
    saldo: 'var(--color-primary)'
};

const kpis = document.getElementById('kpis-financeiro');
const tbody = document.getElementById('extrato-tbody');
const totalFiltrado = document.getElementById('total-filtrado');
const filtroTipo = document.getElementById('filtro-tipo');
const filtroStatus = document.getElementById('filtro-status');

let resumo = null;
let codigosPedidos = new Map();
let codigosLotes = new Map();
let tipoAtivo = 'TODOS';
let statusAtivo = 'TODOS';

function cartaoKpi(rotulo, valor, detalhe, cor) {
    return `<article class="kpi-card">
        <span class="kpi-card__rotulo">${escaparHtml(rotulo)}</span>
        <strong class="kpi-card__valor" style="color:${cor}">${valor}</strong>
        <span class="kpi-card__detalhe">${escaparHtml(detalhe)}</span>
    </article>`;
}

function renderizarKpis() {
    const lancamentos = resumo.lancamentos || [];
    const pagos = lancamentos.filter((item) => item.tipo === 'RECEITA' && item.statusPagamento === 'PAGO').length;
    const aReceber = lancamentos.filter((item) => item.statusPagamento === 'A_RECEBER').length;
    const despesas = lancamentos.filter((item) => item.tipo === 'DESPESA').length;

    kpis.innerHTML = [
        cartaoKpi('Receitas liquidadas', formatarMoeda(resumo.totalReceitasPagas), `${pagos} receitas pagas`, KPI_COR.receitas),
        cartaoKpi('Contas a receber B2B', formatarMoeda(resumo.totalAReceber), `${aReceber} lançamentos pendentes`, KPI_COR.aReceber),
        cartaoKpi('Despesas de produção e insumos', formatarMoeda(resumo.totalDespesas), `${despesas} lançamentos de despesa`, KPI_COR.despesas),
        cartaoKpi('Saldo líquido operacional', formatarMoeda(resumo.saldoLiquido), 'Receitas pagas menos despesas', KPI_COR.saldo)
    ].join('');
}

function vinculos(lancamento) {
    const selos = [];
    if (lancamento.pedidoId) {
        const codigo = codigosPedidos.get(lancamento.pedidoId) || `Pedido #${lancamento.pedidoId}`;
        selos.push(`<span class="badge badge--neutral">${escaparHtml(codigo)}</span>`);
    }
    if (lancamento.loteId) {
        const codigo = codigosLotes.get(lancamento.loteId) || `Lote #${lancamento.loteId}`;
        selos.push(`<span class="badge badge--neutral">${escaparHtml(codigo)}</span>`);
    }
    return selos.length ? `<span class="tabela-acoes">${selos.join('')}</span>` : '';
}

function linhaLancamento(lancamento) {
    const tipoBadge = lancamento.tipo === 'RECEITA' ? 'badge--safe' : 'badge--critical';
    const statusBadge = lancamento.statusPagamento === 'PAGO' ? 'badge--safe' : 'badge--alert';
    const statusTexto = lancamento.statusPagamento === 'PAGO' ? 'Pago' : 'A Receber';

    return `<tr>
        <td class="num">${formatarData(lancamento.dataRegistro)}</td>
        <td><span class="badge ${tipoBadge}">${escaparHtml(lancamento.tipo)}</span></td>
        <td>${escaparHtml(lancamento.categoria)}</td>
        <td>${escaparHtml(lancamento.descricao)}${vinculos(lancamento)}</td>
        <td><span class="badge ${statusBadge}">${statusTexto}</span></td>
        <td class="num cell-strong">${formatarMoeda(lancamento.valor)}</td>
    </tr>`;
}

function renderizarExtrato() {
    const filtrados = (resumo.lancamentos || []).filter((lancamento) => {
        const tipoOk = tipoAtivo === 'TODOS' || lancamento.tipo === tipoAtivo;
        const statusOk = statusAtivo === 'TODOS' || lancamento.statusPagamento === statusAtivo;
        return tipoOk && statusOk;
    });

    tbody.innerHTML = filtrados.length
        ? filtrados.map(linhaLancamento).join('')
        : '<tr><td colspan="6" class="cell-muted">Nenhum lançamento para os filtros selecionados.</td></tr>';

    const total = filtrados.reduce((soma, lancamento) => soma + Number(lancamento.valor || 0), 0);
    totalFiltrado.textContent = formatarMoeda(total);
}

async function carregar() {
    const [dados, pedidos, lotes] = await Promise.all([
        getAuth('/admin/financeiro'),
        getAuth('/admin/pedidos'),
        getAuth('/admin/lotes')
    ]);

    resumo = dados;
    codigosPedidos = new Map(pedidos.map((pedido) => [pedido.id, pedido.codigoPedido]));
    codigosLotes = new Map(lotes.map((lote) => [lote.id, lote.codigoLote]));
    renderizarKpis();
    renderizarExtrato();
}

function configurarFiltros() {
    filtroTipo.addEventListener('click', (evento) => {
        const botao = evento.target.closest('[data-tipo]');
        if (!botao) {
            return;
        }
        filtroTipo.querySelectorAll('[data-tipo]').forEach((item) => item.classList.remove('is-ativo'));
        botao.classList.add('is-ativo');
        tipoAtivo = botao.dataset.tipo;
        renderizarExtrato();
    });

    filtroStatus.addEventListener('click', (evento) => {
        const botao = evento.target.closest('[data-status]');
        if (!botao) {
            return;
        }
        filtroStatus.querySelectorAll('[data-status]').forEach((item) => item.classList.remove('is-ativo'));
        botao.classList.add('is-ativo');
        statusAtivo = botao.dataset.status;
        renderizarExtrato();
    });
}

configurarFiltros();

if (montarShell({
    titulo: 'Fluxo de Caixa',
    pagina: 'financeiro',
    aoAtualizar: carregar
})) {
    carregar().catch((erro) => adminToast('Falha ao carregar financeiro', erro.message, 'danger'));
}
