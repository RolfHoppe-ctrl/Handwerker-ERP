const apiBase = `${window.location.origin}/api`;
const catalogAddress = "27339 Riede - Felde";

const state = {
  requests: [],
  projects: [],
  offers: [],
  orders: [],
  tours: [],
  timesheets: [],
  materialOrders: [],
  deliveries: [],
  invoices: [],
  products: [],
  catalogProducts: [],
  catalogSources: [],
  suppliers: [],
  customers: [],
  reminders: [],
  catalogCategories: [],
  projectLineItems: [],
  offerLineItems: []
};

window.openView = openView;
window.showForm = showForm;
window.switchTab = switchTab;
window.addOfferItem = addOfferItem;
window.removeOfferItem = removeOfferItem;
window.updateOfferItemField = updateOfferItemField;
window.addProductToOffer = addProductToOffer;
window.addProjectItem = addProjectItem;
window.removeProjectItem = removeProjectItem;
window.updateProjectItemField = updateProjectItemField;
window.addProductToProject = addProductToProject;
window.loadCustomerHistory = loadCustomerHistory;
window.loadSupplierHistory = loadSupplierHistory;
window.openFeedback = openFeedback;
window.closeFeedback = closeFeedback;
window.submitFeedback = submitFeedback;

function ensurePath(path) {
  if (path.startsWith('http')) return path;
  return `${apiBase}${path}`;
}

