// ============================================
// EMI MODULE
// ============================================

const EMI = {
    editingId: null,

    init() {
        document.getElementById('emi-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
        this.refresh();
    },

    refresh() {
        this.updateSummary();
        this.renderList();
    },

    handleSubmit() {
        const loanName = document.getElementById('emi-name').value;
        const principal = document.getElementById('emi-principal').value;
        const monthlyEMI = document.getElementById('emi-amount').value;
        const startDate = document.getElementById('emi-start').value;
        const endDate = document.getElementById('emi-end').value;

        if (!loanName || !principal || !monthlyEMI || !startDate || !endDate) {
            Modal.alert('Error', 'Please fill in all required fields');
            return;
        }

        if (new Date(endDate) <= new Date(startDate)) {
            Modal.alert('Error', 'End date must be after start date');
            return;
        }

        const entry = {
            loanName,
            principal: parseFloat(principal),
            monthlyEMI: parseFloat(monthlyEMI),
            startDate,
            endDate
        };

        if (this.editingId) {
            Storage.updateEMI(this.editingId, entry);
            this.editingId = null;
            document.querySelector('#emi-form button[type="submit"]').textContent = 'Add EMI';
        } else {
            Storage.addEMI(entry);
            // Also add as expense for current month if active
            this.addEMIExpense(entry);
        }

        this.resetForm();
        this.refresh();
        Dashboard.refresh();
    },

    addEMIExpense(emi) {
        const now = new Date();
        const start = new Date(emi.startDate);
        const end = new Date(emi.endDate);

        if (now >= start && now <= end) {
            // Check if EMI expense already exists for this month
            const expenses = Storage.getExpenses();
            const thisMonth = Utils.getCurrentMonth();
            const existingEMI = expenses.find(e =>
                e.isEMI &&
                e.emiId === emi.id &&
                e.date.startsWith(thisMonth)
            );

            if (!existingEMI) {
                Storage.addExpense({
                    date: now.toISOString().split('T')[0],
                    category: 'EMI',
                    amount: emi.monthlyEMI,
                    notes: `EMI: ${emi.loanName}`,
                    isEMI: true,
                    emiId: emi.id
                });
            }
        }
    },

    resetForm() {
        document.getElementById('emi-form').reset();
        document.getElementById('emi-start').value = new Date().toISOString().split('T')[0];
        this.editingId = null;
        document.querySelector('#emi-form button[type="submit"]').textContent = 'Add EMI';
    },

    updateSummary() {
        const emis = Storage.getEMIs();
        const now = new Date();

        const activeEMIs = emis.filter(emi => new Date(emi.endDate) >= now);
        const monthlyTotal = activeEMIs.reduce((sum, e) => sum + parseFloat(e.monthlyEMI || 0), 0);

        document.getElementById('active-emi-count').textContent = activeEMIs.length;
        document.getElementById('monthly-emi-total').textContent = Utils.formatCurrency(monthlyTotal);
    },

    renderList() {
        const emis = Storage.getEMIs();
        const container = document.getElementById('emi-list');
        const now = new Date();

        if (emis.length === 0) {
            container.innerHTML = '<p class="empty-state">No EMIs added yet. Add your first EMI above.</p>';
            return;
        }

        let html = '';
        emis.forEach(emi => {
            const remaining = Utils.calculateRemainingMonths(emi.endDate);
            const isActive = new Date(emi.endDate) >= now;
            const statusClass = isActive ? '' : 'text-muted';

            html += `
                <div class="emi-item ${!isActive ? 'opacity-60' : ''}">
                    <div class="emi-header">
                        <span class="emi-name ${statusClass}">${emi.loanName}</span>
                        <div class="entry-actions">
                            <button class="btn btn-sm btn-secondary" onclick="EMI.edit('${emi.id}')">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick="EMI.delete('${emi.id}')">Delete</button>
                        </div>
                    </div>
                    <div class="emi-details">
                        <div class="emi-detail">
                            <span class="emi-detail-label">Principal</span>
                            <span class="emi-detail-value">${Utils.formatCurrency(emi.principal)}</span>
                        </div>
                        <div class="emi-detail">
                            <span class="emi-detail-label">Monthly EMI</span>
                            <span class="emi-detail-value text-danger">${Utils.formatCurrency(emi.monthlyEMI)}</span>
                        </div>
                        <div class="emi-detail">
                            <span class="emi-detail-label">Start Date</span>
                            <span class="emi-detail-value">${Utils.formatDate(emi.startDate)}</span>
                        </div>
                        <div class="emi-detail">
                            <span class="emi-detail-label">End Date</span>
                            <span class="emi-detail-value">${Utils.formatDate(emi.endDate)}</span>
                        </div>
                    </div>
                    <div class="emi-remaining">
                        <span>Status: ${isActive ? 'Active' : 'Completed'}</span>
                        <span>${remaining > 0 ? `${remaining} months remaining` : 'Loan completed'}</span>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
    },

    edit(id) {
        const emi = Storage.getEMIs().find(e => e.id === id);
        if (!emi) return;

        document.getElementById('emi-name').value = emi.loanName;
        document.getElementById('emi-principal').value = emi.principal;
        document.getElementById('emi-amount').value = emi.monthlyEMI;
        document.getElementById('emi-start').value = emi.startDate;
        document.getElementById('emi-end').value = emi.endDate;

        this.editingId = id;
        document.querySelector('#emi-form button[type="submit"]').textContent = 'Update EMI';

        document.getElementById('emi').scrollIntoView({ behavior: 'smooth' });
    },

    delete(id) {
        Modal.confirm('Delete EMI', 'Are you sure you want to delete this EMI? Related expense entries will NOT be deleted.', () => {
            Storage.deleteEMI(id);
            this.refresh();
            Dashboard.refresh();
        });
    }
};
