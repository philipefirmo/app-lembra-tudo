// Variáveis globais
let isListening = false;
let recognition;
let synthesis = window.speechSynthesis;
let currentSection = 'reminders';

// Dados do usuário logado
const loggedUser = {
    name: "Maria Rosa Campos",
    avatar: "user-avatar.png"
};

// Função para mostrar perfil do usuário logado
function showUserProfile() {
    const userInfo = document.getElementById('userInfo');
    const userName = document.getElementById('userName');
    if (userInfo && userName) {
        userName.textContent = loggedUser.name;
        userInfo.style.display = 'flex';
    }
}

// Chamar a função ao carregar a página
window.addEventListener('DOMContentLoaded', () => {
    showUserProfile();
});

// Dados de exemplo
let reminders = [
    {
        id: 1,
        text: "Tomar remédio de Pressão",
        time: "08:00",
        date: new Date().toISOString().split('T')[0],
        category: "saúde",
        urgent: true,
        addedBy: "Você"
    },
    {
        id: 2,
        text: "Consulta com Dr. Carlos",
        time: "14:30",
        date: new Date().toISOString().split('T')[0],
        category: "saúde",
        urgent: false,
        addedBy: "Priscila (Filha)"
    },
    {
        id: 4,
        text: "Comprar remédio",
        time: "10:00",
        date: new Date().toISOString().split('T')[0],
        category: "saúde",
        urgent: false,
        addedBy: "Ricardo (Filho)"
    }
,
    {
        id: 7,
        text: "Almoçar na casa da Rosa",
        time: "12:30",
        date: new Date().toISOString().split('T')[0],
        category: "social",
        urgent: false,
        addedBy: "Ricardo (Filho)"
    },
    {
        id: 8,
        text: "Tomar vitamina D",
        time: "20:00",
        date: new Date().toISOString().split('T')[0],
        category: "saúde",
        urgent: false,
        addedBy: "Priscila (Filha)"
    }
];

let whereIsItems = [
    {
        id: 1,
        object: "Óculos de leitura",
        location: "Gaveta da mesa da sala",
        dateAdded: "2024-01-15",
        timeAdded: "14:30",
        addedBy: "Você"
    },
    {
        id: 2,
        object: "Chaves do carro",
        location: "Gancho na cozinha",
        dateAdded: "2024-01-14",
        timeAdded: "09:15",
        addedBy: "Priscila (Filha)"
    },
    {
        id: 3,
        object: "Remédios",
        location: "Armário do banheiro, prateleira de cima",
        dateAdded: "2024-01-13",
        timeAdded: "16:45",
        addedBy: "Ricardo (Filho)"
    },
    {
        id: 4,
        object: "Documentos importantes",
        location: "Gaveta do criado-mudo",
        dateAdded: "2024-01-12",
        timeAdded: "11:20",
        addedBy: "Priscila (Filha)"
    },
    {
        id: 5,
        object: "Carteira",
        location: "Mesa da entrada",
        dateAdded: "2024-01-16",
        timeAdded: "08:45",
        addedBy: "Ricardo (Filho)"
    }
];

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    initializeSpeechRecognition();
    setupEventListeners();
    displayReminders();
    speakWelcome();
});

// Verificar status de login
function checkLoginStatus() {
    const userData = localStorage.getItem('userData');
    if (userData) {
        const user = JSON.parse(userData);
        const userInfo = document.getElementById('userInfo');
        const userName = document.getElementById('userName');
        
        if (userInfo && userName) {
            userName.textContent = user.name;
            userInfo.style.display = 'flex';
        }
    } else {
        // Redirecionar para login se não estiver logado
        // window.location.href = 'login.html';
    }
}

// Função de logout
function logout() {
    if (confirm('Tem certeza que deseja sair?')) {
        localStorage.removeItem('userData');
        localStorage.removeItem('isLoggedIn');
        window.location.href = 'login.html';
    }
}

