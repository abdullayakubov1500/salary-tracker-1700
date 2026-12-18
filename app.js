/**
 * Глобальное состояние приложения
 */
const AppState = {
  transactions: [],
  customCategories: {
    income: [],
    expense: []
  },
  settings: {
    theme: 'light',
    currency: 'RUB'
  },
  filters: {
    period: 'month',
    customDateRange: {
      start: null,
      end: null
    },
    type: 'all',
    category: 'all',
    searchQuery: ''
  },
  ui: {
    activeModal: null,
    editingTransactionId: null,
    activeTab: 'dashboard'
  }
};

const STORAGE_KEY = 'finance_tracker_data';

const DEFAULT_EXPENSE_CATEGORIES = [
  { key: 'rent', label: 'Аренда / Жильё', icon: '🏠', type: 'expense', isCustom: false },
  { key: 'groceries', label: 'Продукты', icon: '🛒', type: 'expense', isCustom: false },
  { key: 'transport', label: 'Транспорт / Проезд', icon: '🚌', type: 'expense', isCustom: false },
  { key: 'utilities', label: 'Коммунальные услуги', icon: '💡', type: 'expense', isCustom: false },
  { key: 'entertainment', label: 'Развлечения', icon: '🎭', type: 'expense', isCustom: false },
  { key: 'health', label: 'Здоровье', icon: '💊', type: 'expense', isCustom: false },
  { key: 'clothing', label: 'Одежда', icon: '👕', type: 'expense', isCustom: false },
  { key: 'education', label: 'Образование', icon: '📚', type: 'expense', isCustom: false },
  { key: 'communication', label: 'Связь / Интернет', icon: '📱', type: 'expense', isCustom: false },
  { key: 'restaurants', label: 'Кафе и рестораны', icon: '🍽️', type: 'expense', isCustom: false },
  { key: 'gifts', label: 'Подарки', icon: '🎁', type: 'expense', isCustom: false },
  { key: 'other_expense', label: 'Прочее', icon: '📦', type: 'expense', isCustom: false }
];

const DEFAULT_INCOME_CATEGORIES = [
  { key: 'salary', label: 'Зарплата', icon: '💼', type: 'income', isCustom: false },
  { key: 'freelance', label: 'Подработка', icon: '🛠️', type: 'income', isCustom: false },
  { key: 'bonus', label: 'Премия', icon: '🏆', type: 'income', isCustom: false },
  { key: 'investments', label: 'Инвестиции / Дивиденды', icon: '💰', type: 'income', isCustom: false },
  { key: 'gifts_income', label: 'Подарки', icon: '🎁', type: 'income', isCustom: false },
  { key: 'refunds', label: 'Возвраты', icon: '💸', type: 'income', isCustom: false },
  { key: 'other_income', label: 'Прочее', icon: '📦', type: 'income', isCustom: false }
];

/**
 * Инициализация приложения
 */
function initApp() {
  loadFromStorage();
  setupEventListeners();
  applyTheme();
  renderDashboard();
  renderTransactions();
  renderCustomCategories();
  updateCategorySelects();
}

/**
 * Загрузка данных из localStorage
 */
function loadFromStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      AppState.transactions = Array.isArray(parsed.transactions) ? parsed.transactions : [];
      AppState.customCategories = parsed.customCategories || { income: [], expense: [] };
      AppState.settings = parsed.settings || { theme: 'light', currency: 'RUB' };
    } else {
      AppState.transactions = [];
      AppState.customCategories = { income: [], expense: [] };
      AppState.settings = { theme: 'light', currency: 'RUB' };
    }
  } catch (error) {
    console.error('Ошибка загрузки из localStorage:', error);
    AppState.transactions = [];
    AppState.customCategories = { income: [], expense: [] };
    AppState.settings = { theme: 'light', currency: 'RUB' };
  }
}

/**
 * Сохранение данных в localStorage
 */
function saveToStorage() {
  const data = {
    transactions: AppState.transactions,
    customCategories: AppState.customCategories,
    settings: AppState.settings
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Безопасное сохранение в localStorage
 */
function safeSaveToStorage() {
  try {
    saveToStorage();
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      alert('Превышен лимит хранилища браузера. Экспортируйте данные и очистите старые записи.');
    } else {
      console.error('Ошибка сохранения:', error);
    }
  }
}

/**
 * Применение темы
 */
function applyTheme() {
  const theme = AppState.settings.theme;

  if (theme === 'auto') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }

  const themeSelector = document.getElementById('theme-selector');
  if (themeSelector) {
    themeSelector.value = theme;
  }
}

/**
 * Переключение темы
 * @param {string} theme - 'light' | 'dark' | 'auto'
 */
function setTheme(theme) {
  AppState.settings.theme = theme;
  safeSaveToStorage();
  applyTheme();
  if (AppState.ui.activeTab === 'dashboard') {
    renderDashboard();
  }
}

/**
 * Генерация UUID
 * @returns {string}
 */
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Добавление транзакции
 * @param {Object} transactionData - Данные транзакции
 */
function addTransaction(transactionData) {
  const transaction = {
    id: generateUUID(),
    type: transactionData.type,
    amount: parseFloat(transactionData.amount),
    category: transactionData.category,
    date: transactionData.date,
    comment: transactionData.comment || '',
    createdAt: Date.now()
  };

  AppState.transactions.push(transaction);
  safeSaveToStorage();
  renderDashboard();
  renderTransactions();
}

