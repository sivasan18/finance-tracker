// ============================================
// STORAGE MODULE - localStorage Utilities
// ============================================

const Storage = {
    // Keys
    KEYS: {
        INCOME: 'finance_tracker_income',
        EXPENSES: 'finance_tracker_expenses',
        INVESTMENTS: 'finance_tracker_investments',
        EMI: 'finance_tracker_emi',
        SAVINGS: 'finance_tracker_savings',
        SETTINGS: 'finance_tracker_settings'
    },

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Get data from localStorage
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Error reading from localStorage:', e);
            return null;
        }
    },

    // Set data to localStorage
    set(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Error writing to localStorage:', e);
            return false;
        }
    },

    // Initialize default data
    init() {
        if (!this.get(this.KEYS.INCOME)) this.set(this.KEYS.INCOME, []);
        if (!this.get(this.KEYS.EXPENSES)) this.set(this.KEYS.EXPENSES, []);
        if (!this.get(this.KEYS.INVESTMENTS)) this.set(this.KEYS.INVESTMENTS, []);
        if (!this.get(this.KEYS.EMI)) this.set(this.KEYS.EMI, []);
        if (!this.get(this.KEYS.SAVINGS)) this.set(this.KEYS.SAVINGS, []);
        if (!this.get(this.KEYS.SETTINGS)) {
            this.set(this.KEYS.SETTINGS, { theme: 'light', resetPassword: '' });
        }
    },

    // INCOME CRUD
    getIncome() {
        return this.get(this.KEYS.INCOME) || [];
    },
    addIncome(entry) {
        const income = this.getIncome();
        entry.id = this.generateId();
        entry.createdAt = new Date().toISOString();
        income.push(entry);
        this.set(this.KEYS.INCOME, income);
        return entry;
    },
    updateIncome(id, updates) {
        const income = this.getIncome();
        const index = income.findIndex(e => e.id === id);
        if (index !== -1) {
            income[index] = { ...income[index], ...updates };
            this.set(this.KEYS.INCOME, income);
            return income[index];
        }
        return null;
    },
    deleteIncome(id) {
        const income = this.getIncome().filter(e => e.id !== id);
        this.set(this.KEYS.INCOME, income);
    },

    // EXPENSES CRUD
    getExpenses() {
        return this.get(this.KEYS.EXPENSES) || [];
    },
    addExpense(entry) {
        const expenses = this.getExpenses();
        entry.id = this.generateId();
        entry.createdAt = new Date().toISOString();
        expenses.push(entry);
        this.set(this.KEYS.EXPENSES, expenses);
        return entry;
    },
    updateExpense(id, updates) {
        const expenses = this.getExpenses();
        const index = expenses.findIndex(e => e.id === id);
        if (index !== -1) {
            expenses[index] = { ...expenses[index], ...updates };
            this.set(this.KEYS.EXPENSES, expenses);
            return expenses[index];
        }
        return null;
    },
    deleteExpense(id) {
        const expenses = this.getExpenses().filter(e => e.id !== id);
        this.set(this.KEYS.EXPENSES, expenses);
    },

    // INVESTMENTS CRUD
    getInvestments() {
        return this.get(this.KEYS.INVESTMENTS) || [];
    },
    addInvestment(entry) {
        const investments = this.getInvestments();
        entry.id = this.generateId();
        entry.createdAt = new Date().toISOString();
        investments.push(entry);
        this.set(this.KEYS.INVESTMENTS, investments);
        return entry;
    },
    updateInvestment(id, updates) {
        const investments = this.getInvestments();
        const index = investments.findIndex(e => e.id === id);
        if (index !== -1) {
            investments[index] = { ...investments[index], ...updates, updatedAt: new Date().toISOString() };
            this.set(this.KEYS.INVESTMENTS, investments);
            return investments[index];
        }
        return null;
    },
    deleteInvestment(id) {
        const investments = this.getInvestments().filter(e => e.id !== id);
        this.set(this.KEYS.INVESTMENTS, investments);
    },

    // EMI CRUD
    getEMIs() {
        return this.get(this.KEYS.EMI) || [];
    },
    addEMI(entry) {
        const emis = this.getEMIs();
        entry.id = this.generateId();
        entry.createdAt = new Date().toISOString();
        emis.push(entry);
        this.set(this.KEYS.EMI, emis);
        return entry;
    },
    updateEMI(id, updates) {
        const emis = this.getEMIs();
        const index = emis.findIndex(e => e.id === id);
        if (index !== -1) {
            emis[index] = { ...emis[index], ...updates };
            this.set(this.KEYS.EMI, emis);
            return emis[index];
        }
        return null;
    },
    deleteEMI(id) {
        const emis = this.getEMIs().filter(e => e.id !== id);
        this.set(this.KEYS.EMI, emis);
    },

    // SAVINGS CRUD
    getSavings() {
        return this.get(this.KEYS.SAVINGS) || [];
    },
    addSavings(entry) {
        const savings = this.getSavings();
        entry.id = this.generateId();
        entry.createdAt = new Date().toISOString();
        savings.push(entry);
        this.set(this.KEYS.SAVINGS, savings);
        return entry;
    },
    updateSavings(id, updates) {
        const savings = this.getSavings();
        const index = savings.findIndex(e => e.id === id);
        if (index !== -1) {
            savings[index] = { ...savings[index], ...updates, updatedAt: new Date().toISOString() };
            this.set(this.KEYS.SAVINGS, savings);
            return savings[index];
        }
        return null;
    },
    deleteSavings(id) {
        const savings = this.getSavings().filter(e => e.id !== id);
        this.set(this.KEYS.SAVINGS, savings);
    },

    // SETTINGS
    getSettings() {
        return this.get(this.KEYS.SETTINGS) || { theme: 'light', resetPassword: '' };
    },
    updateSettings(updates) {
        const settings = this.getSettings();
        this.set(this.KEYS.SETTINGS, { ...settings, ...updates });
    },

    // EXPORT ALL DATA
    exportAll() {
        return {
            income: this.getIncome(),
            expenses: this.getExpenses(),
            investments: this.getInvestments(),
            emi: this.getEMIs(),
            savings: this.getSavings(),
            settings: this.getSettings(),
            exportedAt: new Date().toISOString()
        };
    },

    // IMPORT ALL DATA
    importAll(data) {
        if (data.income) this.set(this.KEYS.INCOME, data.income);
        if (data.expenses) this.set(this.KEYS.EXPENSES, data.expenses);
        if (data.investments) this.set(this.KEYS.INVESTMENTS, data.investments);
        if (data.emi) this.set(this.KEYS.EMI, data.emi);
        if (data.savings) this.set(this.KEYS.SAVINGS, data.savings);
        if (data.settings) this.set(this.KEYS.SETTINGS, data.settings);
    },

    // RESET ALL DATA
    resetAll() {
        this.set(this.KEYS.INCOME, []);
        this.set(this.KEYS.EXPENSES, []);
        this.set(this.KEYS.INVESTMENTS, []);
        this.set(this.KEYS.EMI, []);
        this.set(this.KEYS.SAVINGS, []);
    }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

