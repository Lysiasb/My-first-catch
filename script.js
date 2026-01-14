// ==========================================
// 1. DATA HANDLING (Simulating Database)
// ==========================================

const DB_KEYS = {
    USERS: 'lysias_users',
    INVENTORY: 'lysias_inventory',
    ORDERS: 'lysias_orders'
};

// Global State
let currentUser = null;
let cart = [];

// Initialize Data (PreLoad)
function initApp() {
    if (!localStorage.getItem(DB_KEYS.USERS)) {
        const defaultUsers = [
            { username: "Lysias", password: "1001", role: "Manager", isActive: true },
            { username: "Chalwe", password: "1002", role: "Staff", contact: "Internal", isActive: true },
            { username: "Banda", password: "1003", role: "Client", contact: "0977000000", isActive: true }
        ];
        localStorage.setItem(DB_KEYS.USERS, JSON.stringify(defaultUsers));
    }

    if (!localStorage.getItem(DB_KEYS.INVENTORY)) {
        const defaultMeds = [
            { id: "P001", name: "Panadol", category: "Painkiller", price: 20.00, stock: 100 },
            { id: "S002", name: "Septrine", category: "Antibiotic", price: 35.50, stock: 50 },
            { id: "A003", name: "Amoxicillin", category: "Antibiotic", price: 50.00, stock: 50 }
        ];
        localStorage.setItem(DB_KEYS.INVENTORY, JSON.stringify(defaultMeds));
    }

    if (!localStorage.getItem(DB_KEYS.ORDERS)) {
        localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify([]));
    }
}

// Helper: Get/Set Data
const getData = (key) => JSON.parse(localStorage.getItem(key));
const setData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// ==========================================
// 2. AUTHENTICATION
// ==========================================

function toggleAuth(mode) {
    if (mode === 'signup') {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('signup-form').classList.remove('hidden');
    } else {
        document.getElementById('signup-form').classList.add('hidden');
        document.getElementById('login-form').classList.remove('hidden');
    }
}

function handleLogin() {
    const user = document.getElementById('login-user').value;
    const pass = document.getElementById('login-pass').value;
    const users = getData(DB_KEYS.USERS);

    const account = users.find(u => u.username === user && u.password === pass);

    if (account) {
        if (!account.isActive) {
            showMessage("Access Denied: Account Pending Approval", "error");
            return;
        }
        loginUser(account);
    } else {
        showMessage("Invalid Credentials", "error");
    }
}

function handleSignUp() {
    const user = document.getElementById('signup-user').value;
    const pass = document.getElementById('signup-pass').value;
    const contact = document.getElementById('signup-contact').value;
    const users = getData(DB_KEYS.USERS);

    if (users.find(u => u.username === user)) {
        showMessage("Username already taken", "error");
        return;
    }

    users.push({
        username: user,
        password: pass,
        role: "Client",
        contactInfo: contact,
        isActive: false // Needs approval
    });

    setData(DB_KEYS.USERS, users);
    showMessage("Registration Successful! Please wait for approval.", "success");
    toggleAuth('login');
}

function loginUser(account) {
    currentUser = account;
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('navbar').classList.remove('hidden');
    document.getElementById('nav-username').textContent = account.username;
    document.getElementById('nav-role').textContent = account.role;

    // Route to Dashboard
    if (account.role === 'Manager') document.getElementById('manager-dashboard').classList.remove('hidden');
    else if (account.role === 'Staff') document.getElementById('staff-dashboard').classList.remove('hidden');
    else document.getElementById('client-dashboard').classList.remove('hidden');
}

function logout() {
    location.reload(); // Simple reload to clear state
}

// ==========================================
// 3. NAVIGATION & VIEWS
// ==========================================

function showView(viewId) {
    // Hide all dashboards and views
    document.querySelectorAll('.dashboard').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.view-panel').forEach(el => el.classList.add('hidden'));
    
    // Show the selected view
    document.getElementById(viewId).classList.remove('hidden');

    // Load data specific to view
    if (viewId === 'view-inventory') loadInventoryTable();
    if (viewId === 'view-inventory-readonly') loadReadOnlyInventory();
    if (viewId === 'view-shop') loadShopTable();
    if (viewId === 'view-cart') loadCartView();
    if (viewId === 'view-sales') loadSalesLog();
    if (viewId === 'view-pending-clients') loadPendingClients();
    if (viewId === 'view-pending-orders') loadPendingOrders();
    if (viewId === 'view-users') loadUsersTable();

    // Show Add Med form only for Manager
    if (viewId === 'view-inventory' && currentUser.role === 'Manager') {
        document.getElementById('add-med-form').classList.remove('hidden');
    } else {
        document.getElementById('add-med-form').classList.add('hidden');
    }
}

