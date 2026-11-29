import { obterToken } from '../assets/js/api.js';
import { showToast } from '../assets/js/ui.js';

const NAVEGACAO = [
    { pagina: 'kanban', href: 'kanban.html', rotulo: 'Expedição & Pedidos', icone: 'kanban' },
    { pagina: 'lotes', href: 'lotes.html', rotulo: 'Lotes & Câmara Fria', icone: 'caixa' },
    { pagina: 'catalogo', href: 'catalogo-admin.html', rotulo: 'Catálogo Atacado', icone: 'lista' },
    { pagina: 'financeiro', href: 'financeiro.html', rotulo: 'Fluxo de Caixa', icone: 'grafico' }
];

function icone(tipo) {
    const caminhos = {
        kanban: '<rect x="3" y="4" width="5" height="16" rx="1"></rect><rect x="10" y="4" width="5" height="11" rx="1"></rect><rect x="17" y="4" width="4" height="14" rx="1"></rect>',
        caixa: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"></path><path d="M3 7l9 4 9-4"></path><path d="M12 11v10"></path>',
        lista: '<path d="M8 6h13"></path><path d="M8 12h13"></path><path d="M8 18h13"></path><circle cx="4" cy="6" r="1"></circle><circle cx="4" cy="12" r="1"></circle><circle cx="4" cy="18" r="1"></circle>',
        grafico: '<path d="M4 20V10"></path><path d="M10 20V4"></path><path d="M16 20v-7"></path><path d="M22 20H2"></path>',
        vitrine: '<path d="M14 4h6v6"></path><path d="M20 4l-9 9"></path><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"></path>',
        sair: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5"></path><path d="M14 16l4-4-4-4"></path><path d="M18 12H9"></path>',
        atualizar: '<path d="M20 11a8 8 0 1 0-2 6"></path><path d="M20 4v7h-7"></path>',
        usuario: '<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>'
    };
    return `<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${caminhos[tipo] || ''}</svg>`;
}

export function validarSessao() {
    if (!obterToken()) {
        window.location.replace('login.html');
        return false;
    }
    return true;
}

export function adminToast(titulo, mensagem, variante = 'success') {
    let pilha = document.getElementById('admin-toast-stack');
    if (!pilha) {
        pilha = document.createElement('div');
        pilha.className = 'toast-stack';
        pilha.id = 'admin-toast-stack';
        document.body.append(pilha);
    }
    showToast(pilha, { title: titulo, message: mensagem, variant: variante });
}

export function montarShell({ titulo, pagina, aoAtualizar } = {}) {
    if (!validarSessao()) {
        return false;
    }

    let usuario = {};
    try {
        usuario = JSON.parse(localStorage.getItem('amazonia_usuario') || '{}');
    } catch (erro) {
        usuario = {};
    }

    const raiz = document.getElementById('shell');
    if (!raiz) {
        return true;
    }

    const links = NAVEGACAO.map((item) => `<a class="sidebar__link ${item.pagina === pagina ? 'is-ativo' : ''}" href="${item.href}">
        ${icone(item.icone)}<span>${item.rotulo}</span>
    </a>`).join('');

    raiz.innerHTML = `<aside class="sidebar">
        <div class="sidebar__marca">
            <span class="brand__marca" aria-hidden="true">
                <svg class="brand__emblem" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="40" height="40" rx="8" fill="#3B0D36"/>
                    <path d="M11.5 28.5C18.5 28.5 25.5 23.5 29 12.5C21.5 12.5 14.5 18 11.5 28.5Z" fill="#14532D" stroke="#FFFFFF" stroke-opacity="0.35"/>
                    <path d="M11.5 28.5C17 22.5 23 17 29 12.5" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/>
                    <path d="M13 32.5H27M17 35.5H23" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>
                    <circle cx="28.5" cy="12" r="1.6" fill="#FFFFFF"/>
                </svg>
            </span>
            <span class="brand__bloco">
                <span class="brand__name">Amazônia <strong>Track</strong></span>
                <span class="brand__subtitulo">Rastreabilidade &amp; Distribuição B2B</span>
            </span>
        </div>
        <div class="sidebar__perfil">
            ${icone('usuario')}
            <span class="sidebar__perfil-dados">
                <strong>${usuario.nome || 'Operador'}</strong>
                <small>${usuario.email || '—'}</small>
                <span class="badge badge--neutral">${usuario.role || 'OPERADOR'}</span>
            </span>
        </div>
        <nav class="sidebar__nav" aria-label="Navegação do ERP">${links}</nav>
        <div class="sidebar__rodape">
            <a class="sidebar__link" href="../index.html">${icone('vitrine')}<span>Ver Vitrine B2B</span></a>
            <button type="button" class="sidebar__link sidebar__sair" id="sair-erp">${icone('sair')}<span>Sair</span></button>
        </div>
    </aside>
    <header class="admin-topbar">
        <h1 class="admin-topbar__titulo">${titulo || ''}</h1>
        <div class="admin-topbar__acoes">
            <span class="status-indicador"><span class="status-indicador__ponto"></span>Sistema operacional</span>
            <button type="button" class="btn btn--outline btn--sm" id="atualizar-dados">${icone('atualizar')}Atualizar Dados</button>
        </div>
    </header>`;

    document.getElementById('sair-erp').addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'login.html';
    });

    const botaoAtualizar = document.getElementById('atualizar-dados');
    botaoAtualizar.addEventListener('click', async () => {
        botaoAtualizar.disabled = true;
        try {
            if (aoAtualizar) {
                await aoAtualizar();
            }
            adminToast('Dados atualizados', 'As informações foram recarregadas do servidor.');
        } catch (erro) {
            adminToast('Falha ao atualizar', erro.message || 'Não foi possível recarregar os dados.', 'danger');
        } finally {
            botaoAtualizar.disabled = false;
        }
    });

    return true;
}
