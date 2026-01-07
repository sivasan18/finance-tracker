// ============================================
// SAVINGS GOALS MODULE
// ============================================

const Savings = {
    editingId: null,

    init() {
        document.getElementById('savings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
        this.refresh();
    },

    refresh() {
        this.renderList();
    },

    handleSubmit() {
        const goalName = document.getElementById('goal-name').value;
        const targetAmount = document.getElementById('goal-target').value;
        const currentAmount = document.getElementById('goal-current').value || 0;
        const targetDate = document.getElementById('goal-date').value;

        if (!goalName || !targetAmount || !targetDate) {
            Modal.alert('Error', 'Please fill in all required fields');
            return;
        }

        const entry = {
            goalName,
            targetAmount: parseFloat(targetAmount),
            currentAmount: parseFloat(currentAmount),
            targetDate
        };

        if (this.editingId) {
            Storage.updateSavings(this.editingId, entry);
            this.editingId = null;
            document.querySelector('#savings-form button[type="submit"]').textContent = 'Create Goal';
        } else {
            Storage.addSavings(entry);
        }

        this.resetForm();
        this.refresh();
        Dashboard.refresh();
    },

    resetForm() {
        document.getElementById('savings-form').reset();
        document.getElementById('goal-current').value = 0;
        document.getElementById('goal-date').value = '';
        this.editingId = null;
        document.querySelector('#savings-form button[type="submit"]').textContent = 'Create Goal';
    },

    renderList() {
        const savings = Storage.getSavings();
        const container = document.getElementById('savings-list');

        if (savings.length === 0) {
            container.innerHTML = '<p class="empty-state">No savings goals yet. Create your first goal above.</p>';
            return;
        }

        let html = '';
        savings.forEach(goal => {
            const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
            const remaining = goal.targetAmount - goal.currentAmount;
            const isCompleted = progress >= 100;

            // Calculate status
            let status = 'on-track';
            let statusText = 'On Track';

            if (isCompleted) {
                status = 'completed';
                statusText = 'Completed';
            } else {
                const targetDate = new Date(goal.targetDate);
                const now = new Date();
                const daysLeft = Math.ceil((targetDate - now) / (1000 * 60 * 60 * 24));

                if (daysLeft < 0) {
                    status = 'behind';
                    statusText = 'Overdue';
                } else if (daysLeft < 30 && progress < 80) {
                    status = 'behind';
                    statusText = 'Behind Schedule';
                }
            }

            html += `
                <div class="savings-item">
                    <div class="savings-header">
                        <div class="goal-info">
                            <div class="goal-name">${goal.goalName}</div>
                            <div class="goal-dates">Target: ${Utils.formatDate(goal.targetDate)}</div>
                        </div>
                        <span class="goal-status ${status}">${statusText}</span>
                    </div>
                    <div class="progress-section">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%;"></div>
                        </div>
                        <div class="progress-text">
                            <span class="progress-current">${Utils.formatCurrency(goal.currentAmount)} saved</span>
                            <span class="progress-target">of ${Utils.formatCurrency(goal.targetAmount)} (${progress.toFixed(1)}%)</span>
                        </div>
                    </div>
                    <div class="savings-actions">
                        <button class="btn btn-sm btn-primary" onclick="Savings.updateAmount('${goal.id}')">
                            Update Savings
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="Savings.edit('${goal.id}')">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="Savings.delete('${goal.id}')">Delete</button>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
    },

    updateAmount(id) {
        const goal = Storage.getSavings().find(e => e.id === id);
        if (!goal) return;

        const form = document.createElement('div');
        form.innerHTML = `
            <div class="form-group">
                <label>Current Saved Amount (₹)</label>
                <input type="number" id="update-amount" value="${goal.currentAmount}" step="0.01" min="0">
            </div>
            <p style="margin-top: 1rem; font-size: 0.875rem; color: var(--text-secondary);">
                Target: ${Utils.formatCurrency(goal.targetAmount)}
            </p>
        `;

        Modal.show('Update Savings', form, 'Update', () => {
            const newAmount = parseFloat(document.getElementById('update-amount').value);
            if (newAmount >= 0) {
                Storage.updateSavings(id, { currentAmount: newAmount });
                this.refresh();
                Dashboard.refresh();
            }
        });
    },

    edit(id) {
        const goal = Storage.getSavings().find(e => e.id === id);
        if (!goal) return;

        document.getElementById('goal-name').value = goal.goalName;
        document.getElementById('goal-target').value = goal.targetAmount;
        document.getElementById('goal-current').value = goal.currentAmount;
        document.getElementById('goal-date').value = goal.targetDate;

        this.editingId = id;
        document.querySelector('#savings-form button[type="submit"]').textContent = 'Update Goal';

        document.getElementById('savings').scrollIntoView({ behavior: 'smooth' });
    },

    delete(id) {
        Modal.confirm('Delete Goal', 'Are you sure you want to delete this savings goal?', () => {
            Storage.deleteSavings(id);
            this.refresh();
            Dashboard.refresh();
        });
    }
};