function goBack() {
    document.querySelectorAll('.view-panel').forEach(el => el.classList.add('hidden'));
    if (currentUser.role === 'Manager') document.getElementById('manager-dashboard').classList.remove('hidden');
    else if (currentUser.role === 'Staff') document.getElementById('staff-dashboard').classList.remove('hidden');
    else document.getElementById('client-dashboard').classList.remove('hidden');
}

// ==========================================
// 4. INVENTORY LOGIC
// ==========================================

function loadInventoryTable() {
    const meds = getData(DB_KEYS.INVENTORY);
    const tbody = document.querySelector('#inventory-table tbody');
    tbody.innerHTML = '';

    meds.forEach(med => {
        const row = `<tr>
            <td>${med.id}</td>
            <td>${med.name}</td>
            <td>${med.category}</td>
            <td>${med.price.toFixed(2)}</td>
            <td>${med.stock}</td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

function loadReadOnlyInventory() {
    const meds = getData(DB_KEYS.INVENTORY);
    const tbody = document.querySelector('#readonly-inventory-table tbody');
    tbody.innerHTML = '';

    meds.forEach(med => {
        const row = `<tr>
            <td>${med.name}</td>
            <td>${med.category}</td>
            <td>${med.price.toFixed(2)}</td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

function addMedicine() {
    const id = document.getElementById('new-med-id').value;
    const name = document.getElementById('new-med-name').value;
    const cat = document.getElementById('new-med-cat').value;
    const price = parseFloat(document.getElementById('new-med-price').value);
    const stock = parseInt(document.getElementById('new-med-stock').value);

    if (!id || !name || !price) { showMessage("Invalid Input", "error"); return; }

    const meds = getData(DB_KEYS.INVENTORY);
    meds.push({ id, name, category: cat, price, stock });
    setData(DB_KEYS.INVENTORY, meds);
    
    showMessage("Medicine Added", "success");
    loadInventoryTable();
}

// ==========================================
// 5. SHOPPING CART LOGIC
// ==========================================

function loadShopTable() {
    const meds = getData(DB_KEYS.INVENTORY);
    const tbody = document.querySelector('#shop-table tbody');
    tbody.innerHTML = '';

    meds.forEach((med, index) => {
        const row = `<tr>
            <td>${med.name}</td>
            <td>Zmk ${med.price.toFixed(2)}</td>
            <td>
                ${med.stock > 0 
                ? `<button onclick="addToCart(${index})">Add to Cart</button>` 
                : '<span style="color:red">Out of Stock</span>'}
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

function addToCart(index) {
    const meds = getData(DB_KEYS.INVENTORY);
    const med = meds[index];
    cart.push(med);
    document.getElementById('cart-count').innerText = cart.length;
    showMessage(`Added ${med.name} to cart`, "success");
}

function loadCartView() {
    const list = document.getElementById('cart-list');
    list.innerHTML = '';
    let total = 0;

    cart.forEach((item, idx) => {
        total += item.price;
        list.innerHTML += `<li>${item.name} - Zmk ${item.price.toFixed(2)} <button class="danger-btn" onclick="removeFromCart(${idx})">Remove</button></li>`;
    });

    document.getElementById('cart-total').innerText = total.toFixed(2);
}

function removeFromCart(idx) {
    cart.splice(idx, 1);
    document.getElementById('cart-count').innerText = cart.length;
    loadCartView();
}

function processCheckout() {
    if (cart.length === 0) { showMessage("Cart is empty", "error"); return; }

    const paymentMethod = document.getElementById('payment-method').value;
    const meds = getData(DB_KEYS.INVENTORY);
    const orders = getData(DB_KEYS.ORDERS);

    // Process logic
    cart.forEach(cartItem => {
        // Find actual item in DB to deduct stock
        const dbItem = meds.find(m => m.id === cartItem.id);
        if (dbItem && dbItem.stock > 0) {
            dbItem.stock--;
            
            // Create Order
            orders.push({
                orderID: Date.now() + Math.floor(Math.random()*100),
                client: currentUser.username,
                drug: cartItem.name,
                amount: cartItem.price,
                payment: paymentMethod,
                isApproved: false
            });
        }
    });

    setData(DB_KEYS.INVENTORY, meds);
    setData(DB_KEYS.ORDERS, orders);
    
    cart = []; // Clear cart
    document.getElementById('cart-count').innerText = 0;
    showMessage("Order Placed! Waiting for approval.", "success");
    goBack();
}

// ==========================================
// 6. APPROVALS & MANAGEMENT
// ==========================================

function loadPendingClients() {
    const users = getData(DB_KEYS.USERS);
    const list = document.getElementById('pending-clients-list');
    list.innerHTML = '';

    users.filter(u => u.role === 'Client' && !u.isActive).forEach(u => {
        list.innerHTML += `<li>
            ${u.username} (${u.contactInfo}) 
            <button onclick="approveClient('${u.username}')">Approve</button>
        </li>`;
    });

    if (list.innerHTML === '') list.innerHTML = '<p>No pending clients.</p>';
}

function approveClient(username) {
    const users = getData(DB_KEYS.USERS);
    const user = users.find(u => u.username === username);
    if (user) {
        user.isActive = true;
        setData(DB_KEYS.USERS, users);
        loadPendingClients();
        showMessage("Client Approved", "success");
    }
}

function loadPendingOrders() {
    const orders = getData(DB_KEYS.ORDERS);
    const list = document.getElementById('pending-orders-list');
    list.innerHTML = '';

    orders.filter(o => !o.isApproved).forEach(o => {
        list.innerHTML += `<li>
            Order #${o.orderID}: ${o.drug} for ${o.client} (Zmk ${o.amount})
            <button onclick="approveOrder(${o.orderID})">Approve</button>
        </li>`;
    });

    if (list.innerHTML === '') list.innerHTML = '<p>No pending orders.</p>';
}

function approveOrder(id) {
    const orders = getData(DB_KEYS.ORDERS);
    const order = orders.find(o => o.orderID === id);
    if (order) {
        order.isApproved = true;
        setData(DB_KEYS.ORDERS, orders);
        loadPendingOrders();
        showMessage("Order Approved", "success");
    }
}

function loadSalesLog() {
    const orders = getData(DB_KEYS.ORDERS);
    const tbody = document.querySelector('#sales-table tbody');
    tbody.innerHTML = '';
    let totalRevenue = 0;

    orders.forEach(o => {
        const row = `<tr>
            <td>${o.orderID}</td>
            <td>${o.client}</td>
            <td>${o.drug}</td>
            <td>${o.amount.toFixed(2)}</td>
            <td>${o.isApproved ? "Approved" : "Pending"}</td>
        </tr>`;
        tbody.innerHTML += row;
        totalRevenue += o.amount;
    });

    document.getElementById('report-revenue').innerText = totalRevenue.toFixed(2);
    document.getElementById('report-count').innerText = orders.length;
}

function handleAddStaff() {
    const user = document.getElementById('staff-user').value;
    const pass = document.getElementById('staff-pass').value;
    const users = getData(DB_KEYS.USERS);

    if (users.find(u => u.username === user)) {
        showMessage("Username exists", "error"); return;
    }

    users.push({ username: user, password: pass, role: "Staff", isActive: true });
    setData(DB_KEYS.USERS, users);
    showMessage("Staff Added Successfully", "success");
}

function loadUsersTable() {
    const users = getData(DB_KEYS.USERS);
    const tbody = document.querySelector('#users-table tbody');
    tbody.innerHTML = '';

    users.forEach(u => {
        if (u.username !== "Lysias") { // Cannot delete main admin
            tbody.innerHTML += `<tr>
                <td>${u.username}</td>
                <td>${u.role}</td>
                <td><button class="danger-btn" onclick="deleteUser('${u.username}')">Delete</button></td>
            </tr>`;
        }
    });
}

function deleteUser(username) {
    let users = getData(DB_KEYS.USERS);
    users = users.filter(u => u.username !== username);
    setData(DB_KEYS.USERS, users);
    loadUsersTable();
    showMessage("User Deleted", "success");
}

function deleteOwnAccount() {
    if (confirm("Are you sure you want to delete your account?")) {
        let users = getData(DB_KEYS.USERS);
        users = users.filter(u => u.username !== currentUser.username);
        setData(DB_KEYS.USERS, users);
        alert("Account Deleted. Goodbye.");
        logout();
    }
}

function showMessage(msg, type) {
    const box = document.getElementById('message-box');
    box.textContent = msg;
    box.className = type;
    box.classList.remove('hidden');
    setTimeout(() => box.classList.add('hidden'), 3000);
}

// Start App
initApp();


