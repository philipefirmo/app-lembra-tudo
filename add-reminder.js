// Variáveis globais
let currentFamilyMember = {
    name: "Priscila Campos",
    role: "Filha",
    id: "priscila_campos"
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
    setupEventListeners();
    setDefaultDate();
    displaySelectedMemberInfo();
});

function initializePage() {
    // Carregar informações do familiar logado
    const memberName = document.getElementById('memberName');
    const memberRole = document.getElementById('memberRole');
    
    if (memberName && memberRole) {
        memberName.textContent = currentFamilyMember.name;
        memberRole.textContent = currentFamilyMember.role;
    }
    
    // Definir nome do usuário alvo no modal
    const targetName = document.getElementById('targetMemberName');
    if (targetName) {
        targetName.textContent = "Maria Rosa Campos"; // Nome do usuário principal
    }
}

// Exibir informações do membro selecionado
function displaySelectedMemberInfo() {
    const memberInfo = document.querySelector('.family-member-info');
    const selectedMember = getSelectedMember();
    
    if (memberInfo && selectedMember) {
        memberInfo.innerHTML = `
            <div class="member-avatar">${selectedMember.avatar}</div>
            <div class="member-details">
                <h3>Lembrete para: ${selectedMember.name}</h3>
                <p>${selectedMember.role}</p>
            </div>
        `;
        
        // Pré-selecionar o destinatário no formulário
        const recipientSelect = document.getElementById('reminderRecipient');
        if (recipientSelect && selectedMember.id !== 'everyone') {
            recipientSelect.value = selectedMember.id;
        }
    } else {
        // Fallback para o membro atual se não houver seleção
        displayFamilyMemberInfo();
    }
}

// Função original mantida para compatibilidade
function displayFamilyMemberInfo() {
    const memberInfo = document.querySelector('.family-member-info');
    if (memberInfo && currentFamilyMember) {
        memberInfo.innerHTML = `
            <div class="member-avatar">${currentFamilyMember.avatar}</div>
            <div class="member-details">
                <h3>${currentFamilyMember.name}</h3>
                <p>${currentFamilyMember.role}</p>
            </div>
        `;
    }
}

// Obter membro selecionado do localStorage
function getSelectedMember() {
    try {
        const selectedMember = localStorage.getItem('selectedMember');
        return selectedMember ? JSON.parse(selectedMember) : null;
    } catch (error) {
        console.error('Erro ao recuperar membro selecionado:', error);
        return null;
    }
}

function setupEventListeners() {
    // Formulário de lembrete
    const form = document.getElementById('addReminderForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
    
    // Checkbox "Todo o dia"
    const allDayCheckbox = document.getElementById('allDayCheckbox');
    if (allDayCheckbox) {
        allDayCheckbox.addEventListener('change', toggleTimeInput);
    }
    
    // Select de recorrência
    const recurrentSelect = document.getElementById('reminderRecurrent');
    if (recurrentSelect) {
        recurrentSelect.addEventListener('change', toggleWeekDays);
    }
    
    // Fechar modal ao clicar fora
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.addEventListener('click', function(e) {
            if (e.target === successModal) {
                hideSuccessModal();
            }
        });
    }
}

function setDefaultDate() {
    const dateInput = document.getElementById('reminderDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    if (validateForm()) {
        const reminderData = collectFormData();
        saveReminder(reminderData);
        showSuccessModal(reminderData.recipientName);
        clearForm();
    }
}

function validateForm() {
    const text = document.getElementById('reminderText').value.trim();
    const date = document.getElementById('reminderDate').value;
    const selectedMember = getSelectedMember();
    
    if (!text) {
        alert('Por favor, insira a descrição do lembrete.');
        return false;
    }
    
    if (!selectedMember) {
        alert('Por favor, selecione para quem é o lembrete na página anterior.');
        return false;
    }
    
    if (!date) {
        alert('Por favor, selecione uma data.');
        return false;
    }
    
    const allDay = document.getElementById('allDayCheckbox').checked;
    const time = document.getElementById('reminderTime').value;
    
    if (!allDay && !time) {
        alert('Por favor, selecione um horário ou marque "Todo o dia".');
        return false;
    }
    
    return true;
}

function collectFormData() {
    const allDay = document.getElementById('allDayCheckbox').checked;
    const recurrent = document.getElementById('reminderRecurrent').value;
    const selectedMember = getSelectedMember();
    
    return {
        text: document.getElementById('reminderText').value.trim(),
        recipient: selectedMember ? selectedMember.id : null,
        recipientName: selectedMember ? selectedMember.name : 'Destinatário não selecionado',
        date: document.getElementById('reminderDate').value,
        time: allDay ? null : document.getElementById('reminderTime').value,
        allDay: allDay,
        recurrent: recurrent,
        weekDays: recurrent === 'weekly' ? getSelectedWeekDays() : [],
        addedBy: currentFamilyMember.name,
        addedById: currentFamilyMember.id,
        createdAt: new Date().toISOString()
    };
}

