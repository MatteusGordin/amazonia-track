import { escaparHtml, formatarMoeda, getAuth, patchAuth, postAuth, putAuth } from '../assets/js/api.js';
import { adminToast, montarShell } from './admin-shell.js';

const ROTULOS_CATEGORIA = {
    ACAI: 'Açaí',
    POLPA_REGIONAL: 'Polpa Regional',
    MIX_SORVETE: 'Mix Sorvete'
};

const ROTULOS_UNIDADE = {
    BALDE_10L: 'Balde 10L',
    CAIXA_10KG: 'Caixa 10kg',
    FARDO_12UN: 'Fardo 12un'
};

const form = document.getElementById('form-produto');
const tbody = document.getElementById('produtos-tbody');
const campoTitulo = document.getElementById('titulo-form-produto');
const campoNome = document.getElementById('produto-nome');
const campoCategoria = document.getElementById('produto-categoria');
const campoUnidade = document.getElementById('produto-unidade');
const campoPreco = document.getElementById('produto-preco');
const campoTemperatura = document.getElementById('produto-temperatura');
const campoImagem = document.getElementById('imagem-produto');
const previewImagem = document.getElementById('preview-imagem');
const previewPlaceholder = document.getElementById('preview-placeholder');
const botaoCancelar = document.getElementById('cancelar-edicao');
const botaoSalvar = document.getElementById('botao-salvar');

let produtos = [];
let editandoId = null;
let imagemBase64 = '';
let ativoAtual = true;

function iconeTecnico() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14l-1.5 13h-11z"></path><path d="M4 5h16"></path><path d="M8 11h8"></path><path d="M8 15h5"></path></svg>';
}

function fonteImagem(valor) {
    if (!valor) {
        return null;
    }
    return /^data:/.test(valor) ? valor : `data:image/png;base64,${valor}`;
}

function miniatura(produto) {
    const fonte = fonteImagem(produto.imagemBase64);
    return fonte
        ? `<div class="miniatura"><img src="${escaparHtml(fonte)}" alt=""></div>`
        : `<div class="miniatura">${iconeTecnico()}</div>`;
}

function linhaProduto(produto) {
    const categoria = ROTULOS_CATEGORIA[produto.categoria] || produto.categoria;
    const unidade = ROTULOS_UNIDADE[produto.unidadeMedida] || produto.unidadeMedida;
    const badge = produto.ativo ? 'badge--safe' : 'badge--neutral';

    return `<tr>
        <td>${miniatura(produto)}</td>
        <td class="cell-strong">${escaparHtml(produto.nome)}</td>
        <td>${escaparHtml(categoria)}</td>
        <td>${escaparHtml(unidade)}</td>
        <td class="num">${formatarMoeda(produto.precoAtacado)}</td>
        <td class="num">${produto.estoqueDisponivel ?? 0}</td>
        <td><span class="badge ${badge}">${produto.ativo ? 'Ativo' : 'Inativo'}</span></td>
        <td>
            <div class="tabela-acoes">
                <button type="button" class="btn btn--outline btn--sm" data-acao="editar" data-id="${produto.id}">Editar</button>
                <button type="button" class="btn btn--ghost btn--sm" data-acao="status" data-id="${produto.id}">${produto.ativo ? 'Inativar' : 'Ativar'}</button>
            </div>
        </td>
    </tr>`;
}

function renderizarTabela() {
    tbody.innerHTML = produtos.length
        ? produtos.map(linhaProduto).join('')
        : '<tr><td colspan="8" class="cell-muted">Nenhum produto cadastrado.</td></tr>';
}

async function carregar() {
    produtos = await getAuth('/admin/catalogo');
    renderizarTabela();
}

function atualizarPreview() {
    const fonte = fonteImagem(imagemBase64);
    if (fonte) {
        previewImagem.src = fonte;
        previewImagem.hidden = false;
        previewPlaceholder.hidden = true;
    } else {
        previewImagem.removeAttribute('src');
        previewImagem.hidden = true;
        previewPlaceholder.hidden = false;
    }
}

function preencherFormulario(produto) {
    editandoId = produto.id;
    ativoAtual = Boolean(produto.ativo);
    imagemBase64 = produto.imagemBase64 || '';
    campoNome.value = produto.nome;
    campoCategoria.value = produto.categoria;
    campoUnidade.value = produto.unidadeMedida;
    campoPreco.value = produto.precoAtacado;
    campoTemperatura.value = produto.temperaturaIdeal || '-18°C';
    campoImagem.value = '';
    atualizarPreview();
    campoTitulo.textContent = 'Editar Produto Atacado';
    botaoSalvar.textContent = 'Salvar Alterações';
    botaoCancelar.hidden = false;
    campoNome.focus();
}

function cancelarEdicao() {
    form.reset();
    editandoId = null;
    imagemBase64 = '';
    ativoAtual = true;
    campoImagem.value = '';
    atualizarPreview();
    campoTitulo.textContent = 'Cadastro de Produto Atacado';
    botaoSalvar.textContent = 'Salvar Produto';
    botaoCancelar.hidden = true;
}

function escolherImagem(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) {
        return;
    }
    const leitor = new FileReader();
    leitor.onload = () => {
        imagemBase64 = String(leitor.result);
        atualizarPreview();
    };
    leitor.readAsDataURL(arquivo);
}

async function salvarProduto(evento) {
    evento.preventDefault();
    if (!campoNome.value.trim()) {
        adminToast('Nome obrigatório', 'Informe o nome do produto.', 'danger');
        return;
    }

    const corpo = {
        nome: campoNome.value.trim(),
        categoria: campoCategoria.value,
        unidadeMedida: campoUnidade.value,
        precoAtacado: Number(campoPreco.value),
        temperaturaIdeal: campoTemperatura.value.trim() || '-18°C',
        imagemBase64,
        ativo: ativoAtual
    };

    try {
        if (editandoId === null) {
            await postAuth('/admin/catalogo', corpo);
            adminToast('Produto cadastrado', `${corpo.nome} está disponível no catálogo.`);
        } else {
            await putAuth(`/admin/catalogo/${editandoId}`, corpo);
            adminToast('Produto atualizado', `${corpo.nome} foi alterado com sucesso.`);
        }
        cancelarEdicao();
        await carregar();
    } catch (erro) {
        adminToast('Falha ao salvar produto', erro.message, 'danger');
    }
}

async function alternarStatus(id) {
    try {
        const produto = await patchAuth(`/admin/catalogo/${id}/status`, {});
        adminToast('Status alterado', `${produto.nome} agora está ${produto.ativo ? 'ativo' : 'inativo'}.`);
        if (editandoId === id) {
            ativoAtual = produto.ativo;
        }
        await carregar();
    } catch (erro) {
        adminToast('Falha ao alterar status', erro.message, 'danger');
    }
}

campoImagem.addEventListener('change', escolherImagem);
botaoCancelar.addEventListener('click', cancelarEdicao);
form.addEventListener('submit', salvarProduto);

tbody.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-acao]');
    if (!botao) {
        return;
    }
    const id = Number(botao.dataset.id);
    const produto = produtos.find((item) => item.id === id);
    if (!produto) {
        return;
    }
    if (botao.dataset.acao === 'editar') {
        preencherFormulario(produto);
    } else if (botao.dataset.acao === 'status') {
        alternarStatus(id);
    }
});

if (montarShell({
    titulo: 'Catálogo Atacado',
    pagina: 'catalogo',
    aoAtualizar: carregar
})) {
    cancelarEdicao();
    carregar().catch((erro) => adminToast('Falha ao carregar catálogo', erro.message, 'danger'));
}
