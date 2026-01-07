// ============================================
// EXPENSES MODULE
// ============================================

const Expenses = {
    editingId: null,

    init() {
        document.getElementById('expense-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
        this.refresh();
    },

    refresh() {
        this.renderCategorySummary();
        this.renderList();
        this.updateMonthlyTotal();
    },

    handleSubmit() {
        const date = document.getElementById('expense-date').value;
        const category = document.getElementById('expense-category').value;
        const amount = document.getElementById('expense-amount').value;
        const notes = document.getElementById('expense-notes').value;

        if (!date || !category || !amount) {
            Modal.alert('Error', 'Please fill in all required fields');
            return;
        }

        const entry = { date, category, amount: parseFloat(amount), notes };

        if (this.editingId) {
            Storage.updateExpense(this.editingId, entry);
            this.editingId = null;
            document.querySelector('#expense-form button[type="submit"]').textContent = 'Add Expense';
        } else {
            Storage.addExpense(entry);
        }

        this.resetForm();
        this.refresh();
        Dashboard.refresh();
    },

    resetForm() {
        document.getElementById('expense-form').reset();
        document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];
        this.editingId = null;
        document.querySelector('#expense-form button[type="submit"]').textContent = 'Add Expense';
    },

    renderCategorySummary() {
        const expenses = Utils.getMonthlyData(Storage.getExpenses());
        const categories = {};

        expenses.forEach(e => {
            const cat = e.category || 'Others';
            categories[cat] = (categories[cat] || 0) + parseFloat(e.amount || 0);
        });

        const container = document.getElementById('category-summary');

        if (Object.keys(categories).length === 0) {
            container.innerHTML = '';
            return;
        }

        let html = '';
        Object.entries(categories)
            .sort((a, b) => b[1] - a[1])
            .forEach(([cat, amount]) => {
                html += `
                    <div class="category-tag">
                        <span class="category-dot" style="background: ${Utils.getCategoryColor(cat)};"></span>
                        <span>${cat}: ${Utils.formatCurrency(amount)}</span>
                    </div>
                `;
            });
        container.innerHTML = html;
    },

    renderList() {
        const expenses = Storage.getExpenses().sort((a, b) => new Date(b.date) - new Date(a.date));
        const container = document.getElementById('expense-list');

        if (expenses.length === 0) {
            container.innerHTML = '<p class="empty-state">No expense entries yet. Add your first expense above.</p>';
            return;
        }

        let html = '';
        expenses.forEach(entry => {
            const categoryColor = Utils.getCategoryColor(entry.category);
            html += `
                <div class="entry-item">
                    <div class="entry-info">
                        <div class="entry-main">
                            <span class="category-dot" style="background: ${categoryColor}; width: 10px; height: 10px;"></span>
                            <span class="entry-category">${entry.category}</span>
                            <span class="entry-date">${Utils.formatDate(entry.date)}</span>
                        </div>
                        ${entry.notes ? `<span class="entry-notes">${entry.notes}</span>` : ''}
                    </div>
                    <span class="entry-amount expense">-${Utils.formatCurrency(entry.amount)}</span>
                    <div class="entry-actions">
                        <button class="btn btn-sm btn-secondary" onclick="Expenses.edit('${entry.id}')">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="Expenses.delete('${entry.id}')">Delete</button>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
    },

    updateMonthlyTotal() {
        const monthlyExpenses = Utils.getMonthlyData(Storage.getExpenses())
            .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        document.getElementById('expense-monthly-total').textContent = Utils.formatCurrency(monthlyExpenses);
    },

    edit(id) {
        const entry = Storage.getExpenses().find(e => e.id === id);
        if (!entry) return;

        document.getElementById('expense-date').value = entry.date;
        document.getElementById('expense-category').value = entry.category;
        document.getElementById('expense-amount').value = entry.amount;
        document.getElementById('expense-notes').value = entry.notes || '';

        this.editingId = id;
        document.querySelector('#expense-form button[type="submit"]').textContent = 'Update Expense';

        document.getElementById('expenses').scrollIntoView({ behavior: 'smooth' });
    },

    delete(id) {
        Modal.confirm('Delete Expense', 'Are you sure you want to delete this expense entry?', () => {
            Storage.deleteExpense(id);
            this.refresh();
            Dashboard.refresh();
        });
    }
};
