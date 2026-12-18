# Спецификация веб-приложения «Учёт личных финансов»

## 1. Архитектура приложения

### 1.1. Структура файлов
```
index.html      - HTML-разметка, контейнеры, модальные окна
styles.css      - Стили, темы, адаптивная верстка, анимации
app.js          - Логика приложения, рендеринг, работа с данными
```

### 1.2. Глобальное состояние приложения
```javascript
const AppState = {
  transactions: [],              // Массив транзакций
  customCategories: {            // Пользовательские категории
    income: [],
    expense: []
  },
  settings: {
    theme: 'auto',               // 'light' | 'dark' | 'auto'
    currency: 'RUB'
  },
  filters: {
    period: 'month',             // 'week' | 'month' | 'year' | 'custom'
    customDateRange: {
      start: null,
      end: null
    },
    type: 'all',                 // 'all' | 'income' | 'expense'
    category: 'all',
    searchQuery: ''
  },
  ui: {
    activeModal: null,           // 'add' | 'edit' | 'settings' | null
    editingTransactionId: null,
    activeTab: 'dashboard'       // 'dashboard' | 'transactions' | 'settings'
  }
};
```

## 2. Структура данных

### 2.1. Транзакция (Transaction)
```typescript
interface Transaction {
  id: string;                    // UUID v4
  type: 'income' | 'expense';    // Тип транзакции
  amount: number;                // Сумма (всегда > 0)
  category: string;              // Ключ категории
  date: string;                  // ISO формат: 'YYYY-MM-DD'
  comment: string;               // Комментарий (может быть пустым)
  createdAt: number;             // Timestamp создания
}
```

### 2.2. Категория (Category)
```typescript
interface Category {
  key: string;                   // Уникальный ключ (латиница, нижний регистр)
  label: string;                 // Отображаемое название
  icon: string;                  // Emoji или символ
  type: 'income' | 'expense';    // Тип категории
  isCustom: boolean;             // true если добавлена пользователем
}
```

### 2.3. Предопределённые категории

**Расходы (expense):**
```javascript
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
```

**Доходы (income):**
```javascript
const DEFAULT_INCOME_CATEGORIES = [
  { key: 'salary', label: 'Зарплата', icon: '💼', type: 'income', isCustom: false },
  { key: 'freelance', label: 'Подработка', icon: '🛠️', type: 'income', isCustom: false },
  { key: 'bonus', label: 'Премия', icon: '🏆', type: 'income', isCustom: false },
  { key: 'investments', label: 'Инвестиции / Дивиденды', icon: '💰', type: 'income', isCustom: false },
  { key: 'gifts_income', label: 'Подарки', icon: '🎁', type: 'income', isCustom: false },
  { key: 'refunds', label: 'Возвраты', icon: '💸', type: 'income', isCustom: false },
  { key: 'other_income', label: 'Прочее', icon: '📦', type: 'income', isCustom: false }
];
```

### 2.4. Хранилище localStorage
```javascript
const STORAGE_KEY = 'finance_tracker_data';

interface StorageData {
  transactions: Transaction[];
  customCategories: {
    income: Category[];
    expense: Category[];
  };
  settings: {
    theme: 'light' | 'dark' | 'auto';
    currency: string;
  };
}
```

## 3. Компоненты пользовательского интерфейса

### 3.1. Главный контейнер (index.html)