// Registrar atividade familiar
function logFamilyActivity(type, action, details, category) {
    const userData = localStorage.getItem('userData');
    if (!userData) return;
    
    const user = JSON.parse(userData);
    const activity = {
        id: Date.now(),
        type: type,
        user: user.name,
        userAvatar: user.avatar || '👤',
        action: action,
        details: details,
        timestamp: new Date(),
        category: category
    };
    
    // Salvar atividade no localStorage
    let familyActivities = JSON.parse(localStorage.getItem('familyActivities') || '[]');
    familyActivities.unshift(activity);
    
    // Manter apenas as 50 atividades mais recentes
    if (familyActivities.length > 50) {
        familyActivities = familyActivities.slice(0, 50);
    }
    
    localStorage.setItem('familyActivities', JSON.stringify(familyActivities));
}

// Configuração do reconhecimento de voz
function initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
    } else if ('SpeechRecognition' in window) {
        recognition = new SpeechRecognition();
    } else {
        console.log('Reconhecimento de voz não suportado');
        document.getElementById('voiceStatus').textContent = 'Reconhecimento de voz não disponível neste navegador';
        return;
    }

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'pt-BR';

    recognition.onstart = function() {
        isListening = true;
        updateVoiceButton();
        updateVoiceStatus('Escutando... Fale agora!');
    };

    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        displayTranscription(transcript);
        processVoiceCommand(transcript);
    };

    recognition.onerror = function(event) {
        console.error('Erro no reconhecimento:', event.error);
        updateVoiceStatus('Erro ao reconhecer voz. Tente novamente.');
        isListening = false;
        updateVoiceButton();
    };

    recognition.onend = function() {
        isListening = false;
        updateVoiceButton();
        updateVoiceStatus('Pronto para ouvir...');
    };
}

// Event listeners
function setupEventListeners() {
    // Configurar microfone flutuante
    const floatingVoiceBtn = document.getElementById('floatingVoiceBtn');
    if (floatingVoiceBtn) {
        floatingVoiceBtn.addEventListener('click', toggleVoiceRecognition);
    }

    // Modal events
    const saveReminderBtn = document.getElementById('saveReminder');
    const cancelReminderBtn = document.getElementById('cancelReminder');
    
    if (saveReminderBtn) {
        saveReminderBtn.addEventListener('click', saveNewReminder);
    }
    
    if (cancelReminderBtn) {
        cancelReminderBtn.addEventListener('click', closeAddReminderModal);
    }
    
    // Recorrência change event
    document.getElementById('reminderRecurrent').addEventListener('change', toggleWeekDays);
    
    // Todo o dia checkbox event
    const allDayCheckbox = document.getElementById('allDayCheckbox');
    const timeInput = document.getElementById('reminderTime');
    
    if (allDayCheckbox && timeInput) {
        allDayCheckbox.addEventListener('change', function() {
            if (this.checked) {
                timeInput.disabled = true;
                timeInput.value = '';
                timeInput.style.opacity = '0.5';
            } else {
                timeInput.disabled = false;
                timeInput.style.opacity = '1';
            }
        });
    }
    
    // Definir data padrão como hoje
    document.getElementById('reminderDate').value = new Date().toISOString().split('T')[0];
}

// Controle do reconhecimento de voz
function toggleVoiceRecognition() {
    if (!recognition) {
        speak('Reconhecimento de voz não está disponível.');
        return;
    }

    if (isListening) {
        recognition.stop();
    } else {
        recognition.start();
    }
}

// Atualizar botão de voz
function updateVoiceButton() {
    const floatingVoiceBtn = document.getElementById('floatingVoiceBtn');
    
    // Atualizar microfone flutuante
    if (floatingVoiceBtn) {
        if (isListening) {
            floatingVoiceBtn.classList.add('recording');
        } else {
            floatingVoiceBtn.classList.remove('recording');
        }
    }
}

// Atualizar status de voz
function updateVoiceStatus(message) {
    document.getElementById('voiceStatus').textContent = message;
}

// Exibir transcrição
function displayTranscription(text) {
    const transcriptionDiv = document.getElementById('transcription');
    transcriptionDiv.textContent = text;
    transcriptionDiv.classList.add('show');
}

