// ===== Data Management =====
let budgetData = {
    targetBudget: 0,
    currentSavings: 0
};

let checklistItems = [];
let currentFilter = 'all';
let editingBudgetType = null;

// Chart instances
let budgetPieChart = null;
let completionPieChart = null;

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', function () {
    loadData();
    initializeCharts();
    updateAllDisplays();
    renderChecklistItems();
});

// ===== Local Storage Functions =====
function loadData() {
    const savedBudget = localStorage.getItem('weddingBudget');
    const savedItems = localStorage.getItem('weddingChecklist');

    if (savedBudget) {
        budgetData = JSON.parse(savedBudget);
    }

    if (savedItems) {
        checklistItems = JSON.parse(savedItems);
    }
}

function saveData() {
    localStorage.setItem('weddingBudget', JSON.stringify(budgetData));
    localStorage.setItem('weddingChecklist', JSON.stringify(checklistItems));
}

// ===== Budget Functions =====
function editTargetBudget() {
    editingBudgetType = 'target';
    document.getElementById('modalTitle').textContent = 'Edit Target Budget';
    document.getElementById('budgetInput').value = budgetData.targetBudget;
    document.getElementById('budgetModal').classList.add('active');
    document.getElementById('budgetInput').focus();
}

function editCurrentSavings() {
    editingBudgetType = 'savings';
    document.getElementById('modalTitle').textContent = 'Edit Current Savings';
    document.getElementById('budgetInput').value = budgetData.currentSavings;
    document.getElementById('budgetModal').classList.add('active');
    document.getElementById('budgetInput').focus();
}

function saveBudget() {
    const value = parseFloat(document.getElementById('budgetInput').value) || 0;

    if (editingBudgetType === 'target') {
        budgetData.targetBudget = value;
    } else if (editingBudgetType === 'savings') {
        budgetData.currentSavings = value;
    }

    saveData();
    updateAllDisplays();
    closeModal();
}

function closeModal() {
    document.getElementById('budgetModal').classList.remove('active');
    document.getElementById('budgetInput').value = '';
    editingBudgetType = null;
}

// ===== Checklist Functions =====
function addChecklistItem() {
    const name = document.getElementById('itemName').value.trim();
    const category = document.getElementById('itemCategory').value;
    const price = parseFloat(document.getElementById('itemPrice').value) || 0;
    const priority = document.getElementById('itemPriority').value;

    if (!name) {
        alert('Please enter an item name');
        return;
    }

    const newItem = {
        id: Date.now(),
        name: name,
        category: category,
        price: price,
        priority: priority,
        completed: false
    };

    checklistItems.push(newItem);
    saveData();

    // Clear form
    document.getElementById('itemName').value = '';
    document.getElementById('itemPrice').value = '';

    updateAllDisplays();
    renderChecklistItems();
}

function toggleItemCompletion(id) {
    const item = checklistItems.find(item => item.id === id);
    if (item) {
        item.completed = !item.completed;
        saveData();
        updateAllDisplays();
        renderChecklistItems();
    }
}

function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        checklistItems = checklistItems.filter(item => item.id !== id);
        saveData();
        updateAllDisplays();
        renderChecklistItems();
    }
}

function filterItems(filter) {
    currentFilter = filter;

    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    renderChecklistItems();
}