```html
<body>
  <!-- Шапка -->
  <header id="app-header">
    <h1>Финансовый трекер</h1>
    <nav>
      <button data-tab="dashboard">Дашборд</button>
      <button data-tab="transactions">Транзакции</button>
      <button data-tab="settings">Настройки</button>
    </nav>
  </header>

  <!-- Основной контент -->
  <main id="app-content">
    <!-- Вкладка "Дашборд" -->
    <section id="dashboard-tab" class="tab-content">
      <!-- Карточки статистики -->
      <div class="stats-cards">
        <div class="stat-card">
          <h3>Баланс</h3>
          <p id="balance-amount">0 ₽</p>
        </div>
        <div class="stat-card">
          <h3>Доходы за период</h3>
          <p id="income-total">0 ₽</p>
        </div>
        <div class="stat-card">
          <h3>Расходы за период</h3>
          <p id="expense-total">0 ₽</p>
        </div>
      </div>

      <!-- Переключатель периода -->
      <div class="period-selector">
        <button data-period="week">Неделя</button>
        <button data-period="month">Месяц</button>
        <button data-period="year">Год</button>
        <button data-period="custom">Произвольный</button>
        <div id="custom-date-range" class="hidden">
          <input type="date" id="date-start">
          <input type="date" id="date-end">
        </div>
      </div>

      <!-- Графики -->
      <div class="charts-container">
        <div class="chart-wrapper">
          <h3>Расходы по категориям</h3>
          <canvas id="expense-pie-chart"></canvas>
        </div>
        <div class="chart-wrapper">
          <h3>Доходы vs Расходы</h3>
          <canvas id="comparison-bar-chart"></canvas>
        </div>
      </div>

      <!-- Топ категорий расходов -->
      <div class="top-categories">
        <h3>Топ-5 категорий расходов</h3>
        <ul id="top-expense-categories"></ul>
      </div>

      <!-- Кнопка добавления -->
      <button id="add-transaction-btn" class="fab">+</button>
    </section>

    <!-- Вкладка "Транзакции" -->
    <section id="transactions-tab" class="tab-content hidden">
      <!-- Фильтры -->
      <div class="filters">
        <select id="filter-type">
          <option value="all">Все типы</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
        <select id="filter-category">
          <option value="all">Все категории</option>
          <!-- Заполняется динамически -->
        </select>
        <input type="text" id="filter-search" placeholder="Поиск по комментарию...">
      </div>

      <!-- Список транзакций -->
      <div id="transactions-list">
        <!-- Заполняется динамически -->
      </div>
    </section>

    <!-- Вкладка "Настройки" -->
    <section id="settings-tab" class="tab-content hidden">
      <!-- Тема -->
      <div class="setting-group">
        <h3>Тема оформления</h3>
        <select id="theme-selector">
          <option value="auto">Автоматически</option>
          <option value="light">Светлая</option>
          <option value="dark">Тёмная</option>
        </select>
      </div>

      <!-- Управление категориями -->
      <div class="setting-group">
        <h3>Пользовательские категории</h3>
        <div id="custom-categories-list">
          <!-- Заполняется динамически -->
        </div>
        <button id="add-category-btn">Добавить категорию</button>
      </div>

      <!-- Экспорт / Импорт -->
      <div class="setting-group">
        <h3>Резервное копирование</h3>
        <button id="export-json-btn">Экспорт в JSON</button>
        <button id="export-csv-btn">Экспорт в CSV</button>
        <label for="import-json-input">
          Импорт из JSON
          <input type="file" id="import-json-input" accept=".json" class="hidden">
        </label>
      </div>
    </section>
  </main>

  <!-- Модальное окно добавления/редактирования -->
  <div id="transaction-modal" class="modal hidden">
    <div class="modal-content">
      <h2 id="modal-title">Добавить транзакцию</h2>
      <form id="transaction-form">
        <div class="form-group">
          <label for="transaction-type">Тип</label>
          <select id="transaction-type" required>
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
        </div>
        <div class="form-group">
          <label for="transaction-amount">Сумма (₽)</label>
          <input type="number" id="transaction-amount" min="0.01" step="0.01" required>
        </div>
        <div class="form-group">
          <label for="transaction-category">Категория</label>
          <select id="transaction-category" required>
            <!-- Заполняется динамически -->
          </select>
        </div>
        <div class="form-group">
          <label for="transaction-date">Дата</label>
          <input type="date" id="transaction-date" required>
        </div>
        <div class="form-group">
          <label for="transaction-comment">Комментарий</label>
          <textarea id="transaction-comment" rows="3"></textarea>
        </div>
        <div class="form-actions">
          <button type="submit">Сохранить</button>
          <button type="button" id="cancel-modal-btn">Отмена</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Модальное окно подтверждения удаления -->
  <div id="delete-confirm-modal" class="modal hidden">
    <div class="modal-content">
      <h2>Подтверждение удаления</h2>
      <p>Вы уверены, что хотите удалить эту транзакцию?</p>
      <div class="form-actions">
        <button id="confirm-delete-btn">Удалить</button>
        <button id="cancel-delete-btn">Отмена</button>
      </div>
    </div>
  </div>

  <!-- Модальное окно добавления категории -->
  <div id="category-modal" class="modal hidden">
    <div class="modal-content">
      <h2>Добавить категорию</h2>
      <form id="category-form">
        <div class="form-group">
          <label for="category-type">Тип</label>
          <select id="category-type" required>
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
        </div>
        <div class="form-group">
          <label for="category-name">Название</label>
          <input type="text" id="category-name" required>
        </div>
        <div class="form-group">
          <label for="category-icon">Иконка (emoji)</label>
          <input type="text" id="category-icon" maxlength="2" required>
        </div>
        <div class="form-actions">
          <button type="submit">Добавить</button>
          <button type="button" id="cancel-category-btn">Отмена</button>
        </div>
      </form>
    </div>
  </div>
</body>
```