// Processar comando de voz
function processVoiceCommand(command) {
    const lowerCommand = command.toLowerCase();
    
    // Comandos de consulta
    if (lowerCommand.includes('o que eu tenho') || lowerCommand.includes('compromissos')) {
        showTodayReminders();
        return;
    }
    
    if (lowerCommand.includes('onde') && (lowerCommand.includes('guardei') || lowerCommand.includes('está'))) {
        const object = extractObject(lowerCommand);
        findObject(object || lowerCommand);
        return;
    }
    
    // Comandos de navegação
    if (lowerCommand.includes('ver lembretes') || lowerCommand.includes('mostrar lembretes')) {
        showReminders();
        return;
    }
    
    // Comando para adicionar lembrete
    if (lowerCommand.includes('lembrar') || lowerCommand.includes('compromisso')) {
        showAddReminderModal(command);
        return;
    }
    
    // Comando para guardar objeto
    if (lowerCommand.includes('guardei') || lowerCommand.includes('coloquei')) {
        processWhereIsCommand(command);
        return;
    }
    
    // Comando não reconhecido
    speak('Desculpe, não entendi o comando. Tente dizer: "Lembrar de...", "O que eu tenho hoje?", ou "Onde guardei..."');
}

// Extrair objeto do comando
function extractObject(command) {
    const patterns = [
        /onde.*?guardei\s+(.*?)$/i,
        /onde.*?está\s+(.*?)$/i,
        /onde.*?ficou\s+(.*?)$/i
    ];
    
    for (let pattern of patterns) {
        const match = command.match(pattern);
        if (match) {
            return match[1].trim();
        }
    }
    return null;
}

