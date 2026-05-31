let carData = {
    brand: '',
    model: '',
    year: '',
    currentMileage: 0
};

let refuels = [];
let repairs = [];

function loadData() {
    const savedCar = localStorage.getItem('autocare_car');
    if (savedCar) {
        carData = JSON.parse(savedCar);
    }
    
    const savedRefuels = localStorage.getItem('autocare_refuels');
    if (savedRefuels) {
        refuels = JSON.parse(savedRefuels);
    }
    
    const savedRepairs = localStorage.getItem('autocare_repairs');
    if (savedRepairs) {
        repairs = JSON.parse(savedRepairs);
    }
}

function saveCar() {
    localStorage.setItem('autocare_car', JSON.stringify(carData));
}

function saveRefuels() {
    localStorage.setItem('autocare_refuels', JSON.stringify(refuels));
}

function saveRepairs() {
    localStorage.setItem('autocare_repairs', JSON.stringify(repairs));
}

function displayCarInfo() {
    const carInfoDiv = document.getElementById('carInfo');
    if (!carInfoDiv) return;
    
    if (carData.brand && carData.model) {
        carInfoDiv.innerHTML = `
            <div class="car-details">
                <span class="car-icon">🚗</span>
                <div class="car-name">${carData.brand} ${carData.model}</div>
                <div class="car-year">${carData.year ? carData.year + ' г.' : ''}</div>
                <div class="car-mileage">📊 Текущий пробег: ${carData.currentMileage.toLocaleString()} км</div>
                <button class="btn btn-primary" id="editCarBtn">✏️ Редактировать</button>
            </div>
        `;
    } else {
        carInfoDiv.innerHTML = `
            <div class="car-placeholder">
                <span class="car-icon">🚙</span>
                <p>Данные об авто не добавлены</p>
                <button class="btn btn-primary" id="editCarBtn">➕ Добавить автомобиль</button>
            </div>
        `;
    }
    
    const editBtn = document.getElementById('editCarBtn');
    if (editBtn) {
        editBtn.onclick = openCarModal;
    }
}

function updateStats() {
    const totalFuel = refuels.reduce((sum, r) => sum + r.cost, 0);
    const totalRepair = repairs.reduce((sum, r) => sum + r.cost, 0);
    const totalExpenses = totalFuel + totalRepair;
    
    const totalExpensesEl = document.getElementById('totalExpenses');
    if (totalExpensesEl) totalExpensesEl.innerText = totalExpenses.toLocaleString() + ' ₽';
    
    const refuelsWithConsumption = refuels.filter(r => r.consumption !== null && r.consumption > 0);
    let avgConsumption = '—';
    if (refuelsWithConsumption.length > 0) {
        const sumConsumption = refuelsWithConsumption.reduce((sum, r) => sum + r.consumption, 0);
        avgConsumption = (sumConsumption / refuelsWithConsumption.length).toFixed(1);
    }
    const avgConsumptionEl = document.getElementById('avgConsumption');
    if (avgConsumptionEl) avgConsumptionEl.innerText = avgConsumption;
    
    let costPerKm = 0;
    if (carData.currentMileage > 0 && totalExpenses > 0) {
        costPerKm = totalExpenses / carData.currentMileage;
    }
    const costPerKmEl = document.getElementById('costPerKm');
    if (costPerKmEl) costPerKmEl.innerText = costPerKm.toFixed(2) + ' ₽';
    
    const repairsCountEl = document.getElementById('repairsCount');
    if (repairsCountEl) repairsCountEl.innerText = repairs.length;
}

function displayRecent() {
    const recentList = document.getElementById('recentList');
    if (!recentList) return;
    
    const allOperations = [
        ...refuels.map(r => ({ ...r, type: 'refuel', display: `⛽ Заправка: ${r.liters}л на ${r.cost}₽` })),
        ...repairs.map(r => ({ ...r, type: 'repair', display: `🔧 ${r.description}: ${r.cost}₽` }))
    ];
    
    allOperations.sort((a, b) => new Date(b.date) - new Date(a.date));
    const recent = allOperations.slice(0, 10);
    
    if (recent.length === 0) {
        recentList.innerHTML = '<p class="empty-message">Нет записей. Добавьте первую заправку или ремонт!</p>';
        return;
    }
    
    recentList.innerHTML = recent.map(op => `
        <div class="recent-item">
            <span>${op.display}</span>
            <span>📅 ${op.date} | 📊 ${op.mileage.toLocaleString()} км</span>
        </div>
    `).join('');
}

