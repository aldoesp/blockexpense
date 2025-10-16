// Base de données simulée avec JSON
let userDatabase = {
    // Structure par défaut pour un nouvel utilisateur
    defaultUser: {
        username: "",
        email: "",
        personalBalance: 0,
        generalBalance: 0,
        creditsBalance: 0,
        debtsBalance: 0,
        transactions: [],
        credits: [],
        debts: []
    }
};

// Données de l'utilisateur actuel
let currentUser = null;
let currentRepayItem = null;

// Éléments DOM
const loginPage = document.getElementById('loginPage');
const registerPage = document.getElementById('registerPage');
const appPage = document.getElementById('appPage');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');
const logoutBtn = document.getElementById('logoutBtn');
const welcomeUser = document.getElementById('welcomeUser');
const personalBalance = document.getElementById('personalBalance');
const generalBalance = document.getElementById('generalBalance');
const creditsBalance = document.getElementById('creditsBalance');
const debtsBalance = document.getElementById('debtsBalance');
const addIncomeBtn = document.getElementById('addIncomeBtn');
const addExpenseBtn = document.getElementById('addExpenseBtn');
const addCreditBtn = document.getElementById('addCreditBtn');
const addDebtBtn = document.getElementById('addDebtBtn');
const blocksContainer = document.getElementById('blocksContainer');
const creditsDebtsContainer = document.getElementById('creditsDebtsContainer');
const transactionType = document.getElementById('transactionType');
const transactionAccount = document.getElementById('transactionAccount');
const transactionAmount = document.getElementById('transactionAmount');
const transactionDescription = document.getElementById('transactionDescription');
const creditDebtType = document.getElementById('creditDebtType');
const creditDebtAmount = document.getElementById('creditDebtAmount');
const creditDebtPerson = document.getElementById('creditDebtPerson');
const creditDebtDescription = document.getElementById('creditDebtDescription');
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');
const repayModal = document.getElementById('repayModal');
const repayAmount = document.getElementById('repayAmount');
const repayAccount = document.getElementById('repayAccount');
const repayDescription = document.getElementById('repayDescription');
const confirmRepayBtn = document.getElementById('confirmRepayBtn');
const cancelRepayBtn = document.getElementById('cancelRepayBtn');
const closeModal = document.querySelector('.close-modal');

// Fonction pour afficher les soldes
function updateBalances() {
    personalBalance.textContent = `${currentUser.personalBalance} €`;
    generalBalance.textContent = `${currentUser.generalBalance} €`;
    creditsBalance.textContent = `${currentUser.creditsBalance} €`;
    debtsBalance.textContent = `${currentUser.debtsBalance} €`;
}

// Fonction pour afficher les transactions
function displayTransactions() {
    blocksContainer.innerHTML = '';
    
    if (currentUser.transactions.length === 0) {
        blocksContainer.innerHTML = `
            <div class="block" style="text-align: center; padding: 40px;">
                <i class="fas fa-cube" style="font-size: 3rem; color: #bdc3c7; margin-bottom: 15px;"></i>
                <h3 style="color: #7f8c8d;">Aucune transaction</h3>
                <p style="color: #95a5a6;">Ajoutez votre première transaction pour commencer</p>
            </div>
        `;
        return;
    }
    
    // Trier les transactions par date (plus récentes en premier)
    const sortedTransactions = [...currentUser.transactions].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    sortedTransactions.forEach(transaction => {
        const block = document.createElement('div');
        block.className = 'block';
        
        const date = new Date(transaction.date).toLocaleDateString('fr-FR');
        const amountClass = transaction.type === 'income' ? 'income' : 'expense';
        const amountSign = transaction.type === 'income' ? '+' : '-';
        
        block.innerHTML = `
            <div class="block-header">
                <div class="block-date">${date}</div>
                <div class="block-amount ${amountClass}">${amountSign}${transaction.amount} €</div>
            </div>
            <div class="block-details">
                <div><strong>Type:</strong> ${transaction.type === 'income' ? 'Recette' : 'Dépense'}</div>
                <div><strong>Compte:</strong> ${transaction.account === 'personal' ? 'Personnel' : 'Général'}</div>
                <div><strong>Description:</strong> ${transaction.description}</div>
            </div>
        `;
        
        blocksContainer.appendChild(block);
    });
}