/**
 * Редактирование транзакции
 * @param {string} id - ID транзакции
 * @param {Object} transactionData - Новые данные
 */
function updateTransaction(id, transactionData) {
  const index = AppState.transactions.findIndex(t => t.id === id);
  if (index !== -1) {
    AppState.transactions[index] = {
      ...AppState.transactions[index],
      type: transactionData.type,
      amount: parseFloat(transactionData.amount),
      category: transactionData.category,
      date: transactionData.date,
      comment: transactionData.comment || ''
    };
    safeSaveToStorage();
    renderDashboard();
    renderTransactions();
  }
}

/**
 * Удаление транзакции
 * @param {string} id - ID транзакции
 */
function deleteTransaction(id) {
  AppState.transactions = AppState.transactions.filter(t => t.id !== id);
  safeSaveToStorage();
  renderDashboard();
  renderTransactions();
}

/**
 * Получение всех категорий (предопределённые + пользовательские)
 * @param {string} type - 'income' | 'expense'
 * @returns {Array} Массив категорий
 */
function getAllCategories(type) {
  const defaultCategories = type === 'income'
    ? DEFAULT_INCOME_CATEGORIES
    : DEFAULT_EXPENSE_CATEGORIES;

  const customCategories = AppState.customCategories[type] || [];
  return [...defaultCategories, ...customCategories];
}

/**
 * Получение категории по ключу
 * @param {string} key - Ключ категории
 * @param {string} type - 'income' | 'expense'
 * @returns {Object|null} Категория
 */
function getCategoryByKey(key, type) {
  const categories = getAllCategories(type);
  return categories.find(c => c.key === key) || null;
}

/**
 * Преобразование Date в локальную строку YYYY-MM-DD
 * @param {Date} date
 * @returns {string}
 */
function toLocalISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Получение транзакций за период и по активным фильтрам
 * @param {Object} options
 * @param {boolean} options.applyListFilters - Применять ли фильтры вкладки транзакций
 * @returns {Array} Отфильтрованные транзакции
 */