### 3.2. Стили (styles.css)

#### 3.2.1. CSS-переменные (темы)
```css
:root {
  /* Светлая тема */
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --bg-tertiary: #e0e0e0;
  --text-primary: #212121;
  --text-secondary: #757575;
  --accent-color: #2196F3;
  --success-color: #4CAF50;
  --danger-color: #f44336;
  --border-color: #e0e0e0;
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

[data-theme="dark"] {
  --bg-primary: #121212;
  --bg-secondary: #1e1e1e;
  --bg-tertiary: #2d2d2d;
  --text-primary: #ffffff;
  --text-secondary: #b0b0b0;
  --accent-color: #64B5F6;
  --success-color: #81C784;
  --danger-color: #e57373;
  --border-color: #424242;
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
}
```

#### 3.2.2. Основные стили
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  line-height: 1.6;
  transition: background-color 0.3s, color 0.3s;
}

/* Шапка */
#app-header {
  background-color: var(--bg-secondary);
  padding: 1rem;
  box-shadow: var(--shadow);
  position: sticky;
  top: 0;
  z-index: 100;
}

#app-header h1 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

#app-header nav {
  display: flex;
  gap: 0.5rem;
}

#app-header nav button {
  flex: 1;
  padding: 0.75rem;
  background-color: transparent;
  border: 2px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

#app-header nav button.active {
  background-color: var(--accent-color);
  border-color: var(--accent-color);
  color: white;
}

/* Карточки статистики */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  padding: 1rem;
}

.stat-card {
  background-color: var(--bg-secondary);
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: var(--shadow);
}

.stat-card h3 {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
}

.stat-card p {
  font-size: 1.75rem;
  font-weight: bold;
}

/* Графики */
.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
  padding: 1rem;
}

.chart-wrapper {
  background-color: var(--bg-secondary);
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: var(--shadow);
}

.chart-wrapper canvas {
  width: 100%;
  max-height: 300px;
}

/* Транзакции */
.transaction-item {
  background-color: var(--bg-secondary);
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: var(--shadow);
}

.transaction-item.income {
  border-left: 4px solid var(--success-color);
}

.transaction-item.expense {
  border-left: 4px solid var(--danger-color);
}

.transaction-info {
  flex: 1;
}

.transaction-info .category {
  font-weight: bold;
  margin-bottom: 0.25rem;
}

.transaction-info .comment {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.transaction-amount {
  font-size: 1.25rem;
  font-weight: bold;
  margin-right: 1rem;
}

.transaction-amount.income {
  color: var(--success-color);
}

.transaction-amount.expense {
  color: var(--danger-color);
}

.transaction-actions {
  display: flex;
  gap: 0.5rem;
}

/* Модальные окна */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: var(--bg-primary);
  padding: 2rem;
  border-radius: 12px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

/* Формы */
.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  background-color: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 1rem;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--accent-color);
}

.form-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1.5rem;
}