// Encontrar objeto
function findObject(searchTerm) {
    const found = whereIsItems.find(item => 
        item.object.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    if (found) {
        speak(`Seus ${found.object} estão em: ${found.location}`);
        highlightWhereIsItem(found.id);
    } else {
        speak('Desculpe, não encontrei informações sobre onde você guardou isso.');
    }
}

// Processar comando "onde guardei"
function processWhereIsCommand(command) {
    const patterns = [
        /guardei\s+(.*?)\s+na?\s+(.*?)$/i,
        /coloquei\s+(.*?)\s+na?\s+(.*?)$/i,
        /deixei\s+(.*?)\s+na?\s+(.*?)$/i
    ];
    
    let object = null;
    let location = null;
    
    for (let pattern of patterns) {
        const match = command.match(pattern);
        if (match) {
            object = match[1].trim();
            location = match[2].trim();
            break;
        }
    }
    
    if (object && location) {
        // Obter usuário atual
        const userData = localStorage.getItem('userData');
        const currentUser = userData ? JSON.parse(userData) : null;
        const addedBy = currentUser ? currentUser.name : 'Você';
        
        // Criar novo item
        const newItem = {
            id: whereIsItems.length + 1,
            object: object,
            location: location,
            dateAdded: new Date().toISOString().split('T')[0],
            timeAdded: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            addedBy: addedBy
        };
        
        whereIsItems.push(newItem);
        saveWhereIsItemsToStorage();
        
        speak(`Anotado! ${object} guardado em: ${location}`);
        
        // Atualizar exibição se estiver na seção
        if (currentSection === 'whereIs') {
            displayWhereIsItems();
        }
    } else {
        speak('Para salvar onde você guardou algo, use o formato: "Guardei meus óculos na gaveta da sala"');
    }
}

// Mostrar lembretes de hoje
function showTodayReminders() {
    const today = new Date().toISOString().split('T')[0];
    const todayReminders = reminders.filter(r => r.date === today);
    
    if (todayReminders.length === 0) {
        speak('Você não tem compromissos para hoje.');
        return;
    }
    
    // Ordenar lembretes de hoje: primeiro os com horário específico, depois os de "todo o dia"
    todayReminders.sort((a, b) => {
        // Lembretes com horário específico vêm primeiro
        if (a.allDay && !b.allDay) return 1;
        if (!a.allDay && b.allDay) return -1;
        // Se ambos têm horário específico ou ambos são "todo o dia", ordenar por horário
        return a.time.localeCompare(b.time);
    });
    
    let message = `Você tem ${todayReminders.length} compromisso${todayReminders.length > 1 ? 's' : ''} para hoje: `;
    todayReminders.forEach((reminder, index) => {
        if (reminder.allDay) {
            message += `${index + 1}. ${reminder.text} para ${reminder.time}. `;
        } else {
            message += `${index + 1}. ${reminder.text} às ${reminder.time}. `;
        }
    });
    
    speak(message);
    showToday();
}

// Mostrar modal de adicionar lembrete
// Mostrar modal de seleção de destinatário
function showAddReminderModal(command = '') {
    const modal = document.getElementById('reminderTargetModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    // Ocultar microfone flutuante
    if (floatingMic) {
        floatingMic.style.display = 'none';
    }
    
    // Armazenar comando de voz para usar depois
    if (command) {
        window.pendingVoiceCommand = command;
    }
    
    modal.classList.remove('hidden');
    modal.classList.add('show');
}

// Função para selecionar o destinatário do lembrete
function selectReminderTarget(target) {
    hideReminderTargetModal();
    
    if (target === 'self') {
        // Abrir modal normal para adicionar lembrete para si
        showDirectAddReminderModal();
    } else {
        // Redirecionar para página de seleção de membro
        window.location.href = 'select-member.html';
    }
}

// Ocultar modal de seleção de destinatário
function hideReminderTargetModal() {
    const modal = document.getElementById('reminderTargetModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    modal.classList.remove('show');
    modal.classList.add('hidden');
    
    // Mostrar microfone flutuante novamente
    if (floatingMic) {
        floatingMic.style.display = 'flex';
    }
}

// Mostrar modal de adicionar lembrete diretamente (para si mesmo)
function showDirectAddReminderModal() {
    const modal = document.getElementById('addReminderModal');
    const textInput = document.getElementById('reminderText');
    
    // Preencher com comando de voz se houver
    if (window.pendingVoiceCommand) {
        textInput.value = window.pendingVoiceCommand;
        window.pendingVoiceCommand = null;
    }
    
    modal.classList.remove('hidden');
    modal.classList.add('show');
    textInput.focus();
}

// Fechar modal de adicionar lembrete
function closeAddReminderModal() {
    const modal = document.getElementById('addReminderModal');
    const floatingMic = document.getElementById('floatingVoiceBtn');
    
    modal.classList.remove('show');
    modal.classList.add('hidden');
    
    // Mostrar microfone flutuante novamente
    if (floatingMic) {
        floatingMic.style.display = 'flex';
    }
    
    // Limpar formulário
    document.getElementById('reminderText').value = '';
    document.getElementById('reminderTime').value = '';
    document.getElementById('reminderRecurrent').value = 'none';
    document.getElementById('weekDaysGroup').style.display = 'none';
    
    // Resetar checkbox "Todo o dia" e reabilitar campo de hora
    const allDayCheckbox = document.getElementById('allDayCheckbox');
    const timeInput = document.getElementById('reminderTime');
    if (allDayCheckbox) {
        allDayCheckbox.checked = false;
    }
    if (timeInput) {
        timeInput.disabled = false;
        timeInput.style.opacity = '1';
    }
    
    // Desmarcar checkboxes
    const checkboxes = document.querySelectorAll('#weekDaysGroup input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
}

// Toggle dias da semana
function toggleWeekDays() {
    const recurrent = document.getElementById('reminderRecurrent').value;
    const weekDaysGroup = document.getElementById('weekDaysGroup');
    
    if (recurrent === 'weekly') {
        weekDaysGroup.style.display = 'block';
    } else {
        weekDaysGroup.style.display = 'none';
    }
}

// Salvar novo lembrete
function saveNewReminder() {
    const text = document.getElementById('reminderText').value.trim();
    const date = document.getElementById('reminderDate').value;
    const time = document.getElementById('reminderTime').value;
    const recurrent = document.getElementById('reminderRecurrent').value;
    const isAllDay = document.getElementById('allDayCheckbox').checked;
    
    if (!text) {
        speak('Por favor, digite uma descrição para o lembrete.');
        return;
    }
    
    if (!date) {
        speak('Por favor, selecione uma data.');
        return;
    }
    
    if (!isAllDay && !time) {
        speak('Por favor, selecione um horário ou marque como "Todo o dia".');
        return;
    }
    
    // Obter usuário atual
    const userData = localStorage.getItem('userData');
    const currentUser = userData ? JSON.parse(userData) : null;
    const addedBy = currentUser ? currentUser.name : 'Você';
    
    // Criar lembrete
    const newReminder = {
        id: reminders.length + 1,
        text: text,
        time: isAllDay ? 'Todo o dia' : time,
        date: date,
        category: 'geral',
        urgent: false,
        recurrent: recurrent,
        weekDays: recurrent === 'weekly' ? getSelectedWeekDays() : [],
        addedBy: addedBy,
        allDay: isAllDay
    };
    
    reminders.push(newReminder);
    saveRemindersToStorage();
    displayReminders();
    closeAddReminderModal();
    
    // Registrar atividade familiar
    logFamilyActivity('reminder_added', `adicionou um lembrete`, text, 'geral');
    
    speak('Lembrete salvo com sucesso!');
}

// Completar lembrete
// Salvar lembretes no localStorage
function saveRemindersToStorage() {
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

// Carregar lembretes do localStorage
function loadRemindersFromStorage() {
    const saved = localStorage.getItem('reminders');
    if (saved) {
        reminders = JSON.parse(saved);
    }
}

// Salvar itens "Onde Guardei" no localStorage
function saveWhereIsItemsToStorage() {
    localStorage.setItem('whereIsItems', JSON.stringify(whereIsItems));
}

// Carregar itens "Onde Guardei" do localStorage
function loadWhereIsItemsFromStorage() {
    const saved = localStorage.getItem('whereIsItems');
    if (saved) {
        whereIsItems = JSON.parse(saved);
    }
}

function completeReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
        reminder.completed = true;
        saveRemindersToStorage();
        displayReminders();
        
        // Registrar atividade familiar
        logFamilyActivity('reminder_completed', 'completou um lembrete', reminder.text, reminder.category);
        
        speak('Lembrete concluído!');
    }
}

// Deletar lembrete
function deleteReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (reminder && confirm('Tem certeza que deseja excluir este lembrete?')) {
        reminders = reminders.filter(r => r.id !== id);
        saveRemindersToStorage();
        displayReminders();
        
        // Registrar atividade familiar
        logFamilyActivity('reminder_deleted', 'removeu um lembrete', reminder.text, reminder.category);
        
        speak('Lembrete excluído!');
    }
}

// Obter dias da semana selecionados
function getSelectedWeekDays() {
    const checkboxes = document.querySelectorAll('#weekDaysGroup input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => parseInt(cb.value));
}

// Síntese de voz
function speak(text) {
    if (synthesis.speaking) {
        synthesis.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.8;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    synthesis.speak(utterance);
}

// Mensagem de boas-vindas
function speakWelcome() {
    setTimeout(() => {
        speak('Olá! Eu sou o Lembra-Tudo, seu assistente pessoal. Toque no botão do microfone e fale comigo!');
    }, 1000);
}

// Exibir lembretes (apenas de hoje em diante)
function displayReminders() {
    const container = document.getElementById('remindersContainer');
    container.innerHTML = '';
    
    const today = new Date().toISOString().split('T')[0];
    const futureReminders = reminders.filter(r => r.date >= today);
    
    if (futureReminders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; font-size: 18px;">Nenhum lembrete cadastrado para hoje ou futuro</p>';
        return;
    }
    
    // Ordenar lembretes: primeiro por data, depois lembretes com horário específico, e por último os de "todo o dia"
    futureReminders.sort((a, b) => {
        if (a.date !== b.date) {
            return a.date.localeCompare(b.date);
        }
        // Se ambos são do mesmo dia, lembretes com horário específico vêm primeiro
        if (a.allDay && !b.allDay) return 1;
        if (!a.allDay && b.allDay) return -1;
        // Se ambos têm horário específico ou ambos são "todo o dia", ordenar por horário
        return a.time.localeCompare(b.time);
    });
    
    futureReminders.forEach(reminder => {
        const reminderElement = createReminderElement(reminder);
        container.appendChild(reminderElement);
    });
}

// Criar elemento de lembrete
function createReminderElement(reminder) {
    const div = document.createElement('div');
    div.className = `reminder-item ${reminder.urgent ? 'urgent' : ''} ${isToday(reminder.date) ? 'today' : ''} ${reminder.completed ? 'completed' : ''} ${reminder.allDay ? 'all-day' : ''}`;
    
    const categoryIcon = getCategoryIcon(reminder.category);
    const timeDisplay = reminder.allDay ? `<span class="all-day-badge">📅 ${reminder.time}</span>` : `<span class="reminder-time">${reminder.time}</span>`;
    
    div.innerHTML = `
        <div class="reminder-header">
            ${timeDisplay}
            <div class="reminder-actions">
                ${!reminder.completed ? `<button onclick="completeReminder(${reminder.id})" class="complete-btn" title="Marcar como concluído"><i class="fas fa-check"></i></button>` : ''}
                <button onclick="deleteReminder(${reminder.id})" class="delete-btn" title="Excluir lembrete"><i class="fas fa-trash"></i></button>
            </div>
        </div>
        <div class="reminder-text">${reminder.text}</div>
        <div class="reminder-category">
            <i class="${categoryIcon}"></i>
            <span>${formatDate(reminder.date)}</span>
        </div>
        <div class="reminder-added-by">
            <i class="fas fa-user"></i>
            <span>Adicionado por: ${reminder.addedBy || 'Você'}</span>
        </div>
    `;
    
    return div;
}

// Verificar se é hoje
function isToday(date) {
    const today = new Date().toISOString().split('T')[0];
    return date === today;
}

// Ícone da categoria
function getCategoryIcon(category) {
    const icons = {
        'saúde': 'fas fa-heartbeat',
        'social': 'fas fa-users',
        'geral': 'fas fa-bell',
        'casa': 'fas fa-home'
    };
    return icons[category] || 'fas fa-bell';
}

// Formatar data
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (dateString === today.toISOString().split('T')[0]) {
        return 'Hoje';
    } else if (dateString === tomorrow.toISOString().split('T')[0]) {
        return 'Amanhã';
    } else {
        return date.toLocaleDateString('pt-BR');
    }
}

// Exibir seção "Onde Guardei"
function displayWhereIsItems() {
    const container = document.getElementById('whereIsContainer');
    container.innerHTML = '';
    
    if (whereIsItems.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; font-size: 18px;">Nenhum item cadastrado</p>';
        return;
    }
    
    whereIsItems.forEach(item => {
        const itemElement = createWhereIsElement(item);
        container.appendChild(itemElement);
    });
}

// Criar elemento "onde guardei"
function createWhereIsElement(item) {
    const div = document.createElement('div');
    div.className = 'where-item';
    div.id = `where-item-${item.id}`;
    
    const formattedDate = formatDateBR(item.dateAdded);
    
    div.innerHTML = `
        <i class="fas fa-map-marker-alt"></i>
        <div class="where-content">
            <div class="where-object">${item.object}</div>
            <div class="where-location">${item.location}</div>
            <div class="where-datetime">
                <i class="fas fa-clock"></i>
                Adicionado em ${formattedDate} às ${item.timeAdded}
            </div>
            <div class="where-added-by">
                <i class="fas fa-user"></i>
                <span>Adicionado por: ${item.addedBy || 'Você'}</span>
            </div>
        </div>
    `;
    
    return div;
}

// Formatar data para formato brasileiro
function formatDateBR(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR');
}

// Destacar item encontrado
function highlightWhereIsItem(itemId) {
    showWhereIs();
    setTimeout(() => {
        const element = document.getElementById(`where-item-${itemId}`);
        if (element) {
            element.style.background = '#fff3cd';
            element.style.border = '2px solid #ffc107';
            setTimeout(() => {
                element.style.background = '';
                element.style.border = '';
            }, 3000);
        }
    }, 500);
}

// Funções de navegação
function showReminders() {
    document.getElementById('remindersList').style.display = 'block';
    document.getElementById('whereIsSection').style.display = 'none';
    currentSection = 'reminders';
    
    // Resetar título e esconder botão "Ver Todos"
    document.getElementById('remindersTitle').textContent = 'Seus Lembretes';
    document.getElementById('showAllBtn').style.display = 'none';
    
    displayReminders();
    speak('Mostrando seus lembretes.');
}

// Nova função para mostrar todos os lembretes
function showAllReminders() {
    document.getElementById('remindersTitle').textContent = 'Seus Lembretes';
    document.getElementById('showAllBtn').style.display = 'none';
    displayReminders();
    speak('Mostrando todos os seus lembretes.');
}

// Função para navegar para a tela de família
function goToFamily() {
    window.location.href = 'family.html';
}

function showWhereIs() {
    document.getElementById('remindersList').style.display = 'none';
    document.getElementById('whereIsSection').style.display = 'block';
    displayWhereIsItems();
    currentSection = 'whereIs';
    speak('Mostrando onde você guardou seus objetos.');
}

function showToday() {
    const today = new Date().toISOString().split('T')[0];
    const todayReminders = reminders.filter(r => r.date === today);
    
    // Mostrar seção de lembretes
    document.getElementById('remindersList').style.display = 'block';
    document.getElementById('whereIsSection').style.display = 'none';
    currentSection = 'reminders';
    
    // Atualizar título e mostrar botão "Ver Todos"
    document.getElementById('remindersTitle').textContent = 'Lembretes de Hoje';
    document.getElementById('showAllBtn').style.display = 'flex';
    
    // Filtrar e exibir apenas lembretes de hoje
    const container = document.getElementById('remindersContainer');
    container.innerHTML = '';
    
    if (todayReminders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; font-size: 18px; padding: 20px;">Você não tem compromissos para hoje</p>';
        speak('Você não tem compromissos para hoje.');
        return;
    }
    
    // Ordenar lembretes de hoje: primeiro os com horário específico, depois os de "todo o dia"
    todayReminders.sort((a, b) => {
        // Lembretes com horário específico vêm primeiro
        if (a.allDay && !b.allDay) return 1;
        if (!a.allDay && b.allDay) return -1;
        // Se ambos têm horário específico ou ambos são "todo o dia", ordenar por horário
        return a.time.localeCompare(b.time);
    });
    
    todayReminders.forEach(reminder => {
        const reminderElement = createReminderElement(reminder);
        container.appendChild(reminderElement);
    });
    
    let message = `Você tem ${todayReminders.length} compromisso${todayReminders.length > 1 ? 's' : ''} para hoje: `;
    todayReminders.forEach((reminder, index) => {
        if (reminder.allDay) {
            message += `${index + 1}. ${reminder.text} para ${reminder.time}. `;
        } else {
            message += `${index + 1}. ${reminder.text} às ${reminder.time}. `;
        }
    });
    
    speak(message);
}

// Fechar modal ao clicar fora
document.getElementById('addReminderModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeAddReminderModal();
    }
});

// Comandos de teclado para acessibilidade
document.addEventListener('keydown', function(e) {
    if (e.key === ' ' || e.key === 'Enter') {
        if (e.target === document.getElementById('floatingVoiceBtn')) {
            e.preventDefault();
            toggleVoiceRecognition();
        }
    }
});

// Array de anúncios rotativos
const ads = [
    {
        icon: '💊',
        title: 'Farmácia Popular',
        subtitle: 'Medicamentos com desconto especial para idosos',
        cta: 'Saiba mais'
    },
    {
        icon: '🏥',
        title: 'Clínica Vida Plena',
        subtitle: 'Consultas médicas com desconto para terceira idade',
        cta: 'Agendar'
    },
    {
        icon: '🚌',
        title: 'Transporte Gratuito',
        subtitle: 'Cadastre-se no transporte público gratuito',
        cta: 'Cadastrar'
    },
    {
        icon: '📚',
        title: 'Universidade Aberta',
        subtitle: 'Cursos gratuitos para terceira idade',
        cta: 'Inscrever'
    },
    {
        icon: '🍎',
        title: 'Mercado Saudável',
        subtitle: 'Delivery de frutas e verduras frescas',
        cta: 'Pedir'
    },
    {
        icon: '👨‍⚕️',
        title: 'Telemedicina',
        subtitle: 'Consultas médicas online com especialistas',
        cta: 'Consultar'
    }
];

let currentAdIndex = 0;

// Função para rotacionar anúncios
function rotateAds() {
    const adBanner = document.querySelector('.ad-banner');
    if (!adBanner) return;
    
    const ad = ads[currentAdIndex];
    
    // Efeito de transição
    adBanner.style.opacity = '0.7';
    
    setTimeout(() => {
        // Atualizar conteúdo do anúncio
        const adIcon = adBanner.querySelector('.ad-icon');
        const adTitle = adBanner.querySelector('.ad-title');
        const adSubtitle = adBanner.querySelector('.ad-subtitle');
        const adCta = adBanner.querySelector('.ad-cta');
        
        if (adIcon) adIcon.textContent = ad.icon;
        if (adTitle) adTitle.textContent = ad.title;
        if (adSubtitle) adSubtitle.textContent = ad.subtitle;
        if (adCta) adCta.textContent = ad.cta;
        
        // Restaurar opacidade
        adBanner.style.opacity = '1';
        
        // Próximo anúncio
        currentAdIndex = (currentAdIndex + 1) % ads.length;
    }, 200);
}

// Rotacionar anúncios a cada 15 segundos
setInterval(rotateAds, 15000);

// Aguardar carregamento do DOM para adicionar event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Carregar dados salvos
    loadRemindersFromStorage();
    loadWhereIsItemsFromStorage();
    displayReminders();
    displayWhereIsItems();
    
    // Verificar status de login
    checkLoginStatus();
    
    // Event listener para fechar modal
    const modal = document.getElementById('addReminderModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeAddReminderModal();
            }
        });
    }
});

