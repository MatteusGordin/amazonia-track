export const API_BASE = 'http://localhost:8080/api';

const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

export class ApiError extends Error {
    constructor(status, payload) {
        super(payload?.mensagem || `Erro HTTP ${status}`);
        this.name = 'ApiError';
        this.status = status;
        this.erro = payload?.erro || 'Erro';
        this.timestamp = payload?.timestamp || null;
    }
}

export function formatarMoeda(valor) {
    return formatadorMoeda.format(Number(valor ?? 0));
}

export function formatarData(valor) {
    if (!valor) {
        return '—';
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        const [ano, mes, dia] = valor.split('-').map(Number);
        return `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${ano}`;
    }
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) {
        return String(valor);
    }
    return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(data);
}

export function escaparHtml(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, (caractere) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caractere]);
}

export function normalizarTexto(valor) {
    return String(valor ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

export function obterToken() {
    return localStorage.getItem('amazonia_token');
}

export function headersAutenticados() {
    const token = obterToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function request(caminho, opcoes = {}) {
    let resposta;
    try {
        resposta = await fetch(`${API_BASE}${caminho}`, {
            ...opcoes,
            headers: {
                'Content-Type': 'application/json',
                ...(opcoes.headers || {})
            }
        });
    } catch (erro) {
        throw new ApiError(0, {
            erro: 'Sem conexão',
            mensagem: 'Não foi possível contatar a API. Verifique se o servidor está ativo.'
        });
    }

    const texto = await resposta.text();
    let dados = null;
    if (texto) {
        try {
            dados = JSON.parse(texto);
        } catch (erro) {
            dados = null;
        }
    }

    if (!resposta.ok) {
        throw new ApiError(resposta.status, dados);
    }
    return dados;
}

export function get(caminho, opcoes = {}) {
    return request(caminho, { ...opcoes, method: 'GET' });
}

export function post(caminho, corpo, opcoes = {}) {
    return request(caminho, {
        ...opcoes,
        method: 'POST',
        body: JSON.stringify(corpo)
    });
}

function redirecionarParaLogin() {
    localStorage.removeItem('amazonia_token');
    localStorage.removeItem('amazonia_usuario');
    const caminho = window.location.pathname;
    if (caminho.endsWith('login.html')) {
        return;
    }
    window.location.href = caminho.includes('/admin/') ? 'login.html' : 'admin/login.html';
}

async function requestAutenticado(caminho, opcoes = {}) {
    try {
        return await request(caminho, {
            ...opcoes,
            headers: {
                ...headersAutenticados(),
                ...(opcoes.headers || {})
            }
        });
    } catch (erro) {
        if (erro instanceof ApiError && (erro.status === 401 || erro.status === 403)) {
            redirecionarParaLogin();
        }
        throw erro;
    }
}

export function getAuth(caminho, opcoes = {}) {
    return requestAutenticado(caminho, { ...opcoes, method: 'GET' });
}

export function postAuth(caminho, corpo, opcoes = {}) {
    return requestAutenticado(caminho, {
        ...opcoes,
        method: 'POST',
        body: JSON.stringify(corpo)
    });
}

export function putAuth(caminho, corpo, opcoes = {}) {
    return requestAutenticado(caminho, {
        ...opcoes,
        method: 'PUT',
        body: JSON.stringify(corpo)
    });
}

export function patchAuth(caminho, corpo, opcoes = {}) {
    return requestAutenticado(caminho, {
        ...opcoes,
        method: 'PATCH',
        body: JSON.stringify(corpo)
    });
}

export function deleteAuth(caminho, opcoes = {}) {
    return requestAutenticado(caminho, { ...opcoes, method: 'DELETE' });
}