const Utils = {
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(amount);
    },

    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    },

    formatDateShort(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    },

    getCurrentMonth() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    },

    isCurrentMonth(dateStr) {
        const date = new Date(dateStr);
        const now = new Date();
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    },

    getMonthlyData(data, month = null) {
        const targetMonth = month || this.getCurrentMonth();
        return data.filter(entry => entry.date && entry.date.startsWith(targetMonth));
    },

    getCategoryColor(category) {
        const colors = {
            'Food': 'var(--color-food)',
            'Rent': 'var(--color-rent)',
            'Travel': 'var(--color-travel)',
            'Bills': 'var(--color-bills)',
            'EMI': 'var(--color-emi)',
            'Medical': 'var(--color-medical)',
            'Shopping': 'var(--color-shopping)',
            'Entertainment': 'var(--color-entertainment)',
            'Others': 'var(--color-others)'
        };
        return colors[category] || 'var(--color-others)';
    },

    getInvestmentTypeColor(type) {
        const colors = {
            'Stocks': 'var(--color-stocks)',
            'Mutual Funds': 'var(--color-mf)',
            'Gold': 'var(--color-gold)',
            'Fixed Deposit': 'var(--color-fd)',
            'Crypto': 'var(--color-crypto)'
        };
        return colors[type] || 'var(--primary)';
    },

    calculateRemainingMonths(endDate) {
        const end = new Date(endDate);
        const now = new Date();
        const months = (end.getFullYear() - now.getFullYear()) * 12 + (end.getMonth() - now.getMonth());
        return Math.max(0, months);
    },

    downloadFile(content, filename, type = 'application/json') {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
};

// ============================================
// MODAL CONTROLLER
// ============================================

const Modal = {
    overlay: null,
    title: null,
    body: null,
    footer: null,
    confirmBtn: null,
    cancelBtn: null,
    closeBtn: null,
    onConfirm: null,

    init() {
        this.overlay = document.getElementById('modal-overlay');
        this.title = document.getElementById('modal-title');
        this.body = document.getElementById('modal-body');
        this.footer = document.getElementById('modal-footer');
        this.confirmBtn = document.getElementById('modal-confirm');
        this.cancelBtn = document.getElementById('modal-cancel');
        this.closeBtn = document.getElementById('modal-close');

        this.closeBtn.addEventListener('click', () => this.close());
        this.cancelBtn.addEventListener('click', () => this.close());
        this.confirmBtn.addEventListener('click', () => {
            if (this.onConfirm) this.onConfirm();
            this.close();
        });
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) this.close();
        });
    },

    show(title, bodyContent, confirmText = 'Confirm', onConfirm = null, showCancel = true) {
        this.title.textContent = title;
        if (typeof bodyContent === 'string') {
            this.body.innerHTML = bodyContent;
        } else {
            this.body.innerHTML = '';
            this.body.appendChild(bodyContent);
        }
        this.confirmBtn.textContent = confirmText;
        this.onConfirm = onConfirm;
        this.cancelBtn.style.display = showCancel ? '' : 'none';
        this.overlay.classList.add('active');
    },

    close() {
        this.overlay.classList.remove('active');
        this.onConfirm = null;
    },

    confirm(title, message, onConfirm) {
        this.show(title, `<p>${message}</p>`, 'Confirm', onConfirm, true);
    },

    alert(title, message) {
        this.show(title, `<p>${message}</p>`, 'OK', null, false);
    }
};