function addRefuel(date, mileage, liters, pricePerLiter) {
    if (mileage <= carData.currentMileage && refuels.length > 0) {
        alert('⚠️ Пробег должен быть больше предыдущего!');
        return false;
    }
    
    const cost = liters * pricePerLiter;
    let consumption = null;
    
    if (refuels.length > 0) {
        const lastRefuel = refuels[refuels.length - 1];
        const distance = mileage - lastRefuel.mileage;
        if (distance > 0) {
            consumption = (liters / distance) * 100;
        }
    }
    
    const newRefuel = {
        id: Date.now(),
        date: date,
        mileage: mileage,
        liters: liters,
        pricePerLiter: pricePerLiter,
        cost: cost,
        consumption: consumption
    };
    
    refuels.push(newRefuel);
    
    if (mileage > carData.currentMileage) {
        carData.currentMileage = mileage;
    }
    
    saveRefuels();
    saveCar();
    updateAll();
    return true;
}

function addRepair(date, mileage, description, cost, category) {
    if (mileage > carData.currentMileage) {
        carData.currentMileage = mileage;
    }
    
    const newRepair = {
        id: Date.now(),
        date: date,
        mileage: mileage,
        description: description,
        cost: cost,
        category: category
    };
    
    repairs.push(newRepair);
    
    saveRepairs();
    saveCar();
    updateAll();
    return true;
}

function deleteRefuel(id) {
    refuels = refuels.filter(r => r.id !== id);
    saveRefuels();
    updateAll();
    if (typeof renderTables === 'function') renderTables();
}

function deleteRepair(id) {
    repairs = repairs.filter(r => r.id !== id);
    saveRepairs();
    updateAll();
    if (typeof renderTables === 'function') renderTables();
}

function clearAllRefuels() {
    if (confirm('🗑️ Вы уверены, что хотите удалить ВСЕ заправки?')) {
        refuels = [];
        saveRefuels();
        updateAll();
        if (typeof renderTables === 'function') renderTables();
    }
}

function clearAllRepairs() {
    if (confirm('🗑️ Вы уверены, что хотите удалить ВСЕ ремонты?')) {
        repairs = [];
        saveRepairs();
        updateAll();
        if (typeof renderTables === 'function') renderTables();
    }
}

function updateAll() {
    displayCarInfo();
    updateStats();
    displayRecent();
    if (typeof renderTables === 'function') renderTables();
    if (typeof updateCharts === 'function') updateCharts();
}

const modal = document.getElementById('carModal');
if (modal) {
    const closeBtn = modal.querySelector('.close');
    closeBtn.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => {
        if (e.target === modal) modal.style.display = 'none';
    };
}

function openCarModal() {
    if (!modal) return;
    document.getElementById('carBrand').value = carData.brand || '';
    document.getElementById('carModel').value = carData.model || '';
    document.getElementById('carYear').value = carData.year || '';
    document.getElementById('carMileage').value = carData.currentMileage || 0;
    modal.style.display = 'flex';
}

function saveCarFromModal() {
    const brand = document.getElementById('carBrand').value.trim();
    const model = document.getElementById('carModel').value.trim();
    const year = document.getElementById('carYear').value;
    let mileage = parseInt(document.getElementById('carMileage').value) || 0;
    
    if (!brand || !model) {
        alert('Пожалуйста, введите марку и модель автомобиля');
        return;
    }
    
    const maxMileage = Math.max(
        carData.currentMileage,
        ...refuels.map(r => r.mileage),
        ...repairs.map(r => r.mileage)
    );
    if (mileage < maxMileage) {
        mileage = maxMileage;
        alert(`⚠️ Пробег не может быть меньше максимального из записей (${maxMileage} км). Установлен автоматически.`);
    }
    
    carData = {
        brand: brand,
        model: model,
        year: year,
        currentMileage: mileage
    };
    
    saveCar();
    modal.style.display = 'none';
    updateAll();
}