.form-actions button {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.form-actions button[type="submit"],
.form-actions button.primary {
  background-color: var(--accent-color);
  color: white;
}

.form-actions button[type="button"],
.form-actions button.secondary {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
}

/* Плавающая кнопка */
.fab {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: var(--accent-color);
  color: white;
  font-size: 2rem;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  cursor: pointer;
  transition: transform 0.2s;
  z-index: 50;
}

.fab:hover {
  transform: scale(1.1);
}

/* Утилиты */
.hidden {
  display: none !important;
}

/* Адаптивность */
@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }

  .charts-container {
    grid-template-columns: 1fr;
  }

  .transaction-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .transaction-amount {
    margin: 0.5rem 0;
  }
}
```

## 4. Логика приложения (app.js)

### 4.1. Инициализация и загрузка данных

```javascript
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
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    const parsed = JSON.parse(data);
    AppState.transactions = parsed.transactions || [];
    AppState.customCategories = parsed.customCategories || { income: [], expense: [] };
    AppState.settings = parsed.settings || { theme: 'auto', currency: 'RUB' };
  } else {
    // Первая загрузка - инициализация пустыми данными
    AppState.transactions = [];
    AppState.customCategories = { income: [], expense: [] };
    AppState.settings = { theme: 'auto', currency: 'RUB' };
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
```

### 4.2. Управление темами

```javascript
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

  // Обновление селектора темы
  const themeSelector = document.getElementById('theme-selector');
  if (themeSelector) {
    themeSelector.value = theme;
  }
}

/**
 * Переключение темы
 */
function setTheme(theme) {
  AppState.settings.theme = theme;
  saveToStorage();
  applyTheme();
}
```

### 4.3. Управление транзакциями

```javascript
/**
 * Генерация UUID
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
  saveToStorage();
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
    saveToStorage();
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
  saveToStorage();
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
```

### 4.4. Фильтрация и расчёты

```javascript
/**
 * Получение транзакций за период
 * @returns {Array} Отфильтрованные транзакции
 */