// Fonction pour afficher les créances et dettes
function displayCreditsAndDebts() {
    creditsDebtsContainer.innerHTML = '';
    
    const allItems = [...currentUser.credits, ...currentUser.debts];
    
    if (allItems.length === 0) {
        creditsDebtsContainer.innerHTML = `
            <div class="block" style="text-align: center; padding: 40px;">
                <i class="fas fa-exchange-alt" style="font-size: 3rem; color: #bdc3c7; margin-bottom: 15px;"></i>
                <h3 style="color: #7f8c8d;">Aucune créance ou dette</h3>
                <p style="color: #95a5a6;">Ajoutez votre première créance ou dette</p>
            </div>
        `;
        return;
    }
    
    // Trier par date (plus récentes en premier)
    const sortedItems = allItems.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedItems.forEach(item => {
        const block = document.createElement('div');
        block.className = `block ${item.type} ${item.repaid ? 'repaid' : ''}`;
        
        const date = new Date(item.date).toLocaleDateString('fr-FR');
        const amountClass = item.repaid ? 'repaid' : item.type;
        const amountSign = item.type === 'credit' ? '+' : '-';
        const typeLabel = item.type === 'credit' ? 'Créance' : 'Dette';
        const statusLabel = item.repaid ? 'Remboursé' : 'En attente';
        
        block.innerHTML = `
            <div class="block-header">
                <div class="block-date">${date}</div>
                <div class="block-amount ${amountClass}">${amountSign}${item.amount} €</div>
            </div>
            <div class="block-details">
                <div><strong>Type:</strong> ${typeLabel}</div>
                <div><strong>Personne:</strong> ${item.person}</div>
                <div><strong>Description:</strong> ${item.description}</div>
                <div><strong>Statut:</strong> <span class="block-status ${item.repaid ? 'repaid' : item.type}">${statusLabel}</span></div>
            </div>
            ${!item.repaid ? `
            <div class="block-actions">
                <button class="btn-repay" data-id="${item.id}" data-type="${item.type}">
                    <i class="fas fa-money-bill-wave"></i> Marquer comme remboursé
                </button>
            </div>
            ` : ''}
        `;
        
        creditsDebtsContainer.appendChild(block);
    });

    // Ajouter les écouteurs d'événements pour les boutons de remboursement
    document.querySelectorAll('.btn-repay').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.target.closest('.btn-repay').getAttribute('data-id'));
            const type = e.target.closest('.btn-repay').getAttribute('data-type');
            openRepayModal(id, type);
        });
    });
}

// Fonction pour ouvrir le modal de remboursement
function openRepayModal(id, type) {
    let item;
    if (type === 'credit') {
        item = currentUser.credits.find(c => c.id === id);
    } else {
        item = currentUser.debts.find(d => d.id === id);
    }
    
    if (item) {
        currentRepayItem = item;
        repayAmount.value = item.amount;
        repayAmount.max = item.amount;
        repayDescription.value = `Remboursement ${type === 'credit' ? 'créance' : 'dette'} - ${item.person}`;
        repayModal.style.display = 'flex';
    }
}

// Fonction pour fermer le modal de remboursement
function closeRepayModal() {
    repayModal.style.display = 'none';
    currentRepayItem = null;
    repayAmount.value = '';
    repayDescription.value = '';
}

