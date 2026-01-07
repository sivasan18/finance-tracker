// ============================================
// REPORTS MODULE
// ============================================

const Reports = {
    init() {
        document.getElementById('generate-report').addEventListener('click', () => this.generateReport());
        document.getElementById('export-csv').addEventListener('click', () => this.exportCSV());
        document.getElementById('export-json').addEventListener('click', () => this.exportJSON());
    },

    generateReport() {
        const reportType = document.getElementById('report-type').value;
        const month = document.getElementById('report-month').value;
        const container = document.getElementById('report-content');

        let html = '';

        switch (reportType) {
            case 'monthly':
                html = this.generateMonthlyReport(month);
                break;
            case 'yearly':
                html = this.generateYearlyReport(month);
                break;
            case 'category':
                html = this.generateCategoryReport(month);
                break;
            case 'investment':
                html = this.generateInvestmentReport();
                break;
            case 'emi':
                html = this.generateEMIReport();
                break;
            case 'savings':
                html = this.generateSavingsReport();
                break;
            default:
                html = '<p class="empty-state">Select a report type</p>';
        }

        container.innerHTML = html;
    },

    generateMonthlyReport(month) {
        const income = Utils.getMonthlyData(Storage.getIncome(), month);
        const expenses = Utils.getMonthlyData(Storage.getExpenses(), month);

        const totalIncome = income.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        const savings = totalIncome - totalExpenses;

        const monthName = new Date(month + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

        return `
            <div class="report-section">
                <h3 class="report-section-title">Monthly Summary - ${monthName}</h3>
                <table class="report-table">
                    <tr><td>Total Income</td><td class="text-success">${Utils.formatCurrency(totalIncome)}</td></tr>
                    <tr><td>Total Expenses</td><td class="text-danger">${Utils.formatCurrency(totalExpenses)}</td></tr>
                    <tr class="report-total"><td>Net Savings</td><td class="${savings >= 0 ? 'text-success' : 'text-danger'}">${Utils.formatCurrency(savings)}</td></tr>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title">Income Breakdown</h3>
                ${income.length > 0 ? `
                    <table class="report-table">
                        <thead><tr><th>Date</th><th>Source</th><th>Amount</th><th>Notes</th></tr></thead>
                        <tbody>
                            ${income.map(e => `<tr><td>${Utils.formatDate(e.date)}</td><td>${e.source}</td><td>${Utils.formatCurrency(e.amount)}</td><td>${e.notes || '-'}</td></tr>`).join('')}
                        </tbody>
                    </table>
                ` : '<p class="empty-state">No income entries</p>'}
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title">Expense Breakdown</h3>
                ${expenses.length > 0 ? `
                    <table class="report-table">
                        <thead><tr><th>Date</th><th>Category</th><th>Amount</th><th>Notes</th></tr></thead>
                        <tbody>
                            ${expenses.map(e => `<tr><td>${Utils.formatDate(e.date)}</td><td>${e.category}</td><td>${Utils.formatCurrency(e.amount)}</td><td>${e.notes || '-'}</td></tr>`).join('')}
                        </tbody>
                    </table>
                ` : '<p class="empty-state">No expense entries</p>'}
            </div>
        `;
    },

    generateYearlyReport(month) {
        const year = month.split('-')[0];
        const allIncome = Storage.getIncome().filter(e => e.date && e.date.startsWith(year));
        const allExpenses = Storage.getExpenses().filter(e => e.date && e.date.startsWith(year));

        const monthlyData = [];
        for (let m = 1; m <= 12; m++) {
            const monthStr = `${year}-${String(m).padStart(2, '0')}`;
            const monthIncome = allIncome.filter(e => e.date.startsWith(monthStr))
                .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
            const monthExpenses = allExpenses.filter(e => e.date.startsWith(monthStr))
                .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);

            monthlyData.push({
                month: new Date(monthStr + '-01').toLocaleDateString('en-IN', { month: 'short' }),
                income: monthIncome,
                expenses: monthExpenses,
                savings: monthIncome - monthExpenses
            });
        }

        const totalIncome = allIncome.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        const totalExpenses = allExpenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);

        return `
            <div class="report-section">
                <h3 class="report-section-title">Yearly Summary - ${year}</h3>
                <table class="report-table">
                    <thead><tr><th>Month</th><th>Income</th><th>Expenses</th><th>Savings</th></tr></thead>
                    <tbody>
                        ${monthlyData.map(d => `
                            <tr>
                                <td>${d.month}</td>
                                <td class="text-success">${Utils.formatCurrency(d.income)}</td>
                                <td class="text-danger">${Utils.formatCurrency(d.expenses)}</td>
                                <td class="${d.savings >= 0 ? 'text-success' : 'text-danger'}">${Utils.formatCurrency(d.savings)}</td>
                            </tr>
                        `).join('')}
                        <tr class="report-total">
                            <td>Total</td>
                            <td class="text-success">${Utils.formatCurrency(totalIncome)}</td>
                            <td class="text-danger">${Utils.formatCurrency(totalExpenses)}</td>
                            <td class="${totalIncome - totalExpenses >= 0 ? 'text-success' : 'text-danger'}">${Utils.formatCurrency(totalIncome - totalExpenses)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    },

    generateCategoryReport(month) {
        const expenses = Utils.getMonthlyData(Storage.getExpenses(), month);
        const categories = {};

        expenses.forEach(e => {
            const cat = e.category || 'Others';
            categories[cat] = (categories[cat] || 0) + parseFloat(e.amount || 0);
        });

        const total = Object.values(categories).reduce((sum, v) => sum + v, 0);
        const sortedCategories = Object.entries(categories).sort((a, b) => b[1] - a[1]);
        const monthName = new Date(month + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

        return `
            <div class="report-section">
                <h3 class="report-section-title">Expenses by Category - ${monthName}</h3>
                ${sortedCategories.length > 0 ? `
                    <table class="report-table">
                        <thead><tr><th>Category</th><th>Amount</th><th>% of Total</th></tr></thead>
                        <tbody>
                            ${sortedCategories.map(([cat, amount]) => `
                                <tr>
                                    <td><span class="category-dot" style="display: inline-block; background: ${Utils.getCategoryColor(cat)}; margin-right: 8px;"></span>${cat}</td>
                                    <td>${Utils.formatCurrency(amount)}</td>
                                    <td>${((amount / total) * 100).toFixed(1)}%</td>
                                </tr>
                            `).join('')}
                            <tr class="report-total">
                                <td>Total</td>
                                <td>${Utils.formatCurrency(total)}</td>
                                <td>100%</td>
                            </tr>
                        </tbody>
                    </table>
                ` : '<p class="empty-state">No expenses this month</p>'}
            </div>
        `;
    },

    generateInvestmentReport() {
        const investments = Storage.getInvestments();

        if (investments.length === 0) {
            return '<p class="empty-state">No investments to report</p>';
        }

        const typeGroups = {};
        investments.forEach(inv => {
            if (!typeGroups[inv.type]) typeGroups[inv.type] = [];
            typeGroups[inv.type].push(inv);
        });

        let html = '';
        let grandTotalInvested = 0;
        let grandCurrentValue = 0;

        Object.entries(typeGroups).forEach(([type, invs]) => {
            const typeInvested = invs.reduce((sum, i) => sum + (i.buyPrice * i.quantity), 0);
            const typeCurrent = invs.reduce((sum, i) => sum + (i.currentPrice * i.quantity), 0);
            const typePnl = typeCurrent - typeInvested;

            grandTotalInvested += typeInvested;
            grandCurrentValue += typeCurrent;

            html += `
                <div class="report-section">
                    <h3 class="report-section-title">${type}</h3>
                    <table class="report-table">
                        <thead><tr><th>Name</th><th>Qty</th><th>Buy Price</th><th>Current</th><th>Invested</th><th>Value</th><th>P&L</th></tr></thead>
                        <tbody>
                            ${invs.map(inv => {
                const invested = inv.buyPrice * inv.quantity;
                const current = inv.currentPrice * inv.quantity;
                const pnl = current - invested;
                return `
                                    <tr>
                                        <td>${inv.name}</td>
                                        <td>${inv.quantity}</td>
                                        <td>${Utils.formatCurrency(inv.buyPrice)}</td>
                                        <td>${Utils.formatCurrency(inv.currentPrice)}</td>
                                        <td>${Utils.formatCurrency(invested)}</td>
                                        <td>${Utils.formatCurrency(current)}</td>
                                        <td class="${pnl >= 0 ? 'text-success' : 'text-danger'}">${pnl >= 0 ? '+' : ''}${Utils.formatCurrency(pnl)}</td>
                                    </tr>
                                `;
            }).join('')}
                            <tr class="report-total">
                                <td colspan="4">Subtotal</td>
                                <td>${Utils.formatCurrency(typeInvested)}</td>
                                <td>${Utils.formatCurrency(typeCurrent)}</td>
                                <td class="${typePnl >= 0 ? 'text-success' : 'text-danger'}">${typePnl >= 0 ? '+' : ''}${Utils.formatCurrency(typePnl)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `;
        });

        const grandPnl = grandCurrentValue - grandTotalInvested;
        html += `
            <div class="report-section">
                <h3 class="report-section-title">Portfolio Summary</h3>
                <table class="report-table">
                    <tr><td>Total Invested</td><td>${Utils.formatCurrency(grandTotalInvested)}</td></tr>
                    <tr><td>Current Value</td><td>${Utils.formatCurrency(grandCurrentValue)}</td></tr>
                    <tr class="report-total"><td>Net P&L</td><td class="${grandPnl >= 0 ? 'text-success' : 'text-danger'}">${grandPnl >= 0 ? '+' : ''}${Utils.formatCurrency(grandPnl)} (${grandTotalInvested > 0 ? ((grandPnl / grandTotalInvested) * 100).toFixed(2) : 0}%)</td></tr>
                </table>
            </div>
        `;

        return html;
    },

    generateEMIReport() {
        const emis = Storage.getEMIs();

        if (emis.length === 0) {
            return '<p class="empty-state">No EMIs to report</p>';
        }

        const now = new Date();
        const activeEMIs = emis.filter(e => new Date(e.endDate) >= now);
        const completedEMIs = emis.filter(e => new Date(e.endDate) < now);
        const totalMonthlyEMI = activeEMIs.reduce((sum, e) => sum + parseFloat(e.monthlyEMI), 0);
        const totalPrincipal = emis.reduce((sum, e) => sum + parseFloat(e.principal), 0);

        return `
            <div class="report-section">
                <h3 class="report-section-title">EMI Summary</h3>
                <table class="report-table">
                    <tr><td>Active EMIs</td><td>${activeEMIs.length}</td></tr>
                    <tr><td>Completed EMIs</td><td>${completedEMIs.length}</td></tr>
                    <tr><td>Total Monthly EMI</td><td class="text-danger">${Utils.formatCurrency(totalMonthlyEMI)}</td></tr>
                    <tr><td>Total Principal (All Loans)</td><td>${Utils.formatCurrency(totalPrincipal)}</td></tr>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title">Active EMIs</h3>
                ${activeEMIs.length > 0 ? `
                    <table class="report-table">
                        <thead><tr><th>Loan</th><th>Principal</th><th>EMI</th><th>Start</th><th>End</th><th>Remaining</th></tr></thead>
                        <tbody>
                            ${activeEMIs.map(e => `
                                <tr>
                                    <td>${e.loanName}</td>
                                    <td>${Utils.formatCurrency(e.principal)}</td>
                                    <td>${Utils.formatCurrency(e.monthlyEMI)}</td>
                                    <td>${Utils.formatDate(e.startDate)}</td>
                                    <td>${Utils.formatDate(e.endDate)}</td>
                                    <td>${Utils.calculateRemainingMonths(e.endDate)} months</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : '<p class="empty-state">No active EMIs</p>'}
            </div>
        `;
    },

    generateSavingsReport() {
        const savings = Storage.getSavings();

        if (savings.length === 0) {
            return '<p class="empty-state">No savings goals to report</p>';
        }

        const totalTarget = savings.reduce((sum, g) => sum + parseFloat(g.targetAmount), 0);
        const totalSaved = savings.reduce((sum, g) => sum + parseFloat(g.currentAmount), 0);
        const completedGoals = savings.filter(g => g.currentAmount >= g.targetAmount).length;

        return `
            <div class="report-section">
                <h3 class="report-section-title">Savings Goals Summary</h3>
                <table class="report-table">
                    <tr><td>Total Goals</td><td>${savings.length}</td></tr>
                    <tr><td>Completed Goals</td><td class="text-success">${completedGoals}</td></tr>
                    <tr><td>Total Target Amount</td><td>${Utils.formatCurrency(totalTarget)}</td></tr>
                    <tr><td>Total Saved</td><td class="text-success">${Utils.formatCurrency(totalSaved)}</td></tr>
                    <tr><td>Overall Progress</td><td>${((totalSaved / totalTarget) * 100).toFixed(1)}%</td></tr>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-section-title">All Goals</h3>
                <table class="report-table">
                    <thead><tr><th>Goal</th><th>Target</th><th>Saved</th><th>Progress</th><th>Target Date</th><th>Status</th></tr></thead>
                    <tbody>
                        ${savings.map(g => {
            const progress = (g.currentAmount / g.targetAmount) * 100;
            const isCompleted = progress >= 100;
            return `
                                <tr>
                                    <td>${g.goalName}</td>
                                    <td>${Utils.formatCurrency(g.targetAmount)}</td>
                                    <td>${Utils.formatCurrency(g.currentAmount)}</td>
                                    <td>${progress.toFixed(1)}%</td>
                                    <td>${Utils.formatDate(g.targetDate)}</td>
                                    <td class="${isCompleted ? 'text-success' : ''}">${isCompleted ? 'Completed' : 'In Progress'}</td>
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    exportCSV() {
        const reportType = document.getElementById('report-type').value;
        const month = document.getElementById('report-month').value;
        let csvContent = '';
        let filename = 'report';

        switch (reportType) {
            case 'monthly':
            case 'category':
                const expenses = Utils.getMonthlyData(Storage.getExpenses(), month);
                const income = Utils.getMonthlyData(Storage.getIncome(), month);
                csvContent = 'Type,Date,Category/Source,Amount,Notes\n';
                income.forEach(e => {
                    csvContent += `Income,${e.date},${e.source},${e.amount},"${e.notes || ''}"\n`;
                });
                expenses.forEach(e => {
                    csvContent += `Expense,${e.date},${e.category},${e.amount},"${e.notes || ''}"\n`;
                });
                filename = `finance-report-${month}`;
                break;

            case 'investment':
                const investments = Storage.getInvestments();
                csvContent = 'Name,Type,Buy Price,Quantity,Current Price,Invested,Current Value,P&L\n';
                investments.forEach(inv => {
                    const invested = inv.buyPrice * inv.quantity;
                    const current = inv.currentPrice * inv.quantity;
                    csvContent += `"${inv.name}",${inv.type},${inv.buyPrice},${inv.quantity},${inv.currentPrice},${invested},${current},${current - invested}\n`;
                });
                filename = 'investment-report';
                break;

            case 'emi':
                const emis = Storage.getEMIs();
                csvContent = 'Loan Name,Principal,Monthly EMI,Start Date,End Date\n';
                emis.forEach(e => {
                    csvContent += `"${e.loanName}",${e.principal},${e.monthlyEMI},${e.startDate},${e.endDate}\n`;
                });
                filename = 'emi-report';
                break;

            case 'savings':
                const savings = Storage.getSavings();
                csvContent = 'Goal Name,Target Amount,Current Amount,Progress %,Target Date\n';
                savings.forEach(g => {
                    const progress = ((g.currentAmount / g.targetAmount) * 100).toFixed(1);
                    csvContent += `"${g.goalName}",${g.targetAmount},${g.currentAmount},${progress},${g.targetDate}\n`;
                });
                filename = 'savings-report';
                break;

            default:
                const allData = Storage.exportAll();
                csvContent = 'Full Data Export - See JSON for complete data';
                filename = 'finance-export';
        }

        Utils.downloadFile(csvContent, `${filename}.csv`, 'text/csv');
    },

    exportJSON() {
        const data = Storage.exportAll();
        const json = JSON.stringify(data, null, 2);
        Utils.downloadFile(json, `finance-data-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
    }
};
