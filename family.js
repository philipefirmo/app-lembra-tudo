// Dados simulados de membros da família
let familyMembers = [
    {
        id: 1,
        name: 'Maria Rosa Campos',
        email: 'maria.rosa@email.com',
        role: 'user',
        avatar: '👵',
        status: 'online',
        lastActivity: new Date(Date.now() - 30 * 60 * 1000), // 30 min atrás
        joinedDate: new Date('2024-01-15')
    },
    {
        id: 2,
        name: 'Priscila Campos',
        email: 'priscila@email.com',
        role: 'admin',
        avatar: '👩',
        status: 'online',
        lastActivity: new Date(Date.now() - 10 * 60 * 1000), // 10 min atrás
        joinedDate: new Date('2024-01-20')
    },
    {
        id: 3,
        name: 'Ricardo Campos',
        email: 'ricardo@email.com',
        role: 'editor',
        avatar: '👨',
        status: 'offline',
        lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2h atrás
        joinedDate: new Date('2024-02-01')
    }
];

// Dados simulados de atividades
let familyActivities = [
    {
        id: 1,
        type: 'reminder_added',
        user: 'Priscila Campos',
        userAvatar: '👩',
        action: 'adicionou um lembrete',
        details: 'Consulta médica com Dr. Silva às 14:30',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        category: 'saude',
        targetUser: 'Maria Rosa Campos',
        forUser: 'Mãe'
    },
    {
        id: 2,
        type: 'reminder_added',
        user: 'Ricardo Campos',
        userAvatar: '👨',
        action: 'adicionou um lembrete',
        details: 'Comprar medicamentos na farmácia às 10:00',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        category: 'saude',
        targetUser: 'Maria Rosa Campos',
        forUser: 'Mãe'
    },
    {
        id: 3,
        type: 'reminder_added',
        user: 'Priscila Campos',
        userAvatar: '👩',
        action: 'adicionou um lembrete',
        details: 'Ligar para a tia Rosa às 15:30',
        timestamp: new Date(Date.now() - 45 * 60 * 1000),
        category: 'social',
        targetUser: 'Maria Rosa Campos',
        forUser: 'Mãe'
    },
    {
        id: 4,
        type: 'reminder_added',
        user: 'Priscila Campos',
        userAvatar: '👩',
        action: 'adicionou um lembrete',
        details: 'Almoçar com os amigos às 12:30',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        category: 'social',
        targetUser: 'Maria Rosa Campos',
        forUser: 'Mãe'
    },
    {
        id: 5,
        type: 'reminder_added',
        user: 'Priscila Campos',
        userAvatar: '👩',
        action: 'adicionou um lembrete',
        details: 'Tomar vitamina D às 20:00',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        category: 'saude',
        targetUser: 'Maria Rosa Campos',
        forUser: 'Mãe'
    },
    {
        id: 7,
        type: 'where_is_added',
        user: 'Ricardo Campos',
        userAvatar: '👨',
        action: 'ajudou a encontrar',
        details: 'Óculos de leitura - estão na mesa da sala',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        category: 'objetos',
        targetUser: 'Maria Rosa Campos',
        forUser: 'Mãe'
    },
    {
        id: 8,
        type: 'reminder_added',
        user: 'Priscila Campos',
        userAvatar: '👩',
        action: 'adicionou um lembrete',
        details: 'Exercícios de fisioterapia às 09:00',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        category: 'saude',
        targetUser: 'Maria Rosa Campos',
        forUser: 'Mãe'
    },
    {
        id: 9,
        type: 'where_is_added',
        user: 'Ricardo Campos',
        userAvatar: '👨',
        action: 'ajudou a encontrar',
        details: 'Controle da TV - está no sofá',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        category: 'objetos',
        targetUser: 'Maria Rosa Campos',
        forUser: 'Mãe'
    }
];

// Inicializar página
document.addEventListener('DOMContentLoaded', function() {
    loadFamilyMembers();
    loadRecentActivities();
    updateTime();
    setInterval(updateTime, 60000); // Atualizar a cada minuto
});