// Fonction pour traiter un remboursement
function processRepayment() {
    const amount = parseFloat(repayAmount.value);
    const account = repayAccount.value;
    const description = repayDescription.value;
    
    if (!amount || amount <= 0) {
        alert('Veuillez entrer un montant valide');
        return;
    }
    
    if (amount > currentRepayItem.amount) {
        alert('Le montant de remboursement ne peut pas dépasser le montant initial');
        return;
    }
    
    if (!description.trim()) {
        alert('Veuillez entrer une description');
        return;
    }
    
    // Traiter le remboursement selon le type (créance ou dette)
    if (currentRepayItem.type === 'credit') {
        // Créance remboursée - on reçoit de l'argent
        if (account === 'personal') {
            currentUser.personalBalance += amount;
        } else {
            currentUser.generalBalance += amount;
        }
        currentUser.creditsBalance -= amount;
        
        // Marquer la créance comme remboursée
        const credit = currentUser.credits.find(c => c.id === currentRepayItem.id);
        if (credit) {
            if (amount === credit.amount) {
                credit.repaid = true;
            } else {
                // Créer une nouvelle créance pour le montant restant
                const remainingAmount = credit.amount - amount;
                const newCredit = {
                    id: currentUser.credits.length + 1,
                    type: 'credit',
                    amount: remainingAmount,
                    person: credit.person,
                    description: `${credit.description} (reste à payer)`,
                    date: new Date().toISOString().split('T')[0],
                    repaid: false
                };
                currentUser.credits.push(newCredit);
                credit.amount = amount;
                credit.repaid = true;
            }
        }
    } else {
        // Dette remboursée - on paie de l'argent
        if (account === 'personal') {
            currentUser.personalBalance -= amount;
        } else {
            currentUser.generalBalance -= amount;
        }
        currentUser.debtsBalance -= amount;
        
        // Marquer la dette comme remboursée
        const debt = currentUser.debts.find(d => d.id === currentRepayItem.id);
        if (debt) {
            if (amount === debt.amount) {
                debt.repaid = true;
            } else {
                // Créer une nouvelle dette pour le montant restant
                const remainingAmount = debt.amount - amount;
                const newDebt = {
                    id: currentUser.debts.length + 1,
                    type: 'debt',
                    amount: remainingAmount,
                    person: debt.person,
                    description: `${debt.description} (reste à payer)`,
                    date: new Date().toISOString().split('T')[0],
                    repaid: false
                };
                currentUser.debts.push(newDebt);
                debt.amount = amount;
                debt.repaid = true;
            }
        }
    }
    
    // Ajouter une transaction pour le remboursement
    const transactionType = currentRepayItem.type === 'credit' ? 'income' : 'expense';
    const newTransaction = {
        id: currentUser.transactions.length + 1,
        type: transactionType,
        account: account,
        amount: amount,
        description: description,
        date: new Date().toISOString().split('T')[0]
    };
    currentUser.transactions.push(newTransaction);
    
    // Mettre à jour l'affichage
    updateBalances();
    displayTransactions();
    displayCreditsAndDebts();
    
    // Sauvegarder les données
    saveUserData();
    
    // Fermer le modal
    closeRepayModal();
    
    alert(`Remboursement de ${amount}€ enregistré avec succès !`);
}

// Fonction pour ajouter une transaction
function addTransaction(type) {
    const amount = parseFloat(transactionAmount.value);
    const account = transactionAccount.value;
    const description = transactionDescription.value;
    
    if (!amount || amount <= 0) {
        alert('Veuillez entrer un montant valide');
        return;
    }
    
    if (!description.trim()) {
        alert('Veuillez entrer une description');
        return;
    }
    
    // Mettre à jour le solde
    if (type === 'income') {
        if (account === 'personal') {
            currentUser.personalBalance += amount;
        } else {
            currentUser.generalBalance += amount;
        }
    } else {
        if (account === 'personal') {
            currentUser.personalBalance -= amount;
        } else {
            currentUser.generalBalance -= amount;
        }
    }
    
    // Ajouter la transaction
    const newTransaction = {
        id: currentUser.transactions.length + 1,
        type: type,
        account: account,
        amount: amount,
        description: description,
        date: new Date().toISOString().split('T')[0]
    };
    
    currentUser.transactions.push(newTransaction);
    
    // Mettre à jour l'affichage
    updateBalances();
    displayTransactions();
    
    // Sauvegarder les données utilisateur
    saveUserData();
    
    // Réinitialiser le formulaire
    transactionAmount.value = '';
    transactionDescription.value = '';
    
    // Animation de confirmation
    const button = type === 'income' ? addIncomeBtn : addExpenseBtn;
    button.classList.add('pulse');
    setTimeout(() => {
        button.classList.remove('pulse');
    }, 1500);
}

