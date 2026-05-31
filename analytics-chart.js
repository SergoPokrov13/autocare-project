let fuelChart = null;
let structureChart = null;
let monthlyChart = null;

function getRefuelsFromLocalStorage() {
    const savedRefuels = localStorage.getItem('autocare_refuels');
    return savedRefuels ? JSON.parse(savedRefuels) : [];
}

function getRepairsFromLocalStorage() {
    const savedRepairs = localStorage.getItem('autocare_repairs');
    return savedRepairs ? JSON.parse(savedRepairs) : [];
}

function updateCharts() {
    const refuels = getRefuelsFromLocalStorage();
    const repairs = getRepairsFromLocalStorage();
    
    const consumptionData = refuels.filter(r => r.consumption !== null && r.consumption > 0).slice(-10);
    const consumptionLabels = consumptionData.map(r => r.date);
    const consumptionValues = consumptionData.map(r => parseFloat(r.consumption).toFixed(1));
    
    const fuelCtx = document.getElementById('fuelChart');
    if (fuelCtx && consumptionData.length > 0) {
        if (fuelChart) fuelChart.destroy();
        fuelChart = new Chart(fuelCtx, {
            type: 'bar',
            data: {
                labels: consumptionLabels,
                datasets: [{
                    label: 'Расход топлива (л/100 км)',
                    data: consumptionValues,
                    backgroundColor: 'rgba(255, 216, 155, 0.7)',
                    borderColor: '#ffd89b',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { labels: { color: '#e0e0e0' } }
                },
                scales: {
                    y: { 
                        grid: { color: 'rgba(255,255,255,0.1)' }, 
                        ticks: { color: '#e0e0e0' },
                        title: { display: true, text: 'л/100 км', color: '#e0e0e0' }
                    },
                    x: { 
                        ticks: { color: '#e0e0e0', maxRotation: 45, minRotation: 45 } 
                    }
                }
            }
        });
    } else if (fuelCtx) {
        if (fuelChart) fuelChart.destroy();
        const ctx = fuelCtx.getContext('2d');
        ctx.clearRect(0, 0, fuelCtx.width, fuelCtx.height);
        ctx.fillStyle = '#ccc';
        ctx.font = '14px Arial';
        ctx.fillText('Недостаточно данных для графика (нужно минимум 2 заправки с расчетом расхода)', 30, 150);
    }
    
    const totalFuel = refuels.reduce((sum, r) => sum + (r.cost || 0), 0);
    const totalRepair = repairs.reduce((sum, r) => sum + (r.cost || 0), 0);
    
    const structCtx = document.getElementById('structureChart');
    if (structCtx && (totalFuel > 0 || totalRepair > 0)) {
        if (structureChart) structureChart.destroy();
        structureChart = new Chart(structCtx, {
            type: 'pie',
            data: {
                labels: ['⛽ Топливо', '🔧 Ремонты и ТО'],
                datasets: [{
                    data: [totalFuel, totalRepair],
                    backgroundColor: ['#ffd89b', '#4caf50'],
                    borderColor: '#1a1a2e',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { labels: { color: '#e0e0e0' } },
                    tooltip: { callbacks: { label: function(context) {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percent = ((value / total) * 100).toFixed(1);
                        return `${label}: ${value.toLocaleString()} ₽ (${percent}%)`;
                    } } }
                }
            }
        });
    } else if (structCtx) {
        if (structureChart) structureChart.destroy();
        const ctx = structCtx.getContext('2d');
        ctx.clearRect(0, 0, structCtx.width, structCtx.height);
        ctx.fillStyle = '#ccc';
        ctx.font = '14px Arial';
        ctx.fillText('Нет данных для отображения', 50, 150);
    }
    
    const monthlyData = {};
    
    refuels.forEach(r => {
        if (r.date) {
            const month = r.date.substring(0, 7);
            monthlyData[month] = monthlyData[month] || { fuel: 0, repair: 0 };
            monthlyData[month].fuel += r.cost || 0;
        }
    });
    
    repairs.forEach(r => {
        if (r.date) {
            const month = r.date.substring(0, 7);
            monthlyData[month] = monthlyData[month] || { fuel: 0, repair: 0 };
            monthlyData[month].repair += r.cost || 0;
        }
    });
    
    const months = Object.keys(monthlyData).sort();
    const fuelMonthly = months.map(m => monthlyData[m].fuel);
    const repairMonthly = months.map(m => monthlyData[m].repair);
    
    const monthlyCtx = document.getElementById('monthlyChart');
    if (monthlyCtx && months.length > 0) {
        if (monthlyChart) monthlyChart.destroy();
        monthlyChart = new Chart(monthlyCtx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Топливо (₽)',
                        data: fuelMonthly,
                        borderColor: '#ffd89b',
                        backgroundColor: 'rgba(255, 216, 155, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.3,
                        pointBackgroundColor: '#ffd89b',
                        pointBorderColor: '#fff',
                        pointRadius: 4
                    },
                    {
                        label: 'Ремонты (₽)',
                        data: repairMonthly,
                        borderColor: '#4caf50',
                        backgroundColor: 'rgba(76, 175, 80, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.3,
                        pointBackgroundColor: '#4caf50',
                        pointBorderColor: '#fff',
                        pointRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { labels: { color: '#e0e0e0' } },
                    tooltip: { callbacks: { label: function(context) {
                        return `${context.dataset.label}: ${context.raw.toLocaleString()} ₽`;
                    } } }
                },
                scales: {
                    y: { 
                        grid: { color: 'rgba(255,255,255,0.1)' }, 
                        ticks: { color: '#e0e0e0' },
                        title: { display: true, text: 'Сумма (₽)', color: '#e0e0e0' }
                    },
                    x: { 
                        ticks: { color: '#e0e0e0', maxRotation: 45 } 
                    }
                }
            }
        });
    } else if (monthlyCtx) {
        if (monthlyChart) monthlyChart.destroy();
        const ctx = monthlyCtx.getContext('2d');
        ctx.clearRect(0, 0, monthlyCtx.width, monthlyCtx.height);
        ctx.fillStyle = '#ccc';
        ctx.font = '14px Arial';
        ctx.fillText('Недостаточно данных для графика', 50, 150);
    }
    
    const avgFuelDisplay = document.getElementById('avgFuelDisplay');
    if (avgFuelDisplay) {
        const refuelsWithConsumption = refuels.filter(r => r.consumption !== null && r.consumption > 0);
        if (refuelsWithConsumption.length > 0) {
            const avg = refuelsWithConsumption.reduce((s, r) => s + parseFloat(r.consumption), 0) / refuelsWithConsumption.length;
            avgFuelDisplay.innerText = avg.toFixed(1) + ' л/100 км';
        } else {
            avgFuelDisplay.innerText = '—';
        }
    }
    
    const maxRefuelDisplay = document.getElementById('maxRefuelDisplay');
    if (maxRefuelDisplay && refuels.length > 0) {
        const maxRefuel = refuels.reduce((max, r) => (r.cost || 0) > (max.cost || 0) ? r : max, refuels[0]);
        maxRefuelDisplay.innerText = `${(maxRefuel.cost || 0).toLocaleString()} ₽ (${maxRefuel.date || '—'})`;
    } else if (maxRefuelDisplay) {
        maxRefuelDisplay.innerText = '—';
    }
    
    const maxRepairDisplay = document.getElementById('maxRepairDisplay');
    if (maxRepairDisplay && repairs.length > 0) {
        const maxRepair = repairs.reduce((max, r) => (r.cost || 0) > (max.cost || 0) ? r : max, repairs[0]);
        maxRepairDisplay.innerText = `${(maxRepair.cost || 0).toLocaleString()} ₽ (${maxRepair.description || '—'})`;
    } else if (maxRepairDisplay) {
        maxRepairDisplay.innerText = '—';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateCharts();
});

window.updateCharts = updateCharts;