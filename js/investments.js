// ============================================
// INVESTMENTS MODULE
// ============================================

const Investments = {
    editingId: null,

    init() {
        document.getElementById('investment-form').addEventListener('submit', (e) => {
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
        const name = document.getElementById('inv-name').value;
        const type = document.getElementById('inv-type').value;
        const buyPrice = document.getElementById('inv-buy-price').value;
        const quantity = document.getElementById('inv-quantity').value;
        const currentPrice = document.getElementById('inv-current-price').value;

        if (!name || !type || !buyPrice || !quantity || !currentPrice) {
            Modal.alert('Error', 'Please fill in all required fields');
            return;
        }

        const entry = {
            name,
            type,
            buyPrice: parseFloat(buyPrice),
            quantity: parseFloat(quantity),
            currentPrice: parseFloat(currentPrice)
        };

        if (this.editingId) {
            Storage.updateInvestment(this.editingId, entry);
            this.editingId = null;
            document.querySelector('#investment-form button[type="submit"]').textContent = 'Add Investment';
        } else {
            Storage.addInvestment(entry);
        }

        this.resetForm();
        this.refresh();
        Dashboard.refresh();
    },

    resetForm() {
        document.getElementById('investment-form').reset();
        this.editingId = null;
        document.querySelector('#investment-form button[type="submit"]').textContent = 'Add Investment';
    },

    updateSummary() {
        const investments = Storage.getInvestments();

        const totalInvested = investments.reduce((sum, inv) => {
            return sum + (parseFloat(inv.buyPrice || 0) * parseFloat(inv.quantity || 0));
        }, 0);

        const currentValue = investments.reduce((sum, inv) => {
            return sum + (parseFloat(inv.currentPrice || 0) * parseFloat(inv.quantity || 0));
        }, 0);

        const pnl = currentValue - totalInvested;

        document.getElementById('total-invested').textContent = Utils.formatCurrency(totalInvested);
        document.getElementById('current-value').textContent = Utils.formatCurrency(currentValue);

        const pnlEl = document.getElementById('net-pnl');
        pnlEl.textContent = (pnl >= 0 ? '+' : '') + Utils.formatCurrency(pnl);
        pnlEl.className = 'inv-value ' + (pnl >= 0 ? 'profit' : 'loss');
    },

    renderList() {
        const investments = Storage.getInvestments();
        const container = document.getElementById('investment-list');

        if (investments.length === 0) {
            container.innerHTML = '<p class="empty-state">No investments yet. Add your first investment above.</p>';
            return;
        }

        let html = '';
        investments.forEach(inv => {
            const invested = inv.buyPrice * inv.quantity;
            const current = inv.currentPrice * inv.quantity;
            const pnl = current - invested;
            const pnlPercent = invested > 0 ? ((pnl / invested) * 100).toFixed(2) : 0;
            const pnlClass = pnl >= 0 ? 'profit' : 'loss';
            const typeColor = Utils.getInvestmentTypeColor(inv.type);

            html += `
                <div class="investment-item">
                    <div>
                        <div class="inv-name">${inv.name}</div>
                        <div class="inv-type" style="color: ${typeColor};">${inv.type}</div>
                    </div>
                    <div class="inv-cell">
                        <div class="inv-cell-label">Qty</div>
                        <div class="inv-cell-value">${inv.quantity}</div>
                    </div>
                    <div class="inv-cell">
                        <div class="inv-cell-label">Buy Price</div>
                        <div class="inv-cell-value">${Utils.formatCurrency(inv.buyPrice)}</div>
                    </div>
                    <div class="inv-cell">
                        <div class="inv-cell-label">Current</div>
                        <div class="inv-cell-value">${Utils.formatCurrency(inv.currentPrice)}</div>
                    </div>
                    <div class="inv-cell">
                        <div class="inv-cell-label">P&L</div>
                        <div class="inv-cell-value ${pnlClass}">
                            ${pnl >= 0 ? '+' : ''}${Utils.formatCurrency(pnl)}
                            <span style="font-size: 0.75rem;">(${pnl >= 0 ? '+' : ''}${pnlPercent}%)</span>
                        </div>
                    </div>
                    <div class="entry-actions">
                        <button class="btn btn-sm btn-secondary" onclick="Investments.edit('${inv.id}')">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="Investments.delete('${inv.id}')">Delete</button>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
    },

    edit(id) {
        const inv = Storage.getInvestments().find(e => e.id === id);
        if (!inv) return;

        document.getElementById('inv-name').value = inv.name;
        document.getElementById('inv-type').value = inv.type;
        document.getElementById('inv-buy-price').value = inv.buyPrice;
        document.getElementById('inv-quantity').value = inv.quantity;
        document.getElementById('inv-current-price').value = inv.currentPrice;

        this.editingId = id;
        document.querySelector('#investment-form button[type="submit"]').textContent = 'Update Investment';

        document.getElementById('investments').scrollIntoView({ behavior: 'smooth' });
    },

    delete(id) {
        Modal.confirm('Delete Investment', 'Are you sure you want to delete this investment?', () => {
            Storage.deleteInvestment(id);
            this.refresh();
            Dashboard.refresh();
        });
    },

    updatePrice(id) {
        const inv = Storage.getInvestments().find(e => e.id === id);
        if (!inv) return;

        const form = document.createElement('div');
        form.innerHTML = `
            <div class="form-group">
                <label>Current Price (₹)</label>
                <input type="number" id="update-price" value="${inv.currentPrice}" step="0.01" min="0">
            </div>
        `;

        Modal.show('Update Price', form, 'Update', () => {
            const newPrice = parseFloat(document.getElementById('update-price').value);
            if (newPrice >= 0) {
                Storage.updateInvestment(id, { currentPrice: newPrice });
                this.refresh();
                Dashboard.refresh();
            }
        });
    }
};