// ============================================
// TAB NAVIGATION
// ============================================

const TabNav = {
    init() {
        const tabs = document.querySelectorAll('.nav-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.dataset.tab;
                this.switchTab(tabId);
            });
        });
    },

    switchTab(tabId) {
        // Update nav tabs
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        document.querySelector(`.nav-tab[data-tab="${tabId}"]`).classList.add('active');
        
        // Update content
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');

        // Refresh tab data
        if (tabId === 'dashboard') Dashboard.refresh();
        if (tabId === 'income') Income.refresh();
        if (tabId === 'expenses') Expenses.refresh();
        if (tabId === 'investments') Investments.refresh();
        if (tabId === 'emi') EMI.refresh();
        if (tabId === 'savings') Savings.refresh();
    }
};

// ============================================
// THEME CONTROLLER
// ============================================

const Theme = {
    init() {
        const settings = Storage.getSettings();
        this.apply(settings.theme);

        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                this.apply(theme);
                Storage.updateSettings({ theme });
            });
        });
    },

    apply(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
    }
};

// ============================================
// SETTINGS CONTROLLER
// ============================================

const Settings = {
    init() {
        // Export backup
        document.getElementById('export-backup').addEventListener('click', () => {
            const data = Storage.exportAll();
            const json = JSON.stringify(data, null, 2);
            Utils.downloadFile(json, `finance-backup-${new Date().toISOString().split('T')[0]}.json`);
        });

        // Import backup
        document.getElementById('import-backup').addEventListener('click', () => {
            document.getElementById('import-file').click();
        });

        document.getElementById('import-file').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        Modal.confirm('Import Backup', 'This will replace all current data. Continue?', () => {
                            Storage.importAll(data);
                            Modal.alert('Success', 'Data imported successfully!');
                            Dashboard.refresh();
                        });
                    } catch (e) {
                        Modal.alert('Error', 'Invalid backup file');
                    }
                };
                reader.readAsText(file);
            }
            e.target.value = '';
        });

        // Set password
        document.getElementById('set-password').addEventListener('click', () => {
            const form = document.createElement('div');
            form.innerHTML = `
                <div class="form-group">
                    <label>New Password</label>
                    <input type="password" id="new-password" class="form-group input">
                </div>
            `;
            Modal.show('Set Reset Password', form, 'Save', () => {
                const password = document.getElementById('new-password').value;
                if (password) {
                    Storage.updateSettings({ resetPassword: password });
                    Modal.alert('Success', 'Password set successfully!');
                }
            });
        });

        // Reset data
        document.getElementById('reset-data').addEventListener('click', () => {
            const settings = Storage.getSettings();
            const form = document.createElement('div');
            form.innerHTML = settings.resetPassword ? `
                <p style="margin-bottom: 1rem;">Enter password to reset all data:</p>
                <div class="form-group">
                    <input type="password" id="reset-password" placeholder="Password">
                </div>
            ` : '<p>Are you sure you want to reset all data? This cannot be undone.</p>';

            Modal.show('Reset All Data', form, 'Reset', () => {
                if (settings.resetPassword) {
                    const entered = document.getElementById('reset-password').value;
                    if (entered !== settings.resetPassword) {
                        Modal.alert('Error', 'Incorrect password');
                        return;
                    }
                }
                Storage.resetAll();
                Modal.alert('Success', 'All data has been reset!');
                Dashboard.refresh();
            });
        });
    }
};

// ============================================
// APP INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    Storage.init();
    Modal.init();
    TabNav.init();
    Theme.init();
    Settings.init();
    
    // Set default date inputs to today
    const today = new Date().toISOString().split('T')[0];
    document.querySelectorAll('input[type="date"]').forEach(input => {
        if (!input.value) input.value = today;
    });

    // Set default month input
    const monthInput = document.getElementById('report-month');
    if (monthInput) monthInput.value = Utils.getCurrentMonth();

    // Initialize all modules
    Dashboard.init();
    Income.init();
    Expenses.init();
    Investments.init();
    EMI.init();
    Savings.init();
    Reports.init();
});