async function fetchJson(path, options = {}) {
  const response = await fetch(ensurePath(path), options);
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Fehler ${response.status}: ${message}`);
  }
  return response.json();
}

function openFeedback() {
  const overlay = document.getElementById('feedbackOverlay');
  const pageInput = document.getElementById('feedbackPage');
  const activeNav = document.querySelector('.nav-link.active');
  const activePage = activeNav ? activeNav.textContent.trim() : 'Portal';

  if (pageInput) pageInput.value = activePage;
  if (overlay) overlay.style.display = 'flex';
}

function closeFeedback() {
  const overlay = document.getElementById('feedbackOverlay');
  if (overlay) overlay.style.display = 'none';
}

async function submitFeedback(event) {
  event.preventDefault();

  const pageInput = document.getElementById('feedbackPage');
  const subjectInput = document.getElementById('feedbackSubject');
  const messageInput = document.getElementById('feedbackMessage');

  const payload = {
    page: pageInput?.value || 'Portal',
    subject: subjectInput?.value || 'Feedback',
    message: messageInput?.value || ''
  };

  if (!payload.message.trim()) {
    alert('Bitte gib eine Nachricht für dein Feedback ein.');
    return;
  }

  try {
    await fetchJson('/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    alert('Vielen Dank für dein Feedback!');
    closeFeedback();

    if (subjectInput) subjectInput.value = '';
    if (messageInput) messageInput.value = '';
  } catch (error) {
    console.error('Feedback senden fehlgeschlagen', error);
    alert('Feedback konnte nicht gesendet werden. Bitte versuche es später erneut.');
  }
}

function setupNavigation() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      openView(link.dataset.view);
    });
  });
}

function openView(viewName) {
  document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
  document.getElementById(viewName)?.classList.add('active');
  document.querySelector(`[data-view="${viewName}"]`)?.classList.add('active');

  const loaders = {
    dashboard: loadDashboardData,
    requests: loadRequests,
    projects: loadProjects,
    offers: loadOffers,
    orders: loadOrders,
    customers: loadCustomers,
    suppliers: loadSuppliers,
    execution: loadExecution,
    material: loadMaterial,
    invoices: loadInvoices,
    accounting: loadAccounting,
    catalog: loadCatalogProducts
  };

  loaders[viewName]?.();
}

function showForm(formId) {
  document.querySelectorAll('.form-container').forEach(container => container.style.display = 'none');
  const form = document.getElementById(formId);
  if (form) form.style.display = 'block';
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(tabId)?.classList.add('active');
  document.querySelector(`[onclick="switchTab('${tabId}')"]`)?.classList.add('active');
}

function formatCurrency(value) {
  return `€${Number(value || 0).toFixed(2)}`;
}

async function loadDashboardData() {
  await Promise.all([
    loadRequests(),
    loadProjects(),
    loadOffers(),
    loadOrders(),
    loadInvoices(),
    loadTours(),
    loadCustomers(),
    loadSuppliers()
  ]);
  updateDashboardMetrics();
}

function updateDashboardMetrics() {
  const openRequestCount = state.requests.filter(r => r.status !== 'Abgeschlossen').length;
  const activeProjectCount = state.projects.filter(p => p.status === 'Aktiv').length;
  const openInvoices = state.invoices.filter(i => i.status === 'Offen');
  const todayTours = state.tours.filter(t => t.date === new Date().toISOString().split('T')[0]).length;

  document.getElementById('openRequests').textContent = String(openRequestCount);
  document.getElementById('count-hero-open-requests').textContent = String(openRequestCount);
  document.getElementById('activeProjects').textContent = String(activeProjectCount);
  document.getElementById('count-hero-active-projects').textContent = String(activeProjectCount);
  document.getElementById('count-customers').textContent = String(state.customers.length);
  document.getElementById('count-suppliers').textContent = String(state.suppliers.length);
  document.getElementById('todayTours').textContent = String(todayTours);
  document.getElementById('openDemands').textContent = formatCurrency(openInvoices.reduce((sum, inv) => sum + (inv.amount || 0), 0));
  document.getElementById('count-requests').textContent = String(state.requests.length);
  document.getElementById('count-projects').textContent = String(state.projects.length);
  document.getElementById('count-offers').textContent = String(state.offers.length);
  document.getElementById('count-orders').textContent = String(state.orders.length);
  document.getElementById('count-execution').textContent = String(state.tours.length + state.timesheets.length);
  document.getElementById('count-invoices').textContent = String(state.invoices.length);

  document.getElementById('tile-requests-count').textContent = String(state.requests.length);
  document.getElementById('tile-projects-count').textContent = String(state.projects.length);
  document.getElementById('tile-offers-count').textContent = String(state.offers.length);
  document.getElementById('tile-orders-count').textContent = String(state.orders.length);
  document.getElementById('tile-customers-count').textContent = String(state.customers.length);
  document.getElementById('tile-suppliers-count').textContent = String(state.suppliers.length);
  document.getElementById('tile-execution-count').textContent = String(state.tours.length + state.timesheets.length);
  document.getElementById('tile-invoices-count').textContent = String(state.invoices.length);
  document.getElementById('tile-catalog-count').textContent = String(state.products.length + state.catalogProducts.length);
}

async function loadCustomers() {
  state.customers = await fetchJson('/customers');
  renderCustomerList();
  updateCustomerSelects();
}

function renderCustomerList() {
  const container = document.getElementById('customersList');
  if (!container) return;
  const query = (document.getElementById('customerSearch')?.value || '').toLowerCase();
  const customers = state.customers.filter(customer => {
    if (!query) return true;
    return [customer.name, customer.address, customer.email, customer.phone].some(field => String(field || '').toLowerCase().includes(query));
  });
  if (!customers.length) {
    container.innerHTML = '<p class="empty-state">Keine Kunden gefunden. Nutze die Suche oder füge einen neuen Kunden hinzu.</p>';
    return;
  }
  container.innerHTML = customers.map(customer => `
    <div class="list-item">
      <h4>${customer.name}</h4>
      <p>${customer.address || 'Keine Adresse'}</p>
      <p>${customer.email || 'Keine E-Mail'} · ${customer.phone || 'Keine Telefonnummer'}</p>
      <div class="card-actions">
        <button class="btn btn-secondary" onclick="openCustomerForm(${customer.id})">Bearbeiten</button>
        <button class="btn btn-secondary" onclick="loadCustomerHistory(${customer.id})">Historie</button>
      </div>
    </div>
  `).join('');
}

async function loadCustomerHistory(id) {
  const history = await fetchJson(`/customers/${id}/history`);
  const customer = state.customers.find(item => item.id === Number(id));
  const container = document.getElementById('customerHistory');
  if (!container) return;
  container.innerHTML = `
    <div class="card history-card">
      <h3>Historie von ${customer ? customer.name : 'Kunde #' + id}</h3>
      <p><strong>Anfragen:</strong> ${history.requests.length}</p>
      <p><strong>Projekte:</strong> ${history.projects.length}</p>
      <p><strong>Angebote:</strong> ${history.offers.length}</p>
      <p><strong>Aufträge:</strong> ${history.orders.length}</p>
      <p><strong>Rechnungen:</strong> ${history.invoices.length}</p>
    </div>
    <div class="history-grid">
      <div class="history-panel">
        <h4>Letzte Aktivitäten</h4>
        <ul>
          ${history.requests.slice(0, 3).map(item => `<li>Anfrage: ${item.description || 'Keine Beschreibung'} (${item.status || 'Offen'})</li>`).join('')}
          ${history.projects.slice(0, 3).map(item => `<li>Projekt: ${item.projectName || 'Unbenannt'} (${item.status || 'Aktiv'})</li>`).join('')}
          ${history.offers.slice(0, 3).map(item => `<li>Angebot #${item.id}: ${item.status || 'Offen'} – ${formatCurrency(item.total || 0)}</li>`).join('')}
          ${history.orders.slice(0, 3).map(item => `<li>Auftrag #${item.id}: ${item.status || 'Offen'} – ${formatCurrency(item.total || 0)}</li>`).join('')}
        </ul>
      </div>
      <div class="history-panel">
        <h4>Offene Rechnungen</h4>
        <ul>
          ${history.invoices.filter(inv => inv.status === 'Offen').slice(0, 5).map(inv => `<li>Rechnung #${inv.id}: ${formatCurrency(inv.amount)} am ${inv.dueDate || 'kein Datum'}</li>`).join('') || '<li>Keine offenen Rechnungen</li>'}
        </ul>
      </div>
    </div>
  `;
}

function resetCustomerForm() {
  const form = document.getElementById('customerForm');
  if (!form) return;
  form.querySelector('input[name="customerId"]').value = '';
  form.querySelector('input[name="name"]').value = '';
  form.querySelector('input[name="address"]').value = '';
  form.querySelector('input[name="email"]').value = '';
  form.querySelector('input[name="phone"]').value = '';
  form.querySelector('textarea[name="notes"]').value = '';
  document.getElementById('customerFormTitle').textContent = 'Kunde anlegen';
}

function openCustomerForm(customerId = null) {
  resetCustomerForm();
  if (customerId) {
    const customer = state.customers.find(item => item.id === Number(customerId));
    if (customer) {
      const form = document.getElementById('customerForm');
      form.querySelector('input[name="customerId"]').value = customer.id;
      form.querySelector('input[name="name"]').value = customer.name || '';
      form.querySelector('input[name="address"]').value = customer.address || '';
      form.querySelector('input[name="email"]').value = customer.email || '';
      form.querySelector('input[name="phone"]').value = customer.phone || '';
      form.querySelector('textarea[name="notes"]').value = customer.notes || '';
      document.getElementById('customerFormTitle').textContent = 'Kunde bearbeiten';
    }
  }
  showForm('customerForm');
}

function cancelCustomerEdit() {
  resetCustomerForm();
  showForm('');
}

async function saveCustomer(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const id = formData.get('customerId');
  const payload = {
    name: formData.get('name'),
    address: formData.get('address'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    notes: formData.get('notes')
  };
  const method = id ? 'PUT' : 'POST';
  const path = id ? `/customers/${id}` : '/customers';
  await fetchJson(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  resetCustomerForm();
  showForm('');
  await loadCustomers();
}

async function loadSuppliers() {
  state.suppliers = await fetchJson('/suppliers');
  renderSupplierList();
  updateSupplierSelects();
}

async function loadProducts() {
  state.products = await fetchJson('/products');
  updateProductSelects();
}

function renderSupplierList() {
  const container = document.getElementById('suppliersList');
  if (!container) return;
  const query = (document.getElementById('supplierSearch')?.value || '').toLowerCase();
  const suppliers = state.suppliers.filter(supplier => {
    if (!query) return true;
    return [supplier.name, supplier.address, supplier.email, supplier.phone, supplier.website].some(field => String(field || '').toLowerCase().includes(query));
  });
  if (!suppliers.length) {
    container.innerHTML = '<p class="empty-state">Keine Lieferanten gefunden. Nutze die Suche oder füge einen neuen Lieferanten hinzu.</p>';
    return;
  }
  container.innerHTML = suppliers.map(supplier => `
    <div class="list-item">
      <h4>${supplier.name}</h4>
      <p>${supplier.address || 'Keine Adresse'}</p>
      <p>${supplier.email || 'Keine E-Mail'} · ${supplier.phone || 'Keine Telefonnummer'}</p>
      <div class="card-actions">
        <button class="btn btn-secondary" onclick="openSupplierForm(${supplier.id})">Bearbeiten</button>
        <button class="btn btn-secondary" onclick="loadSupplierHistory(${supplier.id})">Historie</button>
      </div>
    </div>
  `).join('');
}

async function loadSupplierHistory(id) {
  const history = await fetchJson(`/suppliers/${id}/history`);
  const container = document.getElementById('supplierHistory');
  if (!container) return;
  container.innerHTML = `
    <div class="card history-card">
      <h3>Historie von Lieferant #${id}</h3>
      <p><strong>Materialbestellungen:</strong> ${history.materialOrders.length}</p>
      <p><strong>Lieferungen:</strong> ${history.deliveries.length}</p>
    </div>
    <div class="history-grid">
      <div class="history-panel">
        <h4>Letzte Bestellungen</h4>
        <ul>
          ${history.materialOrders.slice(0, 4).map(item => `<li>Bestellung #${item.id}: ${formatCurrency(item.totalPrice)} am ${item.deliveryDate || 'kein Datum'}</li>`).join('') || '<li>Keine Bestellungen</li>'}
        </ul>
      </div>
      <div class="history-panel">
        <h4>Letzte Lieferungen</h4>
        <ul>
          ${history.deliveries.slice(0, 4).map(item => `<li>Lieferung #${item.id}: ${item.quantity || 0} ${item.location || ''}</li>`).join('') || '<li>Keine Lieferungen</li>'}
        </ul>
      </div>
    </div>
  `;
}

function resetSupplierForm() {
  const form = document.getElementById('supplierForm');
  if (!form) return;
  form.querySelector('input[name="supplierId"]').value = '';
  form.querySelector('input[name="name"]').value = '';
  form.querySelector('input[name="address"]').value = '';
  form.querySelector('input[name="email"]').value = '';
  form.querySelector('input[name="phone"]').value = '';
  form.querySelector('input[name="website"]').value = '';
  form.querySelector('textarea[name="notes"]').value = '';
  document.getElementById('supplierFormTitle').textContent = 'Lieferant anlegen';
}

function openSupplierForm(supplierId = null) {
  resetSupplierForm();
  if (supplierId) {
    const supplier = state.suppliers.find(item => item.id === Number(supplierId));
    if (supplier) {
      const form = document.getElementById('supplierForm');
      form.querySelector('input[name="supplierId"]').value = supplier.id;
      form.querySelector('input[name="name"]').value = supplier.name || '';
      form.querySelector('input[name="address"]').value = supplier.address || '';
      form.querySelector('input[name="email"]').value = supplier.email || '';
      form.querySelector('input[name="phone"]').value = supplier.phone || '';
      form.querySelector('input[name="website"]').value = supplier.website || '';
      form.querySelector('textarea[name="notes"]').value = supplier.notes || '';
      document.getElementById('supplierFormTitle').textContent = 'Lieferant bearbeiten';
    }
  }
  showForm('supplierForm');
}

function cancelSupplierEdit() {
  resetSupplierForm();
  showForm('');
}

async function saveSupplier(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const id = formData.get('supplierId');
  const payload = {
    name: formData.get('name'),
    address: formData.get('address'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    website: formData.get('website'),
    notes: formData.get('notes')
  };
  const method = id ? 'PUT' : 'POST';
  const path = id ? `/suppliers/${id}` : '/suppliers';
  await fetchJson(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  resetSupplierForm();
  showForm('');
  await loadSuppliers();
}

async function loadRequests() {
  state.requests = await fetchJson('/requests');
  renderRequests();
  updateRequestSelects();
}

function renderRequests() {
  const container = document.getElementById('requestsList');
  if (!container) return;
  container.innerHTML = state.requests.map(req => `
    <div class="list-item">
      <h4>${req.customerName || 'Unbekannter Kunde'}</h4>
      <p>${req.description || ''}</p>
      <p><strong>Budget:</strong> ${formatCurrency(req.budget)}</p>
      <span class="badge pending">${req.status || 'Offen'}</span>
    </div>
  `).join('');
}

async function createRequest(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  await fetchJson('/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: formData.get('customerName'),
      description: formData.get('description'),
      budget: Number(formData.get('budget')) || 0,
      status: 'Offen'
    })
  });
  event.target.reset();
  showForm('');
  await loadRequests();
}

async function loadProjects() {
  state.projects = await fetchJson('/projects');
  renderProjects();
  updateProjectSelects();
  updateOfferFormSelects();
  updateOrderSelects();
}

function renderProjects() {
  const container = document.getElementById('projectsList');
  if (!container) return;
  container.innerHTML = state.projects.map(proj => `
    <div class="list-item">
      <h4>${proj.projectName || 'Unbenanntes Projekt'}</h4>
      <p>${proj.description || ''}</p>
      <p><strong>Dauer:</strong> ${proj.durationDays || proj.duration || 0} Tage</p>
      <p><strong>Materialkosten:</strong> ${formatCurrency(proj.estimateTotal || 0)}</p>
      <span class="badge active">${proj.status || 'Aktiv'}</span>
    </div>
  `).join('');
}

async function createProject(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  await fetchJson('/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      projectName: formData.get('projectName'),
      requestId: Number(formData.get('requestId')) || null,
      customerId: null,
      description: formData.get('description'),
      durationDays: Number(formData.get('duration')) || 0,
      status: 'Aktiv',
      estimateTotal: state.projectLineItems.reduce((total, item) => total + item.quantity * item.price, 0),
      lineItems: state.projectLineItems
    })
  });
  event.target.reset();
  state.projectLineItems = [];
  renderProjectLineItems();
  showForm('');
  await loadProjects();
}

function addProjectItem(productId = null) {
  const product = state.products.find(p => p.id === productId) || {};
  state.projectLineItems.push({
    productId: product.id || null,
    name: product.name || '',
    quantity: 1,
    price: product.price || 0,
    unit: product.unit || 'Stück'
  });
  renderProjectLineItems();
}

function addProductToProject(productId) {
  addProjectItem(Number(productId));
  showForm('projectForm');
}

function removeProjectItem(index) {
  state.projectLineItems.splice(index, 1);
  renderProjectLineItems();
}

function updateProjectItemField(index, field, value) {
  const item = state.projectLineItems[index];
  if (!item) return;
  if (field === 'productId') {
    const product = state.products.find(p => p.id === Number(value));
    item.productId = product?.id || null;
    item.name = product?.name || item.name;
    item.price = product?.price || item.price;
    item.unit = product?.unit || item.unit;
  } else if (field === 'quantity') {
    item.quantity = Number(value) || 0;
  } else if (field === 'price') {
    item.price = Number(value) || 0;
  }
  renderProjectLineItems();
}

function renderProjectLineItems() {
  const container = document.getElementById('projectLineItems');
  if (!container) return;
  container.innerHTML = state.projectLineItems.map((item, index) => `
    <div class="line-item">
      <select onchange="updateProjectItemField(${index}, 'productId', this.value)">
        <option value="">Produkt wählen</option>
        ${state.products.map(product => `<option value="${product.id}" ${product.id === item.productId ? 'selected' : ''}>${product.name}</option>`).join('')}
      </select>
      <input type="number" min="1" value="${item.quantity}" onchange="updateProjectItemField(${index}, 'quantity', this.value)" />
      <input type="number" step="0.01" value="${item.price}" onchange="updateProjectItemField(${index}, 'price', this.value)" />
      <button type="button" class="btn btn-secondary" onclick="removeProjectItem(${index})">Entfernen</button>
    </div>
  `).join('');
  document.getElementById('projectEstimateTotal').textContent = formatCurrency(state.projectLineItems.reduce((total, item) => total + item.quantity * item.price, 0));
}

async function loadOffers() {
  state.offers = await fetchJson('/offers');
  renderOffers();
  updateOfferFormSelects();
}

function renderOffers() {
  const container = document.getElementById('offersList');
  if (!container) return;
  container.innerHTML = state.offers.map(offer => `
    <div class="list-item">
      <h4>Angebot #${offer.id}</h4>
      <p><strong>Gesamtsumme:</strong> ${formatCurrency(offer.total)}</p>
      <p>Status: ${offer.status}</p>
      <button class="btn btn-secondary" onclick="window.open('${window.location.origin}/api/pdf/offer/${offer.id}', '_blank')">PDF</button>
    </div>
  `).join('');
}

async function createOffer(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  await fetchJson('/offers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      projectId: Number(formData.get('projectId')) || null,
      customerId: Number(formData.get('customerId')) || null,
      status: formData.get('status'),
      total: state.offerLineItems.reduce((sum, item) => sum + item.quantity * item.price, 0),
      lineItems: state.offerLineItems
    })
  });
  event.target.reset();
  state.offerLineItems = [];
  renderOfferLineItems();
  showForm('');
  await loadOffers();
}

function addOfferItem(productId = null) {
  const product = state.products.find(p => p.id === productId) || {};
  state.offerLineItems.push({
    productId: product.id || null,
    name: product.name || '',
    quantity: 1,
    price: product.price || 0,
    unit: product.unit || 'Stück'
  });
  renderOfferLineItems();
}

function addProductToOffer(productId) {
  addOfferItem(Number(productId));
  showForm('offerForm');
}

function removeOfferItem(index) {
  state.offerLineItems.splice(index, 1);
  renderOfferLineItems();
}

function updateOfferItemField(index, field, value) {
  const item = state.offerLineItems[index];
  if (!item) return;
  if (field === 'productId') {
    const product = state.products.find(p => p.id === Number(value));
    item.productId = product?.id || null;
    item.name = product?.name || item.name;
    item.price = product?.price || item.price;
    item.unit = product?.unit || item.unit;
  } else if (field === 'quantity') {
    item.quantity = Number(value) || 0;
  } else if (field === 'price') {
    item.price = Number(value) || 0;
  }
  renderOfferLineItems();
}

function renderOfferLineItems() {
  const container = document.getElementById('offerLineItems');
  if (!container) return;
  container.innerHTML = state.offerLineItems.map((item, index) => `
    <div class="line-item">
      <select onchange="updateOfferItemField(${index}, 'productId', this.value)">
        <option value="">Produkt wählen</option>
        ${state.products.map(product => `<option value="${product.id}" ${product.id === item.productId ? 'selected' : ''}>${product.name}</option>`).join('')}
      </select>
      <input type="number" min="1" value="${item.quantity}" onchange="updateOfferItemField(${index}, 'quantity', this.value)" />
      <input type="number" step="0.01" value="${item.price}" onchange="updateOfferItemField(${index}, 'price', this.value)" />
      <button type="button" class="btn btn-secondary" onclick="removeOfferItem(${index})">Entfernen</button>
    </div>
  `).join('');
  document.getElementById('offerTotal').textContent = formatCurrency(state.offerLineItems.reduce((sum, item) => sum + item.quantity * item.price, 0));
}

async function loadOrders() {
  state.orders = await fetchJson('/orders');
  renderOrders();
  updateOrderSelects();
}

function renderOrders() {
  const container = document.getElementById('ordersList');
  if (!container) return;
  container.innerHTML = state.orders.map(ord => `
    <div class="list-item">
      <h4>Auftrag #${ord.id}</h4>
      <p>Gesamtsumme: ${formatCurrency(ord.total)}</p>
      <p>Status: ${ord.status}</p>
      <p>Projekt: ${ord.projectId || '-'}</p>
    </div>
  `).join('');
}

async function createOrder(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  await fetchJson('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      projectId: Number(formData.get('projectId')) || null,
      offerId: null,
      customerId: null,
      status: formData.get('status'),
      total: Number(formData.get('offerAmount')) || 0,
      lineItems: []
    })
  });
  event.target.reset();
  showForm('');
  await loadOrders();
}

async function loadExecution() {
  await Promise.all([loadTours(), loadTimesheets()]);
}

async function loadTours() {
  state.tours = await fetchJson('/tours');
  const container = document.getElementById('toursList');
  if (!container) return;
  container.innerHTML = state.tours.map(tour => `
    <div class="list-item">
      <h4>Tour #${tour.id}</h4>
      <p>Datum: ${tour.date}</p>
      <p>Fahrtkosten: ${formatCurrency(tour.travelCost)}</p>
      <p>${tour.routeSummary || 'Route nicht verfügbar'}</p>
    </div>
  `).join('');
}

async function loadTimesheets() {
  state.timesheets = await fetchJson('/timesheets');
  const container = document.getElementById('timesheetList');
  if (!container) return;
  container.innerHTML = state.timesheets.map(sheet => `
    <div class="list-item">
      <h4>Stundenzettel #${sheet.id}</h4>
      <p>${sheet.employee} – ${sheet.date}</p>
      <p>Arbeitszeit: ${sheet.workHours} h, Fahrtzeit: ${sheet.travelHours} h</p>
      <p>Gesamtkosten: ${formatCurrency(sheet.totalCost)}</p>
    </div>
  `).join('');
}

async function createTour(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const addresses = formData.get('addresses')?.toString().split('\n').map(line => {
    const parts = line.split('|').map(part => part.trim());
    return { customer: parts[0] || 'Kunde', address: parts[1] || parts[0] || '', durationMinutes: 30 };
  }).filter(item => item.address);
  await fetchJson('/tours', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId: Number(formData.get('orderId')) || null,
      employee: formData.get('employee'),
      date: formData.get('date'),
      startTime: formData.get('startTime'),
      endTime: formData.get('endTime'),
      addresses,
      travelHours: Number(formData.get('travelHours')) || 0
    })
  });
  event.target.reset();
  showForm('');
  await loadTours();
}

async function createTimesheet(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  await fetchJson('/timesheets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId: Number(formData.get('orderId')) || null,
      employee: formData.get('employee'),
      date: formData.get('date'),
      workHours: Number(formData.get('workHours')) || 0,
      travelHours: Number(formData.get('travelHours')) || 0,
      materialCost: Number(formData.get('materialCost')) || 0,
      description: formData.get('description')
    })
  });
  event.target.reset();
  showForm('');
  await loadTimesheets();
}

async function loadMaterial() {
  await Promise.all([loadMaterialOrders(), loadDeliveries()]);
}

async function loadMaterialOrders() {
  state.materialOrders = await fetchJson('/material-orders');
  const container = document.getElementById('materialOrdersList');
  if (!container) return;
  container.innerHTML = state.materialOrders.map(order => `
    <div class="list-item">
      <h4>Materialbestellung #${order.id}</h4>
      <p>Produkt: ${order.productId}</p>
      <p>Menge: ${order.quantity}</p>
      <p>Gesamt: ${formatCurrency(order.totalPrice)}</p>
    </div>
  `).join('');
  updateMaterialOrderSelects();
}

async function loadDeliveries() {
  state.deliveries = await fetchJson('/deliveries');
  const container = document.getElementById('deliveriesList');
  if (!container) return;
  container.innerHTML = state.deliveries.map(delivery => `
    <div class="list-item">
      <h4>Lieferung #${delivery.id}</h4>
      <p>Bestellung: ${delivery.materialOrderId}</p>
      <p>Standort: ${delivery.location}</p>
      <p>${delivery.receivedDate}</p>
      <button class="btn btn-secondary" onclick="window.open('${window.location.origin}/api/pdf/delivery/${delivery.id}', '_blank')">PDF</button>
    </div>
  `).join('');
}

async function createMaterialOrder(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const productId = Number(formData.get('productId')) || null;
  const product = state.products.find(p => p.id === productId);
  await fetchJson('/material-orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId,
      quantity: Number(formData.get('quantity')) || 0,
      supplierId: Number(formData.get('supplierId')) || null,
      unitPrice: product?.price || 0,
      deliveryDate: formData.get('deliveryDate'),
      status: 'Bestellt'
    })
  });
  event.target.reset();
  showForm('');
  await loadMaterialOrders();
}

async function createDelivery(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const materialOrderId = Number(formData.get('orderingId')) || null;
  const materialOrder = state.materialOrders.find(order => order.id === materialOrderId);
  await fetchJson('/deliveries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      materialOrderId,
      supplierId: materialOrder?.supplierId || null,
      quantity: Number(formData.get('quantity')) || 0,
      location: formData.get('location'),
      receivedDate: formData.get('receivedDate')
    })
  });
  event.target.reset();
  showForm('');
  await loadDeliveries();
}

async function loadInvoices() {
  state.invoices = await fetchJson('/invoices');
  renderInvoiceList();
}

function renderInvoiceList() {
  const container = document.getElementById('invoicesList');
  if (!container) return;
  container.innerHTML = state.invoices.map(inv => `
    <div class="list-item">
      <h4>Rechnung ${inv.invoiceNumber || inv.id}</h4>
      <p>Betrag: ${formatCurrency(inv.amount)}</p>
      <p>Status: ${inv.status}</p>
      <button class="btn btn-secondary" onclick="window.open('${window.location.origin}/api/pdf/invoice/${inv.id}', '_blank')">PDF</button>
    </div>
  `).join('');
}

async function createInvoice(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const orderId = Number(formData.get('orderId')) || null;
  const order = state.orders.find(ord => ord.id === orderId);
  await fetchJson('/invoices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId,
      customerId: order?.customerId || null,
      invoiceNumber: formData.get('invoiceNumber'),
      date: formData.get('date'),
      paymentTerm: Number(formData.get('paymentTerm')) || 14,
      amount: order?.total || 0,
      status: 'Offen'
    })
  });
  event.target.reset();
  showForm('');
  await loadInvoices();
}

async function loadAccounting() {
  await loadInvoices();
  state.reminders = await fetchJson('/reminders');
  const totalRevenue = state.invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0);
  const totalOpen = state.invoices.filter(inv => inv.status === 'Offen').reduce((sum, inv) => sum + (inv.amount || 0), 0);
  const totalPaid = state.invoices.filter(inv => inv.status === 'Bezahlt').reduce((sum, inv) => sum + (inv.amount || 0), 0);
  document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
  document.getElementById('totalDemands').textContent = formatCurrency(totalOpen);
  document.getElementById('totalPaid').textContent = formatCurrency(totalPaid);
  renderDemands();
}

function renderDemands() {
  const container = document.getElementById('demandsTable');
  if (!container) return;
  const unpaid = state.invoices.filter(i => i.status !== 'Bezahlt');
  if (!unpaid.length) {
    container.innerHTML = '<p>Alle Rechnungen bezahlt!</p>';
    return;
  }
  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Rechnungsnummer</th>
          <th>Datum</th>
          <th>Summe</th>
          <th>Zahlungsziel</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${unpaid.map(inv => `
          <tr>
            <td>${inv.invoiceNumber}</td>
            <td>${inv.date}</td>
            <td>${formatCurrency(inv.amount)}</td>
            <td>${inv.paymentTerm || 0} Tage</td>
            <td><span class="badge unpaid">Offen</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function loadCatalogProducts(refresh = true) {
  const address = document.getElementById('catalogAddress')?.value || catalogAddress;
  const search = document.getElementById('catalogSearch')?.value || '';
  const supplier = document.getElementById('catalogSupplierFilter')?.value || '';
  const source = document.getElementById('catalogSourceFilter')?.value || '';
  const category = document.getElementById('catalogCategoryFilter')?.value || '';
  const minPrice = document.getElementById('catalogMinPriceFilter')?.value || '';
  const maxPrice = document.getElementById('catalogMaxPriceFilter')?.value || '';
  const availability = document.getElementById('catalogAvailabilityFilter')?.value || '';

  if (refresh) {
    await fetchJson('/catalog/refresh', { method: 'POST' });
    await loadProducts();
  }

  const params = new URLSearchParams();
  params.set('address', address);
  if (search) params.set('q', search);
  if (supplier) params.set('supplier', supplier);
  if (category) params.set('category', category);
  if (minPrice) params.set('minPrice', minPrice);
  if (maxPrice) params.set('maxPrice', maxPrice);
  if (availability) params.set('availability', availability);

  const path = source ? `/catalog/source/${encodeURIComponent(source)}?${params.toString()}` : `/catalog?${params.toString()}`;
  state.catalogProducts = await fetchJson(path);
  document.getElementById('catalogAddressLabel').textContent = address;
  updateCatalogCategories();
  renderCatalog();
  updateProductSelects();
}

function updateCatalogCategories() {
  const categories = Array.from(new Set(state.catalogProducts.map(product => product.category).filter(Boolean)));
  const select = document.getElementById('catalogCategoryFilter');
  if (!select) return;
  const current = select.value;
  select.innerHTML = `<option value="">Alle Kategorien</option>` + categories.map(category => `<option value="${category}">${category}</option>`).join('');
  if (current) select.value = current;
}

function sortCatalogSources(sources) {
  const priority = [
    'hornbach',
    'bauhaus',
    'toom',
    'obi',
    'cordes-graefe',
    'heim-garten',
    'baumaerkte'
  ];
  return [...sources].sort((a, b) => {
    const aIndex = priority.indexOf(a.id);
    const bIndex = priority.indexOf(b.id);
    if (aIndex !== bIndex) {
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    }
    if (a.favorite !== b.favorite) {
      return a.favorite ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}

async function loadCatalogSources() {
  state.catalogSources = await fetchJson('/catalog/sources');
  const sortedSources = sortCatalogSources(state.catalogSources);
  const select = document.getElementById('catalogSourceFilter');
  const container = document.getElementById('catalogSourcesList');
  if (select) {
    select.innerHTML = `<option value="">Alle Quellen</option>` + sortedSources.map(source => `<option value="${source.id}">${source.name}</option>`).join('');
  }
  if (container) {
    container.innerHTML = sortedSources.map(source => `
      <div class="list-item catalog-source ${source.favorite ? 'favorite-source' : ''}">
        <h4>${source.name}</h4>
        <div class="source-badges">
          ${source.favorite ? '<span class="badge favorite-source">Rolfs Favorit</span>' : ''}
          ${source.id === 'hornbach' || source.id === 'bauhaus' ? '<span class="badge top-source">Top Baumarkt</span>' : ''}
        </div>
        <p>${source.description}</p>
        <p><strong>Quelle:</strong> ${source.website || source.supplier}</p>
        <p><strong>Typ:</strong> ${source.type === 'aggregate' ? 'Aggregiert' : 'Einzeln'}</p>
      </div>
    `).join('');
  }
}

function resetCatalogFilters() {
  document.getElementById('catalogAddress').value = catalogAddress;
  document.getElementById('catalogSearch').value = '';
  document.getElementById('catalogSupplierFilter').value = '';
  document.getElementById('catalogSourceFilter').value = '';
  document.getElementById('catalogCategoryFilter').value = '';
  document.getElementById('catalogMinPriceFilter').value = '';
  document.getElementById('catalogMaxPriceFilter').value = '';
  document.getElementById('catalogAvailabilityFilter').value = '';
  loadCatalogProducts();
}

function renderCatalog() {
  const container = document.getElementById('catalogList');
  if (!container) return;
  if (!state.catalogProducts.length) {
    container.innerHTML = '<p class="empty-state">Keine Produkte gefunden. Bitte wähle andere Filter oder entferne die Suche.</p>';
    return;
  }
  container.innerHTML = state.catalogProducts.map(product => `
    <div class="list-item">
      <h4>${product.name}</h4>
      <p>${product.description || 'Keine Beschreibung'}</p>
      <p><strong>Lieferant:</strong> ${product.supplier || '-'}</p>
      <p><strong>SKU:</strong> ${product.sku || product.id}</p>
      <p><strong>Kategorie:</strong> ${product.category || '-'}</p>
      <p><strong>Preis:</strong> ${formatCurrency(product.price)} / ${product.unit || 'Stück'}</p>
      <p><strong>Verfügbarkeit:</strong> ${product.availability || 'Prüfen'}</p>
      <p><strong>Abholung:</strong> ${product.pickup || '-'}</p>
      <p><strong>Lieferzeit:</strong> ${product.deliveryEstimate || '-'}</p>
      ${product.supplierUrl ? `<p><strong>Händlerlink:</strong> <a href="${product.supplierUrl}" target="_blank" rel="noreferrer noopener">Zum Produkt</a></p>` : ''}
      <div class="catalog-actions">
        <button class="btn btn-secondary" onclick="addProductToOffer(${product.id})">Für Angebot wählen</button>
        <button class="btn btn-secondary" onclick="addProductToProject(${product.id})">Für Projekt wählen</button>
      </div>
    </div>
  `).join('');
}

function updateProductSelects() {
  document.querySelectorAll("select[name='productId']").forEach(select => {
    select.innerHTML = `<option value="">Produkt wählen</option>` + state.products.map(product => `<option value="${product.id}">${product.name}</option>`).join('');
  });
}

function updateCustomerSelects() {
  document.querySelectorAll("select[name='customerId']").forEach(select => {
    select.innerHTML = `<option value="">Kunde wählen</option>` + state.customers.map(customer => `<option value="${customer.id}">${customer.name}</option>`).join('');
  });
}

function updateSupplierSelects() {
  document.querySelectorAll("select[name='supplierId']").forEach(select => {
    select.innerHTML = `<option value="">Lieferant wählen</option>` + state.suppliers.map(supplier => `<option value="${supplier.id}">${supplier.name}</option>`).join('');
  });
}

function updateRequestSelects() {
  document.querySelectorAll("select[name='requestId']").forEach(select => {
    select.innerHTML = `<option value="">Anfrage wählen</option>` + state.requests.map(request => `<option value="${request.id}">${request.customerName || 'Anfrage #' + request.id}</option>`).join('');
  });
}

function updateProjectSelects() {
  document.querySelectorAll("select[name='projectId']").forEach(select => {
    select.innerHTML = `<option value="">Projekt wählen</option>` + state.projects.map(project => `<option value="${project.id}">${project.projectName || 'Projekt #' + project.id}</option>`).join('');
  });
}

function updateOrderSelects() {
  document.querySelectorAll("select[name='orderId']").forEach(select => {
    select.innerHTML = `<option value="">Auftrag wählen</option>` + state.orders.map(order => `<option value="${order.id}">${order.id ? 'Auftrag #' + order.id : 'Auftrag'}</option>`).join('');
  });
}

function updateMaterialOrderSelects() {
  document.querySelectorAll("select[name='orderingId']").forEach(select => {
    select.innerHTML = `<option value="">Bestellung wählen</option>` + state.materialOrders.map(order => `<option value="${order.id}">Bestellung #${order.id} (${order.status || 'Status'})</option>`).join('');
  });
}

function updateOfferFormSelects() {
  updateProjectSelects();
  document.querySelectorAll("select[name='customerId']").forEach(select => {
    select.innerHTML = `<option value="">Kunde wählen</option>` + state.customers.map(customer => `<option value="${customer.id}">${customer.name}</option>`).join('');
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  setupNavigation();
  await Promise.all([
    loadCatalogSources(),
    loadCatalogProducts(),
    loadProducts(),
    loadCustomers(),
    loadSuppliers(),
    loadRequests(),
    loadProjects(),
    loadOrders(),
    loadInvoices(),
    loadTours(),
    loadMaterialOrders()
  ]);
  updateDashboardMetrics();
  renderOfferLineItems();
  renderProjectLineItems();
});