function getFilteredTransactions({ applyListFilters = true } = {}) {
  let filtered = [...AppState.transactions];

  const now = new Date();
  let startDateStr = '';
  let endDateStr = toLocalISODate(now);

  switch (AppState.filters.period) {
    case 'week': {
      const start = new Date(now);
      start.setDate(now.getDate() - 7);
      startDateStr = toLocalISODate(start);
      break;
    }
    case 'month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      startDateStr = toLocalISODate(start);
      break;
    }
    case 'year': {
      const start = new Date(now.getFullYear(), 0, 1);
      startDateStr = toLocalISODate(start);
      break;
    }
    case 'custom': {
      startDateStr = AppState.filters.customDateRange.start || '0000-01-01';
      endDateStr = AppState.filters.customDateRange.end || '9999-12-31';
      break;
    }
  }

  filtered = filtered.filter(t => t.date >= startDateStr && t.date <= endDateStr);

  if (applyListFilters) {
    if (AppState.filters.type !== 'all') {
      filtered = filtered.filter(t => t.type === AppState.filters.type);
    }

    if (AppState.filters.category !== 'all') {
      filtered = filtered.filter(t => t.category === AppState.filters.category);
    }

    if (AppState.filters.searchQuery) {
      const query = AppState.filters.searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        (t.comment || '').toLowerCase().includes(query)
      );
    }
  }

  filtered.sort((a, b) => {
    if (b.date !== a.date) {
      return b.date.localeCompare(a.date);
    }
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  return filtered;
}

/**
 * Расчёт общей суммы по типу транзакций
 * @param {string} type - 'income' | 'expense'
 * @param {Array} transactions - Массив транзакций
 * @returns {number} Сумма
 */
function calculateTotal(type, transactions = AppState.transactions) {
  return transactions
    .filter(t => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0);
}

/**
 * Расчёт баланса
 * @returns {number} Баланс (доходы - расходы)
 */
function calculateBalance() {
  const income = calculateTotal('income');
  const expense = calculateTotal('expense');
  return income - expense;
}

/**
 * Расчёт сумм по категориям
 * @param {string} type - 'income' | 'expense'
 * @param {Array} transactions - Массив транзакций
 * @returns {Object} Объект { categoryKey: totalAmount }
 */
function calculateByCategory(type, transactions = AppState.transactions) {
  const result = {};
  transactions
    .filter(t => t.type === type)
    .forEach(t => {
      result[t.category] = (result[t.category] || 0) + t.amount;
    });
  return result;
}

/**
 * Получение топ-N категорий по сумме
 * @param {string} type - 'income' | 'expense'
 * @param {number} limit - Количество категорий
 * @param {Array} transactions - Массив транзакций
 * @returns {Array} Массив { category, total }
 */
function getTopCategories(type, limit = 5, transactions = AppState.transactions) {
  const byCategory = calculateByCategory(type, transactions);
  return Object.entries(byCategory)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

/**
 * Экранирование HTML-спецсимволов
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Рендеринг дашборда / главной и аналитики (только существующие на текущей странице блоки)
 */
function renderDashboard() {
  const filtered = getFilteredTransactions({ applyListFilters: false });

  const balanceEl = document.getElementById('balance-amount');
  const incomeEl = document.getElementById('income-total');
  const expenseEl = document.getElementById('expense-total');

  if (balanceEl && incomeEl && expenseEl) {
    const balance = calculateBalance();
    const income = calculateTotal('income', filtered);
    const expense = calculateTotal('expense', filtered);
    const netPeriod = income - expense;
    const totalFlow = Math.max(income + expense, 1);
    const incomePct = income > 0 ? Math.min(100, Math.round((income / totalFlow) * 100)) : 0;
    const expensePct = income > 0 ? Math.min(100, Math.round((expense / income) * 100)) : (expense > 0 ? 100 : 0);
    const savingsPct = income > 0 ? Math.max(0, Math.min(100, Math.round((netPeriod / income) * 100))) : 0;

    balanceEl.textContent = formatCurrency(balance);
    incomeEl.textContent = formatCurrency(income);
    expenseEl.textContent = formatCurrency(expense);

    const savingsEl = document.getElementById('savings-amount');
    if (savingsEl) savingsEl.textContent = formatCurrency(netPeriod);

    setProgress('kpi-balance-bar', 'kpi-balance-pct', balance >= 0 ? 100 : 0);
    setProgress('kpi-income-bar', 'kpi-income-pct', incomePct);
    setProgress('kpi-expense-bar', 'kpi-expense-pct', expensePct);
    setProgress('kpi-savings-bar', 'kpi-savings-pct', savingsPct);

    const styles = getComputedStyle(document.documentElement);
    renderSparkline('kpi-spark-balance', buildCumulativeSeries(filtered, 'net'), styles.getPropertyValue('--accent-blue').trim());
    renderSparkline('kpi-spark-income', buildCumulativeSeries(filtered, 'income'), styles.getPropertyValue('--accent-teal').trim());
    renderSparkline('kpi-spark-expense', buildCumulativeSeries(filtered, 'expense'), styles.getPropertyValue('--accent-purple').trim());
    renderDonutGauge('kpi-donut-savings', savingsPct, styles.getPropertyValue('--accent-orange').trim());
  }

  const recentContainer = document.getElementById('recent-transactions-list');
  if (recentContainer) {
    renderTransactionItems(recentContainer, filtered.slice(0, 5), 'Транзакции за выбранный период отсутствуют');
  }

  if (document.getElementById('trend-line-chart')) {
    renderTrendLineChart(filtered);
  }
  if (document.getElementById('net-area-chart')) {
    renderNetAreaChart(filtered);
  }
  if (document.getElementById('expense-pie-chart')) {
    renderExpensePieChart(filtered);
  }
  if (document.getElementById('comparison-bar-chart')) {
    renderComparisonBarChart(filtered);
  }
  if (document.getElementById('top-expense-categories')) {
    renderTopCategories(filtered);
  }
}

/**
 * Обновление прогресс-бара KPI карточки
 */
function setProgress(barId, pctId, pct) {
  const bar = document.getElementById(barId);
  const label = document.getElementById(pctId);
  if (bar) bar.style.width = `${pct}%`;
  if (label) label.textContent = `${pct}%`;
}

/**
 * Построение серии точек по датам для спарклайна
 */
function buildCumulativeSeries(transactions, mode) {
  const byDate = {};
  transactions.forEach(t => {
    if (!byDate[t.date]) byDate[t.date] = { income: 0, expense: 0 };
    if (t.type === 'income') byDate[t.date].income += t.amount;
    else byDate[t.date].expense += t.amount;
  });
  const dates = Object.keys(byDate).sort();
  if (dates.length === 0) return [0, 0];
  if (dates.length === 1) {
    const d = byDate[dates[0]];
    const val = mode === 'income' ? d.income : mode === 'expense' ? d.expense : d.income - d.expense;
    return [0, val];
  }
  return dates.map(date => {
    const d = byDate[date];
    if (mode === 'income') return d.income;
    if (mode === 'expense') return d.expense;
    return d.income - d.expense;
  });
}

/**
 * Спарклайн с пунктирной линией тренда (в стиле Power BI KPI)
 */
function renderSparkline(canvasId, values, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pad = 5;

  const getY = v => h - pad - ((v - min) / range) * (h - pad * 2);
  const getX = i => pad + (i / (values.length - 1)) * (w - pad * 2);

  // Пунктирная линия тренда
  ctx.save();
  ctx.setLineDash([2, 2]);
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(getX(0), getY(values[0]));
  ctx.lineTo(getX(values.length - 1), getY(values[values.length - 1]));
  ctx.stroke();
  ctx.restore();

  // Основная линия
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  values.forEach((v, i) => {
    const x = getX(i);
    const y = getY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

/**
 * Кольцевой индикатор (Donut gauge) для нормы сбережений
 */
function renderDonutGauge(canvasId, pct, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(cx, cy) - 5;
  const styles = getComputedStyle(document.documentElement);

  ctx.lineWidth = 5;
  ctx.strokeStyle = styles.getPropertyValue('--bg-tertiary').trim();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  if (pct > 0) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + (pct / 100) * Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = styles.getPropertyValue('--text-kpi').trim();
  ctx.font = '600 11px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${pct}%`, cx, cy);
}

/**
 * Рендеринг списка транзакций в заданный контейнер
 * @param {HTMLElement} container
 * @param {Array} items
 * @param {string} emptyText
 */
function renderTransactionItems(container, items, emptyText = 'Транзакции не найдены') {
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">${escapeHTML(emptyText)}</p>`;
    return;
  }

  container.innerHTML = items.map(t => {
    const category = getCategoryByKey(t.category, t.type);
    const catIcon = escapeHTML(category?.icon || '📦');
    const catLabel = escapeHTML(category?.label || t.category);
    const commentText = escapeHTML(t.comment || 'Без комментария');
    return `
      <div class="transaction-item ${t.type}">
        <div class="transaction-info">
          <div class="category">${catIcon} ${catLabel}</div>
          <div class="comment">${commentText}</div>
          <div style="font-size: 0.75rem; color: var(--text-secondary);">${formatDate(t.date)}</div>
        </div>
        <div class="transaction-amount ${t.type}">
          ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
        </div>
        <div class="transaction-actions">
          <button type="button" onclick="openEditModal('${t.id}')" title="Редактировать" aria-label="Редактировать транзакцию">✏️</button>
          <button type="button" onclick="confirmDelete('${t.id}')" title="Удалить" aria-label="Удалить транзакцию">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Рендеринг списка транзакций
 */
function renderTransactions() {
  const container = document.getElementById('transactions-list');
  if (!container) return;

  const filtered = getFilteredTransactions({ applyListFilters: true });
  renderTransactionItems(container, filtered, 'Транзакции не найдены');
}

/**
 * Рендеринг пользовательских категорий в настройках
 */
function renderCustomCategories() {
  const container = document.getElementById('custom-categories-list');
  if (!container) return;
  const allCustom = [
    ...AppState.customCategories.income.map(c => ({ ...c, type: 'income' })),
    ...AppState.customCategories.expense.map(c => ({ ...c, type: 'expense' }))
  ];

  if (allCustom.length === 0) {
    container.innerHTML = '<p style="color: var(--text-secondary);">Нет пользовательских категорий</p>';
    return;
  }

  container.innerHTML = allCustom.map(c => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: var(--bg-primary); border-radius: 8px; margin-bottom: 0.5rem;">
      <span>${escapeHTML(c.icon)} ${escapeHTML(c.label)} (${c.type === 'income' ? 'Доход' : 'Расход'})</span>
      <button type="button" onclick="deleteCustomCategory('${c.key}', '${c.type}')" style="background: var(--danger-color); color: white; border: none; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer;">Удалить</button>
    </div>
  `).join('');
}

/**
 * Обновление селектов категорий в формах и фильтрах
 */
function updateCategorySelects() {
  const transactionTypeEl = document.getElementById('transaction-type');
  const categorySelect = document.getElementById('transaction-category');
  if (transactionTypeEl && categorySelect) {
    const categories = getAllCategories(transactionTypeEl.value);
    categorySelect.innerHTML = categories.map(c =>
      `<option value="${escapeHTML(c.key)}">${escapeHTML(c.icon)} ${escapeHTML(c.label)}</option>`
    ).join('');
  }

  const filterCategory = document.getElementById('filter-category');
  if (filterCategory) {
    const previousValue = filterCategory.value;
    const allCategories = [
      ...getAllCategories('income'),
      ...getAllCategories('expense')
    ];

    filterCategory.innerHTML = '<option value="all">Все категории</option>' +
      allCategories.map(c =>
        `<option value="${escapeHTML(c.key)}">${escapeHTML(c.icon)} ${escapeHTML(c.label)}</option>`
      ).join('');

    if (Array.from(filterCategory.options).some(o => o.value === previousValue)) {
      filterCategory.value = previousValue;
    } else {
      filterCategory.value = 'all';
      AppState.filters.category = 'all';
    }
  }
}

/**
 * Рендеринг линейного графика динамики доходов и расходов
 * @param {Array} transactions
 */
function renderTrendLineChart(transactions) {
  const canvas = document.getElementById('trend-line-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = canvas.offsetWidth || 320;
  canvas.height = 260;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const styles = getComputedStyle(document.documentElement);
  const byDate = {};
  transactions.forEach(t => {
    if (!byDate[t.date]) byDate[t.date] = { income: 0, expense: 0 };
    byDate[t.date][t.type] += t.amount;
  });

  const dates = Object.keys(byDate).sort();
  if (dates.length === 0) {
    ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Нет данных', canvas.width / 2, canvas.height / 2);
    return;
  }

  const incomes = dates.map(d => byDate[d].income);
  const expenses = dates.map(d => byDate[d].expense);
  const maxVal = Math.max(...incomes, ...expenses, 1);

  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const chartW = canvas.width - padL - padR;
  const chartH = canvas.height - padT - padB;

  // Горизонтальная сетка
  ctx.strokeStyle = styles.getPropertyValue('--grid-line').trim();
  ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
  ctx.font = '11px "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= 4; i++) {
    const y = padT + (chartH / 4) * i;
    const val = Math.round(maxVal * (1 - i / 4));
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(canvas.width - padR, y);
    ctx.stroke();
    ctx.fillText(val.toLocaleString('ru-RU'), padL - 8, y);
  }

  const getX = i => dates.length === 1 ? padL + chartW / 2 : padL + (i / (dates.length - 1)) * chartW;
  const getY = v => padT + chartH - (v / maxVal) * chartH;

  const drawSeries = (series, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    series.forEach((v, i) => {
      const x = getX(i);
      const y = getY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = color;
    series.forEach((v, i) => {
      ctx.beginPath();
      ctx.arc(getX(i), getY(v), 3, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  drawSeries(incomes, styles.getPropertyValue('--accent-blue').trim());
  drawSeries(expenses, styles.getPropertyValue('--accent-orange').trim());

  // Подписи оси X
  ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const step = Math.max(1, Math.ceil(dates.length / 5));
  dates.forEach((d, i) => {
    if (i % step === 0 || i === dates.length - 1) {
      ctx.fillText(formatDate(d).slice(0, 5), getX(i), canvas.height - padB + 8);
    }
  });
}

/**
 * Рендеринг графика накопительного баланса
 * @param {Array} transactions
 */
function renderNetAreaChart(transactions) {
  const canvas = document.getElementById('net-area-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = canvas.offsetWidth || 320;
  canvas.height = 260;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const styles = getComputedStyle(document.documentElement);
  const byDate = {};
  transactions.forEach(t => {
    if (!byDate[t.date]) byDate[t.date] = 0;
    byDate[t.date] += t.type === 'income' ? t.amount : -t.amount;
  });

  const dates = Object.keys(byDate).sort();
  if (dates.length === 0) {
    ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Нет данных', canvas.width / 2, canvas.height / 2);
    return;
  }

  let running = 0;
  const series = dates.map(d => {
    running += byDate[d];
    return running;
  });

  const minVal = Math.min(0, ...series);
  const maxVal = Math.max(1, ...series);
  const range = maxVal - minVal || 1;

  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const chartW = canvas.width - padL - padR;
  const chartH = canvas.height - padT - padB;

  ctx.strokeStyle = styles.getPropertyValue('--grid-line').trim();
  ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
  ctx.font = '11px "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= 4; i++) {
    const y = padT + (chartH / 4) * i;
    const val = Math.round(maxVal - (range / 4) * i);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(canvas.width - padR, y);
    ctx.stroke();
    ctx.fillText(val.toLocaleString('ru-RU'), padL - 8, y);
  }

  const getX = i => dates.length === 1 ? padL + chartW / 2 : padL + (i / (dates.length - 1)) * chartW;
  const getY = v => padT + chartH - ((v - minVal) / range) * chartH;
  const zeroY = getY(0);
  const teal = styles.getPropertyValue('--accent-teal').trim();

  if (series.length > 1) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = teal;
    ctx.beginPath();
    ctx.moveTo(getX(0), zeroY);
    series.forEach((v, i) => ctx.lineTo(getX(i), getY(v)));
    ctx.lineTo(getX(series.length - 1), zeroY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = teal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  series.forEach((v, i) => {
    const x = getX(i);
    const y = getY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  ctx.fillStyle = teal;
  series.forEach((v, i) => {
    ctx.beginPath();
    ctx.arc(getX(i), getY(v), 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const step = Math.max(1, Math.ceil(dates.length / 5));
  dates.forEach((d, i) => {
    if (i % step === 0 || i === dates.length - 1) {
      ctx.fillText(formatDate(d).slice(0, 5), getX(i), canvas.height - padB + 8);
    }
  });
}

/**
 * Рендеринг круговой диаграммы расходов
 * @param {Array} transactions - Отфильтрованные транзакции
 */
function renderExpensePieChart(transactions) {
  const canvas = document.getElementById('expense-pie-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = canvas.offsetWidth || 300;
  canvas.height = 260;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const byCategory = calculateByCategory('expense', transactions);
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const styles = getComputedStyle(document.documentElement);

  if (entries.length === 0) {
    ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Нет данных', canvas.width / 2, canvas.height / 2);
    return;
  }

  const total = entries.reduce((sum, [, amount]) => sum + amount, 0);
  const hasWideLayout = canvas.width >= 380;
  const centerX = hasWideLayout ? canvas.width * 0.7 : canvas.width / 2;
  const centerY = hasWideLayout ? canvas.height / 2 : 95;
  const radius = hasWideLayout
    ? Math.min(canvas.width * 0.25, canvas.height / 2 - 18)
    : Math.min(canvas.width / 2 - 20, 78);

  let startAngle = -Math.PI / 2;
  const colors = ['#3492EB', '#EB8B56', '#9E82BC', '#2CB5AC', '#AED6F8', '#F2B895', '#C2B2D6', '#83D4CE'];

  entries.forEach(([, amount], index) => {
    const sliceAngle = (amount / total) * 2 * Math.PI;
    const endAngle = startAngle + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = colors[index % colors.length];
    ctx.fill();

    const midAngle = startAngle + sliceAngle / 2;
    const labelX = centerX + Math.cos(midAngle) * (radius * 0.65);
    const labelY = centerY + Math.sin(midAngle) * (radius * 0.65);
    const percentage = ((amount / total) * 100).toFixed(1);

    if (sliceAngle > 0.35) {
      ctx.fillStyle = 'white';
      ctx.font = '600 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${percentage}%`, labelX, labelY);
    }

    startAngle = endAngle;
  });

  // Легенда
  const legendX = 6;
  let legendY = hasWideLayout ? 10 : 185;
  ctx.font = '11.5px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  entries.forEach(([category, amount], index) => {
    if (legendY + 18 > canvas.height) return;
    const cat = getCategoryByKey(category, 'expense');
    const label = `${cat?.icon || '📦'} ${cat?.label || category}: ${formatCurrency(amount)}`;

    ctx.fillStyle = colors[index % colors.length];
    ctx.fillRect(legendX, legendY + 2, 10, 10);

    ctx.fillStyle = styles.getPropertyValue('--text-primary').trim();
    ctx.fillText(label, legendX + 16, legendY);

    legendY += 19;
  });
}

/**
 * Рендеринг столбчатой диаграммы сравнения доходов и расходов
 * @param {Array} transactions - Отфильтрованные транзакции
 */
function renderComparisonBarChart(transactions) {
  const canvas = document.getElementById('comparison-bar-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = canvas.offsetWidth || 300;
  canvas.height = 260;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const income = calculateTotal('income', transactions);
  const expense = calculateTotal('expense', transactions);
  const max = Math.max(income, expense);
  const styles = getComputedStyle(document.documentElement);

  if (max === 0) {
    ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Нет данных', canvas.width / 2, canvas.height / 2);
    return;
  }

  const padT = 24;
  const padB = 34;
  const chartHeight = canvas.height - padT - padB;

  // Сетка
  ctx.strokeStyle = styles.getPropertyValue('--grid-line').trim();
  for (let i = 0; i <= 4; i++) {
    const y = padT + (chartHeight / 4) * i;
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(canvas.width - 20, y);
    ctx.stroke();
  }

  const barWidth = 72;
  const gap = 48;
  const startX = (canvas.width - (barWidth * 2 + gap)) / 2;

  const incomeHeight = (income / max) * chartHeight;
  ctx.fillStyle = styles.getPropertyValue('--accent-teal').trim();
  ctx.fillRect(startX, padT + chartHeight - incomeHeight, barWidth, incomeHeight);

  const expenseHeight = (expense / max) * chartHeight;
  ctx.fillStyle = styles.getPropertyValue('--accent-purple').trim();
  ctx.fillRect(startX + barWidth + gap, padT + chartHeight - expenseHeight, barWidth, expenseHeight);

  ctx.fillStyle = styles.getPropertyValue('--text-secondary').trim();
  ctx.font = '600 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillText('Доходы', startX + barWidth / 2, canvas.height - 12);
  ctx.fillText('Расходы', startX + barWidth + gap + barWidth / 2, canvas.height - 12);

  ctx.fillStyle = styles.getPropertyValue('--text-kpi').trim();
  ctx.font = '600 11.5px "Segoe UI", sans-serif';
  ctx.fillText(formatCurrency(income), startX + barWidth / 2, padT + chartHeight - incomeHeight - 6);
  ctx.fillText(formatCurrency(expense), startX + barWidth + gap + barWidth / 2, padT + chartHeight - expenseHeight - 6);
}

/**
 * Рендеринг структуры расходов (горизонтальные bullet-бары в стиле Power BI)
 * @param {Array} transactions - Отфильтрованные транзакции
 */
function renderTopCategories(transactions) {
  const topCategories = getTopCategories('expense', 10, transactions);
  const container = document.getElementById('top-expense-categories');
  if (!container) return;

  if (topCategories.length === 0) {
    container.innerHTML = '<li style="color: var(--text-secondary); font-size: 0.85rem;">Нет данных</li>';
    return;
  }

  const maxTotal = topCategories[0].total || 1;
  container.innerHTML = topCategories.map(item => {
    const cat = getCategoryByKey(item.category, 'expense');
    const widthPct = Math.max(2, Math.round((item.total / maxTotal) * 100));
    return `
      <li class="bullet-row">
        <div class="bullet-label-row">
          <span>${escapeHTML(cat?.icon || '📦')} ${escapeHTML(cat?.label || item.category)}</span>
          <span class="bullet-value">${formatCurrency(item.total)}</span>
        </div>
        <div class="bullet-track">
          <div class="bullet-fill" style="width: ${widthPct}%;"></div>
        </div>
      </li>
    `;
  }).join('');
}

/**
 * Открытие модального окна добавления транзакции
 */
function openAddModal() {
  AppState.ui.activeModal = 'add';
  AppState.ui.editingTransactionId = null;

  document.getElementById('modal-title').textContent = 'Добавить транзакцию';
  document.getElementById('transaction-form').reset();
  document.getElementById('transaction-date').value = toLocalISODate(new Date());

  updateCategorySelects();
  document.getElementById('transaction-modal').classList.remove('hidden');
  document.getElementById('transaction-amount').focus();
}

/**
 * Открытие модального окна редактирования транзакции
 * @param {string} id - ID транзакции
 */
function openEditModal(id) {
  const transaction = AppState.transactions.find(t => t.id === id);
  if (!transaction) return;

  AppState.ui.activeModal = 'edit';
  AppState.ui.editingTransactionId = id;

  document.getElementById('modal-title').textContent = 'Редактировать транзакцию';
  document.getElementById('transaction-type').value = transaction.type;
  document.getElementById('transaction-amount').value = transaction.amount;
  document.getElementById('transaction-date').value = transaction.date;
  document.getElementById('transaction-comment').value = transaction.comment;

  updateCategorySelects();
  document.getElementById('transaction-category').value = transaction.category;

  document.getElementById('transaction-modal').classList.remove('hidden');
  document.getElementById('transaction-amount').focus();
}

/**
 * Закрытие модального окна транзакции
 */
function closeTransactionModal() {
  const modal = document.getElementById('transaction-modal');
  if (modal) modal.classList.add('hidden');
  AppState.ui.activeModal = null;
  AppState.ui.editingTransactionId = null;
}

/**
 * Подтверждение удаления транзакции
 * @param {string} id - ID транзакции
 */
function confirmDelete(id) {
  AppState.ui.editingTransactionId = id;
  const modal = document.getElementById('delete-confirm-modal');
  if (modal) {
    modal.classList.remove('hidden');
    document.getElementById('cancel-delete-btn')?.focus();
  }
}

/**
 * Закрытие модального окна подтверждения удаления
 */
function closeDeleteModal() {
  const modal = document.getElementById('delete-confirm-modal');
  if (modal) modal.classList.add('hidden');
  AppState.ui.editingTransactionId = null;
}

/**
 * Открытие модального окна настроек
 */
function openSettingsModal() {
  renderCustomCategories();
  const modal = document.getElementById('settings-modal');
  if (modal) {
    modal.classList.remove('hidden');
    document.getElementById('theme-selector')?.focus();
  }
}

/**
 * Закрытие модального окна настроек
 */
function closeSettingsModal() {
  const modal = document.getElementById('settings-modal');
  if (modal) modal.classList.add('hidden');
}

/**
 * Открытие модального окна добавления категории
 */
function openCategoryModal() {
  document.getElementById('category-form')?.reset();
  const modal = document.getElementById('category-modal');
  if (modal) {
    modal.classList.remove('hidden');
    document.getElementById('category-name')?.focus();
  }
}

/**
 * Закрытие модального окна категории
 */
function closeCategoryModal() {
  const modal = document.getElementById('category-modal');
  if (modal) modal.classList.add('hidden');
}

/**
 * Закрытие всех открытых модальных окон
 */
function closeAllModals() {
  closeTransactionModal();
  closeDeleteModal();
  closeSettingsModal();
  closeCategoryModal();
}

/**
 * Добавление пользовательской категории
 * @param {Object} categoryData - Данные категории
 */
function addCustomCategory(categoryData) {
  const baseKey = categoryData.name.trim().toLowerCase().replace(/\s+/g, '_') || 'custom';
  const key = `${baseKey}_${Date.now()}`;

  const category = {
    key: key,
    label: categoryData.name.trim(),
    icon: categoryData.icon.trim(),
    type: categoryData.type,
    isCustom: true
  };

  AppState.customCategories[categoryData.type].push(category);
  safeSaveToStorage();
  renderCustomCategories();
  updateCategorySelects();
}

/**
 * Удаление пользовательской категории
 * @param {string} key - Ключ категории
 * @param {string} type - Тип категории
 */
function deleteCustomCategory(key, type) {
  const isUsed = AppState.transactions.some(t => t.category === key);

  if (isUsed) {
    if (!confirm('Эта категория используется в транзакциях. Удаление может повлиять на отображение. Продолжить?')) {
      return;
    }
  }

  AppState.customCategories[type] = AppState.customCategories[type].filter(c => c.key !== key);
  safeSaveToStorage();
  renderCustomCategories();
  updateCategorySelects();
}

/**
 * Экспорт данных в JSON
 */
function exportToJSON() {
  const data = {
    transactions: AppState.transactions,
    customCategories: AppState.customCategories,
    settings: AppState.settings,
    exportDate: new Date().toISOString()
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finance_backup_${toLocalISODate(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Экспорт данных в CSV
 */
function exportToCSV() {
  const headers = ['Дата', 'Тип', 'Категория', 'Сумма', 'Комментарий'];
  const rows = AppState.transactions.map(t => {
    const category = getCategoryByKey(t.category, t.type);
    return [
      t.date,
      t.type === 'income' ? 'Доход' : 'Расход',
      category?.label || t.category,
      t.amount,
      (t.comment || '').replace(/,/g, ';')
    ];
  });

  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finance_export_${toLocalISODate(new Date())}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Импорт данных из JSON
 * @param {File} file - JSON файл
 */
function importFromJSON(file) {
  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);

      if (!data.transactions || !Array.isArray(data.transactions)) {
        alert('Неверный формат файла');
        return;
      }

      if (!confirm('Импорт заменит все текущие данные. Продолжить?')) {
        return;
      }

      AppState.transactions = data.transactions;
      AppState.customCategories = data.customCategories || { income: [], expense: [] };
      AppState.settings = data.settings || { theme: 'auto', currency: 'RUB' };

      safeSaveToStorage();
      applyTheme();
      renderDashboard();
      renderTransactions();
      renderCustomCategories();
      updateCategorySelects();

      alert('Данные успешно импортированы');
    } catch (error) {
      alert('Ошибка при чтении файла: ' + error.message);
    }
  };

  reader.readAsText(file);
}

/**
 * Debounce функция для оптимизации частых вызовов
 * @param {Function} func - Функция
 * @param {number} wait - Задержка в мс
 * @returns {Function} Debounced функция
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

const debouncedSearch = debounce((query) => {
  AppState.filters.searchQuery = query;
  renderTransactions();
}, 300);

/**
 * Безопасная привязка обработчика события по ID
 * @param {string} id
 * @param {string} event
 * @param {Function} handler
 */
function bindById(id, event, handler) {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener(event, handler);
  }
}

/**
 * Настройка обработчиков событий
 */
function setupEventListeners() {
  // Переключатель периода
  document.querySelectorAll('[data-period]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const period = e.currentTarget.dataset.period;
      setPeriod(period);
    });
  });

  // Произвольный диапазон дат
  bindById('date-start', 'change', (e) => {
    AppState.filters.customDateRange.start = e.target.value;
    renderDashboard();
    renderTransactions();
  });

  bindById('date-end', 'change', (e) => {
    AppState.filters.customDateRange.end = e.target.value;
    renderDashboard();
    renderTransactions();
  });

  // Кнопка добавления транзакции
  bindById('add-transaction-btn', 'click', openAddModal);

  // Форма транзакции
  bindById('transaction-form', 'submit', handleTransactionSubmit);
  bindById('cancel-modal-btn', 'click', closeTransactionModal);

  // Изменение типа транзакции
  bindById('transaction-type', 'change', updateCategorySelects);

  // Подтверждение удаления
  bindById('confirm-delete-btn', 'click', () => {
    if (AppState.ui.editingTransactionId) {
      deleteTransaction(AppState.ui.editingTransactionId);
      closeDeleteModal();
    }
  });
  bindById('cancel-delete-btn', 'click', closeDeleteModal);

  // Фильтры
  bindById('filter-type', 'change', (e) => {
    AppState.filters.type = e.target.value;
    renderTransactions();
  });

  bindById('filter-category', 'change', (e) => {
    AppState.filters.category = e.target.value;
    renderTransactions();
  });

  bindById('filter-search', 'input', (e) => {
    debouncedSearch(e.target.value);
  });

  // Настройки
  bindById('open-settings-btn', 'click', openSettingsModal);
  bindById('close-settings-btn', 'click', closeSettingsModal);
  bindById('theme-selector', 'change', (e) => {
    setTheme(e.target.value);
  });

  bindById('add-category-btn', 'click', openCategoryModal);
  bindById('category-form', 'submit', handleCategorySubmit);
  bindById('cancel-category-btn', 'click', closeCategoryModal);

  // Экспорт / Импорт
  bindById('export-json-btn', 'click', exportToJSON);
  bindById('export-csv-btn', 'click', exportToCSV);
  bindById('import-json-input', 'change', (e) => {
    if (e.target.files.length > 0) {
      importFromJSON(e.target.files[0]);
      e.target.value = '';
    }
  });

  // Закрытие модальных окон по клику на фон
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeAllModals();
      }
    });
  });

  // Закрытие модальных окон по Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  // Перерисовка графиков при изменении размера окна
  window.addEventListener('resize', debounce(() => {
    renderDashboard();
  }, 150));
}

/**
 * Установка периода фильтрации
 * @param {string} period - Период
 */
function setPeriod(period) {
  AppState.filters.period = period;

  document.querySelectorAll('[data-period]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.period === period);
  });

  const customRange = document.getElementById('custom-date-range');
  if (customRange) {
    if (period === 'custom') {
      customRange.classList.remove('hidden');
    } else {
      customRange.classList.add('hidden');
    }
  }

  renderDashboard();
  renderTransactions();
}

/**
 * Валидация формы транзакции
 * @param {Object} data - Данные формы
 * @returns {Object} { valid: boolean, errors: string[] }
 */
function validateTransactionForm(data) {
  const errors = [];

  if (!data.amount || parseFloat(data.amount) <= 0) {
    errors.push('Сумма должна быть больше 0');
  }

  if (!data.date) {
    errors.push('Выберите дату');
  }

  if (!data.category) {
    errors.push('Выберите категорию');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
}

/**
 * Валидация формы категории
 * @param {Object} data - Данные формы
 * @returns {Object} { valid: boolean, errors: string[] }
 */
function validateCategoryForm(data) {
  const errors = [];

  if (!data.name || data.name.trim().length === 0) {
    errors.push('Введите название категории');
  }

  if (!data.icon || data.icon.trim().length === 0) {
    errors.push('Введите иконку');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
}

/**
 * Обработка отправки формы транзакции
 * @param {Event} e - Событие submit
 */
function handleTransactionSubmit(e) {
  e.preventDefault();

  const formData = {
    type: document.getElementById('transaction-type').value,
    amount: document.getElementById('transaction-amount').value,
    category: document.getElementById('transaction-category').value,
    date: document.getElementById('transaction-date').value,
    comment: document.getElementById('transaction-comment').value
  };

  const validation = validateTransactionForm(formData);
  if (!validation.valid) {
    alert(validation.errors.join('\n'));
    return;
  }

  if (AppState.ui.activeModal === 'add') {
    addTransaction(formData);
  } else if (AppState.ui.activeModal === 'edit') {
    updateTransaction(AppState.ui.editingTransactionId, formData);
  }

  closeTransactionModal();
}

/**
 * Обработка отправки формы категории
 * @param {Event} e - Событие submit
 */
function handleCategorySubmit(e) {
  e.preventDefault();

  const formData = {
    type: document.getElementById('category-type').value,
    name: document.getElementById('category-name').value,
    icon: document.getElementById('category-icon').value
  };

  const validation = validateCategoryForm(formData);
  if (!validation.valid) {
    alert(validation.errors.join('\n'));
    return;
  }

  addCustomCategory(formData);
  closeCategoryModal();
}

/**
 * Форматирование валюты
 * @param {number} amount - Сумма
 * @returns {string} Отформатированная строка
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: AppState.settings.currency || 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Форматирование даты
 * @param {string} dateString - ISO дата
 * @returns {string} Отформатированная дата
 */
function formatDate(dateString) {
  const parts = String(dateString).split('-');
  if (parts.length === 3) {
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
}

// Запуск приложения при загрузке DOM
document.addEventListener('DOMContentLoaded', initApp);

// Обработка изменения системной темы
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (AppState.settings.theme === 'auto') {
    applyTheme();
  }
});
