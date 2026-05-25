const productForm = document.getElementById("productForm");
const productsTableBody = document.getElementById("productsTableBody");
const ordersTableBody = document.getElementById("ordersTableBody");
const productMessage = document.getElementById("productMessage");
const orderAdminMessage = document.getElementById("orderAdminMessage");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let productsCache = [];
let editingProductId = null;

productForm.addEventListener("submit", saveProduct);
cancelEditBtn.addEventListener("click", resetProductForm);

window.addEventListener("DOMContentLoaded", async () => {
    await Promise.all([loadProducts(), loadOrders()]);
});

async function loadProducts() {
    try {
        const products = await apiRequest("/api/products");
        productsCache = products;
        renderProducts(products);
    } catch (error) {
        showMessage(productMessage, error.message, "error");
    }
}

function renderProducts(products) {
    productsTableBody.innerHTML = "";

    if (products.length === 0) {
        productsTableBody.innerHTML = '<tr><td colspan="7">Товары пока не добавлены.</td></tr>';
        return;
    }

    products.forEach((product) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${escapeHtml(product.name)}</td>
            <td>${escapeHtml(product.category)}</td>
            <td>${formatPrice(product.price)}</td>
            <td>${product.quantity}</td>
            <td>${product.available ? "Да" : "Нет"}</td>
            <td class="actions-cell">
                <button type="button" data-action="edit">Редактировать</button>
                <button type="button" class="secondary-action" data-action="delete">Удалить</button>
            </td>
        `;

        row.querySelector('[data-action="edit"]').addEventListener("click", () => fillProductForm(product.id));
        row.querySelector('[data-action="delete"]').addEventListener("click", () => deleteProduct(product.id));
        productsTableBody.appendChild(row);
    });
}

function fillProductForm(productId) {
    const product = productsCache.find((item) => item.id === productId);
    if (!product) {
        showMessage(productMessage, "Не удалось найти товар для редактирования.", "error");
        return;
    }

    editingProductId = product.id;
    document.getElementById("productId").value = product.id;
    document.getElementById("productName").value = product.name;
    document.getElementById("productDescription").value = product.description;
    document.getElementById("productPrice").value = Number(product.price).toFixed(2);
    document.getElementById("productCategory").value = product.category;
    document.getElementById("productQuantity").value = product.quantity;
    document.getElementById("productAvailable").checked = product.available;
    document.getElementById("saveProductBtn").textContent = "Сохранить изменения";
    cancelEditBtn.classList.remove("hidden");
    hideMessage(productMessage);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function saveProduct(event) {
    event.preventDefault();

    const payload = {
        name: document.getElementById("productName").value.trim(),
        description: document.getElementById("productDescription").value.trim(),
        price: Number(document.getElementById("productPrice").value).toFixed(2),
        category: document.getElementById("productCategory").value.trim(),
        quantity: Number(document.getElementById("productQuantity").value),
        available: document.getElementById("productAvailable").checked
    };

    const isEditMode = Boolean(editingProductId);
    const url = isEditMode ? `/api/products/${editingProductId}` : "/api/products";
    const method = isEditMode ? "PUT" : "POST";

    try {
        await apiRequest(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        showMessage(productMessage, isEditMode ? "Товар успешно обновлен." : "Товар успешно добавлен.", "success");
        resetProductForm();
        await loadProducts();
    } catch (error) {
        showMessage(productMessage, error.message, "error");
    }
}

async function deleteProduct(productId) {
    const confirmed = window.confirm(`Удалить товар с id ${productId}?`);
    if (!confirmed) {
        return;
    }

    try {
        await apiRequest(`/api/products/${productId}`, { method: "DELETE" }, false);
        showMessage(productMessage, "Товар удален.", "success");
        if (editingProductId === productId) {
            resetProductForm();
        }
        await loadProducts();
    } catch (error) {
        showMessage(productMessage, error.message, "error");
    }
}

function resetProductForm() {
    productForm.reset();
    editingProductId = null;
    document.getElementById("productId").value = "";
    document.getElementById("saveProductBtn").textContent = "Добавить товар";
    cancelEditBtn.classList.add("hidden");
}

async function loadOrders() {
    try {
        const orders = await apiRequest("/api/orders");
        renderOrders(orders);
    } catch (error) {
        showMessage(orderAdminMessage, error.message, "error");
    }
}

function renderOrders(orders) {
    ordersTableBody.innerHTML = "";

    if (orders.length === 0) {
        ordersTableBody.innerHTML = '<tr><td colspan="9">Заказы пока не оформлены.</td></tr>';
        return;
    }

    orders.forEach((order) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${escapeHtml(order.customerName)}</td>
            <td>${escapeHtml(order.customerPhone)}</td>
            <td>${escapeHtml(order.productName)} (id ${order.productId})</td>
            <td>${order.quantity}</td>
            <td>${formatPrice(order.totalPrice)}</td>
            <td class="status-cell">
                <select data-role="status-select">
                    ${renderStatusOptions(order.status)}
                </select>
                <button type="button" data-action="update-status">Обновить статус</button>
            </td>
            <td>${escapeHtml(order.createdAt)}</td>
            <td class="actions-cell">
                <button type="button" class="secondary-action" data-action="delete-order">Удалить заказ</button>
            </td>
        `;

        row.querySelector('[data-action="update-status"]').addEventListener("click", () => {
            const statusValue = row.querySelector('[data-role="status-select"]').value;
            updateOrderStatus(order.id, statusValue);
        });

        row.querySelector('[data-action="delete-order"]').addEventListener("click", () => deleteOrder(order.id));
        ordersTableBody.appendChild(row);
    });
}

function renderStatusOptions(currentStatus) {
    const statuses = ["NEW", "PROCESSING", "COMPLETED", "CANCELED"];
    return statuses
        .map((status) => `<option value="${status}" ${status === currentStatus ? "selected" : ""}>${status}</option>`)
        .join("");
}

async function updateOrderStatus(orderId, status) {
    try {
        await apiRequest(`/api/orders/${orderId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status })
        });
        showMessage(orderAdminMessage, "Статус заказа обновлен.", "success");
        await loadOrders();
    } catch (error) {
        showMessage(orderAdminMessage, error.message, "error");
    }
}

async function deleteOrder(orderId) {
    const confirmed = window.confirm(`Удалить заказ с id ${orderId}?`);
    if (!confirmed) {
        return;
    }

    try {
        await apiRequest(`/api/orders/${orderId}`, { method: "DELETE" }, false);
        showMessage(orderAdminMessage, "Заказ удален.", "success");
        await loadOrders();
    } catch (error) {
        showMessage(orderAdminMessage, error.message, "error");
    }
}

async function apiRequest(url, options = {}, expectJson = true) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(extractErrorMessage(errorData) || "Ошибка запроса к серверу");
    }

    if (!expectJson || response.status === 204) {
        return null;
    }

    return response.json();
}

function extractErrorMessage(errorData) {
    if (!errorData) {
        return "";
    }

    if (errorData.validationErrors) {
        const firstEntry = Object.values(errorData.validationErrors)[0];
        if (firstEntry) {
            return firstEntry;
        }
    }

    return errorData.message || "";
}

function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `message ${type}`;
}

function hideMessage(element) {
    element.textContent = "";
    element.className = "message hidden";
}

function formatPrice(price) {
    return `${Number(price).toFixed(2)} BYN`;
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}