function initForms() {
    const refuelForm = document.getElementById('refuelForm');
    if (refuelForm) {
        refuelForm.onsubmit = (e) => {
            e.preventDefault();
            const date = document.getElementById('refuelDate').value;
            const mileage = parseInt(document.getElementById('refuelMileage').value);
            const liters = parseFloat(document.getElementById('refuelLiters').value);
            const price = parseFloat(document.getElementById('refuelPrice').value);
            
            if (!date || !mileage || !liters || !price) {
                alert('Заполните все поля!');
                return;
            }
            
            if (addRefuel(date, mileage, liters, price)) {
                refuelForm.reset();
                document.getElementById('refuelDate').value = new Date().toISOString().split('T')[0];
                alert('✅ Заправка добавлена!');
            }
        };
        document.getElementById('refuelDate').value = new Date().toISOString().split('T')[0];
    }
    
    const repairForm = document.getElementById('repairForm');
    if (repairForm) {
        repairForm.onsubmit = (e) => {
            e.preventDefault();
            const date = document.getElementById('repairDate').value;
            const mileage = parseInt(document.getElementById('repairMileage').value);
            const desc = document.getElementById('repairDesc').value;
            const cost = parseFloat(document.getElementById('repairCost').value);
            const category = document.getElementById('repairCategory').value;
            
            if (!date || !mileage || !desc || !cost) {
                alert('Заполните все поля!');
                return;
            }
            
            addRepair(date, mileage, desc, cost, category);
            repairForm.reset();
            document.getElementById('repairDate').value = new Date().toISOString().split('T')[0];
            alert('✅ Ремонт добавлен!');
        };
        document.getElementById('repairDate').value = new Date().toISOString().split('T')[0];
    }
    
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.onclick = () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
            document.getElementById(btn.dataset.tab + 'Tab').classList.add('active');
        };
    });
}

function renderTables() {
    const refuelsBody = document.getElementById('refuelsTableBody');
    if (refuelsBody) {
        if (refuels.length === 0) {
            refuelsBody.innerHTML = '<tr><td colspan="7">Нет заправок</td></tr>';
        } else {
            refuelsBody.innerHTML = refuels.map(r => `
                <tr>
                    <td>${r.date}</td>
                    <td>${r.mileage.toLocaleString()}</td>
                    <td>${r.liters}</td>
                    <td>${r.pricePerLiter} ₽</td>
                    <td>${r.cost.toLocaleString()} ₽</td>
                    <td>${r.consumption ? r.consumption.toFixed(1) : '—'}</td>
                    <td><button class="delete-btn" onclick="window.deleteRefuel(${r.id})">🗑️</button></td>
                </tr>
            `).join('');
        }
    }
    
    const repairsBody = document.getElementById('repairsTableBody');
    if (repairsBody) {
        if (repairs.length === 0) {
            repairsBody.innerHTML = '<tr><td colspan="6">Нет ремонтов</td></tr>';
        } else {
            repairsBody.innerHTML = repairs.map(r => `
                <tr>
                    <td>${r.date}</td>
                    <td>${r.mileage.toLocaleString()}</td>
                    <td>${r.description}</td>
                    <td>${r.category === 'parts' ? 'Запчасти' : r.category === 'labor' ? 'Работа' : 'Другое'}</td>
                    <td>${r.cost.toLocaleString()} ₽</td>
                    <td><button class="delete-btn" onclick="window.deleteRepair(${r.id})">🗑️</button></td>
                </tr>
            `).join('');
        }
    }
    
    const totalFuel = refuels.reduce((sum, r) => sum + r.cost, 0);
    const totalRepair = repairs.reduce((sum, r) => sum + r.cost, 0);
    
    const totalFuelEl = document.getElementById('totalFuelCost');
    if (totalFuelEl) totalFuelEl.innerText = totalFuel.toLocaleString() + ' ₽';
    
    const totalRepairEl = document.getElementById('totalRepairCost');
    if (totalRepairEl) totalRepairEl.innerText = totalRepair.toLocaleString() + ' ₽';
    
    const totalAllEl = document.getElementById('totalAllCost');
    if (totalAllEl) totalAllEl.innerText = (totalFuel + totalRepair).toLocaleString() + ' ₽';
}

function initExpenseTabs() {
    const tabBtns = document.querySelectorAll('.expense-tab-btn');
    if (tabBtns.length === 0) return;
    
    tabBtns.forEach(btn => {
        btn.onclick = () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.table-container').forEach(t => t.classList.remove('active'));
            document.getElementById(btn.dataset.table).classList.add('active');
        };
    });
    
    const clearRefuelsBtn = document.getElementById('clearRefuelsBtn');
    if (clearRefuelsBtn) clearRefuelsBtn.onclick = clearAllRefuels;
    
    const clearRepairsBtn = document.getElementById('clearRepairsBtn');
    if (clearRepairsBtn) clearRepairsBtn.onclick = clearAllRepairs;
}

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initForms();
    initExpenseTabs();
    updateAll();
    
    window.deleteRefuel = deleteRefuel;
    window.deleteRepair = deleteRepair;
    window.clearAllRefuels = clearAllRefuels;
    window.clearAllRepairs = clearAllRepairs;
    
    const carForm = document.getElementById('carForm');
    if (carForm) {
        carForm.onsubmit = (e) => {
            e.preventDefault();
            saveCarFromModal();
        };
    }
});