function getFilteredTransactions() {
  let filtered = [...AppState.transactions];

  // Фильтр по периоду
  const now = new Date();
  let startDate, endDate;

  switch (AppState.filters.period) {
    case 'week':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
      endDate = now;
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = now;
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = now;
      break;
    case 'custom':
      startDate = AppState.filters.customDateRange.start
        ? new Date(AppState.filters.customDateRange.start)
        : new Date(0);
      endDate = AppState.filters.customDateRange.end
        ? new Date(AppState.filters.customDateRange.end)
        : now;
      break;
  }

  filtered = filtered.filter(t => {
    const tDate = new Date(t.date);
    return tDate >= startDate && tDate <= endDate;
  });

  // Фильтр по типу
  if (AppState.filters.type !== 'all') {
    filtered = filtered.filter(t => t.type === AppState.filters.type);
  }

  // Фильтр по категории
  if (AppState.filters.category !== 'all') {
    filtered = filtered.filter(t => t.category === AppState.filters.category);
  }

  // Поиск по комментарию
  if (AppState.filters.searchQuery) {
    const query = AppState.filters.searchQuery.toLowerCase();
    filtered = filtered.filter(t =>
      t.comment.toLowerCase().includes(query)
    );
  }

  // Сортировка по дате (новые сверху)
  filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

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
 * @returns {Array} Массив { category, total }
 */
function getTopCategories(type, limit = 5) {
  const byCategory = calculateByCategory(type);
  return Object.entries(byCategory)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}
```

### 4.5. Рендеринг интерфейса

```javascript
/**
 * Рендеринг дашборда
 */
function renderDashboard() {
  const filtered = getFilteredTransactions();

  // Карточки статистики
  const balance = calculateBalance();
  const income = calculateTotal('income', filtered);
  const expense = calculateTotal('expense', filtered);

  document.getElementById('balance-amount').textContent = formatCurrency(balance);
  document.getElementById('income-total').textContent = formatCurrency(income);
  document.getElementById('expense-total').textContent = formatCurrency(expense);

  // Графики
  renderExpensePieChart(filtered);
  renderComparisonBarChart(filtered);

  // Топ категорий
  renderTopCategories(filtered);
}

/**
 * Рендеринг списка транзакций
 */
function renderTransactions() {
  const filtered = getFilteredTransactions();
  const container = document.getElementById('transactions-list');

  if (filtered.length === 0) {
    container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">Транзакции не найдены</p>';
    return;
  }

  container.innerHTML = filtered.map(t => {
    const category = getCategoryByKey(t.category, t.type);
    return `
      <div class="transaction-item ${t.type}">
        <div class="transaction-info">
          <div class="category">${category?.icon || '📦'} ${category?.label || t.category}</div>
          <div class="comment">${t.comment || 'Без комментария'}</div>
          <div style="font-size: 0.75rem; color: var(--text-secondary);">${formatDate(t.date)}</div>
        </div>
        <div class="transaction-amount ${t.type}">
          ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
        </div>
        <div class="transaction-actions">
          <button onclick="openEditModal('${t.id}')" title="Редактировать">✏️</button>
          <button onclick="confirmDelete('${t.id}')" title="Удалить">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Рендеринг пользовательских категорий в настройках
 */
function renderCustomCategories() {
  const container = document.getElementById('custom-categories-list');
  const allCustom = [
    ...AppState.customCategories.income.map(c => ({ ...c, type: 'income' })),
    ...AppState.customCategories.expense.map(c => ({ ...c, type: 'expense' }))
  ];

  if (allCustom.length === 0) {
    container.innerHTML = '<p style="color: var(--text-secondary);">Нет пользовательских категорий</p>';
    return;
  }

  container.innerHTML = allCustom.map(c => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: var(--bg-secondary); border-radius: 8px; margin-bottom: 0.5rem;">
      <span>${c.icon} ${c.label} (${c.type === 'income' ? 'Доход' : 'Расход'})</span>
      <button onclick="deleteCustomCategory('${c.key}', '${c.type}')" style="background: var(--danger-color); color: white; border: none; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer;">Удалить</button>
    </div>
  `).join('');
}

/**
 * Обновление селектов категорий в формах
 */
function updateCategorySelects() {
  // Селект в форме транзакции
  const transactionType = document.getElementById('transaction-type').value;
  const categorySelect = document.getElementById('transaction-category');
  const categories = getAllCategories(transactionType);

  categorySelect.innerHTML = categories.map(c =>
    `<option value="${c.key}">${c.icon} ${c.label}</option>`
  ).join('');

  // Селект фильтра категорий
  const filterCategory = document.getElementById('filter-category');
  const allCategories = [
    ...getAllCategories('income'),
    ...getAllCategories('expense')
  ];

  filterCategory.innerHTML = '<option value="all">Все категории</option>' +
    allCategories.map(c =>
      `<option value="${c.key}">${c.icon} ${c.label}</option>`
    ).join('');
}
```

### 4.6. Рендеринг графиков (Canvas)

```javascript
/**
 * Рендеринг круговой диаграммы расходов
 * @param {Array} transactions - Отфильтрованные транзакции
 */
function renderExpensePieChart(transactions) {
  const canvas = document.getElementById('expense-pie-chart');
  const ctx = canvas.getContext('2d');

  // Установка размеров canvas
  canvas.width = canvas.offsetWidth;
  canvas.height = 300;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const byCategory = calculateByCategory('expense', transactions);
  const entries = Object.entries(byCategory);

  if (entries.length === 0) {
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Нет данных', canvas.width / 2, canvas.height / 2);
    return;
  }

  const total = entries.reduce((sum, [, amount]) => sum + amount, 0);
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(centerX, centerY) - 40;

  let startAngle = 0;
  const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF', '#7BC8A4', '#E7E9ED', '#FF6B6B'];

  entries.forEach(([category, amount], index) => {
    const sliceAngle = (amount / total) * 2 * Math.PI;
    const endAngle = startAngle + sliceAngle;

    // Рисуем сектор
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = colors[index % colors.length];
    ctx.fill();

    // Подпись
    const midAngle = startAngle + sliceAngle / 2;
    const labelX = centerX + Math.cos(midAngle) * (radius * 0.7);
    const labelY = centerY + Math.sin(midAngle) * (radius * 0.7);

    const cat = getCategoryByKey(category, 'expense');
    const percentage = ((amount / total) * 100).toFixed(1);

    if (sliceAngle > 0.3) { // Рисуем подпись только для больших секторов
      ctx.fillStyle = 'white';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${percentage}%`, labelX, labelY);
    }

    startAngle = endAngle;
  });

  // Легенда
  const legendX = 10;
  let legendY = 10;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  entries.forEach(([category, amount], index) => {
    const cat = getCategoryByKey(category, 'expense');
    const label = `${cat?.icon || '📦'} ${cat?.label || category}: ${formatCurrency(amount)}`;

    ctx.fillStyle = colors[index % colors.length];
    ctx.fillRect(legendX, legendY, 12, 12);

    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
    ctx.fillText(label, legendX + 18, legendY);

    legendY += 20;
  });
}

/**
 * Рендеринг столбчатой диаграммы сравнения доходов и расходов
 * @param {Array} transactions - Отфильтрованные транзакции
 */
function renderComparisonBarChart(transactions) {
  const canvas = document.getElementById('comparison-bar-chart');
  const ctx = canvas.getContext('2d');

  canvas.width = canvas.offsetWidth;
  canvas.height = 300;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const income = calculateTotal('income', transactions);
  const expense = calculateTotal('expense', transactions);
  const max = Math.max(income, expense);

  if (max === 0) {
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Нет данных', canvas.width / 2, canvas.height / 2);
    return;
  }

  const barWidth = 80;
  const gap = 40;
  const chartHeight = canvas.height - 60;
  const startX = (canvas.width - (barWidth * 2 + gap)) / 2;

  // Столбец доходов
  const incomeHeight = (income / max) * chartHeight;
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--success-color');
  ctx.fillRect(startX, canvas.height - 40 - incomeHeight, barWidth, incomeHeight);

  // Столбец расходов
  const expenseHeight = (expense / max) * chartHeight;
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--danger-color');
  ctx.fillRect(startX + barWidth + gap, canvas.height - 40 - expenseHeight, barWidth, expenseHeight);

  // Подписи
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';

  ctx.fillText('Доходы', startX + barWidth / 2, canvas.height - 20);
  ctx.fillText('Расходы', startX + barWidth + gap + barWidth / 2, canvas.height - 20);

  // Значения
  ctx.font = '12px sans-serif';
  ctx.fillText(formatCurrency(income), startX + barWidth / 2, canvas.height - 45 - incomeHeight);
  ctx.fillText(formatCurrency(expense), startX + barWidth + gap + barWidth / 2, canvas.height - 45 - expenseHeight);
}

/**
 * Рендеринг топ-категорий расходов
 * @param {Array} transactions - Отфильтрованные транзакции
 */
function renderTopCategories(transactions) {
  const topCategories = getTopCategories('expense', 5);
  const container = document.getElementById('top-expense-categories');

  if (topCategories.length === 0) {
    container.innerHTML = '<li style="color: var(--text-secondary);">Нет данных</li>';
    return;
  }

  container.innerHTML = topCategories.map((item, index) => {
    const cat = getCategoryByKey(item.category, 'expense');
    return `
      <li style="display: flex; justify-content: space-between; padding: 0.5rem; background: var(--bg-secondary); border-radius: 8px; margin-bottom: 0.5rem;">
        <span>${index + 1}. ${cat?.icon || '📦'} ${cat?.label || item.category}</span>
        <strong>${formatCurrency(item.total)}</strong>
      </li>
    `;
  }).join('');
}
```

### 4.7. Модальные окна

```javascript
/**
 * Открытие модального окна добавления транзакции
 */
function openAddModal() {
  AppState.ui.activeModal = 'add';
  AppState.ui.editingTransactionId = null;

  document.getElementById('modal-title').textContent = 'Добавить транзакцию';
  document.getElementById('transaction-form').reset();
  document.getElementById('transaction-date').value = new Date().toISOString().split('T')[0];

  updateCategorySelects();
  document.getElementById('transaction-modal').classList.remove('hidden');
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
}

/**
 * Закрытие модального окна транзакции
 */
function closeTransactionModal() {
  document.getElementById('transaction-modal').classList.add('hidden');
  AppState.ui.activeModal = null;
  AppState.ui.editingTransactionId = null;
}

/**
 * Подтверждение удаления транзакции
 * @param {string} id - ID транзакции
 */
function confirmDelete(id) {
  AppState.ui.editingTransactionId = id;
  document.getElementById('delete-confirm-modal').classList.remove('hidden');
}

/**
 * Закрытие модального окна подтверждения удаления
 */
function closeDeleteModal() {
  document.getElementById('delete-confirm-modal').classList.add('hidden');
  AppState.ui.editingTransactionId = null;
}

/**
 * Открытие модального окна добавления категории
 */
function openCategoryModal() {
  document.getElementById('category-form').reset();
  document.getElementById('category-modal').classList.remove('hidden');
}

/**
 * Закрытие модального окна категории
 */
function closeCategoryModal() {
  document.getElementById('category-modal').classList.add('hidden');
}
```

### 4.8. Управление категориями

```javascript
/**
 * Добавление пользовательской категории
 * @param {Object} categoryData - Данные категории
 */
function addCustomCategory(categoryData) {
  const key = categoryData.name.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now();

  const category = {
    key: key,
    label: categoryData.name,
    icon: categoryData.icon,
    type: categoryData.type,
    isCustom: true
  };

  AppState.customCategories[categoryData.type].push(category);
  saveToStorage();
  renderCustomCategories();
  updateCategorySelects();
}

/**
 * Удаление пользовательской категории
 * @param {string} key - Ключ категории
 * @param {string} type - Тип категории
 */
function deleteCustomCategory(key, type) {
  // Проверка, используется ли категория в транзакциях
  const isUsed = AppState.transactions.some(t => t.category === key);

  if (isUsed) {
    if (!confirm('Эта категория используется в транзакциях. Удаление может повлиять на отображение. Продолжить?')) {
      return;
    }
  }

  AppState.customCategories[type] = AppState.customCategories[type].filter(c => c.key !== key);
  saveToStorage();
  renderCustomCategories();
  updateCategorySelects();
}
```

### 4.9. Экспорт и импорт данных

```javascript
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
  a.download = `finance_backup_${new Date().toISOString().split('T')[0]}.json`;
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
      t.comment.replace(/,/g, ';') // Замена запятых в комментарии
    ];
  });

  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }); // BOM для корректного отображения кириллицы
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finance_export_${new Date().toISOString().split('T')[0]}.csv`;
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

      saveToStorage();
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
```

### 4.10. Обработчики событий

```javascript
/**
 * Настройка обработчиков событий
 */
function setupEventListeners() {
  // Навигация по вкладкам
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const tab = e.target.dataset.tab;
      switchTab(tab);
    });
  });

  // Переключатель периода
  document.querySelectorAll('[data-period]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const period = e.target.dataset.period;
      setPeriod(period);
    });
  });

  // Произвольный диапазон дат
  document.getElementById('date-start').addEventListener('change', (e) => {
    AppState.filters.customDateRange.start = e.target.value;
    renderDashboard();
  });

  document.getElementById('date-end').addEventListener('change', (e) => {
    AppState.filters.customDateRange.end = e.target.value;
    renderDashboard();
  });

  // Кнопка добавления транзакции
  document.getElementById('add-transaction-btn').addEventListener('click', openAddModal);

  // Форма транзакции
  document.getElementById('transaction-form').addEventListener('submit', handleTransactionSubmit);
  document.getElementById('cancel-modal-btn').addEventListener('click', closeTransactionModal);

  // Изменение типа транзакции
  document.getElementById('transaction-type').addEventListener('change', updateCategorySelects);

  // Подтверждение удаления
  document.getElementById('confirm-delete-btn').addEventListener('click', () => {
    if (AppState.ui.editingTransactionId) {
      deleteTransaction(AppState.ui.editingTransactionId);
      closeDeleteModal();
    }
  });
  document.getElementById('cancel-delete-btn').addEventListener('click', closeDeleteModal);

  // Фильтры
  document.getElementById('filter-type').addEventListener('change', (e) => {
    AppState.filters.type = e.target.value;
    renderTransactions();
  });

  document.getElementById('filter-category').addEventListener('change', (e) => {
    AppState.filters.category = e.target.value;
    renderTransactions();
  });

  document.getElementById('filter-search').addEventListener('input', (e) => {
    AppState.filters.searchQuery = e.target.value;
    renderTransactions();
  });

  // Настройки
  document.getElementById('theme-selector').addEventListener('change', (e) => {
    setTheme(e.target.value);
  });

  document.getElementById('add-category-btn').addEventListener('click', openCategoryModal);
  document.getElementById('category-form').addEventListener('submit', handleCategorySubmit);
  document.getElementById('cancel-category-btn').addEventListener('click', closeCategoryModal);

  // Экспорт / Импорт
  document.getElementById('export-json-btn').addEventListener('click', exportToJSON);
  document.getElementById('export-csv-btn').addEventListener('click', exportToCSV);
  document.getElementById('import-json-input').addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      importFromJSON(e.target.files[0]);
      e.target.value = ''; // Сброс input
    }
  });

  // Закрытие модальных окон по клику на фон
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  });
}

