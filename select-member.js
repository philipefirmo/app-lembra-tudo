// Dados dos membros da família (sincronizado com family.js)
let familyMembers = [
    {
        id: 'maria_rosa',
        name: 'Maria Rosa Campos',
        role: 'Mãe',
        avatar: '👵',
        status: 'online',
        description: 'Usuária principal - Idosa'
    },
    {
        id: 'ana_campos',
        name: 'Ana Campos',
        role: 'Filha',
        avatar: '👩',
        status: 'online',
        description: 'Cuidadora principal'
    }
];

// Inicialização da página
document.addEventListener('DOMContentLoaded', function() {
    loadFamilyMembers();
    updateTime();
});

// Carregar membros da família
function loadFamilyMembers() {
    const grid = document.getElementById('familyMembersGrid');
    grid.innerHTML = '';

    familyMembers.forEach(member => {
        const memberCard = createMemberCard(member);
        grid.appendChild(memberCard);
    });
}

// Criar card do membro
function createMemberCard(member) {
    const card = document.createElement('div');
    card.className = 'member-card';
    card.onclick = () => selectMember(member);

    const statusClass = member.status === 'online' ? 'status-online' : 'status-offline';
    const statusText = member.status === 'online' ? 'Online' : 'Offline';

    card.innerHTML = `
        <div class="member-avatar">
            <span class="avatar-emoji">${member.avatar}</span>
            <div class="status-indicator ${statusClass}"></div>
        </div>
        <div class="member-info">
            <h3 class="member-name">${member.name}</h3>
            <p class="member-role">${member.role}</p>
            <p class="member-status">${statusText}</p>
        </div>
        <div class="member-action">
            <span class="action-icon">➕</span>
        </div>
    `;

    return card;
}

// Selecionar membro e navegar para adicionar lembrete
function selectMember(member) {
    // Salvar o membro selecionado no localStorage
    localStorage.setItem('selectedMember', JSON.stringify(member));
    
    // Navegar para a página de adicionar lembrete
    window.location.href = 'add-reminder.html';
}

// Adicionar lembrete para todos
function addForEveryone() {
    const allMembers = {
        id: 'everyone',
        name: 'Toda a Família',
        role: 'Todos',
        avatar: '👥',
        status: 'multiple'
    };
    
    localStorage.setItem('selectedMember', JSON.stringify(allMembers));
    window.location.href = 'add-reminder.html';
}

// Atualizar horário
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

// Funções de navegação
function goBack() {
    window.history.back();
}

function goToHome() {
    window.location.href = 'home-screen.html';
}

function goToFamily() {
    window.location.href = 'family.html';
}

function goToReminders() {
    window.location.href = 'index.html';
}

// Atualizar horário a cada minuto
setInterval(updateTime, 60000);