// Funções do Menu Hambúrguer
function toggleMenu() {
    const sideMenu = document.getElementById('sideMenu');
    const menuOverlay = document.getElementById('menuOverlay');
    
    if (sideMenu && menuOverlay) {
        sideMenu.classList.toggle('active');
        menuOverlay.classList.toggle('active');
    }
}

// Funções das opções do menu
function openFamilySettings() {
    toggleMenu();
    // Redirecionar para a página de família
    window.location.href = 'family.html';
}

function openNotifications() {
    toggleMenu();
    alert('Funcionalidade de Notificações em desenvolvimento!');
    // Aqui você pode implementar a lógica de notificações
}

function openPermissions() {
    toggleMenu();
    alert('Funcionalidade de Permissões em desenvolvimento!');
    // Aqui você pode implementar a lógica de permissões
}

function openActivityLog() {
    toggleMenu();
    alert('Funcionalidade de Histórico de Atividades em desenvolvimento!');
    // Aqui você pode implementar a lógica do histórico
}

// Funções do Modal de Perfil
function showProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('show');
        // Fechar menu lateral se estiver aberto
        const sideMenu = document.getElementById('sideMenu');
        const menuOverlay = document.getElementById('menuOverlay');
        if (sideMenu && sideMenu.classList.contains('active')) {
            sideMenu.classList.remove('active');
            menuOverlay.classList.remove('active');
        }
        // Preencher dados do perfil
        updateProfileData();
    }
}

function hideProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.classList.remove('show');
        modal.classList.add('hidden');
    }
}

function updateProfileData() {
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    const profilePhone = document.getElementById('profilePhone');
    
    if (profileName) profileName.textContent = loggedUser.name;
    if (profileEmail) profileEmail.textContent = loggedUser.email || 'maria.rosa@email.com';
    if (profilePhone) profilePhone.textContent = loggedUser.phone || '(11) 99999-9999';
}

function editProfile() {
    alert('Funcionalidade de edição de perfil em desenvolvimento');
}

function editAvatar() {
    alert('Funcionalidade de edição de avatar em desenvolvimento');
}

// Fechar modal ao clicar fora dele
document.addEventListener('click', function(e) {
    const modal = document.getElementById('profileModal');
    if (modal && e.target === modal) {
        hideProfileModal();
    }
});

// Fechar modal com tecla ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        hideProfileModal();
    }
});