// Simulação de autenticação social
function loginWithGoogle() {
    showLoadingState('google-btn', 'Conectando com Google...');
    
    // Simular processo de autenticação
    setTimeout(() => {
        const userData = {
            id: 'google_123456',
            name: 'Maria Rosa Campos',
            email: 'maria.rosa@gmail.com',
            provider: 'google',
            avatar: 'https://via.placeholder.com/100/4285f4/ffffff?text=MR',
            familyMembers: []
        };
        
        completeLogin(userData);
    }, 2000);
}

function loginWithApple() {
    showLoadingState('apple-btn', 'Conectando com Apple...');
    
    // Simular processo de autenticação
    setTimeout(() => {
        const userData = {
            id: 'apple_789012',
            name: 'Maria Rosa Campos',
            email: 'maria.rosa@icloud.com',
            provider: 'apple',
            avatar: 'https://via.placeholder.com/100/000000/ffffff?text=MR',
            familyMembers: []
        };
        
        completeLogin(userData);
    }, 2000);
}

function loginAsGuest() {
    showLoadingState('guest-btn', 'Entrando como convidado...');
    
    // Simular processo de login como convidado
    setTimeout(() => {
        const userData = {
            id: 'guest_' + Date.now(),
            name: 'Usuário Convidado',
            email: null,
            provider: 'guest',
            avatar: 'https://via.placeholder.com/100/6c757d/ffffff?text=UC',
            familyMembers: []
        };
        
        completeLogin(userData);
    }, 1500);
}

function showLoadingState(buttonClass, message) {
    const button = document.querySelector('.' + buttonClass);
    const originalContent = button.innerHTML;
    
    button.innerHTML = `
        <div class="btn-content loading">
            <i class="fas fa-spinner fa-spin social-icon"></i>
            <span>${message}</span>
        </div>
    `;
    button.disabled = true;
    
    // Armazenar conteúdo original para restaurar em caso de erro
    button.dataset.originalContent = originalContent;
}

function completeLogin(userData) {
    // Salvar dados do usuário no localStorage
    localStorage.setItem('userData', JSON.stringify(userData));
    localStorage.setItem('isLoggedIn', 'true');
    
    // Mostrar sucesso
    showSuccessMessage('Login realizado com sucesso!');
    
    // Redirecionar para o aplicativo principal após 1 segundo
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

function showSuccessMessage(message) {
    // Criar elemento de sucesso
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // Adicionar ao container
    const container = document.querySelector('.login-container');
    container.appendChild(successDiv);
    
    // Animar entrada
    setTimeout(() => {
        successDiv.classList.add('show');
    }, 100);
}

// Verificar se já está logado ao carregar a página
document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (isLoggedIn === 'true') {
        // Se já estiver logado, redirecionar para o app
        window.location.href = 'index.html';
    }
    
    // Atualizar horário na status bar
    updateTime();
    setInterval(updateTime, 1000);
});

function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const timeElement = document.querySelector('.time');
    if (timeElement) {
        timeElement.textContent = timeString;
    }
}

// Função para logout (será usada em outras páginas)
function logout() {
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
    window.location.href = 'login.html';
}

// Exportar funções para uso global
window.logout = logout;