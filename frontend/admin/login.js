import { ApiError, post } from '../assets/js/api.js';

const form = document.getElementById('form-login');
const resultado = document.getElementById('login-resultado');

function tokenValido() {
    const token = localStorage.getItem('amazonia_token');
    if (!token) {
        return false;
    }
    try {
        const parte = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(parte.padEnd(Math.ceil(parte.length / 4) * 4, '=')));
        return !payload.exp || payload.exp * 1000 > Date.now();
    } catch (erro) {
        return false;
    }
}

if (tokenValido()) {
    window.location.replace('./kanban.html');
} else {
    form.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        resultado.hidden = true;

        const corpo = {
            email: document.getElementById('login-email').value.trim(),
            senha: document.getElementById('login-senha').value
        };

        try {
            const resposta = await post('/auth/login', corpo);
            localStorage.setItem('amazonia_token', resposta.token);
            localStorage.setItem('amazonia_usuario', JSON.stringify({
                nome: resposta.nome,
                email: resposta.email,
                role: resposta.role
            }));
            window.location.href = './kanban.html';
        } catch (erro) {
            const mensagem = erro instanceof ApiError ? erro.message : 'Não foi possível autenticar.';
            resultado.className = 'login-resultado login-resultado--erro';
            resultado.textContent = mensagem;
            resultado.hidden = false;
        }
    });
}
