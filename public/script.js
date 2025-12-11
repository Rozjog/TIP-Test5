const API_BASE = 'http://localhost:3000/api';
let allProducts = [];

async function loadProducts() {
    const container = document.getElementById('productsContainer');
    container.innerHTML = '<div class="loading">Загрузка товаров...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/products`);
        if (!response.ok) throw new Error('Ошибка загрузки');
        
        allProducts = await response.json();
        renderProducts(allProducts);
        updateStats();
    } catch (error) {
        container.innerHTML = `
            <div class="error">
                <p>Ошибка загрузки товаров</p>
                <button onclick="loadProducts()" class="btn btn-primary">
                    Попробовать снова
                </button>
            </div>
        `;
        console.error('Ошибка:', error);
    }
}

function renderProducts(products) {
    const container = document.getElementById('productsContainer');
    
    if (products.length === 0) {
        container.innerHTML = '<div class="loading">Товары не найдены</div>';
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-header">
                <div class="product-name">${product.name}</div>
                <span class="product-category">${product.category || 'Без категории'}</span>
            </div>
            
            <div class="product-price">${product.price.toFixed(2)} ₽</div>
            
            <div class="product-description">
                ${product.description || 'Нет описания'}
            </div>
            
            <div class="product-footer">
                <span class="stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                    ${product.inStock ? 'В наличии' : 'Нет в наличии'}
                </span>
                
                <div class="product-actions">
                    <button onclick="editProduct(${product.id})" class="btn btn-edit">
                        Редактировать
                    </button>
                    <button onclick="deleteProduct(${product.id})" class="btn btn-delete">
                        Удалить
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function filterProducts() {
    const searchText = document.getElementById('search').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    let filtered = allProducts;
    
    if (searchText) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchText) ||
            (p.description && p.description.toLowerCase().includes(searchText))
        );
    }
    
    if (categoryFilter) {
        filtered = filtered.filter(p => p.category === categoryFilter);
    }
    
    renderProducts(filtered);
    updateStats(filtered);
}

function updateStats(products = allProducts) {
    const total = products.length;
    const inStockCount = products.filter(p => p.inStock).length;
    
    document.getElementById('totalCount').textContent = `Всего: ${total} товаров`;
    document.getElementById('inStockCount').textContent = `В наличии: ${inStockCount}`;
}

document.getElementById('addProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const product = {
        name: document.getElementById('name').value,
        category: document.getElementById('category').value,
        price: parseFloat(document.getElementById('price').value),
        description: document.getElementById('description').value,
        inStock: document.getElementById('inStock').value === 'true'
    };
    
    try {
        const response = await fetch(`${API_BASE}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(product)
        });
        
        if (response.ok) {
            alert('Товар успешно добавлен!');
            document.getElementById('addProductForm').reset();
            loadProducts();
        } else {
            const error = await response.json();
            alert(`Ошибка: ${error.error || 'Неизвестная ошибка'}`);
        }
    } catch (error) {
        alert('Ошибка соединения с сервером');
        console.error(error);
    }
});

async function deleteProduct(id) {
    if (!confirm('Удалить этот товар?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/products/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Товар удален');
            loadProducts();
        } else {
            alert('Ошибка при удалении');
        }
    } catch (error) {
        alert('Ошибка соединения');
        console.error(error);
    }
}

async function editProduct(id) {
    try {
        const response = await fetch(`${API_BASE}/products/${id}`);
        const product = await response.json();
        
        document.getElementById('editId').value = product.id;
        document.getElementById('editName').value = product.name;
        document.getElementById('editCategory').value = product.category || 'Электроника';
        document.getElementById('editPrice').value = product.price;
        document.getElementById('editDescription').value = product.description || '';
        document.getElementById('editInStock').value = product.inStock.toString();
        
        document.getElementById('editModal').style.display = 'flex';
    } catch (error) {
        alert('Ошибка загрузки товара для редактирования');
        console.error(error);
    }
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

document.getElementById('editProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const product = {
        name: document.getElementById('editName').value,
        category: document.getElementById('editCategory').value,
        price: parseFloat(document.getElementById('editPrice').value),
        description: document.getElementById('editDescription').value,
        inStock: document.getElementById('editInStock').value === 'true'
    };
    
    try {
        const response = await fetch(`${API_BASE}/products/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(product)
        });
        
        if (response.ok) {
            alert('Товар обновлен!');
            closeEditModal();
            loadProducts();
        } else {
            const error = await response.json();
            alert(`Ошибка: ${error.error}`);
        }
    } catch (error) {
        alert('Ошибка соединения');
        console.error(error);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});