// Fonction pour ajouter une créance ou dette
function addCreditOrDebt(type) {
    const amount = parseFloat(creditDebtAmount.value);
    const person = creditDebtPerson.value;
    const description = creditDebtDescription.value;
    
    if (!amount || amount <= 0) {
        alert('Veuillez entrer un montant valide');
        return;
    }
    
    if (!person.trim()) {
        alert('Veuillez entrer le nom de la personne');
        return;
    }
    
    if (!description.trim()) {
        alert('Veuillez entrer une description');
        return;
    }
    
    // Mettre à jour le solde
    if (type === 'credit') {
        currentUser.creditsBalance += amount;
        
        // Ajouter la créance
        const newCredit = {
            id: currentUser.credits.length + 1,
            type: 'credit',
            amount: amount,
            person: person,
            description: description,
            date: new Date().toISOString().split('T')[0],
            repaid: false
        };
        
        currentUser.credits.push(newCredit);
    } else {
        currentUser.debtsBalance += amount;
        
        // Ajouter la dette
        const newDebt = {
            id: currentUser.debts.length + 1,
            type: 'debt',
            amount: amount,
            person: person,
            description: description,
            date: new Date().toISOString().split('T')[0],
            repaid: false
        };
        
        currentUser.debts.push(newDebt);
    }
    
    // Mettre à jour l'affichage
    updateBalances();
    displayCreditsAndDebts();
    
    // Sauvegarder les données utilisateur
    saveUserData();
    
    // Réinitialiser le formulaire
    creditDebtAmount.value = '';
    creditDebtPerson.value = '';
    creditDebtDescription.value = '';
    
    // Animation de confirmation
    const button = type === 'credit' ? addCreditBtn : addDebtBtn;
    button.classList.add('pulse');
    setTimeout(() => {
        button.classList.remove('pulse');
    }, 1500);
}

// Fonction pour créer un nouvel utilisateur
function createNewUser(username, email, password) {
    // Récupérer les valeurs d'initialisation
    const initialPersonal = parseFloat(document.getElementById('initialPersonal').value) || 0;
    const initialGeneral = parseFloat(document.getElementById('initialGeneral').value) || 0;
    const initialCredits = parseFloat(document.getElementById('initialCredits').value) || 0;
    const initialDebts = parseFloat(document.getElementById('initialDebts').value) || 0;
    
    // Créer un nouvel utilisateur avec la structure par défaut
    const newUser = JSON.parse(JSON.stringify(userDatabase.defaultUser));
    newUser.username = username;
    newUser.email = email;
    newUser.password = password;
    
    // Initialiser les comptes avec les valeurs fournies
    newUser.personalBalance = initialPersonal;
    newUser.generalBalance = initialGeneral;
    newUser.creditsBalance = initialCredits;
    newUser.debtsBalance = initialDebts;
    newUser.transactions = [];
    newUser.credits = [];
    newUser.debts = [];
    
    // Ajouter des transactions initiales si des soldes sont définis
    if (initialPersonal > 0) {
        const personalTransaction = {
            id: 1,
            type: "income",
            account: "personal",
            amount: initialPersonal,
            description: "Solde initial du compte personnel",
            date: new Date().toISOString().split('T')[0]
        };
        newUser.transactions.push(personalTransaction);
    }
    
    if (initialGeneral > 0) {
        const generalTransaction = {
            id: 2,
            type: "income",
            account: "general",
            amount: initialGeneral,
            description: "Solde initial du compte général",
            date: new Date().toISOString().split('T')[0]
        };
        newUser.transactions.push(generalTransaction);
    }
    
    if (initialCredits > 0) {
        const creditTransaction = {
            id: 1,
            type: "credit",
            amount: initialCredits,
            person: "Divers",
            description: "Créances initiales",
            date: new Date().toISOString().split('T')[0],
            repaid: false
        };
        newUser.credits.push(creditTransaction);
    }
    
    if (initialDebts > 0) {
        const debtTransaction = {
            id: 1,
            type: "debt",
            amount: initialDebts,
            person: "Divers",
            description: "Dettes initiales",
            date: new Date().toISOString().split('T')[0],
            repaid: false
        };
        newUser.debts.push(debtTransaction);
    }
    
    // Ajouter une transaction de bienvenue si aucun solde n'est défini
    if (initialPersonal === 0 && initialGeneral === 0 && initialCredits === 0 && initialDebts === 0) {
        const welcomeTransaction = {
            id: 1,
            type: "income",
            account: "personal",
            amount: 0,
            description: "Bienvenue sur BlockExpense ! Commencez à ajouter vos transactions.",
            date: new Date().toISOString().split('T')[0]
        };
        newUser.transactions.push(welcomeTransaction);
    }
    
    return newUser;
}

// Fonction pour sauvegarder les données utilisateur
function saveUserData() {
    if (currentUser) {
        localStorage.setItem(`blockexpense_user_${currentUser.username}`, JSON.stringify(currentUser));
        localStorage.setItem('blockexpense_last_user', currentUser.username);
    }
}

// Fonction pour charger les données utilisateur
function loadUserData(username) {
    const userData = localStorage.getItem(`blockexpense_user_${username}`);
    if (userData) {
        return JSON.parse(userData);
    }
    return null;
}

