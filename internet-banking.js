// Internet Banking Dashboard System for Infinity Bank
class InternetBankingDashboard {
    constructor() {
        this.currentUser = null;
        this.accountBalance = 0;
        this.balanceVisible = true;
        this.currentSection = 'dashboard';
        this.sessionStartTime = new Date();
        
        // Initialize empty data structures - will be populated from database
        this.userData = {
            accounts: [],
            transactions: [
                // Keep some sample transactions for demo purposes
                {
                    date: '2024-08-16',
                    description: 'Account Opening Credit',
                    type: 'credit',
                    amount: 1000.00,
                    balance: 1000.00
                }
            ],
            loans: [],
            creditCards: [],
            debitCards: []
        };

        this.init();
    }

    init() {
        console.log('Initializing Internet Banking Dashboard...');
        this.checkAuthentication();
        this.initializeUserInfo();
        this.bindEvents();
        this.updateSessionInfo();
        this.loadDashboardData();
        this.setupAutoLogout();
        this.loadUserAccountData(); // Load real account data
        
        // Check if returning from account creation
        this.checkAccountCreationReturn();
        
        console.log('Internet Banking Dashboard initialization complete');
    }

    checkAuthentication() {
        // Check session timeout
        const loginTime = parseInt(sessionStorage.getItem('loginTime'));
        const now = new Date().getTime();
        const sessionTimeout = 30 * 60 * 1000; // 30 minutes

        if (now - loginTime > sessionTimeout) {
            this.logout();
            return;
        }

        this.currentUser = sessionStorage.getItem('currentUserId');
    }

    initializeUserInfo() {
        if (this.currentUser) {
            document.getElementById('userName').textContent = `Welcome, ${this.currentUser}`;
            document.getElementById('userIdDisplay').textContent = `ID: ${this.currentUser}`;
        }
    }

    bindEvents() {
        // Sidebar navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Sidebar toggle for mobile
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());

        // Balance visibility toggle
        document.getElementById('balanceVisibility').addEventListener('click', () => this.toggleBalanceVisibility());

