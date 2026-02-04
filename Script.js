// ========================================
// DATOS DE PRODUCTOS (LocalStorage)
// ========================================

// Productos de ejemplo iniciales
const initialProducts = [
    {
        id: 1,
        name: "Picada Mixta",
        category: "picadas",
        description: "Deliciosa picada mixta con papa cocida, salcicha, carne de cerdo, pechuga y tocineta.",
        price: 30000,
        image: ""
    },
    
       
];


// ========================================
// GESTIÓN DE DATOS
// ========================================

class MenuManager {
    constructor() {
        this.products = this.loadProducts();
        this.currentFilter = 'all';
    }

    loadProducts() {
        const stored = localStorage.getItem('menuProducts');
        if (stored) {
            return JSON.parse(stored);
        } else {
            // Si no hay productos guardados, usar los iniciales
            this.saveProducts(initialProducts);
            return initialProducts;
        }
    }

    saveProducts(products) {
        localStorage.setItem('menuProducts', JSON.stringify(products));
        this.products = products;
    }

    addProduct(productData) {
        const newProduct = {
            id: Date.now(),
            ...productData,
            price: parseFloat(productData.price)
        };
        this.products.push(newProduct);
        this.saveProducts(this.products);
        return newProduct;
    }

    deleteProduct(id) {
        this.products = this.products.filter(p => p.id !== id);
        this.saveProducts(this.products);
    }

    getProducts(category = 'all') {
        if (category === 'all') {
            return this.products;
        }
        return this.products.filter(p => p.category === category);
    }

    getProductById(id) {
        return this.products.find(p => p.id === id);
    }
}

// ========================================
// INICIALIZACIÓN
// ========================================

const menuManager = new MenuManager();
let currentProductModal = null;

// ========================================
// RENDERIZADO DE PRODUCTOS
// ========================================

function renderProducts(category = 'all') {
    const grid = document.getElementById('productsGrid');
    const products = menuManager.getProducts(category);
    
    if (products.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 50px;">
                <h3>No hay productos en esta categoría</h3>
                <p>Agrega productos usando el botón de abajo</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = products.map(product => `
        <div class="product-card" data-id="${product.id}">
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/300x200?text=Imagen+No+Disponible'">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <span class="product-category">${getCategoryName(product.category)}</span>
                <p class="product-description">${product.description}</p>
                <p class="product-price">$${formatPrice(product.price)}</p>
                <div class="product-actions">
                    <button class="btn-delete" onclick="deleteProduct(${product.id})">Eliminar</button>
                </div>
            </div>
        </div>
    `).join('');

    // Agregar eventos de click a las tarjetas
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // No abrir modal si se hace click en el botón de eliminar
            if (!e.target.classList.contains('btn-delete')) {
                const id = parseInt(card.dataset.id);
                openProductModal(id);
            }
        });
    });
}

// ========================================
// FUNCIONES AUXILIARES
// 

function getCategoryName(category) {
    const names = {
        
        'picadas': 'picadas',
        'salchipapa': 'salchipapa',
        'perros calientes': 'perros calientes',
        'asados': 'asados',
        'bebidas': 'Bebidas',
        'hambuerguesas': 'hambuerguesas'
        
    };
    return names[category] || category;
}

function formatPrice(price) {
    return price.toLocaleString('es-CO');
}

// ========================================
// FILTROS DE CATEGORÍAS
// ========================================

function setupCategoryFilters() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remover active de todos
            categoryButtons.forEach(b => b.classList.remove('active'));
            
            // Agregar active al clickeado
            btn.classList.add('active');
            
            // Filtrar productos
            const category = btn.dataset.category;
            menuManager.currentFilter = category;
            renderProducts(category);
        });
    });
}

// ========================================
// MODAL DE DETALLES DEL PRODUCTO
// ========================================

function openProductModal(id) {
    const product = menuManager.getProductById(id);
    if (!product) return;

    currentProductModal = id;
    
    const modal = document.getElementById('productModal');
    document.getElementById('modalImage').src = product.image;
    document.getElementById('modalName').textContent = product.name;
    document.getElementById('modalCategory').textContent = getCategoryName(product.category);
    document.getElementById('modalDescription').textContent = product.description;
    document.getElementById('modalPrice').textContent = `$${formatPrice(product.price)}`;
    
    modal.classList.add('active');
}

function closeProductModal() {
    const modal = document.getElementById('productModal');
    modal.classList.remove('active');
    currentProductModal = null;
}

// ========================================
// MODAL DE AGREGAR PRODUCTO
// ========================================

function openAddProductModal() {
    const modal = document.getElementById('addProductModal');
    modal.classList.add('active');
}

function closeAddProductModal() {
    const modal = document.getElementById('addProductModal');
    modal.classList.remove('active');
    document.getElementById('productForm').reset();
    
    // Limpiar vista previa
    const preview = document.getElementById('previewImg');
    preview.src = '';
    preview.style.display = 'none';
}

