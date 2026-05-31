let fuelChart = null;
let structureChart = null;
let monthlyChart = null;

function updateCharts() {
    const refuels = window.refuels || [];
    const repairs = window.repairs || [];
    
    const consumptionData = refuels.filter(r => r.consumption !== null && r.consumption > 0).slice(-10);
    const consumptionLabels = consumptionData.map(r => r.date);
    const consumptionValues = consumptionData.map(r => r.consumption.toFixed(1));
    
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
                    y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#e0e0e0' } },
                    x: { ticks: { color: '#e0e0e0', maxRotation: 45, minRotation: 45 } }
                }
            }
        });
    } else if (fuelCtx) {
        if (fuelChart) fuelChart.destroy();
        fuelCtx.getContext('2d').clearRect(0, 0, fuelCtx.width, fuelCtx.height);
        fuelCtx.getContext('2d').fillStyle = '#ccc';
        fuelCtx.getContext('2d').fillText('Недостаточно данных для графика', 50, 150);
    }
    
    const totalFuel = refuels.reduce((sum, r) => sum + r.cost, 0);
    const totalRepair = repairs.reduce((sum, r) => sum + r.cost, 0);
    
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
                    legend: { labels: { color: '#e0e0e0' } }
                }
            }
        });
    }
    
    const monthlyData = {};
    
    refuels.forEach(r => {
        const month = r.date.substring(0, 7);
        monthlyData[month] = monthlyData[month] || { fuel: 0, repair: 0 };
        monthlyData[month].fuel += r.cost;
    });
    
    repairs.forEach(r => {
        const month = r.date.substring(0, 7);
        monthlyData[month] = monthlyData[month] || { fuel: 0, repair: 0 };
        monthlyData[month].repair += r.cost;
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
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Ремонты (₽)',
                        data: repairMonthly,
                        borderColor: '#4caf50',
                        backgroundColor: 'rgba(76, 175, 80, 0.1)',
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { labels: { color: '#e0e0e0' } }
                },
                scales: {
                    y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#e0e0e0' } },
                    x: { ticks: { color: '#e0e0e0', maxRotation: 45 } }
                }
            }
        });
    }
    
    const avgFuelDisplay = document.getElementById('avgFuelDisplay');
    if (avgFuelDisplay) {
        const refuelsWithConsumption = refuels.filter(r => r.consumption !== null && r.consumption > 0);
        if (refuelsWithConsumption.length > 0) {
            const avg = refuelsWithConsumption.reduce((s, r) => s + r.consumption, 0) / refuelsWithConsumption.length;
            avgFuelDisplay.innerText = avg.toFixed(1) + ' л/100 км';
        } else {
            avgFuelDisplay.innerText = '—';
        }
    }
    
    const maxRefuelDisplay = document.getElementById('maxRefuelDisplay');
    if (maxRefuelDisplay && refuels.length > 0) {
        const maxRefuel = refuels.reduce((max, r) => r.cost > max.cost ? r : max, refuels[0]);
        maxRefuelDisplay.innerText = `${maxRefuel.cost.toLocaleString()} ₽ (${maxRefuel.date})`;
    } else if (maxRefuelDisplay) {
        maxRefuelDisplay.innerText = '—';
    }
    
    const maxRepairDisplay = document.getElementById('maxRepairDisplay');
    if (maxRepairDisplay && repairs.length > 0) {
        const maxRepair = repairs.reduce((max, r) => r.cost > max.cost ? r : max, repairs[0]);
        maxRepairDisplay.innerText = `${maxRepair.cost.toLocaleString()} ₽ (${maxRepair.description})`;
    } else if (maxRepairDisplay) {
        maxRepairDisplay.innerText = '—';
    }
}

if (typeof window.updateAll === 'function') {
    const originalUpdateAll = window.updateAll;
    window.updateAll = function() {
        originalUpdateAll();
        updateCharts();
    };
}