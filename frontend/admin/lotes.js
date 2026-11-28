import { escaparHtml, formatarData, formatarMoeda, getAuth, postAuth } from '../assets/js/api.js';
import { adminToast, montarShell } from './admin-shell.js';

const kpis = document.getElementById('kpis-lotes');
const tbody = document.getElementById('lotes-tbody');
const form = document.getElementById('form-lote');
const selectProduto = document.getElementById('lote-produto');
const campoCodigo = document.getElementById('lote-codigo');
const campoCamara = document.getElementById('lote-camara');
const campoFabricacao = document.getElementById('lote-fabricacao');
const campoValidade = document.getElementById('lote-validade');
const campoQuantidade = document.getElementById('lote-quantidade');
const campoCusto = document.getElementById('lote-custo');
const custoTotal = document.getElementById('custo-total');

const STATUS_BADGE = {
    NORMAL: 'badge--safe',
    ALERTA: 'badge--alert',
    CRITICO: 'badge--critical'
};

let lotes = [];

function cartaoKpi(rotulo, valor, detalhe, destaque) {
    return `<article class="kpi-card">
        <span class="kpi-card__rotulo">${escaparHtml(rotulo)}</span>
        <strong class="kpi-card__valor" style="color:${destaque}">${valor}</strong>
        <span class="kpi-card__detalhe">${escaparHtml(detalhe)}</span>
    </article>`;
}

function renderizarKpis() {
    const saldoTotal = lotes.reduce((total, lote) => total + Number(lote.quantidadeAtual || 0), 0);
    const alertas = lotes.filter((lote) => lote.statusSanitario === 'ALERTA').length;
    const criticos = lotes.filter((lote) => lote.statusSanitario === 'CRITICO').length;

    kpis.innerHTML = [
        cartaoKpi('Lotes ativos em câmara fria', lotes.length, `${saldoTotal} unidades em saldo`, 'var(--color-secondary)'),
        cartaoKpi('Lotes em atenção', alertas, 'Vencendo em 6 a 15 dias', 'var(--color-valid-alert-fg)'),
        cartaoKpi('Lotes críticos', criticos, 'Até 5 dias ou vencidos', 'var(--color-valid-critical-fg)')
    ].join('');
}

function diasFormatados(dias) {
    if (dias < 0) {
        return `Vencido há ${Math.abs(dias)}d`;
    }
    return dias === 0 ? 'Vence hoje' : `${dias} dias`;
}

function linhaLote(lote) {
    const classe = STATUS_BADGE[lote.statusSanitario] || 'badge--neutral';
    const saldo = Number(lote.quantidadeAtual || 0);
    const saldoInicial = Number(lote.quantidadeInicial || 0);
    const classeSaldo = saldo === 0 ? 'cell-muted' : 'cell-strong';

    return `<tr>
        <td class="cell-strong">${escaparHtml(lote.codigoLote)}</td>
        <td>${escaparHtml(lote.produtoNome)}</td>
        <td class="cell-muted">${escaparHtml(lote.camaraFria || '—')}</td>
        <td class="num">${formatarData(lote.dataFabricacao)}</td>
        <td class="num">${formatarData(lote.dataValidade)}</td>
        <td class="num">${diasFormatados(Number(lote.diasParaVencer || 0))}</td>
        <td class="num ${classeSaldo}">${saldo} / ${saldoInicial}</td>
        <td><span class="badge ${classe}">${escaparHtml(lote.statusSanitario)}</span></td>
    </tr>`;
}

function renderizarTabela() {
    const ordenados = [...lotes].sort((a, b) => String(a.dataValidade).localeCompare(String(b.dataValidade)));
    tbody.innerHTML = ordenados.length
        ? ordenados.map(linhaLote).join('')
        : '<tr><td colspan="8" class="cell-muted">Nenhum lote cadastrado.</td></tr>';
}

function atualizarCustoTotal() {
    const quantidade = Number(campoQuantidade.value || 0);
    const custo = Number(campoCusto.value || 0);
    custoTotal.textContent = formatarMoeda(quantidade * custo);
}

async function carregar() {
    const [produtos, listaLotes] = await Promise.all([
        getAuth('/admin/catalogo'),
        getAuth('/admin/lotes')
    ]);

    const selecionado = selectProduto.value;
    selectProduto.innerHTML = produtos.map((produto) => `<option value="${produto.id}">${escaparHtml(produto.nome)}</option>`).join('');
    if (selecionado) {
        selectProduto.value = selecionado;
    }

    lotes = listaLotes;
    renderizarKpis();
    renderizarTabela();
}

async function registrarLote(evento) {
    evento.preventDefault();

    const fabricacao = campoFabricacao.value;
    const validade = campoValidade.value;
    if (validade <= fabricacao) {
        adminToast('Validade inconsistente', 'A data de validade deve ser posterior à fabricação.', 'danger');
        return;
    }

    const corpo = {
        produtoId: Number(selectProduto.value),
        codigoLote: campoCodigo.value.trim().toUpperCase(),
        camaraFria: campoCamara.value,
        dataFabricacao: fabricacao,
        dataValidade: validade,
        quantidadeInicial: Number(campoQuantidade.value),
        custoUnitarioProducao: Number(campoCusto.value)
    };

    try {
        const lote = await postAuth('/admin/lotes', corpo);
        adminToast('Lote registrado', `${lote.codigoLote} entrou em câmara fria com despesa lançada no caixa.`);
        form.reset();
        atualizarCustoTotal();
        await carregar();
    } catch (erro) {
        adminToast('Falha ao registrar lote', erro.message, 'danger');
    }
}

form.addEventListener('submit', registrarLote);
campoQuantidade.addEventListener('input', atualizarCustoTotal);
campoCusto.addEventListener('input', atualizarCustoTotal);

if (montarShell({
    titulo: 'Lotes & Câmara Fria',
    pagina: 'lotes',
    aoAtualizar: carregar
})) {
    carregar().catch((erro) => adminToast('Falha ao carregar lotes', erro.message, 'danger'));
}