function handleProductFormSubmit(e) {
    e.preventDefault();
    
    const fileInput = document.getElementById('productImage');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Por favor selecciona una imagen');
        return;
    }

    // Convertir imagen a Base64
    const reader = new FileReader();
    
    reader.onload = function(event) {
        const formData = {
            name: document.getElementById('productName').value,
            category: document.getElementById('productCategory').value,
            description: document.getElementById('productDescription').value,
            price: document.getElementById('productPrice').value,
            image: event.target.result // Base64 de la imagen
        };

        menuManager.addProduct(formData);
        closeAddProductModal();
        renderProducts(menuManager.currentFilter);
        
        // Mostrar mensaje de éxito
        alert('¡Producto agregado exitosamente!');
    };
    
    reader.onerror = function() {
        alert('Error al cargar la imagen. Por favor intenta de nuevo.');
    };
    
    reader.readAsDataURL(file);
}

// ========================================
// ELIMINAR PRODUCTO
// ========================================

function deleteProduct(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
        menuManager.deleteProduct(id);
        renderProducts(menuManager.currentFilter);
    }
}

// ========================================
// EVENTOS Y CONFIGURACIÓN
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Renderizar productos iniciales
    renderProducts();
    
    // Configurar filtros de categorías
    setupCategoryFilters();
    
    // Modal de producto - cerrar
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            closeProductModal();
            closeAddProductModal();
        });
    });
    
    // Cerrar modales al hacer click fuera
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeProductModal();
                closeAddProductModal();
            }
        });
    });
    
    // Botón agregar producto
    document.getElementById('btnAddProduct').addEventListener('click', openAddProductModal);
    
    // Botón cancelar formulario
    document.getElementById('btnCancelForm').addEventListener('click', closeAddProductModal);
    
    // Submit del formulario
    document.getElementById('productForm').addEventListener('submit', handleProductFormSubmit);
    
    // Vista previa de imagen
    document.getElementById('productImage').addEventListener('change', function(e) {
        const file = e.target.files[0];
        const preview = document.getElementById('previewImg');
        
        if (file) {
            const reader = new FileReader();
            
            reader.onload = function(event) {
                preview.src = event.target.result;
                preview.style.display = 'block';
            };
            
            reader.readAsDataURL(file);
        } else {
            preview.style.display = 'none';
        }
    });
    
    // Navegación suave desde el hero
    document.querySelector('.scroll-indicator').addEventListener('click', () => {
        document.querySelector('.menu-section').scrollIntoView({ 
            behavior: 'smooth' 
        });
    });
    
    // Sticky navigation effect
    const nav = document.querySelector('.category-nav');
    const observer = new IntersectionObserver(
        ([e]) => {
            if (e.intersectionRatio < 1) {
                nav.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            } else {
                nav.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
            }
        },
        { threshold: [1] }
    );
    
    observer.observe(nav);
});

// ========================================
// FUNCIONES GLOBALES
// ========================================

// Hacer función deleteProduct global para que funcione desde el HTML
window.deleteProduct = deleteProduct;

// ========================================
// GENERAR CÓDIGO QR (FUNCIONALIDAD EXTRA)
// ========================================

// Esta función puede ser usada para generar un QR
// Necesitarías una librería como qrcode.js para generar el QR real
function generateQRCode() {
    const url = window.location.href;
    console.log('URL del menú:', url);
    // Aquí puedes usar una API o librería para generar el QR
    // Por ejemplo: https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${url}
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
}

// Función para mostrar el QR (opcional)
function showQRCode() {
    const qrUrl = generateQRCode();
    const newWindow = window.open('', '_blank');
    newWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Código QR - Menú Digital</title>
            <style>
                body {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    font-family: Arial, sans-serif;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    margin: 0;
                }
                h1 { margin-bottom: 20px; }
                img { 
                    background: white; 
                    padding: 20px; 
                    border-radius: 15px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                }
                p { margin-top: 20px; text-align: center; }
                button {
                    margin-top: 20px;
                    padding: 10px 30px;
                    background: white;
                    color: #667eea;
                    border: none;
                    border-radius: 25px;
                    font-size: 16px;
                    font-weight: bold;
                    cursor: pointer;
                }
            </style>
        </head>
        <body>
            <h1>📱 Código QR del Menú Digital</h1>
            <img src="${qrUrl}" alt="Código QR">
            <p>Escanea este código para acceder al menú</p>
            <button onclick="window.print()">Imprimir QR</button>
        </body>
        </html>
    `);
}

// Agregar al objeto window para uso global
window.showQRCode = showQRCode;

// ========================================
// CONSOLE INFO
// ========================================

console.log('%c🍽️ Menú Digital Cargado', 'color: #e74c3c; font-size: 20px; font-weight: bold;');
console.log('%cPara generar el código QR, ejecuta: showQRCode()', 'color: #3498db; font-size: 14px;');
console.log('%cProductos cargados:', 'color: #2ecc71; font-size: 14px;', menuManager.products.length);
