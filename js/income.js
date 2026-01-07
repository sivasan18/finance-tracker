// ============================================
// INCOME MODULE
// ============================================

const Income = {
    editingId: null,

    init() {
        document.getElementById('income-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
        this.refresh();
    },

    refresh() {
        this.renderList();
        this.updateMonthlyTotal();
    },

    handleSubmit() {
        const date = document.getElementById('income-date').value;
        const source = document.getElementById('income-source').value;
        const amount = document.getElementById('income-amount').value;
        const notes = document.getElementById('income-notes').value;

        if (!date || !source || !amount) {
            Modal.alert('Error', 'Please fill in all required fields');
            return;
        }

        const entry = { date, source, amount: parseFloat(amount), notes };

        if (this.editingId) {
            Storage.updateIncome(this.editingId, entry);
            this.editingId = null;
            document.querySelector('#income-form button[type="submit"]').textContent = 'Add Income';
        } else {
            Storage.addIncome(entry);
        }

        this.resetForm();
        this.refresh();
        Dashboard.refresh();
    },

    resetForm() {
        document.getElementById('income-form').reset();
        document.getElementById('income-date').value = new Date().toISOString().split('T')[0];
        this.editingId = null;
        document.querySelector('#income-form button[type="submit"]').textContent = 'Add Income';
    },

    renderList() {
        const income = Storage.getIncome().sort((a, b) => new Date(b.date) - new Date(a.date));
        const container = document.getElementById('income-list');

        if (income.length === 0) {
            container.innerHTML = '<p class="empty-state">No income entries yet. Add your first income above.</p>';
            return;
        }

        let html = '';
        income.forEach(entry => {
            html += `
                <div class="entry-item">
                    <div class="entry-info">
                        <div class="entry-main">
                            <span class="entry-source">${entry.source}</span>
                            <span class="entry-date">${Utils.formatDate(entry.date)}</span>
                        </div>
                        ${entry.notes ? `<span class="entry-notes">${entry.notes}</span>` : ''}
                    </div>
                    <span class="entry-amount income">+${Utils.formatCurrency(entry.amount)}</span>
                    <div class="entry-actions">
                        <button class="btn btn-sm btn-secondary" onclick="Income.edit('${entry.id}')">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="Income.delete('${entry.id}')">Delete</button>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
    },

    updateMonthlyTotal() {
        const monthlyIncome = Utils.getMonthlyData(Storage.getIncome())
            .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
        document.getElementById('income-monthly-total').textContent = Utils.formatCurrency(monthlyIncome);
    },

    edit(id) {
        const entry = Storage.getIncome().find(e => e.id === id);
        if (!entry) return;

        document.getElementById('income-date').value = entry.date;
        document.getElementById('income-source').value = entry.source;
        document.getElementById('income-amount').value = entry.amount;
        document.getElementById('income-notes').value = entry.notes || '';

        this.editingId = id;
        document.querySelector('#income-form button[type="submit"]').textContent = 'Update Income';

        document.getElementById('income').scrollIntoView({ behavior: 'smooth' });
    },

    delete(id) {
        Modal.confirm('Delete Income', 'Are you sure you want to delete this income entry?', () => {
            Storage.deleteIncome(id);
            this.refresh();
            Dashboard.refresh();
        });
    }
};