function getSelectedWeekDays() {
    const weekDaysGroup = document.getElementById('weekDaysGroup');
    if (!weekDaysGroup || weekDaysGroup.style.display === 'none') {
        return [];
    }
    
    const checkboxes = weekDaysGroup.querySelectorAll('input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => parseInt(cb.value));
}

function saveReminder(reminderData) {
    // Carregar lembretes existentes do localStorage
    let reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    
    // Adicionar novo lembrete
    reminders.push(reminderData);
    
    // Salvar de volta no localStorage
    localStorage.setItem('reminders', JSON.stringify(reminders));
    
    // Log da atividade familiar
    logFamilyActivity('reminder', 'added', {
        reminderText: reminderData.text,
        category: reminderData.category,
        date: reminderData.date,
        time: reminderData.time
    });
}

function logFamilyActivity(type, action, details) {
    const activity = {
        id: Date.now(),
        type: type,
        action: action,
        details: details,
        memberName: currentFamilyMember.name,
        memberRole: currentFamilyMember.role,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString('pt-BR'),
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
    
    let activities = JSON.parse(localStorage.getItem('familyActivities')) || [];
    activities.unshift(activity); // Adicionar no início
    
    // Manter apenas os últimos 100 registros
    if (activities.length > 100) {
        activities = activities.slice(0, 100);
    }
    
    localStorage.setItem('familyActivities', JSON.stringify(activities));
}

function toggleTimeInput() {
    const allDayCheckbox = document.getElementById('allDayCheckbox');
    const timeInput = document.getElementById('reminderTime');
    
    if (allDayCheckbox && timeInput) {
        timeInput.disabled = allDayCheckbox.checked;
        if (allDayCheckbox.checked) {
            timeInput.value = '';
        }
    }
}

function toggleWeekDays() {
    const recurrentSelect = document.getElementById('reminderRecurrent');
    const weekDaysGroup = document.getElementById('weekDaysGroup');
    
    if (recurrentSelect && weekDaysGroup) {
        if (recurrentSelect.value === 'weekly') {
            weekDaysGroup.style.display = 'block';
        } else {
            weekDaysGroup.style.display = 'none';
            // Desmarcar todos os checkboxes
            const checkboxes = weekDaysGroup.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(cb => cb.checked = false);
        }
    }
}

function showSuccessModal(recipientName) {
    const modal = document.getElementById('successModal');
    const targetNameElement = document.getElementById('targetMemberName');
    
    if (modal) {
        // Atualizar o nome do destinatário no modal
        if (targetNameElement && recipientName) {
            targetNameElement.textContent = recipientName;
        }
        
        modal.classList.remove('hidden');
        modal.classList.add('show');
        
        // Auto-fechar após 5 segundos
        setTimeout(() => {
            hideSuccessModal();
        }, 5000);
    }
}

function hideSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('show');
    }
}

function clearForm() {
    // Limpar campos do formulário
    document.getElementById('reminderText').value = '';
    document.getElementById('reminderDate').value = '';
    document.getElementById('reminderTime').value = '';
    document.getElementById('reminderRecurrent').value = 'none';
    
    // Resetar checkbox "Todo o dia" e reabilitar campo de hora
    const allDayCheckbox = document.getElementById('allDayCheckbox');
    const timeInput = document.getElementById('reminderTime');
    
    if (allDayCheckbox) {
        allDayCheckbox.checked = false;
    }
    if (timeInput) {
        timeInput.disabled = false;
    }
    
    // Ocultar grupo de dias da semana
    toggleWeekDays();
    
    // Desmarcar checkboxes
    const checkboxes = document.querySelectorAll('#weekDaysGroup input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    
    // Definir data padrão
    setDefaultDate();
}



// Funções de navegação
function goBack() {
    window.history.back();
}

function addAnotherReminder() {
    hideSuccessModal();
    clearForm();
    
    // Focar no primeiro campo
    const firstField = document.getElementById('reminderText');
    if (firstField) {
        firstField.focus();
    }
}

function goToMainApp() {
    window.location.href = 'index.html';
}

// Atalhos de teclado
document.addEventListener('keydown', function(e) {
    // ESC para fechar modal
    if (e.key === 'Escape') {
        hideSuccessModal();
    }
    
    // Ctrl+Enter para salvar
    if (e.ctrlKey && e.key === 'Enter') {
        const form = document.getElementById('addReminderForm');
        if (form) {
            form.dispatchEvent(new Event('submit'));
        }
    }
});