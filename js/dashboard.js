// ============================================
// DASHBOARD MODULE
// ============================================

const Dashboard = {
    init() {
        this.refresh();
    },

    refresh() {
        this.updateSummaryCards();
        this.updateExpenseChart();
        this.updateIncomeExpenseChart();
        this.updateEMIOverview();
        this.updateSavingsOverview();
    },

    updateSummaryCards() {
        const income = Storage.getIncome();
        const expenses = Storage.getExpenses();
        const investments = Storage.getInvestments();

        // Monthly income
        const monthlyIncome = Utils.getMonthlyData(income)
            .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        document.getElementById('dash-income').textContent = Utils.formatCurrency(monthlyIncome);

        // Monthly expenses
        const monthlyExpenses = Utils.getMonthlyData(expenses)
            .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        document.getElementById('dash-expenses').textContent = Utils.formatCurrency(monthlyExpenses);

        // Savings (income - expenses)
        const savings = monthlyIncome - monthlyExpenses;
        document.getElementById('dash-savings').textContent = Utils.formatCurrency(savings);

        // Investment current value
        const investmentValue = investments.reduce((sum, inv) => {
            return sum + (parseFloat(inv.currentPrice || 0) * parseFloat(inv.quantity || 0));
        }, 0);
        document.getElementById('dash-investments').textContent = Utils.formatCurrency(investmentValue);

        // Investment PnL
        const totalInvested = investments.reduce((sum, inv) => {
            return sum + (parseFloat(inv.buyPrice || 0) * parseFloat(inv.quantity || 0));
        }, 0);
        const pnl = investmentValue - totalInvested;
        const pnlEl = document.getElementById('dash-pnl');
        pnlEl.textContent = (pnl >= 0 ? '+' : '') + Utils.formatCurrency(pnl);
        pnlEl.className = 'card-value ' + (pnl >= 0 ? 'profit' : 'loss');
    },

    updateExpenseChart() {
        const expenses = Utils.getMonthlyData(Storage.getExpenses());
        const categories = {};

        expenses.forEach(e => {
            const cat = e.category || 'Others';
            categories[cat] = (categories[cat] || 0) + parseFloat(e.amount || 0);
        });

        const container = document.getElementById('expense-chart');

        if (Object.keys(categories).length === 0) {
            container.innerHTML = '<p class="empty-state">No expenses this month</p>';
            return;
        }

        const maxAmount = Math.max(...Object.values(categories));

        let html = '<div class="bar-chart">';
        Object.entries(categories)
            .sort((a, b) => b[1] - a[1])
            .forEach(([cat, amount]) => {
                const percentage = (amount / maxAmount) * 100;
                const color = Utils.getCategoryColor(cat);
                html += `
                    <div class="bar-item">
                        <span class="bar-label">${cat}</span>
                        <div class="bar-track">
                            <div class="bar-fill" style="width: ${percentage}%; background: ${color};"></div>
                        </div>
                        <span class="bar-value">${Utils.formatCurrency(amount)}</span>
                    </div>
                `;
            });
        html += '</div>';
        container.innerHTML = html;
    },

    updateIncomeExpenseChart() {
        const income = Utils.getMonthlyData(Storage.getIncome())
            .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        const expenses = Utils.getMonthlyData(Storage.getExpenses())
            .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);

        const container = document.getElementById('income-expense-chart');
        const maxVal = Math.max(income, expenses, 1);
        const incomeHeight = (income / maxVal) * 150;
        const expenseHeight = (expenses / maxVal) * 150;

        container.innerHTML = `
            <div class="comparison-chart">
                <div class="comparison-bar">
                    <div class="comparison-fill income" style="height: ${incomeHeight}px;"></div>
                    <span class="comparison-label">Income</span>
                    <span class="comparison-value text-success">${Utils.formatCurrency(income)}</span>
                </div>
                <div class="comparison-bar">
                    <div class="comparison-fill expense" style="height: ${expenseHeight}px;"></div>
                    <span class="comparison-label">Expenses</span>
                    <span class="comparison-value text-danger">${Utils.formatCurrency(expenses)}</span>
                </div>
            </div>
        `;
    },

    updateEMIOverview() {
        const emis = Storage.getEMIs();
        const container = document.getElementById('emi-overview');
        const now = new Date();

        const activeEMIs = emis.filter(emi => new Date(emi.endDate) >= now);

        if (activeEMIs.length === 0) {
            container.innerHTML = '<p class="empty-state">No active EMIs</p>';
            return;
        }

        const totalEMI = activeEMIs.reduce((sum, e) => sum + parseFloat(e.monthlyEMI || 0), 0);

        let html = `
            <div class="overview-item">
                <span>Total Monthly EMI</span>
                <strong class="text-danger">${Utils.formatCurrency(totalEMI)}</strong>
            </div>
        `;

        activeEMIs.slice(0, 3).forEach(emi => {
            const remaining = Utils.calculateRemainingMonths(emi.endDate);
            html += `
                <div class="overview-item">
                    <span>${emi.loanName}</span>
                    <span>${Utils.formatCurrency(emi.monthlyEMI)} · ${remaining} mo left</span>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    updateSavingsOverview() {
        const savings = Storage.getSavings();
        const container = document.getElementById('savings-overview');

        if (savings.length === 0) {
            container.innerHTML = '<p class="empty-state">No savings goals set</p>';
            return;
        }

        let html = '';
        savings.slice(0, 3).forEach(goal => {
            const progress = Math.min(100, (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100);
            const isCompleted = progress >= 100;

            html += `
                <div class="overview-item" style="flex-direction: column; align-items: stretch; gap: 0.5rem;">
                    <div style="display: flex; justify-content: space-between;">
                        <span>${goal.goalName}</span>
                        <span class="${isCompleted ? 'text-success' : ''}">${progress.toFixed(0)}%</span>
                    </div>
                    <div class="progress-bar" style="height: 8px;">
                        <div class="progress-fill" style="width: ${progress}%;"></div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }
};