// Gestion de la connexion
loginBtn.addEventListener('click', () => {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username && password) {
        // Charger les données utilisateur depuis le localStorage
        const userData = loadUserData(username);
        
        if (userData && userData.password === password) {
            currentUser = userData;
            welcomeUser.textContent = `Bienvenue, ${username}`;
            
            loginPage.style.display = 'none';
            appPage.style.display = 'block';
            
            updateBalances();
            displayTransactions();
            displayCreditsAndDebts();
        } else {
            alert('Nom d\'utilisateur ou mot de passe incorrect');
        }
    } else {
        alert('Veuillez entrer un nom d\'utilisateur et un mot de passe');
    }
});

// Gestion de l'inscription
registerBtn.addEventListener('click', () => {
    const username = document.getElementById('newUsername').value;
    const email = document.getElementById('newEmail').value;
    const password = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (!username || !email || !password) {
        alert('Veuillez remplir tous les champs');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('Les mots de passe ne correspondent pas');
        return;
    }
    
    // Vérifier si l'utilisateur existe déjà
    if (loadUserData(username)) {
        alert('Ce nom d\'utilisateur est déjà pris');
        return;
    }
    
    // Créer un nouvel utilisateur
    currentUser = createNewUser(username, email, password);
    
    // Sauvegarder les données utilisateur
    saveUserData();
    
    welcomeUser.textContent = `Bienvenue, ${username}`;
    
    registerPage.style.display = 'none';
    appPage.style.display = 'block';
    
    updateBalances();
    displayTransactions();
    displayCreditsAndDebts();
});

// Gestion de la déconnexion
logoutBtn.addEventListener('click', () => {
    appPage.style.display = 'none';
    loginPage.style.display = 'flex';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    currentUser = null;
});

// Navigation entre connexion et inscription
showRegister.addEventListener('click', () => {
    loginPage.style.display = 'none';
    registerPage.style.display = 'flex';
});

showLogin.addEventListener('click', () => {
    registerPage.style.display = 'none';
    loginPage.style.display = 'flex';
});

// Gestion des boutons d'ajout
addIncomeBtn.addEventListener('click', () => addTransaction('income'));
addExpenseBtn.addEventListener('click', () => addTransaction('expense'));
addCreditBtn.addEventListener('click', () => addCreditOrDebt('credit'));
addDebtBtn.addEventListener('click', () => addCreditOrDebt('debt'));

// Gestion du modal de remboursement
confirmRepayBtn.addEventListener('click', processRepayment);
cancelRepayBtn.addEventListener('click', closeRepayModal);
closeModal.addEventListener('click', closeRepayModal);

// Fermer le modal en cliquant à l'extérieur
repayModal.addEventListener('click', (e) => {
    if (e.target === repayModal) {
        closeRepayModal();
    }
});

// Synchronisation du type de transaction avec les boutons
transactionType.addEventListener('change', () => {
    if (transactionType.value === 'income') {
        addIncomeBtn.style.display = 'block';
        addExpenseBtn.style.display = 'none';
    } else {
        addIncomeBtn.style.display = 'none';
        addExpenseBtn.style.display = 'block';
    }
});

// Synchronisation du type de créance/dette avec les boutons
creditDebtType.addEventListener('change', () => {
    if (creditDebtType.value === 'credit') {
        addCreditBtn.style.display = 'block';
        addDebtBtn.style.display = 'none';
    } else {
        addCreditBtn.style.display = 'none';
        addDebtBtn.style.display = 'block';
    }
});

// Gestion des onglets
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabId = tab.getAttribute('data-tab');
        
        // Désactiver tous les onglets
        tabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(tc => tc.classList.remove('active'));
        
        // Activer l'onglet sélectionné
        tab.classList.add('active');
        document.getElementById(`${tabId}Tab`).classList.add('active');
    });
});

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    // Au chargement, on affiche seulement le bouton correspondant au type sélectionné
    if (transactionType.value === 'income') {
        addExpenseBtn.style.display = 'none';
    } else {
        addIncomeBtn.style.display = 'none';
    }
    
    if (creditDebtType.value === 'credit') {
        addDebtBtn.style.display = 'none';
    } else {
        addCreditBtn.style.display = 'none';
    }
    
    // Vérifier s'il y a un utilisateur connecté
    const lastUser = localStorage.getItem('blockexpense_last_user');
    if (lastUser) {
        document.getElementById('username').value = lastUser;
    }
});
