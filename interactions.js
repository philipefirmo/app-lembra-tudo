// Interações para apresentação
document.addEventListener('DOMContentLoaded', function() {
    // Detectar qual página estamos
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'lock-screen.html') {
        setupLockScreenInteractions();
    } else if (currentPage === 'home-screen.html') {
        setupHomeScreenInteractions();
        setupAdInteractions();
    } else {
        // Página principal (index.html)
        setupAdInteractions();
    }
});

// Configurar interações com anúncios
function setupAdInteractions() {
    const adBanners = document.querySelectorAll('.ad-banner');
    
    adBanners.forEach(banner => {
        banner.addEventListener('click', function() {
            // Efeito visual de clique
            this.style.transform = 'scale(0.98)';
            this.style.transition = 'transform 0.1s ease';
            
            // Simular abertura de anúncio
            setTimeout(() => {
                this.style.transform = 'translateY(-2px)';
                alert('Redirecionando para o anunciante...');
            }, 100);
        });
        
        // Efeito hover já está no CSS
        banner.style.cursor = 'pointer';
    });
}

// Interações da tela de bloqueio
function setupLockScreenInteractions() {
    const lockScreen = document.querySelector('.lock-screen');
    let startY = 0;
    let currentY = 0;
    let isDragging = false;
    
    // Mouse events para simular swipe up
    lockScreen.addEventListener('mousedown', function(e) {
        startY = e.clientY;
        isDragging = true;
        lockScreen.style.cursor = 'grabbing';
    });
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        
        currentY = e.clientY;
        const deltaY = startY - currentY;
        
        // Se deslizou para cima mais de 100px
        if (deltaY > 100) {
            // Animação de transição
            lockScreen.style.transform = `translateY(-${deltaY}px)`;
            lockScreen.style.opacity = `${Math.max(0, 1 - deltaY / 300)}`;
        }
    });
    
    document.addEventListener('mouseup', function(e) {
        if (!isDragging) return;
        
        const deltaY = startY - currentY;
        
        if (deltaY > 150) {
            // Ir para tela inicial
            window.location.href = 'home-screen.html';
        } else {
            // Voltar posição original
            lockScreen.style.transform = 'translateY(0)';
            lockScreen.style.opacity = '1';
        }
        
        isDragging = false;
        lockScreen.style.cursor = 'grab';
    });
    
    // Adicionar cursor grab
    lockScreen.style.cursor = 'grab';
    
    // Clique nas notificações abre o app
    const notifications = document.querySelectorAll('.notification-item');
    notifications.forEach(notification => {
        notification.addEventListener('click', function() {
            // Efeito visual de clique
            this.style.transform = 'scale(0.95)';
            this.style.transition = 'transform 0.1s ease';
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 100);
        });
        
        // Adicionar cursor pointer
        notification.style.cursor = 'pointer';
        
        // Efeito hover
        notification.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02)';
            this.style.transition = 'transform 0.2s ease';
        });
        
        notification.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// Interações da tela inicial
function setupHomeScreenInteractions() {
    // Clique no banner de notificação
    const notificationBanner = document.querySelector('.notification-banner');
    if (notificationBanner) {
        notificationBanner.addEventListener('click', function() {
            // Efeito visual
            this.style.transform = 'scale(0.98)';
            this.style.transition = 'transform 0.1s ease';
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 100);
        });
        
        notificationBanner.style.cursor = 'pointer';
        
        // Efeito hover
        notificationBanner.addEventListener('mouseenter', function() {
            this.style.backgroundColor = 'rgba(0, 0, 0, 0.95)';
            this.style.transition = 'background-color 0.2s ease';
        });
        
        notificationBanner.addEventListener('mouseleave', function() {
            this.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
        });
    }
    
    // Clique no app "Lembra Tudo"
    const lembraTudoApp = document.querySelector('.app-icon.active');
    if (lembraTudoApp) {
        lembraTudoApp.addEventListener('click', function() {
            // Efeito visual de clique
            const iconBg = this.querySelector('.app-icon-bg');
            iconBg.style.transform = 'scale(0.9)';
            iconBg.style.transition = 'transform 0.1s ease';
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 100);
        });
        
        lembraTudoApp.style.cursor = 'pointer';
    }
    
    // Adicionar efeitos hover para todos os apps
    const allApps = document.querySelectorAll('.app-icon, .dock-app');
    allApps.forEach(app => {
        app.style.cursor = 'pointer';
        
        app.addEventListener('mouseenter', function() {
            const iconBg = this.querySelector('.app-icon-bg');
            if (iconBg) {
                iconBg.style.transform = 'scale(1.1)';
                iconBg.style.transition = 'transform 0.2s ease';
            }
        });
        
        app.addEventListener('mouseleave', function() {
            const iconBg = this.querySelector('.app-icon-bg');
            if (iconBg) {
                iconBg.style.transform = 'scale(1)';
            }
        });
    });
}

// Adicionar indicador visual de swipe na tela de bloqueio
function addSwipeIndicator() {
    if (window.location.pathname.includes('lock-screen.html')) {
        const unlockHint = document.querySelector('.unlock-hint');
        if (unlockHint) {
            unlockHint.innerHTML = `
                <i class="fas fa-chevron-up"></i>
                <span>Deslize para cima com o mouse para desbloquear</span>
            `;
        }
    }
}

// Executar quando a página carregar
addSwipeIndicator();