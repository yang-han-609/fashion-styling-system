// 服装智能搭配与管理系统 - 商品管理页面
class ProductManager {
    constructor() {
        this.config = window.APP_CONFIG;
        this.products = [];
        this.filteredProducts = [];
        this.currentPage = 1;
        this.pageSize = 12;
        this.sortBy = 'created_at';
        this.sortOrder = 'desc';
        this.filters = {
            search: '',
            category: '',
            status: ''
        };
        this.selectedProducts = new Set();

        this.init();
    }

    /**
     * 初始化商品管理页面
     */
    async init() {
        try {
            // 检查用户权限
            if (!this.checkPermissions()) {
                return;
            }

            // 初始化组件
            this.initializeComponents();

            // 加载数据
            await this.loadProducts();

            // 绑定事件
            this.bindEvents();

            // 更新UI
            this.updateUI();

        } catch (error) {
            console.error('初始化失败:', error);
            Utils.showToast('初始化失败: ' + error.message, 'error');
        }
    }

    /**
     * 检查用户权限
     */
    checkPermissions() {
        // 检查是否登录
        if (!AuthService.isLoggedIn()) {
            Utils.showModal('需要登录', '请先登录后再访问此页面', 'warning', () => {
                AuthService.redirect('../login.html');
            });
            return false;
        }

        // 检查管理员权限
        if (!AuthService.hasRole(window.APP_CONFIG.USER_ROLES.ADMIN)) {
            Utils.showModal('权限不足', '需要管理员权限才能访问此页面', 'warning', () => {
                AuthService.redirect('../index.html');
            });
            return false;
        }

        return true;
    }

