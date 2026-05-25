const productsContainer = document.getElementById("productsContainer");
const catalogMessage = document.getElementById("catalogMessage");
const orderMessage = document.getElementById("orderMessage");
const selectedProductLabel = document.getElementById("selectedProductLabel");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const priceSort = document.getElementById("priceSort");
const orderForm = document.getElementById("orderForm");

let currentProductId = null;
let currentProducts = [];

document.getElementById("applyFiltersBtn").addEventListener("click", loadProducts);
document.getElementById("resetFiltersBtn").addEventListener("click", resetFilters);
orderForm.addEventListener("submit", submitOrder);

window.addEventListener("DOMContentLoaded", async () => {
    await loadCategories();
    await loadProducts();
});

async function loadCategories() {
    try {
        const products = await apiRequest("/api/products");
        const categories = [...new Set(products.map((product) => product.category))].sort((a, b) => a.localeCompare(b));
        categoryFilter.innerHTML = '<option value="">Все категории</option>';
        categories.forEach((category) => {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });
    } catch (error) {
        showMessage(catalogMessage, error.message, "error");
    }
}

async function loadProducts() {
    try {
        const params = new URLSearchParams();
        if (searchInput.value.trim()) {
            params.set("name", searchInput.value.trim());
        }
        if (categoryFilter.value) {
            params.set("category", categoryFilter.value);
        }
        if (priceSort.value) {
            params.set("sort", priceSort.value);
        }

        const queryString = params.toString() ? `?${params.toString()}` : "";
        const products = await apiRequest(`/api/products${queryString}`);
        currentProducts = products.filter((product) => product.available && product.quantity > 0);
        renderProducts();
    } catch (error) {
        showMessage(catalogMessage, error.message, "error");
    }
}

function renderProducts() {
    productsContainer.innerHTML = "";
    hideMessage(catalogMessage);

    if (currentProducts.length === 0) {
        currentProductId = null;
        selectedProductLabel.textContent = "Сейчас нет доступных товаров по выбранным условиям";
        showMessage(catalogMessage, "Товары не найдены. Попробуйте изменить параметры поиска.", "error");
        return;
    }

    const selectedExists = currentProducts.some((product) => product.id === currentProductId);
    if (!selectedExists) {
        currentProductId = currentProducts[0].id;
    }

    currentProducts.forEach((product) => {
        const card = document.createElement("article");
        card.className = "product-card";
        card.innerHTML = `
            <div class="product-meta">
                <span>${escapeHtml(product.category)}</span>
                <span>Остаток: ${product.quantity}</span>
            </div>
            <h3>${escapeHtml(product.name)}</h3>
            <p>${escapeHtml(product.description)}</p>
            <div class="product-price">${formatPrice(product.price)}</div>
            <button type="button" data-product-id="${product.id}">
                ${product.id === currentProductId ? "Товар выбран" : "Заказать"}
            </button>
        `;

        card.querySelector("button").addEventListener("click", () => selectProduct(product.id));
        productsContainer.appendChild(card);
    });

    updateSelectedProductLabel();
}

function selectProduct(productId) {
    currentProductId = productId;
    renderProducts();
    hideMessage(orderMessage);
}

function updateSelectedProductLabel() {
    const product = currentProducts.find((item) => item.id === currentProductId);
    if (!product) {
        selectedProductLabel.textContent = "Сначала выберите товар из списка";
        return;
    }

    selectedProductLabel.textContent = `Выбран товар: ${product.name}. Цена: ${formatPrice(product.price)}. Доступно: ${product.quantity} шт.`;
}

async function submitOrder(event) {
    event.preventDefault();

    if (!currentProductId) {
        showMessage(orderMessage, "Выберите товар перед оформлением заказа.", "error");
        return;
    }

    const payload = {
        customerName: document.getElementById("customerName").value.trim(),
        customerPhone: document.getElementById("customerPhone").value.trim(),
        productId: currentProductId,
        quantity: Number(document.getElementById("orderQuantity").value)
    };

    try {
        const order = await apiRequest("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        showMessage(orderMessage, `Заказ №${order.id} успешно оформлен. Статус: ${order.status}.`, "success");
        document.getElementById("orderQuantity").value = 1;
        await loadProducts();
    } catch (error) {
        showMessage(orderMessage, error.message, "error");
    }
}

function resetFilters() {
    searchInput.value = "";
    categoryFilter.value = "";
    priceSort.value = "";
    loadProducts();
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(extractErrorMessage(errorData) || "Ошибка запроса к серверу");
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