/**
 * Переключение вкладок
 * @param {string} tab - Имя вкладки
 */
function switchTab(tab) {
  AppState.ui.activeTab = tab;

  // Обновление кнопок навигации
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  // Показ соответствующего контента
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.add('hidden');
  });
  document.getElementById(`${tab}-tab`).classList.remove('hidden');

  // Обновление данных при переключении
  if (tab === 'dashboard') {
    renderDashboard();
  } else if (tab === 'transactions') {
    renderTransactions();
  } else if (tab === 'settings') {
    renderCustomCategories();
  }
}

/**
 * Установка периода фильтрации
 * @param {string} period - Период
 */
function setPeriod(period) {
  AppState.filters.period = period;

  // Обновление кнопок
  document.querySelectorAll('[data-period]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.period === period);
  });

  // Показ/скрытие полей произвольного диапазона
  const customRange = document.getElementById('custom-date-range');
  if (period === 'custom') {
    customRange.classList.remove('hidden');
  } else {
    customRange.classList.add('hidden');
  }

  renderDashboard();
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

  // Валидация
  if (!formData.amount || parseFloat(formData.amount) <= 0) {
    alert('Введите корректную сумму');
    return;
  }

  if (!formData.date) {
    alert('Выберите дату');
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

  if (!formData.name || !formData.icon) {
    alert('Заполните все поля');
    return;
  }

  addCustomCategory(formData);
  closeCategoryModal();
}
```

### 4.11. Утилиты форматирования

```javascript
/**
 * Форматирование валюты
 * @param {number} amount - Сумма
 * @returns {string} Отформатированная строка
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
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
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
}
```

### 4.12. Инициализация при загрузке страницы

```javascript
// Запуск приложения при загрузке DOM
document.addEventListener('DOMContentLoaded', initApp);

// Обработка изменения системной темы
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (AppState.settings.theme === 'auto') {
    applyTheme();
  }
});
```

## 5. Обработка ошибок и валидация

### 5.1. Валидация форм

```javascript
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
```

### 5.2. Обработка ошибок localStorage

```javascript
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
```

## 6. Производительность и оптимизация

### 6.1. Ленивый рендеринг
- Рендеринг списка транзакций только при активации вкладки
- Обновление графиков только при изменении данных

### 6.2. Debounce для поиска
```javascript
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

// Применение к поиску
const debouncedSearch = debounce((query) => {
  AppState.filters.searchQuery = query;
  renderTransactions();
}, 300);
```

## 7. Доступность (Accessibility)

### 7.1. ARIA-атрибуты
```html
<!-- Модальные окна -->
<div id="transaction-modal" class="modal hidden" role="dialog" aria-labelledby="modal-title" aria-modal="true">

<!-- Кнопки действий -->
<button onclick="..." aria-label="Редактировать транзакцию">✏️</button>
<button onclick="..." aria-label="Удалить транзакцию">🗑️</button>

<!-- Формы -->
<label for="transaction-amount">Сумма (₽)</label>
<input type="number" id="transaction-amount" aria-required="true">
```

### 7.2. Управление с клавиатуры
- Все интерактивные элементы доступны через Tab
- Закрытие модальных окон по Escape
- Фокус на первом поле формы при открытии модального окна

## 8. Тестирование

### 8.1. Ручное тестирование
1. Добавление/редактирование/удаление транзакций
2. Фильтрация и поиск
3. Переключение тем
4. Экспорт/импорт данных
5. Адаптивность на разных экранах
6. Работа без интернета (offline)

### 8.2. Проверка данных
- Корректность расчётов баланса
- Сохранение данных после перезагрузки
- Валидация форм
- Обработка ошибок

---

**Конец спецификации**

Дата: 14 декабря 2026 г.
Версия: 1.0