function renderChecklistItems() {
    const container = document.getElementById('checklistItems');

    let filteredItems = checklistItems;
    if (currentFilter === 'completed') {
        filteredItems = checklistItems.filter(item => item.completed);
    } else if (currentFilter === 'pending') {
        filteredItems = checklistItems.filter(item => !item.completed);
    }

    if (filteredItems.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <div class="empty-state-text">No items to display. Add your first checklist item above!</div>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredItems.map(item => `
        <div class="checklist-item ${item.completed ? 'completed' : ''}" data-id="${item.id}">
            <div class="checkbox-wrapper">
                <input 
                    type="checkbox" 
                    class="checkbox-input" 
                    ${item.completed ? 'checked' : ''}
                    onchange="toggleItemCompletion(${item.id})"
                >
            </div>
            <div class="item-content">
                <div class="item-name">${item.name}</div>
                <div class="item-category">${getCategoryIcon(item.category)} ${item.category}</div>
                <div class="item-price">RM ${item.price.toFixed(2)}</div>
                <div class="item-priority ${item.priority.toLowerCase()}">${getPriorityIcon(item.priority)} ${item.priority}</div>
            </div>
            <button class="delete-btn" onclick="deleteItem(${item.id})">Delete</button>
        </div>
    `).join('');
}

function getCategoryIcon(category) {
    const icons = {
        'Venue': '🏛️',
        'Catering': '🍽️',
        'Photography': '📸',
        'Attire': '👗',
        'Flowers': '💐',
        'Music': '🎵',
        'Decorations': '🎨',
        'Invitations': '💌',
        'Other': '✨'
    };
    return icons[category] || '✨';
}

function getPriorityIcon(priority) {
    const icons = {
        'High': '🔴',
        'Medium': '🟡',
        'Low': '🟢'
    };
    return icons[priority] || '⚪';
}

// ===== Calculation Functions =====
function calculatePlannedExpenses() {
    return checklistItems.reduce((total, item) => total + item.price, 0);
}

function calculateRemainingBudget() {
    return budgetData.targetBudget - calculatePlannedExpenses();
}

function calculateCompletionStats() {
    const total = checklistItems.length;
    const completed = checklistItems.filter(item => item.completed).length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;

    return { total, completed, percentage };
}

function calculateSavingsPercentage() {
    if (budgetData.targetBudget === 0) return 0;
    return (budgetData.currentSavings / budgetData.targetBudget) * 100;
}

// ===== Display Update Functions =====
function updateAllDisplays() {
    updateBudgetDisplays();
    updateChecklistStats();
    updateCharts();
    updateProgressRing();
}

function updateBudgetDisplays() {
    const plannedExpenses = calculatePlannedExpenses();
    const remainingBudget = calculateRemainingBudget();

    document.getElementById('targetBudgetDisplay').textContent = `RM ${budgetData.targetBudget.toFixed(2)}`;
    document.getElementById('currentSavingsDisplay').textContent = `RM ${budgetData.currentSavings.toFixed(2)}`;
    document.getElementById('plannedExpensesDisplay').textContent = `RM ${plannedExpenses.toFixed(2)}`;
    document.getElementById('remainingBudgetDisplay').textContent = `RM ${remainingBudget.toFixed(2)}`;
}

function updateChecklistStats() {
    const stats = calculateCompletionStats();

    document.getElementById('completedCount').textContent = stats.completed;
    document.getElementById('totalCount').textContent = stats.total;
    document.getElementById('completionPercentage').textContent = `${Math.round(stats.percentage)}%`;

    // Update progress bar
    const progressBar = document.getElementById('progressBarFill');
    progressBar.style.width = `${stats.percentage}%`;
}

function updateProgressRing() {
    const percentage = calculateSavingsPercentage();
    const circle = document.getElementById('savingsProgressCircle');
    const circumference = 2 * Math.PI * 80; // radius = 80
    const offset = circumference - (percentage / 100) * circumference;

    circle.style.strokeDashoffset = offset;
    document.getElementById('savingsPercentage').textContent = `${Math.round(percentage)}%`;
}

// ===== Chart Functions =====
function initializeCharts() {
    // Budget Pie Chart
    const budgetCtx = document.getElementById('budgetPieChart').getContext('2d');
    budgetPieChart = new Chart(budgetCtx, {
        type: 'doughnut',
        data: {
            labels: ['Planned Expenses', 'Remaining Budget', 'Still Need to Save'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: [
                    '#d4a574',
                    '#7cb342',
                    '#ef5350'
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12,
                            family: "'Inter', sans-serif"
                        },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            return `${label}: RM ${value.toFixed(2)}`;
                        }
                    }
                }
            }
        }
    });

    // Completion Pie Chart
    const completionCtx = document.getElementById('completionPieChart').getContext('2d');
    completionPieChart = new Chart(completionCtx, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'Pending'],
            datasets: [{
                data: [0, 0],
                backgroundColor: [
                    '#7cb342',
                    '#e8e8e8'
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12,
                            family: "'Inter', sans-serif"
                        },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function updateCharts() {
    // Update Budget Chart
    const plannedExpenses = calculatePlannedExpenses();
    const remainingBudget = Math.max(0, calculateRemainingBudget());
    const stillNeedToSave = Math.max(0, budgetData.targetBudget - budgetData.currentSavings);

    budgetPieChart.data.datasets[0].data = [
        plannedExpenses,
        remainingBudget,
        stillNeedToSave
    ];
    budgetPieChart.update();

    // Update Completion Chart
    const stats = calculateCompletionStats();
    completionPieChart.data.datasets[0].data = [
        stats.completed,
        stats.total - stats.completed
    ];
    completionPieChart.update();
}

// ===== PDF Download Function =====
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Set up colors
    const primaryColor = [212, 165, 116];
    const textColor = [45, 45, 45];
    const lightGray = [232, 232, 232];

    let yPosition = 20;

    // Title
    doc.setFontSize(24);
    doc.setTextColor(...primaryColor);
    doc.text('💍 Wedding Planner', 105, yPosition, { align: 'center' });

    yPosition += 10;
    doc.setFontSize(12);
    doc.setTextColor(107, 107, 107);
    doc.text('Budget & Checklist Overview', 105, yPosition, { align: 'center' });

    yPosition += 15;

    // Budget Section
    doc.setFontSize(16);
    doc.setTextColor(...primaryColor);
    doc.text('Budget Overview', 20, yPosition);

    yPosition += 10;
    doc.setFontSize(11);
    doc.setTextColor(...textColor);

    const plannedExpenses = calculatePlannedExpenses();
    const remainingBudget = calculateRemainingBudget();
    const savingsPercentage = calculateSavingsPercentage();

    // Budget details
    const budgetDetails = [
        ['Target Budget:', `RM ${budgetData.targetBudget.toFixed(2)}`],
        ['Current Savings:', `RM ${budgetData.currentSavings.toFixed(2)}`],
        ['Savings Progress:', `${Math.round(savingsPercentage)}%`],
        ['Planned Expenses:', `RM ${plannedExpenses.toFixed(2)}`],
        ['Remaining Budget:', `RM ${remainingBudget.toFixed(2)}`]
    ];

    budgetDetails.forEach(([label, value]) => {
        doc.setFont(undefined, 'bold');
        doc.text(label, 25, yPosition);
        doc.setFont(undefined, 'normal');
        doc.text(value, 100, yPosition);
        yPosition += 7;
    });

    yPosition += 10;

    // Checklist Section
    doc.setFontSize(16);
    doc.setTextColor(...primaryColor);
    doc.text('Wedding Checklist', 20, yPosition);

    yPosition += 10;

    const stats = calculateCompletionStats();
    doc.setFontSize(11);
    doc.setTextColor(...textColor);
    doc.text(`Progress: ${stats.completed} of ${stats.total} items completed (${Math.round(stats.percentage)}%)`, 25, yPosition);

    yPosition += 10;

    // Table header
    doc.setFillColor(...lightGray);
    doc.rect(20, yPosition - 5, 170, 8, 'F');
    doc.setFont(undefined, 'bold');
    doc.setFontSize(10);
    doc.text('✓', 23, yPosition);
    doc.text('Item', 35, yPosition);
    doc.text('Category', 100, yPosition);
    doc.text('Price (RM)', 140, yPosition);
    doc.text('Priority', 170, yPosition);

    yPosition += 8;
    doc.setFont(undefined, 'normal');

    // Checklist items
    checklistItems.forEach((item, index) => {
        // Check if we need a new page
        if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
        }

        // Checkbox
        doc.setDrawColor(...primaryColor);
        doc.rect(22, yPosition - 3, 4, 4);
        if (item.completed) {
            doc.setTextColor(124, 179, 66);
            doc.text('✓', 23, yPosition);
        }

        // Item details
        doc.setTextColor(...textColor);
        doc.setFontSize(9);

        // Truncate long names
        let itemName = item.name;
        if (itemName.length > 30) {
            itemName = itemName.substring(0, 27) + '...';
        }
        doc.text(itemName, 35, yPosition);
        doc.text(item.category, 100, yPosition);
        doc.text(item.price.toFixed(2), 140, yPosition);

        // Priority with color
        if (item.priority === 'High') {
            doc.setTextColor(239, 83, 80);
        } else if (item.priority === 'Medium') {
            doc.setTextColor(255, 167, 38);
        } else {
            doc.setTextColor(124, 179, 66);
        }
        doc.text(item.priority, 170, yPosition);

        doc.setTextColor(...textColor);
        yPosition += 7;
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(154, 154, 154);
        const footerText = `Generated on ${new Date().toLocaleDateString('en-MY')} - Page ${i} of ${pageCount}`;
        doc.text(footerText, 105, 285, { align: 'center' });
    }

    // Save the PDF
    const fileName = `Wedding_Planner_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
}

// ===== Keyboard Shortcuts =====
document.addEventListener('keydown', function (e) {
    // Close modal on Escape
    if (e.key === 'Escape') {
        closeModal();
    }

    // Save budget on Enter in modal
    if (e.key === 'Enter' && document.getElementById('budgetModal').classList.contains('active')) {
        saveBudget();
    }

    // Add item on Ctrl/Cmd + Enter in form
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (document.activeElement.closest('.add-item-form')) {
            addChecklistItem();
        }
    }
});

// ===== Click outside modal to close =====
document.getElementById('budgetModal').addEventListener('click', function (e) {
    if (e.target === this) {
        closeModal();
    }
});