    /**
     * 初始化组件
     */
    initializeComponents() {
        // 初始化搜索框
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce(this.handleSearch.bind(this), 300));
        }

        // 初始化筛选器
        const categoryFilter = document.getElementById('categoryFilter');
        const statusFilter = document.getElementById('statusFilter');
        const sortBy = document.getElementById('sortBy');
        const pageSize = document.getElementById('pageSize');

        if (categoryFilter) categoryFilter.addEventListener('change', this.handleFilterChange.bind(this));
        if (statusFilter) statusFilter.addEventListener('change', this.handleFilterChange.bind(this));
        if (sortBy) sortBy.addEventListener('change', this.handleSortChange.bind(this));
        if (pageSize) pageSize.addEventListener('change', this.handlePageSizeChange.bind(this));
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 添加商品按钮
        const addBtn = document.getElementById('addProductBtn');
        if (addBtn) {
            addBtn.addEventListener('click', this.showAddProductModal.bind(this));
        }

        // 保存商品按钮
        const saveBtn = document.getElementById('saveProductBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', this.saveProduct.bind(this));
        }

        // 筛选和重置按钮
        const filterBtn = document.getElementById('filterBtn');
        const resetBtn = document.getElementById('resetBtn');

        if (filterBtn) filterBtn.addEventListener('click', this.applyFilters.bind(this));
        if (resetBtn) resetBtn.addEventListener('click', this.resetFilters.bind(this));

        // 批量操作按钮
        const batchDeleteBtn = document.getElementById('batchDeleteBtn');
        const batchEnableBtn = document.getElementById('batchEnableBtn');
        const batchDisableBtn = document.getElementById('batchDisableBtn');

        if (batchDeleteBtn) batchDeleteBtn.addEventListener('click', this.batchDelete.bind(this));
        if (batchEnableBtn) batchEnableBtn.addEventListener('click', this.batchUpdateStatus.bind(this, 'available'));
        if (batchDisableBtn) batchDisableBtn.addEventListener('click', this.batchUpdateStatus.bind(this, 'discontinued'));

        // 退出登录按钮
        const logoutBtn = document.getElementById('logoutBtn');
        const headerLogoutBtn = document.getElementById('headerLogoutBtn');

        if (logoutBtn) logoutBtn.addEventListener('click', this.handleLogout.bind(this));
        if (headerLogoutBtn) headerLogoutBtn.addEventListener('click', this.handleLogout.bind(this));

        // 移动端侧边栏切换
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebarOverlay = document.getElementById('sidebarOverlay');

        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', this.toggleSidebar.bind(this));
        }
        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', this.closeSidebar.bind(this));
        }
    }

    /**
     * 加载商品数据
     */
    async loadProducts() {
        try {
            // 从存储中获取商品数据
            this.products = StorageManager.getAllProducts() || [];
            this.filteredProducts = [...this.products];
        } catch (error) {
            console.error('加载商品失败:', error);
            Utils.showToast('加载商品失败: ' + error.message, 'error');
            this.products = [];
            this.filteredProducts = [];
        }
    }

    /**
     * 更新UI显示
     */
    updateUI() {
        this.updateProductList();
        this.updatePagination();
        this.updateStats();
        this.updateUserinfo();
    }

    /**
     * 更新商品列表
     */
    updateProductList() {
        const container = document.getElementById('productsContainer');
        if (!container) return;

        const start = (this.currentPage - 1) * this.pageSize;
        const end = start + this.pageSize;
        const pageProducts = this.filteredProducts.slice(start, end);

        if (pageProducts.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-box-open fa-3x text-muted mb-3"></i>
                    <p class="text-muted">暂无商品数据</p>
                    <button class="btn btn-primary" onclick="productManager.showAddProductModal()">
                        <i class="fas fa-plus me-2"></i>添加第一个商品
                    </button>
                </div>
            `;
            return;
        }

        const productsHTML = pageProducts.map(product => this.createProductCard(product)).join('');
        container.innerHTML = `<div class="row g-3">${productsHTML}</div>`;

        // 绑定商品卡片事件
        this.bindProductCardEvents();
    }

    /**
     * 创建商品卡片
     */
    createProductCard(product) {
        const statusClass = this.getStatusClass(product.status);
        const statusText = this.getStatusText(product.status);

        return `
            <div class="col-lg-4 col-md-6">
                <div class="card product-card h-100">
                    <div class="card-top">
                        <div class="product-image">
                            <img src="${product.image || '../assets/images/default-product.png'}"
                                 alt="${product.name}" class="card-img-top">
                        </div>
                        <div class="product-checkbox">
                            <input type="checkbox" class="form-check-input" data-product-id="${product.id}">
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="card-title mb-0">${product.name}</h6>
                            <span class="badge ${statusClass}">${statusText}</span>
                        </div>
                        <p class="card-text text-muted small">${product.description || '暂无描述'}</p>
                        <div class="product-meta">
                            <div class="row text-center">
                                <div class="col-4">
                                    <small class="text-muted">价格</small>
                                    <div class="fw-bold">¥${product.price || 0}</div>
                                </div>
                                <div class="col-4">
                                    <small class="text-muted">库存</small>
                                    <div class="fw-bold">${product.stock || 0}</div>
                                </div>
                                <div class="col-4">
                                    <small class="text-muted">分类</small>
                                    <div class="fw-bold">${this.getCategoryText(product.category)}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card-footer">
                        <div class="btn-group w-100" role="group">
                            <button class="btn btn-outline-primary btn-sm" onclick="productManager.editProduct('${product.id}')">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-outline-info btn-sm" onclick="productManager.viewProduct('${product.id}')">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="productManager.deleteProduct('${product.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 绑定商品卡片事件
     */
    bindProductCardEvents() {
        const checkboxes = document.querySelectorAll('.product-checkbox input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', this.handleProductSelect.bind(this));
        });
    }

    /**
     * 处理商品选择
     */
    handleProductSelect(event) {
        const productId = event.target.dataset.productId;
        if (event.target.checked) {
            this.selectedProducts.add(productId);
        } else {
            this.selectedProducts.delete(productId);
        }
        this.updateBatchButtons();
    }

    /**
     * 更新批量操作按钮状态
     */
    updateBatchButtons() {
        const batchDeleteBtn = document.getElementById('batchDeleteBtn');
        const batchEnableBtn = document.getElementById('batchEnableBtn');
        const batchDisableBtn = document.getElementById('batchDisableBtn');

        const hasSelection = this.selectedProducts.size > 0;

        if (batchDeleteBtn) batchDeleteBtn.disabled = !hasSelection;
        if (batchEnableBtn) batchEnableBtn.disabled = !hasSelection;
        if (batchDisableBtn) batchDisableBtn.disabled = !hasSelection;
    }

    /**
     * 显示添加商品模态框
     */
    showAddProductModal() {
        this.currentProduct = null;

        // 重置表单
        const form = document.getElementById('productForm');
        if (form) form.reset();

        // 更新模态框标题
        const title = document.getElementById('productModalTitle');
        if (title) title.textContent = '添加商品';

        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('productModal'));
        modal.show();
    }

    /**
     * 编辑商品
     */
    editProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        this.currentProduct = product;

        // 填充表单
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name || '';
        document.getElementById('productSKU').value = product.sku || '';
        document.getElementById('productCategory').value = product.category || '';
        document.getElementById('productPrice').value = product.price || '';
        document.getElementById('productStock').value = product.stock || '';
        document.getElementById('productBrand').value = product.brand || '';
        document.getElementById('productStatus').value = product.status || 'available';
        document.getElementById('productDescription').value = product.description || '';

        // 更新模态框标题
        const title = document.getElementById('productModalTitle');
        if (title) title.textContent = '编辑商品';

        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('productModal'));
        modal.show();
    }

    /**
     * 保存商品
     */
    async saveProduct() {
        try {
            const form = document.getElementById('productForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const formData = new FormData(form);
            const productData = {
                name: formData.get('productName') || document.getElementById('productName').value,
                sku: formData.get('productSKU') || document.getElementById('productSKU').value,
                category: formData.get('productCategory') || document.getElementById('productCategory').value,
                price: parseFloat(formData.get('productPrice') || document.getElementById('productPrice').value) || 0,
                stock: parseInt(formData.get('productStock') || document.getElementById('productStock').value) || 0,
                brand: formData.get('productBrand') || document.getElementById('productBrand').value,
                status: formData.get('productStatus') || document.getElementById('productStatus').value,
                description: formData.get('productDescription') || document.getElementById('productDescription').value,
                tags: {}
            };

            if (this.currentProduct) {
                // 更新商品
                productData.id = this.currentProduct.id;
                productData.created_at = this.currentProduct.created_at;
                productData.updated_at = new Date().toISOString();

                const success = StorageManager.updateProduct(productData.id, productData);
                if (!success) {
                    throw new Error('更新商品失败');
                }

                Utils.showToast('商品更新成功', 'success');
            } else {
                // 添加商品
                productData.id = StorageManager.generateId('product_');
                productData.created_at = new Date().toISOString();

                const success = StorageManager.saveProduct(productData);
                if (!success) {
                    throw new Error('添加商品失败');
                }

                Utils.showToast('商品添加成功', 'success');
            }

            // 重新加载数据
            await this.loadProducts();
            this.updateUI();

            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
            modal.hide();

        } catch (error) {
            console.error('保存商品失败:', error);
            Utils.showToast('保存商品失败: ' + error.message, 'error');
        }
    }

    /**
     * 删除商品
     */
    deleteProduct(productId) {
        Utils.showModal(
            '确认删除',
            '确定要删除这个商品吗？此操作无法撤销。',
            'warning',
            () => {
                try {
                    const success = StorageManager.deleteProduct(productId);
                    if (success) {
                        Utils.showToast('商品删除成功', 'success');
                        this.loadProducts();
                        this.updateUI();
                    } else {
                        throw new Error('删除失败');
                    }
                } catch (error) {
                    console.error('删除商品失败:', error);
                    Utils.showToast('删除商品失败: ' + error.message, 'error');
                }
            }
        );
    }

    /**
     * 处理搜索
     */
    handleSearch(event) {
        this.filters.search = event.target.value.trim();
        this.applyFilters();
    }

    /**
     * 处理筛选变化
     */
    handleFilterChange(event) {
        const { id, value } = event.target;
        if (id === 'categoryFilter') {
            this.filters.category = value;
        } else if (id === 'statusFilter') {
            this.filters.status = value;
        }
    }

    /**
     * 处理排序变化
     */
    handleSortChange(event) {
        this.sortBy = event.target.value;
        this.applyFilters();
    }

    /**
     * 处理页面大小变化
     */
    handlePageSizeChange(event) {
        this.pageSize = parseInt(event.target.value);
        this.currentPage = 1;
        this.updateUI();
    }

    /**
     * 应用筛选
     */
    applyFilters() {
        this.filteredProducts = this.products.filter(product => {
            // 搜索筛选
            if (this.filters.search) {
                const searchTerm = this.filters.search.toLowerCase();
                const searchText = `${product.name} ${product.sku} ${product.description}`.toLowerCase();
                if (!searchText.includes(searchTerm)) {
                    return false;
                }
            }

            // 分类筛选
            if (this.filters.category && product.category !== this.filters.category) {
                return false;
            }

            // 状态筛选
            if (this.filters.status && product.status !== this.filters.status) {
                return false;
            }

            return true;
        });

        // 排序
        this.filteredProducts.sort((a, b) => {
            const aValue = a[this.sortBy];
            const bValue = b[this.sortBy];

            if (aValue === bValue) return 0;
            if (aValue === null || aValue === undefined) return 1;
            if (bValue === null || bValue === undefined) return -1;

            if (this.sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        this.currentPage = 1;
        this.updateUI();
    }

    /**
     * 重置筛选
     */
    resetFilters() {
        this.filters = {
            search: '',
            category: '',
            status: ''
        };

        // 重置表单
        document.getElementById('searchInput').value = '';
        document.getElementById('categoryFilter').value = '';
        document.getElementById('statusFilter').value = '';
        document.getElementById('sortBy').value = 'created_at';

        this.applyFilters();
    }

    /**
     * 批量删除
     */
    batchDelete() {
        if (this.selectedProducts.size === 0) return;

        Utils.showModal(
            '批量删除确认',
            `确定要删除选中的 ${this.selectedProducts.size} 个商品吗？此操作无法撤销。`,
            'warning',
            () => {
                try {
                    let deletedCount = 0;
                    this.selectedProducts.forEach(productId => {
                        if (StorageManager.deleteProduct(productId)) {
                            deletedCount++;
                        }
                    });

                    Utils.showToast(`成功删除 ${deletedCount} 个商品`, 'success');
                    this.selectedProducts.clear();
                    this.loadProducts();
                    this.updateUI();
                } catch (error) {
                    console.error('批量删除失败:', error);
                    Utils.showToast('批量删除失败: ' + error.message, 'error');
                }
            }
        );
    }

    /**
     * 批量更新状态
     */
    batchUpdateStatus(status) {
        if (this.selectedProducts.size === 0) return;

        try {
            let updatedCount = 0;
            this.selectedProducts.forEach(productId => {
                const success = StorageManager.updateProduct(productId, { status });
                if (success) updatedCount++;
            });

            Utils.showToast(`成功更新 ${updatedCount} 个商品的状态`, 'success');
            this.selectedProducts.clear();
            this.loadProducts();
            this.updateUI();
        } catch (error) {
            console.error('批量更新失败:', error);
            Utils.showToast('批量更新失败: ' + error.message, 'error');
        }
    }

    /**
     * 处理退出登录
     */
    handleLogout() {
        Utils.showModal(
            '确认退出',
            '确定要退出登录吗？',
            'warning',
            () => {
                AuthService.logout();
                Utils.showToast('退出登录成功', 'success');
                setTimeout(() => {
                    AuthService.redirect('../index.html');
                }, 1000);
            }
        );
    }

    /**
     * 切换侧边栏
     */
    toggleSidebar() {
        const sidebar = document.getElementById('adminSidebar');
        const overlay = document.getElementById('sidebarOverlay');

        if (sidebar && overlay) {
            sidebar.classList.toggle('show');
            overlay.classList.toggle('show');
        }
    }

    /**
     * 关闭侧边栏
     */
    closeSidebar() {
        const sidebar = document.getElementById('adminSidebar');
        const overlay = document.getElementById('sidebarOverlay');

        if (sidebar && overlay) {
            sidebar.classList.remove('show');
            overlay.classList.remove('show');
        }
    }

    /**
     * 更新分页
     */
    updatePagination() {
        const totalItems = this.filteredProducts.length;
        const totalPages = Math.ceil(totalItems / this.pageSize);

        // 更新分页信息
        const info = document.getElementById('paginationInfo');
        const start = totalItems > 0 ? (this.currentPage - 1) * this.pageSize + 1 : 0;
        const end = Math.min(this.currentPage * this.pageSize, totalItems);

        if (info) {
            info.textContent = `显示第 ${start}-${end} 项，共 ${totalItems} 项`;
        }

        // 更新总数
        const count = document.getElementById('totalCount');
        if (count) {
            count.textContent = totalItems;
        }

        // 生成分页控件
        this.generatePaginationControls(totalPages);
    }

    /**
     * 生成分页控件
     */
    generatePaginationControls(totalPages) {
        const container = document.getElementById('paginationControls');
        if (!container) return;

        if (totalPages <= 1) {
            container.innerHTML = '';
            return;
        }

        let paginationHTML = '<nav><ul class="pagination mb-0">';

        // 上一页
        if (this.currentPage > 1) {
            paginationHTML += `<li class="page-item">
                <a class="page-link" href="#" data-page="${this.currentPage - 1}">上一页</a>
            </li>`;
        }

        // 页码
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);

        if (startPage > 1) {
            paginationHTML += `<li class="page-item">
                <a class="page-link" href="#" data-page="1">1</a>
            </li>`;
            if (startPage > 2) {
                paginationHTML += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            const activeClass = i === this.currentPage ? 'active' : '';
            paginationHTML += `<li class="page-item ${activeClass}">
                <a class="page-link" href="#" data-page="${i}">${i}</a>
            </li>`;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHTML += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
            paginationHTML += `<li class="page-item">
                <a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a>
            </li>`;
        }

        // 下一页
        if (this.currentPage < totalPages) {
            paginationHTML += `<li class="page-item">
                <a class="page-link" href="#" data-page="${this.currentPage + 1}">下一页</a>
            </li>`;
        }

        paginationHTML += '</ul></nav>';
        container.innerHTML = paginationHTML;

        // 绑定分页事件
        container.addEventListener('click', (e) => {
            e.preventDefault();
            if (e.target.classList.contains('page-link')) {
                const page = parseInt(e.target.dataset.page);
                if (page && page !== this.currentPage) {
                    this.currentPage = page;
                    this.updateUI();
                }
            }
        });
    }

    /**
     * 更新统计信息
     */
    updateStats() {
        // 这里可以添加各种统计信息的更新逻辑
        // 比如总商品数、可用商品数、缺货商品数等
    }

    /**
     * 更新用户信息
     */
    updateUserinfo() {
        const user = AuthService.getCurrentUser();
        if (user) {
            const usernameElement = document.querySelector('.username');
            if (usernameElement) {
                usernameElement.textContent = user.profile?.name || user.username;
            }
        }
    }

    /**
     * 工具方法 - 防抖
     */
    debounce(func, wait) {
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

    /**
     * 获取状态样式类
     */
    getStatusClass(status) {
        const statusClasses = {
            'available': 'bg-success',
            'out_of_stock': 'bg-warning',
            'discontinued': 'bg-danger'
        };
        return statusClasses[status] || 'bg-secondary';
    }

    /**
     * 获取状态文本
     */
    getStatusText(status) {
        const statusTexts = {
            'available': '可用',
            'out_of_stock': '缺货',
            'discontinued': '已下架'
        };
        return statusTexts[status] || '未知';
    }

    /**
     * 获取分类文本
     */
    getCategoryText(category) {
        const categoryTexts = {
            'top': '上装',
            'bottom': '下装',
            'shoes': '鞋子',
            'accessories': '配饰'
        };
        return categoryTexts[category] || '其他';
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 等待所有必要的脚本加载完成
    if (typeof AuthService !== 'undefined' && typeof StorageManager !== 'undefined' && typeof Utils !== 'undefined') {
        window.productManager = new ProductManager();
    } else {
        console.error('缺少必要的依赖类');
        Utils.showToast('页面加载失败，请刷新页面重试', 'error');
    }
});