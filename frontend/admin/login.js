import { ApiError, escaparHtml, post } from '../assets/js/api.js';

const form = document.getElementById('form-login');
const resultado = document.getElementById('login-resultado');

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
        resultado.className = 'login-resultado';
        resultado.innerHTML = `<strong>${escaparHtml(resposta.nome)}</strong> autenticado como ${escaparHtml(resposta.role)}.<br>O painel operacional do ERP está em implantação.`;
        resultado.hidden = false;
    } catch (erro) {
        const mensagem = erro instanceof ApiError ? erro.message : 'Não foi possível autenticar.';
        resultado.className = 'login-resultado login-resultado--erro';
        resultado.textContent = mensagem;
        resultado.hidden = false;
    }
});