        // Balance action buttons
        document.querySelectorAll('.balance-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleBalanceAction(e));
        });

        // Quick actions
        document.querySelectorAll('.quick-action').forEach(action => {
            if (action.hasAttribute('data-section')) {
                action.addEventListener('click', (e) => this.handleQuickAction(e));
            }
        });
        
        // Profile and settings actions
        document.querySelectorAll('.quick-action[href="#"]').forEach(action => {
            if (action.textContent.includes('Change Password')) {
                action.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showChangePasswordModal();
                });
            }
        });

        // Transaction filter
        const transactionFilter = document.getElementById('transactionFilter');
        if (transactionFilter) {
            transactionFilter.addEventListener('change', () => this.filterTransactions());
        }

        // Transfer form
        const transferForm = document.getElementById('transferForm');
        if (transferForm) {
            transferForm.addEventListener('submit', (e) => this.handleTransfer(e));
        }

        // Enhanced transfer functionality
        this.bindTransferEvents();
        this.bindTransactionEvents();

        // Window events
        window.addEventListener('beforeunload', () => this.updateLastActiveTime());
        document.addEventListener('visibilitychange', () => this.handleVisibilityChange());
        
        // Profile image upload events
        this.bindProfileImageEvents();
        
        // Profile editing events
        this.bindProfileEditEvents();
        
        // Modal events for transaction PIN and password change
        this.bindModalEvents();
        
        // Account application events
        console.log('About to bind account application events...');
        this.bindAccountApplicationEvents();
        
        console.log('Checking if Apply for New Account button exists in DOM:', document.getElementById('applyNewAccountBtn'));
        
        // Load user profile image on initialization
        setTimeout(() => this.loadUserProfileImage(), 1000);
        
        // Load transaction PIN status
        setTimeout(() => this.loadTransactionPinStatus(), 1000);
    }

    handleNavigation(e) {
        e.preventDefault();
        const sectionName = e.target.closest('.nav-link').dataset.section;
        
        if (sectionName) {
            this.showSection(sectionName);
            this.updateActiveNav(e.target.closest('.nav-link'));
        }
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
            
            // Update page title
            const titles = {
                dashboard: 'Dashboard',
                accounts: 'My Accounts',
                transactions: 'Transaction History',
                transfer: 'Transfer Money',
                bills: 'Pay Bills',
                loans: 'My Loans',
                cards: 'My Cards',
                investments: 'Investments',
                profile: 'Profile & Settings'
            };
            
            document.getElementById('pageTitle').textContent = titles[sectionName] || 'Dashboard';
            
            // Load section-specific data
            this.loadSectionData(sectionName);
        }
    }

    updateActiveNav(activeLink) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        activeLink.classList.add('active');
    }

    handleBalanceAction(e) {
        const action = e.target.closest('.balance-btn').dataset.action;
        
        switch (action) {
            case 'transfer':
                this.showSection('transfer');
                this.updateActiveNav(document.querySelector('[data-section="transfer"]'));
                break;
            case 'bills':
                this.showSection('bills');
                this.updateActiveNav(document.querySelector('[data-section="bills"]'));
                break;
            case 'statement':
                this.downloadStatement();
                break;
        }
    }

    handleQuickAction(e) {
        e.preventDefault();
        const sectionName = e.currentTarget.dataset.section;
        if (sectionName) {
            this.showSection(sectionName);
            this.updateActiveNav(document.querySelector(`[data-section="${sectionName}"]`));
        }
    }

    toggleBalanceVisibility() {
        const balanceElement = document.getElementById('accountBalance');
        const visibilityIcon = document.getElementById('balanceVisibility');
        
        if (this.balanceVisible) {
            balanceElement.textContent = '₹ * * * * * *';
            visibilityIcon.className = 'fas fa-eye-slash';
            this.balanceVisible = false;
        } else {
            balanceElement.textContent = `₹${this.accountBalance.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
            visibilityIcon.className = 'fas fa-eye';
            this.balanceVisible = true;
        }
    }

    loadDashboardData() {
        this.loadRecentTransactions();
        this.updateAccountBalance();
    }

    loadSectionData(sectionName) {
        switch (sectionName) {
            case 'accounts':
                this.loadAccountsData();
                break;
            case 'transactions':
                this.loadTransactionHistory();
                break;
            case 'transfer':
                this.initializeTransferSection();
                break;
            case 'loans':
                this.loadLoansData();
                // Generate test data for demo users
                if (this.currentUser === 'demo123') {
                    this.generateTestLoanData();
                }
                // Refresh loans data from database for real users
                const currentAccount = sessionStorage.getItem('currentUserAccount');
                if (currentAccount && this.currentUser !== 'demo123') {
                    this.loadUserLoans(currentAccount).then(() => {
                        this.loadLoansData(); // Refresh display after loading
                    });
                }
                break;
            case 'cards':
                this.loadCardsData();
                // Refresh cards data from database for real users
                const userAccount = sessionStorage.getItem('currentUserAccount');
                if (userAccount && this.currentUser !== 'demo123') {
                    this.loadUserCards(userAccount).then(() => {
                        this.loadCardsData(); // Refresh display after loading
                    });
                }
                break;
        }
    }

    loadRecentTransactions() {
        const container = document.getElementById('recentTransactions');
        if (!container) return;

        const recentTransactions = this.userData.transactions.slice(0, 5);
        
        container.innerHTML = recentTransactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-icon ${transaction.type}">
                        <i class="fas fa-${transaction.type === 'credit' ? 'arrow-down' : 'arrow-up'}"></i>
                    </div>
                    <div class="transaction-details">
                        <h4>${transaction.description}</h4>
                        <p>${this.formatDate(transaction.date)}</p>
                    </div>
                </div>
                <div class="transaction-amount">
                    <div class="amount ${transaction.type}">
                        ${transaction.type === 'credit' ? '+' : '-'}₹${transaction.amount.toLocaleString('en-IN')}
                    </div>
                    <div class="transaction-date">${this.formatTime(transaction.date)}</div>
                </div>
            </div>
        `).join('');
    }

    loadAccountsData() {
        const container = document.getElementById('accountsDisplay');
        if (!container) return;

        console.log('Loading accounts data, current accounts:', this.userData.accounts.length);

        // Add primary account from session if available
        const currentAccount = sessionStorage.getItem('currentUserAccount');
        const currentBalance = sessionStorage.getItem('userAccountBalance');
        const currentUserName = sessionStorage.getItem('currentUserFullName');
        
        let accountsToDisplay = [...this.userData.accounts];
        
        // Add primary account if not already in the list
        if (currentAccount && !accountsToDisplay.find(acc => acc.number === currentAccount)) {
            accountsToDisplay.unshift({
                type: 'Primary Savings Account',
                number: currentAccount,
                balance: parseFloat(currentBalance) || 1000,
                status: 'Active',
                isPrimary: true,
                openDate: new Date().toISOString().split('T')[0],
                branch: 'Infinity Bank Main Branch',
                ifsc: 'INFI0001234'
            });
        }
        
        console.log(`Displaying ${accountsToDisplay.length} total accounts (including primary)`);

        if (accountsToDisplay.length === 0) {
            container.innerHTML = `
                <div class="empty-accounts">
                    <i class="fas fa-wallet"></i>
                    <h3>No Additional Accounts</h3>
                    <p>You currently have your primary account only. Apply for additional accounts to access more banking services.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="accounts-grid">
                ${accountsToDisplay.map(account => `
                    <div class="account-card">
                        <div class="account-card-header">
                            <div class="account-type-badge">
                                ${account.isPrimary ? 'PRIMARY' : 'ADDITIONAL'}
                            </div>
                            <div class="account-status">
                                <div class="status-dot"></div>
                                <span>${account.status}</span>
                            </div>
                        </div>
                        <div class="account-number">
                            ${account.isPrimary ? account.number : `****${account.number.slice(-4)}`}
                        </div>
                        <div class="account-balance">
                            ₹${account.balance.toLocaleString('en-IN', {minimumFractionDigits: 2})}
                        </div>
                        <div class="account-details">
                            <div class="account-detail">
                                <div class="account-detail-label">Account Type</div>
                                <div class="account-detail-value">${account.type}</div>
                            </div>
                            <div class="account-detail">
                                <div class="account-detail-label">IFSC Code</div>
                                <div class="account-detail-value">${account.ifsc || 'INFI0001234'}</div>
                            </div>
                            <div class="account-detail">
                                <div class="account-detail-label">Branch</div>
                                <div class="account-detail-value">${account.branch || 'Main Branch'}</div>
                            </div>
                            <div class="account-detail">
                                <div class="account-detail-label">Opened</div>
                                <div class="account-detail-value">${account.openDate ? this.formatDate(account.openDate) : 'N/A'}</div>
                            </div>
                        </div>
                        <div class="account-actions">
                            <button class="account-action-btn" onclick="window.dashboard.viewAccountDetails('${account.number}')">
                                <i class="fas fa-eye"></i> View Details
                            </button>
                            <button class="account-action-btn" onclick="window.dashboard.downloadStatement('${account.number}')">
                                <i class="fas fa-download"></i> Statement
                            </button>
                            ${account.isPrimary ? '' : `
                                <button class="account-action-btn" onclick="window.dashboard.transferBetweenAccounts('${account.number}')">
                                    <i class="fas fa-exchange-alt"></i> Transfer
                                </button>
                            `}
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div style="margin-top: 20px; padding: 15px; background: #f8fafc; border-radius: 10px; border-left: 4px solid #667eea;">
                <h4 style="margin: 0 0 10px; color: #2d3748;"><i class="fas fa-info-circle"></i> Account Information</h4>
                <p style="margin: 0; color: #4a5568; font-size: 14px;">
                    All accounts are linked to your profile. New accounts applied through Internet Banking will automatically appear here.
                    <br><strong>Last Updated:</strong> ${new Date().toLocaleString('en-IN')}
                </p>
            </div>
        `;
    }

    loadTransactionsData() {
        const container = document.getElementById('transactionsTable');
        if (!container) return;

        this.renderTransactions(this.userData.transactions);
    }

    renderTransactions(transactions) {
        const container = document.getElementById('transactionsTable');
        if (!container) return;

        container.innerHTML = transactions.map(transaction => `
            <tr>
                <td>${this.formatDate(transaction.date)}</td>
                <td>${transaction.description}</td>
                <td>
                    <span class="text-${transaction.type === 'credit' ? 'success' : 'warning'}">
                        ${transaction.type.toUpperCase()}
                    </span>
                </td>
                <td class="text-${transaction.type === 'credit' ? 'success' : 'warning'}">
                    ${transaction.type === 'credit' ? '+' : '-'}₹${transaction.amount.toLocaleString('en-IN')}
                </td>
                <td>₹${transaction.balance.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
            </tr>
        `).join('');
    }

    filterTransactions() {
        const filterValue = document.getElementById('transactionFilter').value;
        let filteredTransactions = this.userData.transactions;

        if (filterValue !== 'all') {
            filteredTransactions = this.userData.transactions.filter(t => t.type === filterValue);
        }

        this.renderTransactions(filteredTransactions);
    }

    loadLoansData() {
        const container = document.getElementById('loansDisplay');
        if (!container) return;

        console.log('Loading loans data, current loans:', this.userData.loans.length);

        if (this.userData.loans.length === 0) {
            container.innerHTML = `
                <div class="empty-loans">
                    <i class="fas fa-hand-holding-usd"></i>
                    <h3>No Loans Found</h3>
                    <p>You don't have any active loans. Apply for a loan to access competitive interest rates and flexible EMI options.</p>
                    <a href="loan-application.html" class="btn btn-primary mt-3">
                        <i class="fas fa-plus"></i> Apply for Loan
                    </a>
                </div>
            `;
            return;
        }

        console.log(`Displaying ${this.userData.loans.length} loans`);

        container.innerHTML = `
            <div class="loans-grid">
                ${this.userData.loans.map(loan => {
                    const loanType = this.formatLoanType(loan.loanType || loan.type || 'personal');
                    const applicationId = loan.applicationId || loan.accountNumber || `LOAN${Math.random().toString().slice(-6)}`;
                    const loanAmount = loan.loanAmount || loan.principal || 500000;
                    const outstanding = loan.outstanding || (loanAmount * 0.75);
                    const emiAmount = loan.estimatedEMI || loan.emiAmount || Math.round(loanAmount / 60);
                    const interestRate = loan.interestRate || this.getDefaultInterestRate(loan.loanType);
                    const tenure = loan.loanTenure || loan.tenure || 5;
                    const nextEMI = loan.nextEMI || this.getNextEMIDate();
                    const status = loan.status || 'Active';
                    const statusColor = this.getLoanStatusColor(status);
                    const loanIcon = this.getLoanTypeIcon(loan.loanType || 'personal');
                    
                    return `
                        <div class="loan-card">
                            <div class="loan-card-header">
                                <div class="loan-type-badge">
                                    <i class="${loanIcon}"></i> ${loanType}
                                </div>
                                <div class="loan-status">
                                    <div class="status-dot" style="background: ${statusColor};"></div>
                                    <span>${status}</span>
                                </div>
                            </div>
                            <div class="loan-application-id">
                                Application: ${applicationId}
                            </div>
                            <div class="loan-amount">
                                ₹${loanAmount.toLocaleString('en-IN')}
                            </div>
                            <div class="loan-details">
                                <div class="loan-detail">
                                    <div class="loan-detail-label">Outstanding</div>
                                    <div class="loan-detail-value">₹${outstanding.toLocaleString('en-IN')}</div>
                                </div>
                                <div class="loan-detail">
                                    <div class="loan-detail-label">Monthly EMI</div>
                                    <div class="loan-detail-value">₹${emiAmount.toLocaleString('en-IN')}</div>
                                </div>
                                <div class="loan-detail">
                                    <div class="loan-detail-label">Interest Rate</div>
                                    <div class="loan-detail-value">${interestRate}% p.a.</div>
                                </div>
                                <div class="loan-detail">
                                    <div class="loan-detail-label">Tenure</div>
                                    <div class="loan-detail-value">${tenure} years</div>
                                </div>
                                <div class="loan-detail">
                                    <div class="loan-detail-label">Next EMI</div>
                                    <div class="loan-detail-value">${this.formatDate(nextEMI)}</div>
                                </div>
                                <div class="loan-detail">
                                    <div class="loan-detail-label">Application Date</div>
                                    <div class="loan-detail-value">${loan.applicationDate ? this.formatDate(loan.applicationDate) : 'N/A'}</div>
                                </div>
                            </div>
                            <div class="loan-actions">
                                <button class="loan-action-btn" onclick="window.dashboard.viewLoanDetails('${applicationId}')">
                                    <i class="fas fa-eye"></i> View Details
                                </button>
                                <button class="loan-action-btn" onclick="window.dashboard.payEMI('${applicationId}')">
                                    <i class="fas fa-credit-card"></i> Pay EMI
                                </button>
                                <button class="loan-action-btn" onclick="window.dashboard.downloadLoanStatement('${applicationId}')">
                                    <i class="fas fa-download"></i> Statement
                                </button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div style="margin-top: 20px; padding: 15px; background: #f0fff4; border-radius: 10px; border-left: 4px solid #48bb78;">
                <h4 style="margin: 0 0 10px; color: #2d3748;"><i class="fas fa-info-circle"></i> Loan Information</h4>
                <p style="margin: 0; color: #4a5568; font-size: 14px;">
                    All loan details are fetched from your account records. EMI payments can be made directly through Internet Banking.
                    <br><strong>Last Updated:</strong> ${new Date().toLocaleString('en-IN')}
                </p>
            </div>
        `;
    }

    loadCardsData() {
        this.loadCreditCards();
        this.loadDebitCards();
    }

    loadCreditCards() {
        const container = document.getElementById('creditCards');
        if (!container) return;

        if (this.userData.creditCards.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-credit-card"></i>
                    </div>
                    <h4>No Credit Cards</h4>
                    <p>You don't have any credit cards</p>
                    <a href="credit-card-application.html" class="btn btn-primary mt-3">
                        <i class="fas fa-plus"></i> Apply for Credit Card
                    </a>
                </div>
            `;
        } else {
            container.innerHTML = this.userData.creditCards.map(card => {
                // Handle both old sample data format and new database format
                const cardType = card.cardVariant || card.type || 'Classic';
                const cardNumber = card.cardNumber || card.number;
                const cardLimit = card.cardLimit || card.limit || 100000;
                const outstanding = card.outstanding || (cardLimit * 0.1); // 10% of limit as demo outstanding
                const availableLimit = cardLimit - outstanding;
                const dueDate = card.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                
                return `
                    <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <h4>Infinity ${cardType}</h4>
                            <span class="text-success">${card.status || 'Active'}</span>
                        </div>
                        <div style="margin-bottom: 10px;">
                            <strong>Card Number:</strong> ${cardNumber}
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                            <div>
                                <div class="text-muted">Credit Limit</div>
                                <div style="font-weight: 600;">₹${cardLimit.toLocaleString('en-IN')}</div>
                            </div>
                            <div>
                                <div class="text-muted">Outstanding</div>
                                <div style="font-weight: 600; color: #ed8936;">₹${outstanding.toLocaleString('en-IN')}</div>
                            </div>
                            <div>
                                <div class="text-muted">Available Limit</div>
                                <div style="font-weight: 600; color: #48bb78;">₹${availableLimit.toLocaleString('en-IN')}</div>
                            </div>
                            <div>
                                <div class="text-muted">Next Due Date</div>
                                <div style="font-weight: 600;">${this.formatDate(dueDate)}</div>
                            </div>
                        </div>
                        <div style="margin-top: 15px;">
                            <button class="btn btn-secondary btn-sm">View Statement</button>
                            <button class="btn btn-secondary btn-sm">Pay Now</button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    loadDebitCards() {
        const container = document.getElementById('debitCards');
        if (!container) return;

        if (this.userData.debitCards.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-credit-card"></i>
                    </div>
                    <h4>No Debit Cards</h4>
                    <p>You don't have any debit cards</p>
                    <a href="debit-card-application.html" class="btn btn-primary mt-3">
                        <i class="fas fa-plus"></i> Apply for Debit Card
                    </a>
                </div>
            `;
        } else {
            container.innerHTML = this.userData.debitCards.map(card => {
                // Handle both old sample data format and new database format
                const cardType = card.cardVariant || card.type || 'Classic';
                const cardNumber = card.cardNumber || card.number;
                const linkedAccount = card.account || card.accountNumber || '**** 1234';
                const expiryDate = card.expiryDate || '12/2028';
                
                return `
                    <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <h4>Infinity ${cardType} Debit</h4>
                            <span class="text-success">${card.status || 'Active'}</span>
                        </div>
                        <div style="margin-bottom: 10px;">
                            <strong>Card Number:</strong> ${cardNumber}
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                            <div>
                                <div class="text-muted">Linked Account</div>
                                <div style="font-weight: 600;">${linkedAccount}</div>
                            </div>
                            <div>
                                <div class="text-muted">Expiry Date</div>
                                <div style="font-weight: 600;">${expiryDate}</div>
                            </div>
                        </div>
                        <div style="margin-top: 15px;">
                            <button class="btn btn-secondary btn-sm">View Limits</button>
                            <button class="btn btn-secondary btn-sm">Block Card</button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    async handleTransfer(e) {
        e.preventDefault();
        
        console.log('💸 Enhanced transfer submission started...');
        
        // Validate all steps
        if (!this.validateCurrentStep()) {
            return;
        }
        
        // Make sure we're on the final step
        if (this.transferStep !== 3) {
            this.moveToStep(3);
            return;
        }
        
        const transferData = {
            type: document.getElementById('transferType').value,
            account: document.getElementById('beneficiaryAccount').value,
            name: document.getElementById('beneficiaryName').value,
            amount: parseFloat(document.getElementById('transferAmount').value),
            purpose: document.getElementById('transferPurpose').value,
            password: document.getElementById('transactionPassword').value
        };

        console.log('Transfer data:', transferData);
        
        // Show loading state
        this.showTransferLoading(true);

        try {
            // Get current user's account number
            const currentAccount = sessionStorage.getItem('currentUserAccount') || 'INFI123456789';
            
            // Submit transfer to backend API
            const response = await fetch('http://localhost:3000/api/internet-banking/transfer', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fromAccount: currentAccount,
                    toAccount: transferData.account,
                    amount: transferData.amount,
                    purpose: transferData.purpose,
                    transactionPassword: transferData.password,
                    username: sessionStorage.getItem('currentUserId')
                })
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Transfer failed');
            }
            
            console.log('Transfer successful:', result);
            
            // Update local balance
            this.accountBalance = result.transactionDetails.newBalance;
            this.updateAccountBalance();
            this.updateAvailableBalance();

            // Add transaction record
            const newTransaction = {
                id: result.transactionDetails.transactionId,
                date: new Date().toISOString(),
                description: `Transfer to ${transferData.name} (${transferData.account})`,
                type: 'debit',
                amount: transferData.amount,
                balance: this.accountBalance,
                status: 'completed',
                category: 'transfer'
            };

            this.sampleData.transactions.unshift(newTransaction);
            
            // Clear form and reset to step 1
            document.getElementById('transferForm').reset();
            this.moveToStep(1);
            
            // Update recent beneficiaries
            this.loadRecentBeneficiaries();

            // Show success message
            this.showNotification(
                `Transfer of ₹${transferData.amount.toLocaleString('en-IN')} to ${transferData.name} completed successfully! Transaction ID: ${result.transactionDetails.transactionId}`,
                'success'
            );
            
            // Auto-refresh transactions if on transactions page
            if (this.currentSection === 'transactions') {
                setTimeout(() => this.loadTransactionHistory(), 1000);
            }

        } catch (error) {
            console.error('Transfer error:', error);
            this.showNotification(error.message || 'Transfer failed. Please try again.', 'error');
        } finally {
            this.showTransferLoading(false);
        }
    }
    
    showTransferLoading(show) {
        const submitBtn = document.querySelector('.transfer-submit-btn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');
        
        if (show) {
            btnText.style.display = 'none';
            btnLoader.style.display = 'block';
            submitBtn.disabled = true;
        } else {
            btnText.style.display = 'block';
            btnLoader.style.display = 'none';
            submitBtn.disabled = false;
        }
    }

    updateAccountBalance() {
        const balanceElement = document.getElementById('accountBalance');
        if (balanceElement && this.balanceVisible) {
            balanceElement.textContent = `₹${this.accountBalance.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
        }
    }

    updateSessionInfo() {
        const lastLoginElement = document.getElementById('lastLogin');
        const sessionTimeElement = document.getElementById('sessionTime');
        
        if (lastLoginElement) {
            const now = new Date();
            lastLoginElement.textContent = `Today, ${now.toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'})}`;
        }

        // Update session timer
        setInterval(() => {
            if (sessionTimeElement) {
                const elapsed = Math.floor((new Date() - this.sessionStartTime) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                sessionTimeElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }

    setupAutoLogout() {
        let inactivityTimer;
        const inactivityTimeout = 15 * 60 * 1000; // 15 minutes

        const resetInactivityTimer = () => {
            clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                this.showNotification('Session expired due to inactivity', 'warning');
                setTimeout(() => this.logout(), 2000);
            }, inactivityTimeout);
        };

        // Reset timer on user activity
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'].forEach(event => {
            document.addEventListener(event, resetInactivityTimer, true);
        });

        resetInactivityTimer(); // Start the timer
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.updateLastActiveTime();
        }
    }

    updateLastActiveTime() {
        sessionStorage.setItem('lastActiveTime', new Date().getTime().toString());
    }

    downloadStatement() {
        this.showNotification('Statement download initiated. Please check your downloads.', 'info');
        
        // Simulate statement generation
        setTimeout(() => {
            const csv = this.generateStatementCSV();
            this.downloadCSV(csv, `account_statement_${new Date().toISOString().split('T')[0]}.csv`);
        }, 1000);
    }

    generateStatementCSV() {
        const headers = ['Date', 'Description', 'Type', 'Amount', 'Balance'];
        const rows = this.sampleData.transactions.map(t => [
            t.date,
            t.description,
            t.type.toUpperCase(),
            t.amount,
            t.balance
        ]);

        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    downloadCSV(csv, filename) {
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', filename);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    // Enhanced Transfer Money Functionality
    bindTransferEvents() {
        console.log('🔄 Binding enhanced transfer events...');
        
        // Step navigation
        document.querySelectorAll('.next-step-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleNextStep(e));
        });
        
        document.querySelectorAll('.prev-step-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handlePrevStep(e));
        });
        
        // Quick transfer options
        document.querySelectorAll('.quick-option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleQuickTransfer(e));
        });
        
        // Amount suggestions
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('amount-suggestion')) {
                this.setTransferAmount(e.target.dataset.amount);
            }
        });
        
        // Account verification
        const beneficiaryAccountInput = document.getElementById('beneficiaryAccount');
        if (beneficiaryAccountInput) {
            beneficiaryAccountInput.addEventListener('input', (e) => {
                this.verifyBeneficiaryAccount(e.target.value);
            });
        }
        
        // Transfer type change
        const transferTypeSelect = document.getElementById('transferType');
        if (transferTypeSelect) {
            transferTypeSelect.addEventListener('change', (e) => {
                this.handleTransferTypeChange(e.target.value);
            });
        }
        
        // Amount input change
        const transferAmountInput = document.getElementById('transferAmount');
        if (transferAmountInput) {
            transferAmountInput.addEventListener('input', (e) => {
                this.calculateTransferCharges(e.target.value);
                this.updateReviewSection();
            });
        }
        
        // Purpose select change
        const purposeSelect = document.getElementById('transferPurposeSelect');
        if (purposeSelect) {
            purposeSelect.addEventListener('change', (e) => {
                if (e.target.value && e.target.value !== 'Other') {
                    document.getElementById('transferPurpose').value = e.target.value;
                }
            });
        }
        
        // Update available balance
        this.updateAvailableBalance();
        
        console.log('✅ Enhanced transfer events bound successfully');
    }
    
    bindTransactionEvents() {
        console.log('📊 Binding transaction events...');
        
        // Transaction filters
        const transactionFilter = document.getElementById('transactionFilter');
        const dateRangeFilter = document.getElementById('dateRangeFilter');
        
        if (transactionFilter) {
            transactionFilter.addEventListener('change', () => this.filterTransactions());
        }
        
        if (dateRangeFilter) {
            dateRangeFilter.addEventListener('change', () => this.filterTransactions());
        }
        
        // Refresh transactions
        const refreshBtn = document.getElementById('refreshTransactionsBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshTransactionHistory());
        }
        
        // Download statement
        const downloadBtn = document.getElementById('downloadStatementBtn');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => this.downloadStatement());
        }
        
        console.log('✅ Transaction events bound successfully');
    }
    
    handleNextStep(e) {
        e.preventDefault();
        const nextStep = parseInt(e.target.dataset.next);
        
        if (this.validateCurrentStep()) {
            this.moveToStep(nextStep);
        }
    }
    
    handlePrevStep(e) {
        e.preventDefault();
        const prevStep = parseInt(e.target.dataset.prev);
        this.moveToStep(prevStep);
    }
    
    validateCurrentStep() {
        const currentStep = this.transferStep || 1;
        
        switch (currentStep) {
            case 1:
                return this.validateRecipientDetails();
            case 2:
                return this.validateAmountDetails();
            case 3:
                return this.validateConfirmationDetails();
            default:
                return true;
        }
    }
    
    validateRecipientDetails() {
        const transferType = document.getElementById('transferType').value;
        const beneficiaryAccount = document.getElementById('beneficiaryAccount').value;
        const beneficiaryName = document.getElementById('beneficiaryName').value;
        
        if (!transferType) {
            this.showNotification('Please select a transfer type', 'error');
            return false;
        }
        
        if (!beneficiaryAccount || beneficiaryAccount.length !== 13 || !beneficiaryAccount.startsWith('INFI')) {
            this.showNotification('Please enter a valid 13-digit account number starting with INFI', 'error');
            return false;
        }
        
        if (!beneficiaryName || beneficiaryName.trim().length < 2) {
            this.showNotification('Please enter a valid beneficiary name', 'error');
            return false;
        }
        
        return true;
    }
    
    validateAmountDetails() {
        const amount = parseFloat(document.getElementById('transferAmount').value);
        const purpose = document.getElementById('transferPurpose').value;
        
        if (!amount || amount <= 0) {
            this.showNotification('Please enter a valid amount', 'error');
            return false;
        }
        
        if (amount > this.accountBalance) {
            this.showNotification('Insufficient balance', 'error');
            return false;
        }
        
        if (amount > 100000) {
            this.showNotification('Amount exceeds daily transfer limit of ₹1,00,000', 'error');
            return false;
        }
        
        if (!purpose || purpose.trim().length < 3) {
            this.showNotification('Please enter a valid purpose for the transfer', 'error');
            return false;
        }
        
        return true;
    }
    
    validateConfirmationDetails() {
        const password = document.getElementById('transactionPassword').value;
        
        if (!password || password.length !== 4 || !/^[0-9]{4}$/.test(password)) {
            this.showNotification('Please enter a valid 4-digit transaction password', 'error');
            return false;
        }
        
        return true;
    }
    
    moveToStep(stepNumber) {
        this.transferStep = stepNumber;
        
        // Hide all steps
        document.querySelectorAll('.transfer-step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Show target step
        const targetStep = document.getElementById(`step-${stepNumber}`);
        if (targetStep) {
            targetStep.classList.add('active');
        }
        
        // Update status bar
        this.updateTransferStatusBar(stepNumber);
        
        // Update review section if on step 3
        if (stepNumber === 3) {
            this.updateReviewSection();
        }
    }
    
    updateTransferStatusBar(currentStep) {
        document.querySelectorAll('.status-step').forEach((step, index) => {
            const stepNumber = index + 1;
            step.classList.remove('active', 'completed');
            
            if (stepNumber < currentStep) {
                step.classList.add('completed');
            } else if (stepNumber === currentStep) {
                step.classList.add('active');
            }
        });
    }
    
    handleQuickTransfer(e) {
        const amount = e.target.dataset.amount;
        this.showSection('transfer');
        this.updateActiveNav(document.querySelector('[data-section="transfer"]'));
        
        // Set amount and move to step 2
        setTimeout(() => {
            this.setTransferAmount(amount);
            this.moveToStep(2);
        }, 500);
    }
    
    setTransferAmount(amount) {
        const amountInput = document.getElementById('transferAmount');
        if (amountInput) {
            amountInput.value = amount;
            this.calculateTransferCharges(amount);
        }
    }
    
    verifyBeneficiaryAccount(accountNumber) {
        const statusElement = document.getElementById('accountVerificationStatus');
        
        if (!accountNumber || accountNumber.length < 13) {
            statusElement.innerHTML = '';
            return;
        }
        
        if (accountNumber.length === 13 && accountNumber.startsWith('INFI')) {
            // Simulate account verification
            setTimeout(() => {
                statusElement.innerHTML = '<i class="fas fa-check-circle"></i> Account verified';
                statusElement.className = 'account-verification-status verified';
                
                // Auto-fill name for demo
                if (accountNumber === 'INFI987654321') {
                    document.getElementById('beneficiaryName').value = 'John Smith';
                }
            }, 1000);
        } else {
            statusElement.innerHTML = '<i class="fas fa-times-circle"></i> Invalid account number';
            statusElement.className = 'account-verification-status error';
        }
    }
    
    handleTransferTypeChange(transferType) {
        const ifscGroup = document.querySelector('.ifsc-group');
        
        if (transferType === 'other') {
            ifscGroup.style.display = 'block';
            document.getElementById('ifscCode').required = true;
        } else {
            ifscGroup.style.display = 'none';
            document.getElementById('ifscCode').required = false;
        }
    }
    
    calculateTransferCharges(amount) {
        const transferAmount = parseFloat(amount) || 0;
        let serviceCharges = 0;
        
        // Calculate charges based on amount
        if (transferAmount > 0) {
            if (transferAmount <= 10000) {
                serviceCharges = 0; // Free for amounts <= 10k
            } else if (transferAmount <= 50000) {
                serviceCharges = 5; // ₹5 for amounts up to 50k
            } else {
                serviceCharges = 10; // ₹10 for amounts above 50k
            }
        }
        
        const totalDebit = transferAmount + serviceCharges;
        
        // Update charge display
        document.getElementById('chargeAmount').textContent = `₹${transferAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
        document.getElementById('serviceCharges').textContent = `₹${serviceCharges.toFixed(2)}`;
        document.getElementById('totalDebit').textContent = `₹${totalDebit.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
        
        return { transferAmount, serviceCharges, totalDebit };
    }
    
    updateReviewSection() {
        const currentAccount = sessionStorage.getItem('currentUserAccount') || 'INFI123456789';
        
        document.getElementById('reviewFromAccount').textContent = currentAccount;
        document.getElementById('reviewToAccount').textContent = document.getElementById('beneficiaryAccount').value || '-';
        document.getElementById('reviewBeneficiaryName').textContent = document.getElementById('beneficiaryName').value || '-';
        document.getElementById('reviewTransferType').textContent = this.getTransferTypeText(document.getElementById('transferType').value);
        document.getElementById('reviewPurpose').textContent = document.getElementById('transferPurpose').value || '-';
        
        const amount = parseFloat(document.getElementById('transferAmount').value) || 0;
        const charges = this.calculateTransferCharges(amount);
        
        document.getElementById('reviewAmount').textContent = `₹${amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
        document.getElementById('reviewTotalDebit').textContent = `₹${charges.totalDebit.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
    }
    
    getTransferTypeText(type) {
        const types = {
            'own': 'Own Account Transfer',
            'other': 'Other Bank Account',
            'upi': 'UPI Transfer',
            'imps': 'IMPS Transfer',
            'neft': 'NEFT Transfer'
        };
        return types[type] || type;
    }
    
    updateAvailableBalance() {
        const balanceElement = document.getElementById('availableBalance');
        if (balanceElement) {
            balanceElement.textContent = this.accountBalance.toLocaleString('en-IN', {minimumFractionDigits: 2});
        }
    }
    
    // Enhanced Transaction History
    async loadTransactionHistory() {
        console.log('📊 Loading transaction history...');
        
        try {
            const currentAccount = sessionStorage.getItem('currentUserAccount');
            if (currentAccount) {
                const response = await fetch(`http://localhost:3000/api/internet-banking/transactions/${currentAccount}`);
                
                if (response.ok) {
                    const result = await response.json();
                    this.sampleData.transactions = [...result.transactions, ...this.sampleData.transactions];
                }
            }
            
            this.renderTransactionHistory();
            this.updateTransactionStats();
            
        } catch (error) {
            console.log('Using sample transaction data:', error.message);
            this.renderTransactionHistory();
            this.updateTransactionStats();
        }
    }
    
    renderTransactionHistory() {
        const container = document.getElementById('transactionsContainer');
        const tableContainer = document.getElementById('transactionsTableContainer');
        
        if (!container) return;
        
        const transactions = this.getFilteredTransactions();
        
        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-transactions">
                    <i class="fas fa-inbox"></i>
                    <h3>No Transactions Found</h3>
                    <p>No transactions match your current filters</p>
                </div>
            `;
            return;
        }
        
        // Render enhanced transaction cards
        container.innerHTML = transactions.map(transaction => {
            const date = new Date(transaction.date);
            const formattedDate = date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
            const formattedTime = date.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit'
            });
            
            return `
                <div class="transaction-item">
                    <div class="transaction-header">
                        <div class="transaction-type ${transaction.type}">
                            <i class="fas ${this.getTransactionIcon(transaction.type, transaction.category)}"></i>
                            <div>
                                <div class="transaction-description">${transaction.description}</div>
                                <div class="transaction-category">${this.getCategoryName(transaction.category)}</div>
                            </div>
                        </div>
                        <div class="transaction-amount ${transaction.type}">
                            ${transaction.type === 'credit' ? '+' : '-'}₹${transaction.amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}
                        </div>
                    </div>
                    <div class="transaction-details">
                        <span>Balance: ₹${transaction.balance.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                        <span class="transaction-status ${transaction.status}">${transaction.status}</span>
                    </div>
                    <div class="transaction-date">
                        ${formattedDate} at ${formattedTime} • ID: ${transaction.id || 'N/A'}
                    </div>
                </div>
            `;
        }).join('');
        
        // Also update table view for fallback
        this.updateTransactionTable(transactions);
    }
    
    getTransactionIcon(type, category) {
        const icons = {
            credit: {
                income: 'fa-money-bill-wave',
                interest: 'fa-percentage',
                refund: 'fa-undo',
                default: 'fa-arrow-down'
            },
            debit: {
                transfer: 'fa-exchange-alt', 
                shopping: 'fa-shopping-cart',
                withdrawal: 'fa-credit-card',
                bills: 'fa-file-invoice',
                default: 'fa-arrow-up'
            }
        };
        
        return icons[type][category] || icons[type].default;
    }
    
    getCategoryName(category) {
        const categories = {
            income: 'Income',
            transfer: 'Transfer',
            shopping: 'Shopping',
            withdrawal: 'ATM Withdrawal',
            bills: 'Bill Payment',
            interest: 'Interest',
            refund: 'Refund'
        };
        
        return categories[category] || 'Other';
    }
    
    getFilteredTransactions() {
        let transactions = [...this.sampleData.transactions];
        
        // Filter by type
        const typeFilter = document.getElementById('transactionFilter')?.value;
        if (typeFilter && typeFilter !== 'all') {
            if (typeFilter === 'transfer') {
                transactions = transactions.filter(t => t.category === 'transfer');
            } else {
                transactions = transactions.filter(t => t.type === typeFilter);
            }
        }
        
        // Filter by date range
        const dateFilter = document.getElementById('dateRangeFilter')?.value;
        if (dateFilter && dateFilter !== 'all') {
            const days = parseInt(dateFilter);
            const cutoffDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));
            transactions = transactions.filter(t => new Date(t.date) >= cutoffDate);
        }
        
        // Sort by date (newest first)
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        return transactions;
    }
    
    updateTransactionStats() {
        const statsContainer = document.getElementById('transactionStats');
        if (!statsContainer) return;
        
        const transactions = this.getFilteredTransactions();
        
        const stats = {
            totalIncome: 0,
            totalExpense: 0,
            totalTransactions: transactions.length
        };
        
        transactions.forEach(transaction => {
            if (transaction.type === 'credit') {
                stats.totalIncome += transaction.amount;
            } else {
                stats.totalExpense += transaction.amount;
            }
        });
        
        statsContainer.innerHTML = `
            <div class="stat-card income">
                <div class="stat-icon">
                    <i class="fas fa-arrow-down"></i>
                </div>
                <div class="stat-value">₹${stats.totalIncome.toLocaleString('en-IN')}</div>
                <div class="stat-label">Total Income</div>
            </div>
            <div class="stat-card expense">
                <div class="stat-icon">
                    <i class="fas fa-arrow-up"></i>
                </div>
                <div class="stat-value">₹${stats.totalExpense.toLocaleString('en-IN')}</div>
                <div class="stat-label">Total Expenses</div>
            </div>
            <div class="stat-card total">
                <div class="stat-icon">
                    <i class="fas fa-list"></i>
                </div>
                <div class="stat-value">${stats.totalTransactions}</div>
                <div class="stat-label">Total Transactions</div>
            </div>
        `;
    }
    
    updateTransactionTable(transactions) {
        const tableBody = document.getElementById('transactionsTable');
        if (!tableBody) return;
        
        tableBody.innerHTML = transactions.map(transaction => {
            const date = new Date(transaction.date);
            const formattedDate = date.toLocaleDateString('en-IN');
            const formattedTime = date.toLocaleTimeString('en-IN', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            
            return `
                <tr>
                    <td>${formattedDate}<br><small>${formattedTime}</small></td>
                    <td>${transaction.description}</td>
                    <td>
                        <span class="transaction-type ${transaction.type}">
                            ${transaction.type.toUpperCase()}
                        </span>
                    </td>
                    <td class="${transaction.type}">
                        ${transaction.type === 'credit' ? '+' : '-'}₹${transaction.amount.toLocaleString('en-IN', {minimumFractionDigits: 2})}
                    </td>
                    <td>₹${transaction.balance.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                    <td>
                        <span class="transaction-status ${transaction.status}">
                            ${transaction.status}
                        </span>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    filterTransactions() {
        this.renderTransactionHistory();
        this.updateTransactionStats();
    }
    
    refreshTransactionHistory() {
        this.showNotification('Refreshing transaction history...', 'info');
        this.loadTransactionHistory();
    }
    
    initializeTransferSection() {
        console.log('💰 Initializing transfer section...');
        
        // Reset transfer step to 1
        this.transferStep = 1;
        this.moveToStep(1);
        
        // Update available balance
        this.updateAvailableBalance();
        
        // Load recent beneficiaries
        this.loadRecentBeneficiaries();
        
        // Clear form data
        const form = document.getElementById('transferForm');
        if (form) {
            form.reset();
        }
        
        console.log('✅ Transfer section initialized');
    }
    
    loadRecentBeneficiaries() {
        const container = document.getElementById('recentBeneficiariesList');
        if (!container) return;
        
        // Sample recent beneficiaries
        const beneficiaries = [
            {
                name: 'John Smith',
                account: 'INFI987654321',
                lastTransfer: '2 days ago',
                amount: 5000
            },
            {
                name: 'Sarah Johnson',
                account: 'INFI876543210',
                lastTransfer: '1 week ago',
                amount: 2500
            },
            {
                name: 'Mike Wilson',
                account: 'INFI765432109',
                lastTransfer: '2 weeks ago',
                amount: 10000
            }
        ];
        
        if (beneficiaries.length === 0) {
            container.innerHTML = `
                <div class="empty-beneficiaries">
                    <i class="fas fa-users"></i>
                    <h4>No Recent Beneficiaries</h4>
                    <p>Your recent transfers will appear here for quick access</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = beneficiaries.map(beneficiary => `
            <div class="beneficiary-item" onclick="window.dashboard.selectBeneficiary('${beneficiary.account}', '${beneficiary.name}')">
                <div class="beneficiary-name">${beneficiary.name}</div>
                <div class="beneficiary-account">${beneficiary.account}</div>
                <div class="beneficiary-last-transfer">Last: ₹${beneficiary.amount.toLocaleString('en-IN')} • ${beneficiary.lastTransfer}</div>
            </div>
        `).join('');
    }
    
    selectBeneficiary(account, name) {
        // Fill in beneficiary details
        document.getElementById('beneficiaryAccount').value = account;
        document.getElementById('beneficiaryName').value = name;
        
        // Verify account
        this.verifyBeneficiaryAccount(account);
        
        // Move to step 2
        this.moveToStep(2);
        
        this.showNotification(`Beneficiary ${name} selected`, 'success');
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    formatAmount(amount) {
        if (isNaN(amount)) return '0.00';
        return parseFloat(amount).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
    
    // Manual refresh method for account data
    async refreshAccountData() {
        this.showNotification('Refreshing account data...', 'info');
        
        try {
            await this.refreshAllAccountData();
            
            // Reload current section if it's accounts
            if (this.currentSection === 'accounts') {
                this.loadAccountsData();
            }
            
            this.showNotification('Account data refreshed successfully!', 'success');
        } catch (error) {
            console.error('Error refreshing account data:', error);
            this.showNotification('Failed to refresh account data. Please try again.', 'error');
        }
    }

    showLoading(show) {
        // Add loading state to form submissions
        const submitButtons = document.querySelectorAll('button[type="submit"]');
        submitButtons.forEach(btn => {
            if (show) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            } else {
                btn.disabled = false;
                btn.innerHTML = btn.dataset.originalText || btn.textContent.replace('Processing...', '').trim();
            }
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <div class="notification__content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification__close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : type === 'warning' ? '#ed8936' : '#4299e1'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            z-index: 10000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 400px;
            word-wrap: break-word;
            display: flex;
            align-items: center;
            gap: 15px;
        `;

        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Auto hide
        setTimeout(() => {
            this.hideNotification(notification);
        }, 5000);

        // Close button
        notification.querySelector('.notification__close').addEventListener('click', () => {
            this.hideNotification(notification);
        });
    }

    hideNotification(notification) {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    simulateDelay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async loadUserAccountData() {
        try {
            // Get current user's account number from session
            const currentAccount = sessionStorage.getItem('currentUserAccount');
            const currentUserFullName = sessionStorage.getItem('currentUserFullName');
            const userAccountBalance = sessionStorage.getItem('userAccountBalance');
            
            console.log('Loading user data for account:', currentAccount);
            
            // Update user info from session if available
            if (currentUserFullName) {
                document.getElementById('userName').textContent = `Welcome, ${currentUserFullName}`;
            }
            
            if (currentAccount) {
                document.getElementById('userAccount').textContent = `Account: ${currentAccount}`;
                
                // Update sidebar balance
                if (userAccountBalance) {
                    this.accountBalance = parseFloat(userAccountBalance);
                    document.getElementById('sidebarBalance').textContent = `₹ ${this.formatAmount(this.accountBalance)}`;
                }
            }
            
            // For demo user, use the existing sample data
            if (this.currentUser === 'demo123' || !currentAccount) {
                console.log('Using demo account data');
                document.getElementById('sidebarBalance').textContent = `₹ ${this.formatAmount(this.accountBalance)}`;
                return;
            }
            
            // Load real account data from database
            await this.loadAccountDetails(currentAccount);
            await this.loadAllUserAccounts(currentAccount); // Load all accounts for this user
            await this.loadUserLoans(currentAccount);
            await this.loadUserCards(currentAccount);
            
        } catch (error) {
            console.error('Error loading account data:', error);
            console.log('Using demo data due to error');
            // Set demo balance as fallback
            document.getElementById('sidebarBalance').textContent = `₹ ${this.formatAmount(this.accountBalance)}`;
        }
    }
    
    async loadAccountDetails(accountNumber) {
        try {
            const response = await fetch(`http://localhost:3000/api/search/${accountNumber}`);
            
            if (response.ok) {
                const result = await response.json();
                const accountData = result.data;
                
                // Update account balance from database
                this.accountBalance = accountData.balance || 1000;
                document.getElementById('sidebarBalance').textContent = `₹ ${this.formatAmount(this.accountBalance)}`;
                
                // Update account info
                document.getElementById('userName').textContent = `Welcome, ${accountData.fullName}`;
                document.getElementById('userAccount').textContent = `Account: ${accountData.accountNumber}`;
                
                // Populate accounts array with real account data
                this.userData.accounts = [
                    {
                        type: `${accountData.accountType.charAt(0).toUpperCase() + accountData.accountType.slice(1)} Account`,
                        number: `****${accountData.accountNumber.slice(-4)}`,
                        balance: accountData.balance,
                        status: 'Active'
                    }
                ];
                
                console.log('✅ Loaded account details from database:', accountData);
                
                // Update dashboard balance display
                this.updateAccountBalance();
            } else {
                console.log('Account details not found, using session data');
            }
        } catch (error) {
            console.error('Error loading account details:', error);
        }
    }
    
    async loadAllUserAccounts(primaryAccountNumber) {
        try {
            console.log('Loading all accounts for user with primary account:', primaryAccountNumber);
            
            // Get the user's email/mobile to find all their accounts
            const primaryAccountResponse = await fetch(`http://localhost:3000/api/search/${primaryAccountNumber}`);
            
            if (!primaryAccountResponse.ok) {
                console.log('Primary account not found, cannot load additional accounts');
                return;
            }
            
            const primaryAccountData = await primaryAccountResponse.json();
            const userEmail = primaryAccountData.data.email;
            const userMobile = primaryAccountData.data.mobile;
            
            // Get all applications from the database
            const allAccountsResponse = await fetch('http://localhost:3000/api/applications');
            
            if (allAccountsResponse.ok) {
                const allAccountsResult = await allAccountsResponse.json();
                const allAccounts = allAccountsResult.data || [];
                
                // Filter accounts belonging to this user (by email or mobile)
                const userAccounts = allAccounts.filter(account => 
                    (account.email === userEmail || account.mobile === userMobile) &&
                    account.accountNumber !== primaryAccountNumber
                );
                
                console.log(`Found ${userAccounts.length} additional accounts for user`);
                
                // Transform and add to userData.accounts
                this.userData.accounts = userAccounts.map(account => ({
                    type: `${account.accountType.charAt(0).toUpperCase() + account.accountType.slice(1)} Account`,
                    number: account.accountNumber,
                    balance: account.balance || 1000,
                    status: account.status || 'Active',
                    openDate: account.accountOpenDate || account.createdAt,
                    branch: 'Infinity Bank Main Branch',
                    ifsc: account.ifscCode || 'INFI0001234',
                    isPrimary: false
                }));
                
                console.log('✅ Loaded additional accounts:', this.userData.accounts);
                
            } else {
                console.log('Could not load all accounts from database');
            }
        } catch (error) {
            console.error('Error loading all user accounts:', error);
        }
    }
    
    // Method to refresh all account data after account creation
    async refreshAllAccountData() {
        try {
            console.log('🔄 Refreshing all account data from database viewer...');
            
            // Get current user info
            const currentAccount = sessionStorage.getItem('currentUserAccount');
            const currentUserFullName = sessionStorage.getItem('currentUserFullName');
            
            if (!currentAccount) {
                console.log('No current account found in session');
                return;
            }
            
            // First, get all applications from database viewer
            const allAccountsResponse = await fetch('http://localhost:3000/api/applications');
            
            if (allAccountsResponse.ok) {
                const allAccountsResult = await allAccountsResponse.json();
                const allAccounts = allAccountsResult.data || [];
                
                console.log(`📄 Retrieved ${allAccounts.length} total accounts from database`);
                
                // Get the primary account data to match by user details
                const primaryAccountResponse = await fetch(`http://localhost:3000/api/search/${currentAccount}`);
                let userEmail = '';
                let userMobile = '';
                
                if (primaryAccountResponse.ok) {
                    const primaryAccountData = await primaryAccountResponse.json();
                    userEmail = primaryAccountData.data.email;
                    userMobile = primaryAccountData.data.mobile;
                    console.log(`🔍 Found user details - Email: ${userEmail}, Mobile: ${userMobile}`);
                }
                
                // Filter accounts belonging to this user (by email, mobile, or name)
                const userAccounts = allAccounts.filter(account => {
                    const emailMatch = userEmail && account.email === userEmail;
                    const mobileMatch = userMobile && account.mobile === userMobile;
                    const nameMatch = currentUserFullName && account.fullName === currentUserFullName;
                    
                    return emailMatch || mobileMatch || nameMatch;
                });
                
                console.log(`✅ Found ${userAccounts.length} accounts for current user:`);
                userAccounts.forEach(acc => {
                    console.log(`  - ${acc.accountNumber} (${acc.accountType}) - ${acc.fullName}`);
                });
                
                // Transform and update userData.accounts with ALL user accounts (excluding primary)
                this.userData.accounts = userAccounts
                    .filter(account => account.accountNumber !== currentAccount)
                    .map(account => ({
                        type: `${account.accountType.charAt(0).toUpperCase() + account.accountType.slice(1)} Account`,
                        number: account.accountNumber,
                        balance: account.balance || 1000,
                        status: account.status || 'Active',
                        openDate: account.accountOpenDate || account.createdAt,
                        branch: 'Infinity Bank Main Branch',
                        ifsc: account.ifscCode || 'INFI0001234',
                        isPrimary: false
                    }));
                
                console.log(`🏦 Updated userData.accounts with ${this.userData.accounts.length} additional accounts`);
                
            } else {
                console.error('Failed to load accounts from database viewer');
            }
            
            // Also refresh loans and cards
            if (currentAccount) {
                await this.loadUserLoans(currentAccount);
                await this.loadUserCards(currentAccount);
            }
            
        } catch (error) {
            console.error('Error refreshing account data:', error);
        }
    }
    
    async loadUserLoans(accountNumber) {
        try {
            const response = await fetch(`http://localhost:3000/api/loans/account/${accountNumber}`);
            
            if (response.ok) {
                const result = await response.json();
                
                if (result.data && result.data.length > 0) {
                    // Transform loan data to match our display format
                    this.userData.loans = result.data.map(loan => ({
                        type: this.formatLoanType(loan.loanType),
                        accountNumber: loan.applicationId || `${loan.loanType.toUpperCase()}${loan._id.slice(-4)}`,
                        principal: loan.loanAmount,
                        outstanding: loan.loanAmount * 0.75, // Assuming 75% outstanding
                        nextEMI: '2024-09-15',
                        emiAmount: loan.estimatedEMI || Math.round(loan.loanAmount / (loan.loanTenure * 12)),
                        status: loan.status || 'Active',
                        interestRate: loan.interestRate,
                        tenure: loan.loanTenure,
                        applicationDate: loan.applicationDate
                    }));
                    
                    console.log(`✅ Loaded ${result.data.length} loans from database`);
                } else {
                    this.userData.loans = [];
                    console.log('No loans found for this account');
                }
            } else {
                console.log('No loans API response or account not found');
                this.userData.loans = [];
            }
        } catch (error) {
            console.error('Error loading user loans:', error);
            this.userData.loans = [];
        }
    }
    
    async loadUserCards(accountNumber) {
        try {
            const response = await fetch(`http://localhost:3000/api/cards/account/${accountNumber}`);
            
            if (response.ok) {
                const result = await response.json();
                
                if (result.data && result.data.length > 0) {
                    // Separate credit and debit cards
                    const creditCards = result.data.filter(card => card.cardType === 'credit');
                    const debitCards = result.data.filter(card => card.cardType === 'debit');
                    
                    // Transform credit cards
                    this.userData.creditCards = creditCards.map(card => ({
                        type: `${card.cardVariant} Credit Card`,
                        number: `****${card.applicationId ? card.applicationId.slice(-4) : '0000'}`,
                        limit: 500000.00, // Default limit
                        outstanding: Math.random() * 50000, // Random outstanding for demo
                        availableLimit: 450000.00,
                        dueDate: '2024-09-15',
                        minDue: 5000.00,
                        status: card.status || 'Active',
                        applicationDate: card.applicationDate
                    }));
                    
                    // Transform debit cards
                    this.userData.debitCards = debitCards.map(card => ({
                        type: `${card.cardVariant} Debit Card`,
                        number: `****${card.applicationId ? card.applicationId.slice(-4) : '0000'}`,
                        account: accountNumber.slice(-4),
                        status: card.status || 'Active',
                        expiryDate: '12/2028',
                        applicationDate: card.applicationDate
                    }));
                    
                    console.log(`✅ Loaded ${creditCards.length} credit cards and ${debitCards.length} debit cards from database`);
                } else {
                    this.userData.creditCards = [];
                    this.userData.debitCards = [];
                    console.log('No cards found for this account');
                }
            } else {
                console.log('No cards API response or account not found');
                this.userData.creditCards = [];
                this.userData.debitCards = [];
            }
        } catch (error) {
            console.error('Error loading user cards:', error);
            this.userData.creditCards = [];
            this.userData.debitCards = [];
        }
    }
    
    // Generate test loan data if no loans exist (for demo purposes)
    generateTestLoanData() {
        if (this.userData.loans.length === 0 && this.currentUser === 'demo123') {
            console.log('Generating test loan data for demo user...');
            
            this.userData.loans = [
                {
                    loanType: 'home',
                    applicationId: 'LOAN123456789',
                    loanAmount: 2500000,
                    outstanding: 1875000,
                    estimatedEMI: 25000,
                    interestRate: 6.8,
                    loanTenure: 20,
                    status: 'Active',
                    applicationDate: '2023-01-15',
                    nextEMI: this.getNextEMIDate()
                },
                {
                    loanType: 'car',
                    applicationId: 'LOAN987654321',
                    loanAmount: 800000,
                    outstanding: 600000,
                    estimatedEMI: 15000,
                    interestRate: 7.5,
                    loanTenure: 7,
                    status: 'Active',
                    applicationDate: '2023-06-20',
                    nextEMI: this.getNextEMIDate()
                },
                {
                    loanType: 'personal',
                    applicationId: 'LOAN555666777',
                    loanAmount: 300000,
                    outstanding: 150000,
                    estimatedEMI: 8000,
                    interestRate: 10.5,
                    loanTenure: 5,
                    status: 'Active',
                    applicationDate: '2024-03-10',
                    nextEMI: this.getNextEMIDate()
                }
            ];
            
            console.log('Test loan data generated successfully');
        }
    }
    
    formatLoanType(loanType) {
        const loanTypeMap = {
            'home': 'Home Loan',
            'car': 'Car Loan', 
            'personal': 'Personal Loan',
            'education': 'Education Loan',
            'business': 'Business Loan',
            'health': 'Health Loan'
        };
        return loanTypeMap[loanType] || 'Personal Loan';
    }
    
    getLoanTypeIcon(loanType) {
        const iconMap = {
            'home': 'fas fa-home',
            'car': 'fas fa-car',
            'personal': 'fas fa-user',
            'education': 'fas fa-graduation-cap',
            'business': 'fas fa-briefcase',
            'health': 'fas fa-heartbeat'
        };
        return iconMap[loanType] || 'fas fa-hand-holding-usd';
    }
    
    getDefaultInterestRate(loanType) {
        const rateMap = {
            'home': 6.8,
            'car': 7.5,
            'personal': 10.5,
            'education': 8.0,
            'business': 8.5,
            'health': 9.5
        };
        return rateMap[loanType] || 10.0;
    }
    
    getLoanStatusColor(status) {
        const colorMap = {
            'Active': '#48bb78',
            'Approved': '#48bb78', 
            'Pending': '#ed8936',
            'Closed': '#718096',
            'Overdue': '#f56565'
        };
        return colorMap[status] || '#48bb78';
    }
    
    getNextEMIDate() {
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        nextMonth.setDate(15); // 15th of next month
        return nextMonth.toISOString().split('T')[0];
    }

    // Profile Image Upload Methods
    bindProfileImageEvents() {
        // Upload button click
        const uploadImageBtn = document.getElementById('uploadImageBtn');
        const changePhotoBtn = document.getElementById('changePhotoBtn');
        const imageUploadInput = document.getElementById('imageUploadInput');
        const deleteImageBtn = document.getElementById('deleteImageBtn');
        
        if (uploadImageBtn) {
            uploadImageBtn.addEventListener('click', () => {
                imageUploadInput.click();
            });
        }
        
        if (changePhotoBtn) {
            changePhotoBtn.addEventListener('click', () => {
                imageUploadInput.click();
            });
        }
        
        if (deleteImageBtn) {
            deleteImageBtn.addEventListener('click', () => {
                this.deleteProfileImage();
            });
        }
        
        // File input change
        if (imageUploadInput) {
            imageUploadInput.addEventListener('change', (e) => {
                this.handleImageUpload(e);
            });
        }
    }
    
    bindProfileEditEvents() {
        const editProfileBtn = document.getElementById('editProfileBtn');
        const saveProfileBtn = document.getElementById('saveProfileBtn');
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        
        if (editProfileBtn) {
            editProfileBtn.addEventListener('click', () => {
                this.enableProfileEdit();
            });
        }
        
        if (saveProfileBtn) {
            saveProfileBtn.addEventListener('click', () => {
                this.saveProfile();
            });
        }
        
        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => {
                this.cancelProfileEdit();
            });
        }
        
        // Transaction PIN button
        const transactionPinBtn = document.getElementById('transactionPinBtn');
        if (transactionPinBtn) {
            transactionPinBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showTransactionPinModal();
            });
        }
        
        // Change Password button
        const changePasswordBtn = document.getElementById('changePasswordBtn');
        if (changePasswordBtn) {
            changePasswordBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showChangePasswordModal();
            });
        }
        
        // Modal close events
        this.bindModalEvents();
    }
    
    async handleImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
            this.showNotification('Please select a valid image file', 'error');
            return;
        }
        
        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            this.showNotification('Image size must be less than 5MB', 'error');
            return;
        }
        
        try {
            // Show loading
            this.showLoading(true);
            
            // Get current account number
            const currentAccount = sessionStorage.getItem('currentUserAccount') || 'demo123';
            
            // Create FormData
            const formData = new FormData();
            formData.append('profileImage', file);
            
            // Upload to server
            const response = await fetch(`http://localhost:3000/api/internet-banking/profile-image/${currentAccount}`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Upload failed');
            }
            
            // Update UI
            this.updateProfileImageDisplay(result.imageUrl);
            
            // Show success message
            this.showNotification('Profile image uploaded successfully!', 'success');
            
            console.log('✅ Profile image uploaded:', result.imageUrl);
            
        } catch (error) {
            console.error('❌ Image upload error:', error);
            this.showNotification(error.message || 'Failed to upload image', 'error');
        } finally {
            this.showLoading(false);
            // Clear file input
            event.target.value = '';
        }
    }
    
    async deleteProfileImage() {
        try {
            // Show confirmation
            if (!confirm('Are you sure you want to remove your profile picture?')) {
                return;
            }
            
            this.showLoading(true);
            
            // Get current account number
            const currentAccount = sessionStorage.getItem('currentUserAccount') || 'demo123';
            
            // Delete from server
            const response = await fetch(`http://localhost:3000/api/internet-banking/profile-image/${currentAccount}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Delete failed');
            }
            
            // Update UI
            this.updateProfileImageDisplay(null);
            
            // Show success message
            this.showNotification('Profile image removed successfully!', 'success');
            
            console.log('✅ Profile image deleted');
            
        } catch (error) {
            console.error('❌ Image delete error:', error);
            this.showNotification(error.message || 'Failed to remove image', 'error');
        } finally {
            this.showLoading(false);
        }
    }
    
    updateProfileImageDisplay(imageUrl) {
        const profileImageDisplay = document.getElementById('profileImageDisplay');
        const profileImagePlaceholder = document.getElementById('profileImagePlaceholder');
        const deleteImageBtn = document.getElementById('deleteImageBtn');
        const sidebarAvatarImage = document.getElementById('sidebarAvatarImage');
        const sidebarAvatarPlaceholder = document.getElementById('sidebarAvatarPlaceholder');
        
        if (imageUrl) {
            // Show image
            if (profileImageDisplay) {
                profileImageDisplay.src = `http://localhost:3000${imageUrl}`;
                profileImageDisplay.classList.add('show');
            }
            
            if (profileImagePlaceholder) {
                profileImagePlaceholder.classList.add('hide');
            }
            
            if (deleteImageBtn) {
                deleteImageBtn.style.display = 'block';
            }
            
            // Update sidebar avatar
            if (sidebarAvatarImage) {
                sidebarAvatarImage.src = `http://localhost:3000${imageUrl}`;
                sidebarAvatarImage.style.display = 'block';
            }
            
            if (sidebarAvatarPlaceholder) {
                sidebarAvatarPlaceholder.style.display = 'none';
            }
        } else {
            // Hide image, show placeholder
            if (profileImageDisplay) {
                profileImageDisplay.src = '';
                profileImageDisplay.classList.remove('show');
            }
            
            if (profileImagePlaceholder) {
                profileImagePlaceholder.classList.remove('hide');
            }
            
            if (deleteImageBtn) {
                deleteImageBtn.style.display = 'none';
            }
            
            // Update sidebar avatar
            if (sidebarAvatarImage) {
                sidebarAvatarImage.style.display = 'none';
            }
            
            if (sidebarAvatarPlaceholder) {
                sidebarAvatarPlaceholder.style.display = 'block';
            }
        }
    }
    
    async loadUserProfileImage() {
        try {
            // Get current account number
            const currentAccount = sessionStorage.getItem('currentUserAccount');
            if (!currentAccount || currentAccount === 'demo123') {
                console.log('Demo user or no account - skipping profile image load');
                return;
            }
            
            // Fetch profile image from server
            const response = await fetch(`http://localhost:3000/api/internet-banking/profile-image/${currentAccount}`);
            
            if (response.ok) {
                const result = await response.json();
                this.updateProfileImageDisplay(result.imageUrl);
                console.log('✅ Profile image loaded:', result.imageUrl);
            } else {
                console.log('No profile image found or failed to load');
                this.updateProfileImageDisplay(null);
            }
        } catch (error) {
            console.error('❌ Error loading profile image:', error);
            this.updateProfileImageDisplay(null);
        }
    }
    
    enableProfileEdit() {
        const inputs = ['profileFullName', 'profileEmail', 'profilePhone', 'profileAddress'];
        const editProfileBtn = document.getElementById('editProfileBtn');
        const profileEditActions = document.getElementById('profileEditActions');
        
        inputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = 'white';
                input.style.borderColor = '#667eea';
            }
        });
        
        if (editProfileBtn) {
            editProfileBtn.style.display = 'none';
        }
        
        if (profileEditActions) {
            profileEditActions.style.display = 'flex';
        }
    }
    
    async saveProfile() {
        try {
            this.showLoading(true);
            
            const profileData = {
                mobile: document.getElementById('profilePhone').value.replace(/[^0-9]/g, ''),
                email: document.getElementById('profileEmail').value
            };
            
            // Get current account number
            const currentAccount = sessionStorage.getItem('currentUserAccount');
            if (!currentAccount || currentAccount === 'demo123') {
                this.showNotification('Profile saved successfully!', 'success');
                this.cancelProfileEdit();
                return;
            }
            
            // Update profile on server
            const response = await fetch(`http://localhost:3000/api/internet-banking/profile/${currentAccount}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profileData)
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to update profile');
            }
            
            this.showNotification('Profile updated successfully!', 'success');
            this.cancelProfileEdit();
            
        } catch (error) {
            console.error('❌ Profile save error:', error);
            this.showNotification(error.message || 'Failed to save profile', 'error');
        } finally {
            this.showLoading(false);
        }
    }
    
    cancelProfileEdit() {
        const inputs = ['profileFullName', 'profileEmail', 'profilePhone', 'profileAddress'];
        const editProfileBtn = document.getElementById('editProfileBtn');
        const profileEditActions = document.getElementById('profileEditActions');
        
        inputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.setAttribute('readonly', true);
                input.style.backgroundColor = '#f7fafc';
                input.style.borderColor = '#e2e8f0';
            }
        });
        
        if (editProfileBtn) {
            editProfileBtn.style.display = 'inline-flex';
        }
        
        if (profileEditActions) {
            profileEditActions.style.display = 'none';
        }
        
        // Reload original values (implement if needed)
        console.log('Profile edit cancelled');
    }
    
    formatAmount(amount) {
        return amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    
    bindModalEvents() {
        // Transaction PIN Modal
        const transactionPinModal = document.getElementById('transactionPinModal');
        const closeTransactionPinModal = document.getElementById('closeTransactionPinModal');
        const cancelTransactionPin = document.getElementById('cancelTransactionPin');
        const transactionPinForm = document.getElementById('transactionPinForm');
        
        if (closeTransactionPinModal) {
            closeTransactionPinModal.addEventListener('click', () => {
                this.hideTransactionPinModal();
            });
        }
        
        if (cancelTransactionPin) {
            cancelTransactionPin.addEventListener('click', () => {
                this.hideTransactionPinModal();
            });
        }
        
        if (transactionPinForm) {
            transactionPinForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleTransactionPinSubmit();
            });
        }
        
        // Change Password Modal
        const changePasswordModal = document.getElementById('changePasswordModal');
        const closeChangePasswordModal = document.getElementById('closeChangePasswordModal');
        const cancelChangePassword = document.getElementById('cancelChangePassword');
        const changePasswordForm = document.getElementById('changePasswordForm');
        
        if (closeChangePasswordModal) {
            closeChangePasswordModal.addEventListener('click', () => {
                this.hideChangePasswordModal();
            });
        }
        
        if (cancelChangePassword) {
            cancelChangePassword.addEventListener('click', () => {
                this.hideChangePasswordModal();
            });
        }
        
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleChangePasswordSubmit();
            });
        }
        
        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === transactionPinModal) {
                this.hideTransactionPinModal();
            }
            if (e.target === changePasswordModal) {
                this.hideChangePasswordModal();
            }
        });
    }
    
    async showTransactionPinModal() {
        try {
            // Check if user already has a transaction PIN
            const username = sessionStorage.getItem('currentUserId');
            const response = await fetch(`http://localhost:3000/api/internet-banking/has-transaction-password/${username}`);
            
            if (response.ok) {
                const result = await response.json();
                const modalTitle = document.getElementById('transactionPinModalTitle');
                const transactionPinDesc = document.getElementById('transactionPinDesc');
                
                if (result.hasTransactionPassword) {
                    modalTitle.textContent = 'Change Transaction PIN';
                    if (transactionPinDesc) {
                        transactionPinDesc.textContent = 'Change your 4-digit transaction PIN';
                    }
                } else {
                    modalTitle.textContent = 'Set Transaction PIN';
                    if (transactionPinDesc) {
                        transactionPinDesc.textContent = 'Set transaction PIN for money transfers';
                    }
                }
            }
        } catch (error) {
            console.error('Error checking transaction PIN status:', error);
        }
        
        const modal = document.getElementById('transactionPinModal');
        if (modal) {
            modal.style.display = 'block';
        }
    }
    
    hideTransactionPinModal() {
        const modal = document.getElementById('transactionPinModal');
        if (modal) {
            modal.style.display = 'none';
            // Reset form
            const form = document.getElementById('transactionPinForm');
            if (form) {
                form.reset();
            }
        }
    }
    
    async handleTransactionPinSubmit() {
        const newPin = document.getElementById('newTransactionPin').value;
        const confirmPin = document.getElementById('confirmTransactionPin').value;
        
        // Validate PIN format
        if (!/^[0-9]{4}$/.test(newPin)) {
            this.showNotification('Transaction PIN must be exactly 4 digits', 'error');
            return;
        }
        
        // Validate PIN match
        if (newPin !== confirmPin) {
            this.showNotification('PINs do not match', 'error');
            return;
        }
        
        try {
            this.showLoading(true);
            
            const username = sessionStorage.getItem('currentUserId');
            const response = await fetch('http://localhost:3000/api/internet-banking/set-transaction-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: username,
                    transactionPassword: newPin
                })
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to set transaction PIN');
            }
            
            this.showNotification('Transaction PIN set successfully!', 'success');
            this.hideTransactionPinModal();
            
            // Update the description
            const transactionPinDesc = document.getElementById('transactionPinDesc');
            if (transactionPinDesc) {
                transactionPinDesc.textContent = 'Change your 4-digit transaction PIN';
            }
            
        } catch (error) {
            console.error('Transaction PIN setup error:', error);
            this.showNotification(error.message || 'Failed to set transaction PIN', 'error');
        } finally {
            this.showLoading(false);
        }
    }
    
    hideChangePasswordModal() {
        const modal = document.getElementById('changePasswordModal');
        if (modal) {
            modal.style.display = 'none';
            // Reset form
            const form = document.getElementById('changePasswordForm');
            if (form) {
                form.reset();
            }
        }
    }
    
    async handleChangePasswordSubmit() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmNewPassword').value;
        
        // Validate passwords
        if (newPassword !== confirmPassword) {
            this.showNotification('New passwords do not match', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            this.showNotification('New password must be at least 6 characters long', 'error');
            return;
        }
        
        try {
            this.showLoading(true);
            
            const username = sessionStorage.getItem('currentUserId');
            const response = await fetch('http://localhost:3000/api/internet-banking/change-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: username,
                    currentPassword: currentPassword,
                    newPassword: newPassword
                })
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to change password');
            }
            
            this.showNotification('Password changed successfully!', 'success');
            this.hideChangePasswordModal();
            
        } catch (error) {
            console.error('Password change error:', error);
            this.showNotification(error.message || 'Failed to change password', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    // Account Application Methods
    bindAccountApplicationEvents() {
        // Apply for new account button - redirect to account creation page
        const applyNewAccountBtn = document.getElementById('applyNewAccountBtn');
        console.log('Binding account application events, button found:', applyNewAccountBtn);
        
        if (applyNewAccountBtn) {
            console.log('Adding click event listener to Apply for New Account button');
            applyNewAccountBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Apply for New Account button clicked - redirecting to account creation page');
                
                // Store current user session info for the account creation page
                sessionStorage.setItem('redirectFromInternetBanking', 'true');
                sessionStorage.setItem('internetBankingReturnUrl', window.location.href);
                
                // Show notification before redirect
                this.showNotification('Redirecting to account creation page...', 'info');
                
                // Redirect to account creation page
                setTimeout(() => {
                    window.location.href = 'account-creation.html';
                }, 500);
            });
        } else {
            console.error('Apply for New Account button not found!');
        }
    }

    // Loan management helper methods
    viewLoanDetails(applicationId) {
        this.showNotification(`Viewing details for loan ${applicationId}`, 'info');
        // Create a detailed loan modal or redirect to loan details page
        this.showLoanDetailsModal(applicationId);
    }
    
    payEMI(applicationId) {
        this.showNotification(`Redirecting to EMI payment for loan ${applicationId}`, 'info');
        // Redirect to EMI payment section or show payment modal
        setTimeout(() => {
            this.showSection('transfer');
            this.updateActiveNav(document.querySelector('[data-section="transfer"]'));
            
            // Pre-fill transfer form for EMI payment
            const loan = this.userData.loans.find(l => 
                (l.applicationId || l.accountNumber) === applicationId
            );
            
            if (loan) {
                const emiAmount = loan.estimatedEMI || loan.emiAmount || 15000;
                const purposeField = document.getElementById('transferPurpose');
                const amountField = document.getElementById('transferAmount');
                
                if (purposeField) purposeField.value = `EMI Payment - ${applicationId}`;
                if (amountField) amountField.value = emiAmount;
            }
        }, 1000);
    }
    
    downloadLoanStatement(applicationId) {
        this.showNotification(`Downloading statement for loan ${applicationId}`, 'info');
        
        const loan = this.userData.loans.find(l => 
            (l.applicationId || l.accountNumber) === applicationId
        );
        
        if (loan) {
            const loanType = this.formatLoanType(loan.loanType || 'personal');
            const loanAmount = loan.loanAmount || loan.principal || 500000;
            const outstanding = loan.outstanding || (loanAmount * 0.75);
            const emiAmount = loan.estimatedEMI || loan.emiAmount || Math.round(loanAmount / 60);
            
            const statementContent = `
INFINITY BANK OF INDIA
Loan Statement

================================

Application ID: ${applicationId}
Loan Type: ${loanType}
Loan Amount: ₹${loanAmount.toLocaleString('en-IN')}
Outstanding: ₹${outstanding.toLocaleString('en-IN')}
Monthly EMI: ₹${emiAmount.toLocaleString('en-IN')}
Status: ${loan.status || 'Active'}

================================

Statement Period: ${new Date().toLocaleDateString('en-IN')}
Generated On: ${new Date().toLocaleString('en-IN')}

Contact Information:
Customer Care: 1800-123-INFINITY
Email: info@infinitybank.in

================================

Thank you for choosing Infinity Bank!
            `;
            
            const blob = new Blob([statementContent], { type: 'text/plain' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Loan_Statement_${applicationId}_${new Date().toISOString().split('T')[0]}.txt`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        }
    }
    
    showLoanDetailsModal(applicationId) {
        const loan = this.userData.loans.find(l => 
            (l.applicationId || l.accountNumber) === applicationId
        );
        
        if (!loan) {
            this.showNotification('Loan details not found', 'error');
            return;
        }
        
        const loanType = this.formatLoanType(loan.loanType || 'personal');
        const loanAmount = loan.loanAmount || loan.principal || 500000;
        const outstanding = loan.outstanding || (loanAmount * 0.75);
        const emiAmount = loan.estimatedEMI || loan.emiAmount || Math.round(loanAmount / 60);
        const interestRate = loan.interestRate || this.getDefaultInterestRate(loan.loanType);
        const tenure = loan.loanTenure || loan.tenure || 5;
        
        // Create modal HTML
        const modalHTML = `
            <div id="loanDetailsModal" class="modal-overlay" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center;">
                <div class="modal-content" style="background: white; border-radius: 15px; padding: 30px; max-width: 600px; width: 90%; max-height: 80vh; overflow-y: auto;">
                    <div class="modal-header" style="text-align: center; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 2px solid #e2e8f0;">
                        <h3 style="color: #2d3748; margin-bottom: 10px; display: flex; align-items: center; justify-content: center; gap: 10px;">
                            <i class="${this.getLoanTypeIcon(loan.loanType)}"></i>
                            ${loanType} Details
                        </h3>
                        <p style="color: #718096; font-size: 14px;">Application ID: ${applicationId}</p>
                    </div>
                    <div class="loan-details-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px;">
                        <div style="background: #f7fafc; padding: 15px; border-radius: 8px;">
                            <div style="color: #4a5568; font-size: 12px; margin-bottom: 5px;">Loan Amount</div>
                            <div style="color: #2d3748; font-size: 20px; font-weight: 700;">₹${loanAmount.toLocaleString('en-IN')}</div>
                        </div>
                        <div style="background: #f7fafc; padding: 15px; border-radius: 8px;">
                            <div style="color: #4a5568; font-size: 12px; margin-bottom: 5px;">Outstanding</div>
                            <div style="color: #ed8936; font-size: 20px; font-weight: 700;">₹${outstanding.toLocaleString('en-IN')}</div>
                        </div>
                        <div style="background: #f7fafc; padding: 15px; border-radius: 8px;">
                            <div style="color: #4a5568; font-size: 12px; margin-bottom: 5px;">Monthly EMI</div>
                            <div style="color: #48bb78; font-size: 20px; font-weight: 700;">₹${emiAmount.toLocaleString('en-IN')}</div>
                        </div>
                        <div style="background: #f7fafc; padding: 15px; border-radius: 8px;">
                            <div style="color: #4a5568; font-size: 12px; margin-bottom: 5px;">Interest Rate</div>
                            <div style="color: #667eea; font-size: 20px; font-weight: 700;">${interestRate}% p.a.</div>
                        </div>
                    </div>
                    <div style="background: #f0fff4; padding: 15px; border-radius: 8px; margin-bottom: 25px;">
                        <h4 style="color: #2d3748; margin-bottom: 10px; font-size: 16px;">Loan Summary</h4>
                        <div style="font-size: 14px; color: #4a5568;">
                            <div style="margin-bottom: 5px;"><strong>Tenure:</strong> ${tenure} years</div>
                            <div style="margin-bottom: 5px;"><strong>Status:</strong> <span style="color: ${this.getLoanStatusColor(loan.status)};">${loan.status || 'Active'}</span></div>
                            <div style="margin-bottom: 5px;"><strong>Next EMI:</strong> ${this.formatDate(this.getNextEMIDate())}</div>
                            <div><strong>Application Date:</strong> ${loan.applicationDate ? this.formatDate(loan.applicationDate) : 'N/A'}</div>
                        </div>
                    </div>
                    <div style="display: flex; gap: 15px; justify-content: center;">
                        <button onclick="window.dashboard.payEMI('${applicationId}'); window.dashboard.closeLoanDetailsModal();" class="btn btn-primary" style="padding: 12px 24px; background: linear-gradient(135deg, #48bb78, #38a169); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                            <i class="fas fa-credit-card"></i> Pay EMI
                        </button>
                        <button onclick="window.dashboard.downloadLoanStatement('${applicationId}');" class="btn btn-secondary" style="padding: 12px 24px; background: #edf2f7; color: #4a5568; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                            <i class="fas fa-download"></i> Download Statement
                        </button>
                        <button onclick="window.dashboard.closeLoanDetailsModal();" class="btn btn-secondary" style="padding: 12px 24px; background: #edf2f7; color: #4a5568; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                            <i class="fas fa-times"></i> Close
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to page
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Add click outside to close
        document.getElementById('loanDetailsModal').addEventListener('click', (e) => {
            if (e.target.id === 'loanDetailsModal') {
                this.closeLoanDetailsModal();
            }
        });
    }
    
    closeLoanDetailsModal() {
        const modal = document.getElementById('loanDetailsModal');
        if (modal) {
            modal.remove();
        }
    }
    
    // Manual refresh method for loan data
    async refreshLoanData() {
        this.showNotification('Refreshing loan data...', 'info');
        
        try {
            const currentAccount = sessionStorage.getItem('currentUserAccount');
            if (currentAccount) {
                await this.loadUserLoans(currentAccount);
                this.loadLoansData();
                this.showNotification('Loan data refreshed successfully!', 'success');
            } else {
                this.showNotification('Unable to refresh - account information not found', 'error');
            }
        } catch (error) {
            console.error('Error refreshing loan data:', error);
            this.showNotification('Failed to refresh loan data. Please try again.', 'error');
        }
    }

    downloadStatement(accountNumber) {
        this.showNotification(`Downloading statement for account ${accountNumber}`, 'info');
        // Implement statement download
    }

    transferBetweenAccounts(accountNumber) {
        // Switch to transfer section and pre-fill account number
        this.showSection('transfer');
        this.updateActiveNav(document.querySelector('[data-section="transfer"]'));
        
        // Pre-fill beneficiary account if available
        const beneficiaryAccountInput = document.getElementById('beneficiaryAccount');
        if (beneficiaryAccountInput) {
            beneficiaryAccountInput.value = accountNumber;
        }
        
        this.showNotification('Transfer section opened. Account pre-filled.', 'info');
    }
    
    // Check if returning from account creation
    checkAccountCreationReturn() {
        const refreshFlag = sessionStorage.getItem('refreshAccountsData');
        
        if (refreshFlag === 'true') {
            console.log('Returning from account creation, refreshing accounts data');
            
            // Clear the flag
            sessionStorage.removeItem('refreshAccountsData');
            sessionStorage.removeItem('internetBankingReturnUrl');
            
            // Show success notification
            setTimeout(() => {
                this.showNotification('Welcome back! Your new account has been created successfully.', 'success');
            }, 1000);
            
            // Navigate to accounts section
            setTimeout(() => {
                this.showSection('accounts');
                this.updateActiveNav(document.querySelector('[data-section="accounts"]'));
            }, 1500);
            
            // Reload account data after a delay to ensure the new account is in the database
            setTimeout(async () => {
                console.log('Refreshing all account data after account creation...');
                await this.refreshAllAccountData();
                
                // Force reload of accounts display
                if (this.currentSection === 'accounts') {
                    this.loadAccountsData();
                }
                
                this.showNotification('Account data has been refreshed with your new account details!', 'info');
            }, 3000);
        }
    }
    
    async loadTransactionPinStatus() {
        try {
            const username = sessionStorage.getItem('currentUserId');
            if (!username || username === 'demo123') {
                return; // Skip for demo user
            }
            
            const response = await fetch(`http://localhost:3000/api/internet-banking/has-transaction-password/${username}`);
            
            if (response.ok) {
                const result = await response.json();
                const transactionPinDesc = document.getElementById('transactionPinDesc');
                
                if (transactionPinDesc) {
                    if (result.hasTransactionPassword) {
                        transactionPinDesc.textContent = 'Change your 4-digit transaction PIN';
                    } else {
                        transactionPinDesc.textContent = 'Set transaction PIN for money transfers';
                    }
                }
            }
        } catch (error) {
            console.error('Error loading transaction PIN status:', error);
        }
    }

    logout() {
        // Clear session data
        sessionStorage.removeItem('isLoggedIn');
        sessionStorage.removeItem('currentUserId');
        sessionStorage.removeItem('loginTime');
        sessionStorage.removeItem('lastActiveTime');
        
        // Redirect to login
        window.location.href = 'internet-banking-login.html';
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new InternetBankingDashboard();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        sessionStorage.setItem('lastActiveTime', new Date().getTime().toString());
    }
});

// Security: Prevent right-click and common keyboard shortcuts in production
if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F12' || 
            (e.ctrlKey && e.shiftKey && e.key === 'I') ||
            (e.ctrlKey && e.shiftKey && e.key === 'C') ||
            (e.ctrlKey && e.key === 'U')) {
            e.preventDefault();
        }
    });
}