// Carregar membros da família
function loadFamilyMembers() {
    const membersList = document.getElementById('membersList');
    membersList.innerHTML = '';

    familyMembers.forEach(member => {
        const memberCard = document.createElement('div');
        memberCard.className = 'member-card';
        memberCard.innerHTML = `
            <div class="member-avatar">
                <span class="avatar-emoji">${member.avatar}</span>
                <span class="status-indicator ${member.status}"></span>
            </div>
            <div class="member-info">
                <h3>${member.name}</h3>
                <p class="member-email">${member.email}</p>
                <p class="member-role">${getRoleText(member.role)}</p>
                <p class="last-activity">Última atividade: ${formatTimeAgo(member.lastActivity)}</p>
            </div>
            <div class="member-actions">
                <button class="action-btn" onclick="viewMemberDetails(${member.id})" title="Ver detalhes">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn" onclick="editMemberRole(${member.id})" title="Editar permissões">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn danger" onclick="removeMember(${member.id})" title="Remover">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        membersList.appendChild(memberCard);
    });
}

// Carregar atividades recentes
function loadRecentActivities() {
    const activitiesList = document.getElementById('activitiesList');
    activitiesList.innerHTML = '';
    
    // Obter usuário logado
    const currentUser = localStorage.getItem('currentUser') || 'Você';
    
    // Carregar atividades do localStorage
    const storedActivities = JSON.parse(localStorage.getItem('familyActivities') || '[]');
    const allActivities = [...storedActivities, ...familyActivities];
    
    // Filtrar apenas atividades adicionadas para o usuário logado por outros membros
    const filteredActivities = allActivities.filter(activity => 
        (activity.type === 'reminder_added' || 
         activity.type === 'where_is_added') &&
        (activity.targetUser === currentUser ||
         activity.forUser === currentUser) &&
        activity.user !== currentUser &&
        activity.user !== 'Você'
    );
    
    // Remover duplicatas e ordenar por timestamp
    const uniqueActivities = filteredActivities.filter((activity, index, self) => 
        index === self.findIndex(a => a.id === activity.id)
    ).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    uniqueActivities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        activityItem.onclick = () => showActivityDetails(activity.id);
        
        // Simplificar exibição para mostrar apenas: o que foi adicionado, por quem e quando concluído
        let actionText = '';
        let detailsText = '';
        
        if (activity.type === 'reminder_added' || activity.type === 'where_is_added') {
            actionText = 'adicionou';
            detailsText = activity.details;
        } else if (activity.type === 'reminder_completed') {
            actionText = 'concluiu';
            detailsText = activity.details;
        }
        
        activityItem.innerHTML = `
            <div class="activity-avatar">
                <span>${activity.userAvatar}</span>
            </div>
            <div class="activity-content">
                <div class="activity-header">
                    <span class="activity-user">${activity.user}</span>
                    <span class="activity-time">${formatTimeAgo(activity.timestamp)}</span>
                </div>
                <div class="activity-action">
                    <i class="fas ${getActivityIcon(activity.type)}"></i>
                    <span>${actionText}: ${detailsText}</span>
                </div>
            </div>
        `;
        activitiesList.appendChild(activityItem);
    });
}

// Funções auxiliares
function getRoleText(role) {
    const roles = {
        'admin': 'Administrador',
        'editor': 'Editor',
        'viewer': 'Visualizador',
        'user': 'Usuário Principal'
    };
    return roles[role] || role;
}

function getActivityIcon(type) {
    const icons = {
        'reminder_added': 'fa-plus-circle',
        'reminder_completed': 'fa-check-circle',
        'reminder_edited': 'fa-edit',
        'reminder_deleted': 'fa-trash',
        'where_is_added': 'fa-map-marker-alt'
    };
    return icons[type] || 'fa-info-circle';
}

function getCategoryText(category) {
    const categories = {
        'saude': 'Saúde',
        'medicamento': 'Medicamento',
        'estudo': 'Estudo',
        'trabalho': 'Trabalho',
        'compras': 'Compras'
    };
    return categories[category] || category;
}

function formatTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}min atrás`;
    if (hours < 24) return `${hours}h atrás`;
    return `${days}d atrás`;
}

function updateTime() {
    loadRecentActivities(); // Atualizar tempos relativos
}

// Modais
function showAddMemberModal() {
    const modal = document.getElementById('addMemberModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    // Ocultar microfone flutuante se existir
    if (floatingMic) {
        floatingMic.style.display = 'none';
    }
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
}

function hideAddMemberModal() {
    const modal = document.getElementById('addMemberModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    modal.classList.remove('show');
    setTimeout(() => {
        modal.classList.add('hidden');
        // Limpar campos
        document.getElementById('memberEmail').value = '';
        document.getElementById('memberName').value = '';
        document.getElementById('memberRole').value = 'viewer';
    }, 300);
    
    // Mostrar microfone flutuante novamente se existir
    if (floatingMic) {
        floatingMic.style.display = 'flex';
    }
}

function showActivityDetails(activityId) {
    const activity = familyActivities.find(a => a.id === activityId);
    if (!activity) return;

    const detailsContainer = document.getElementById('activityDetails');
    detailsContainer.innerHTML = `
        <div class="activity-detail-card">
            <div class="detail-header">
                <span class="detail-avatar">${activity.userAvatar}</span>
                <div>
                    <h4>${activity.user}</h4>
                    <p>${activity.timestamp.toLocaleString('pt-BR')}</p>
                </div>
            </div>
            <div class="detail-content">
                <div class="detail-action">
                    <i class="fas ${getActivityIcon(activity.type)}"></i>
                    <strong>${activity.action}</strong>
                </div>
                <div class="detail-description">
                    <p>${activity.details}</p>
                </div>
                <div class="detail-category">
                    <span class="category-tag ${activity.category}">${getCategoryText(activity.category)}</span>
                </div>
            </div>
        </div>
    `;
    
    const modal = document.getElementById('activityModal');
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
}

function hideActivityModal() {
    const modal = document.getElementById('activityModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Adicionar membro da família
function addFamilyMember() {
    const email = document.getElementById('memberEmail').value.trim();
    const name = document.getElementById('memberName').value.trim();
    const role = document.getElementById('memberRole').value;

    if (!email || !name) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }

    // Verificar se o email já existe
    if (familyMembers.some(member => member.email === email)) {
        alert('Este email já está cadastrado na família.');
        return;
    }

    // Simular envio de convite
    const newMember = {
        id: Date.now(),
        name: name,
        email: email,
        role: role,
        avatar: '👤',
        status: 'pending',
        lastActivity: new Date(),
        joinedDate: new Date()
    };

    familyMembers.push(newMember);
    
    // Adicionar atividade
    familyActivities.unshift({
        id: Date.now(),
        type: 'member_invited',
        user: 'Você',
        userAvatar: '👤',
        action: 'convidou um novo membro',
        details: `${name} (${email})`,
        timestamp: new Date(),
        category: 'familia'
    });

    loadFamilyMembers();
    loadRecentActivities();
    hideAddMemberModal();
    
    alert(`Convite enviado para ${name}!`);
}

// Ações dos membros
function viewMemberDetails(memberId) {
    showMemberDetails(memberId);
    
    // Adicionar atividade
    familyActivities.unshift({
        id: Date.now(),
        type: 'member_viewed',
        user: 'Você',
        userAvatar: '👤',
        action: 'visualizou detalhes',
        details: `de ${member.name}`,
        timestamp: new Date(),
        category: 'familia'
    });
    
    loadRecentActivities();
}

function editMemberRole(memberId) {
    const member = familyMembers.find(m => m.id === memberId);
    if (member) {
        // Preencher dados do modal
        document.getElementById('editRoleMemberName').textContent = member.name;
        document.getElementById('editRoleCurrentRole').textContent = getRoleText(member.role);
        
        // Definir valor atual no select
        document.getElementById('newRoleSelect').value = member.role;
        
        // Armazenar ID do membro para uso posterior
        document.getElementById('editRoleModal').dataset.memberId = memberId;
        
        // Mostrar modal
        const modal = document.getElementById('editRoleModal');
        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);
    }
}

function confirmRoleEdit() {
    const modal = document.getElementById('editRoleModal');
    const memberId = parseInt(modal.dataset.memberId);
    const newRole = document.getElementById('newRoleSelect').value;
    
    const member = familyMembers.find(m => m.id === memberId);
    if (member && member.role !== newRole) {
        const oldRole = member.role;
        member.role = newRole;
        
        // Adicionar atividade
        familyActivities.unshift({
            id: Date.now(),
            type: 'role_changed',
            user: 'Você',
            userAvatar: '👤',
            action: 'alterou função',
            details: `de ${member.name} de ${getRoleText(oldRole)} para ${getRoleText(member.role)}`,
            timestamp: new Date(),
            category: 'familia'
        });
        
        loadFamilyMembers();
        loadRecentActivities();
        
        // Fechar modal e mostrar sucesso
        hideEditRoleModal();
        showSuccessModal('Função alterada com sucesso!');
    } else {
        hideEditRoleModal();
    }
}

function removeMember(memberId) {
    const member = familyMembers.find(m => m.id === memberId);
    if (member) {
        // Preencher dados do modal
        document.getElementById('removeMemberName').textContent = member.name;
        
        // Armazenar ID do membro para uso posterior
        document.getElementById('confirmRemoveModal').dataset.memberId = memberId;
        
        // Mostrar modal
        const modal = document.getElementById('confirmRemoveModal');
        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);
    }
}

function confirmRemoveMember() {
    const modal = document.getElementById('confirmRemoveModal');
    const memberId = parseInt(modal.dataset.memberId);
    
    const member = familyMembers.find(m => m.id === memberId);
    if (member) {
        const memberIndex = familyMembers.findIndex(m => m.id === memberId);
        familyMembers.splice(memberIndex, 1);
        
        // Adicionar atividade
        familyActivities.unshift({
            id: Date.now(),
            type: 'member_removed',
            user: 'Você',
            userAvatar: '👤',
            action: 'removeu membro',
            details: `${member.name} foi removido da família`,
            timestamp: new Date(),
            category: 'familia'
        });
        
        loadFamilyMembers();
        loadRecentActivities();
        
        // Fechar modal e mostrar sucesso
        hideConfirmRemoveModal();
        showSuccessModal('Membro removido com sucesso!');
    }
}

// Navegação
function goBack() {
    window.history.back();
}

function goToHome() {
    window.location.href = 'index.html';
}

function goToReminders() {
    window.location.href = 'index.html';
}

function showSettings() {
    alert('Configurações em desenvolvimento!');
}

// Funções para controlar modais
function showMemberDetails(memberId) {
    const member = familyMembers.find(m => m.id === memberId);
    if (!member) return;

    const detailsContainer = document.getElementById('memberDetailsContent');
    const timeAgo = formatTimeAgo(member.lastActivity);
    const joinedDate = member.joinedDate.toLocaleDateString('pt-BR');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    // Ocultar microfone flutuante se existir
    if (floatingMic) {
        floatingMic.style.display = 'none';
    }
    
    detailsContainer.innerHTML = `
        <div class="member-detail-card">
            <div class="member-avatar-large">${member.avatar}</div>
            <h3>${member.name}</h3>
            <p><strong>Email:</strong> ${member.email}</p>
            <p><strong>Função:</strong> ${getRoleText(member.role)}</p>
            <p><strong>Status:</strong> ${member.status === 'online' ? 'online' : 'offline'}</p>
            <p><strong>Última Atividade:</strong> ${timeAgo}</p>
            <p><strong>Membro desde:</strong> ${joinedDate}</p>
        </div>
    `;
    
    const modal = document.getElementById('memberDetailsModal');
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
}

function hideMemberDetailsModal() {
    const modal = document.getElementById('memberDetailsModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    modal.classList.remove('show');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
    
    // Mostrar microfone flutuante novamente se existir
    if (floatingMic) {
        floatingMic.style.display = 'flex';
    }
}

function hideEditRoleModal() {
    const modal = document.getElementById('editRoleModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    modal.classList.remove('show');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
    
    // Mostrar microfone flutuante novamente se existir
    if (floatingMic) {
        floatingMic.style.display = 'flex';
    }
}

function hideConfirmRemoveModal() {
    const modal = document.getElementById('confirmRemoveModal');
    modal.classList.remove('show');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

function hideSuccessModal() {
    const modal = document.getElementById('successModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    modal.classList.remove('show');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
    
    // Mostrar microfone flutuante novamente se existir
    if (floatingMic) {
        floatingMic.style.display = 'flex';
    }
}

function showSuccessModal(message) {
    const modal = document.getElementById('successModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    // Ocultar microfone flutuante se existir
    if (floatingMic) {
        floatingMic.style.display = 'none';
    }
    
    modal.classList.remove('hidden');
    document.getElementById('successMessage').textContent = message;
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
    
    // Auto-fechar após 2 segundos
    setTimeout(() => {
        hideSuccessModal();
    }, 2000);
}

// Simular atividades em tempo real
setInterval(() => {
    if (Math.random() < 0.3) { // 30% de chance a cada intervalo
        const randomActivities = [
            {
                type: 'reminder_completed',
                user: 'Maria Rosa Campos',
                userAvatar: '👵',
                action: 'completou lembrete',
                details: 'Tomar medicamento',
                category: 'saude'
            },
            {
                type: 'location_shared',
                user: 'Ricardo Campos',
                userAvatar: '👨',
                action: 'compartilhou localização',
                details: 'Shopping Center',
                category: 'localizacao'
            },
            {
                type: 'item_found',
                user: 'Priscila Campos',
                userAvatar: '👩',
                action: 'encontrou item',
                details: 'Chaves do carro',
                category: 'objetos'
            }
        ];
        
        const randomActivity = randomActivities[Math.floor(Math.random() * randomActivities.length)];
        familyActivities.unshift({
            id: Date.now(),
            ...randomActivity,
            timestamp: new Date()
        });
        
        // Manter apenas as 20 atividades mais recentes
        if (familyActivities.length > 20) {
            familyActivities = familyActivities.slice(0, 20);
        }
        
        loadRecentActivities();
    }
}, 15000); // A cada 15 segundos

// Event listeners para fechar modais ao clicar fora
document.addEventListener('DOMContentLoaded', function() {
    // Modal de adicionar membro
    const addMemberModal = document.getElementById('addMemberModal');
    if (addMemberModal) {
        addMemberModal.addEventListener('click', function(e) {
            if (e.target === this) {
                hideAddMemberModal();
            }
        });
    }
    
    // Modal de detalhes do membro
    const memberDetailsModal = document.getElementById('memberDetailsModal');
    if (memberDetailsModal) {
        memberDetailsModal.addEventListener('click', function(e) {
            if (e.target === this) {
                hideMemberDetailsModal();
            }
        });
    }
    
    // Modal de editar função
    const editRoleModal = document.getElementById('editRoleModal');
    if (editRoleModal) {
        editRoleModal.addEventListener('click', function(e) {
            if (e.target === this) {
                hideEditRoleModal();
            }
        });
    }
    
    // Modal de confirmar remoção
    const confirmRemoveModal = document.getElementById('confirmRemoveModal');
    if (confirmRemoveModal) {
        confirmRemoveModal.addEventListener('click', function(e) {
            if (e.target === this) {
                hideConfirmRemoveModal();
            }
        });
    }
    
    // Modal de sucesso
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.addEventListener('click', function(e) {
            if (e.target === this) {
                hideSuccessModal();
            }
        });
    }
});