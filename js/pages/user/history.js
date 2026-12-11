// 服装智能搭配与管理系统 - 搭配历史页面
document.addEventListener('DOMContentLoaded', function() {
    // 检查登录状态
    if (!AuthService.isLoggedIn()) {
        Utils.showModal('需要登录', '请先登录后再访问此页面', 'warning', () => {
            AuthService.redirect('../login.html');
        });
        return;
    }

    // 获取当前用户信息
    const currentUser = AuthService.getCurrentUser();
    if (currentUser) {
        // 更新页面上的用户名显示
        const navUsername = document.getElementById('navUsername');
        if (navUsername) {
            navUsername.textContent = currentUser.username;
        }
    }

    // 退出登录现在由 common.js 统一处理

    // 页面状态管理
    let currentPage = 1;
    const pageSize = 12;
    let allFittings = [];
    let filteredFittings = [];
    let selectedFittings = new Set();

    // DOM元素引用
    const elements = {
        fittingsContainer: document.getElementById('fittingsContainer'),
        searchInput: document.getElementById('searchInput'),
        occasionFilter: document.getElementById('occasionFilter'),
        seasonFilter: document.getElementById('seasonFilter'),
        sortBy: document.getElementById('sortBy'),
        filterBtn: document.getElementById('filterBtn'),
        resetBtn: document.getElementById('resetBtn'),
        gridViewBtn: document.getElementById('gridViewBtn'),
        listViewBtn: document.getElementById('listViewBtn'),
        batchDeleteBtn: document.getElementById('batchDeleteBtn'),
        batchShareBtn: document.getElementById('batchShareBtn'),
        batchExportBtn: document.getElementById('batchExportBtn'),
        exportHistoryBtn: document.getElementById('exportHistoryBtn'),
        totalCount: document.getElementById('totalCount'),
        totalFittings: document.getElementById('totalFittings'),
        savedFittings: document.getElementById('savedFittings'),
        sharedFittings: document.getElementById('sharedFittings'),
        avgRating: document.getElementById('avgRating'),
        paginationInfo: document.getElementById('paginationInfo'),
        paginationControls: document.getElementById('paginationControls'),
        pageSizeSelect: document.getElementById('pageSize')
    };

    // 初始化页面
    async function initPage() {
        try {
            await loadFittings();
            updateStatistics();
            renderFittings();
            bindEvents();
        } catch (error) {
            console.error('页面初始化失败:', error);
            Utils.showToast('页面加载失败', 'error');
        }
    }

    // 加载搭配数据
    async function loadFittings() {
        try {
            // 从存储中获取用户的搭配数据
            const userFittings = StorageManager.getUserFittings(currentUser.id) || [];
            allFittings = userFittings;
            filteredFittings = [...allFittings];

            console.log('加载到搭配数据:', allFittings.length, '条');
        } catch (error) {
            console.error('加载搭配数据失败:', error);
            Utils.showToast('加载数据失败', 'error');
        }
    }

    // 更新统计信息
    function updateStatistics() {
        if (!allFittings.length) {
            elements.totalFittings.textContent = '0';
            elements.savedFittings.textContent = '0';
            elements.sharedFittings.textContent = '0';
            elements.avgRating.textContent = '-';
            return;
        }

        const total = allFittings.length;
        const saved = allFittings.filter(f => f.saved).length;
        const shared = allFittings.filter(f => f.shared).length;
        const ratings = allFittings.filter(f => f.rating).map(f => f.rating);
        const avgRating = ratings.length > 0
            ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
            : '-';

        elements.totalFittings.textContent = total;
        elements.savedFittings.textContent = saved;
        elements.sharedFittings.textContent = shared;
        elements.avgRating.textContent = avgRating;
        elements.totalCount.textContent = filteredFittings.length;
    }

    // 绑定事件
    function bindEvents() {
        // 搜索功能
        if (elements.searchInput) {
            elements.searchInput.addEventListener('input', debounce(handleSearch, 300));
        }

        // 筛选功能
        if (elements.filterBtn) {
            elements.filterBtn.addEventListener('click', handleFilter);
        }

        if (elements.resetBtn) {
            elements.resetBtn.addEventListener('click', handleReset);
        }

        // 排序功能
        if (elements.sortBy) {
            elements.sortBy.addEventListener('change', handleSort);
        }

        // 视图切换
        if (elements.gridViewBtn) {
            elements.gridViewBtn.addEventListener('click', () => setViewMode('grid'));
        }

        if (elements.listViewBtn) {
            elements.listViewBtn.addEventListener('click', () => setViewMode('list'));
        }

        // 批量操作
        if (elements.batchDeleteBtn) {
            elements.batchDeleteBtn.addEventListener('click', handleBatchDelete);
        }

        if (elements.batchShareBtn) {
            elements.batchShareBtn.addEventListener('click', handleBatchShare);
        }

        if (elements.batchExportBtn) {
            elements.batchExportBtn.addEventListener('click', handleBatchExport);
        }

        if (elements.exportHistoryBtn) {
            elements.exportHistoryBtn.addEventListener('click', handleExportHistory);
        }

        // 每页显示数量
        if (elements.pageSizeSelect) {
            elements.pageSizeSelect.addEventListener('change', handlePageSizeChange);
        }
    }

    // 渲染搭配列表
    function renderFittings() {
        if (!elements.fittingsContainer) return;

        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const pageFittings = filteredFittings.slice(startIndex, endIndex);

        if (pageFittings.length === 0) {
            elements.fittingsContainer.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
                    <h5>没有找到搭配记录</h5>
                    <p class="text-muted">尝试调整筛选条件或创建新的搭配方案</p>
                    <a href="index.html" class="btn btn-primary">
                        <i class="fas fa-plus me-2"></i>创建新搭配
                    </a>
                </div>
            `;
            updatePagination();
            return;
        }

        let html = '<div class="fittings-grid">';
        pageFittings.forEach(fitting => {
            html += renderFittingCard(fitting);
        });
        html += '</div>';

        elements.fittingsContainer.innerHTML = html;
        bindFittingEvents();
        updatePagination();
    }

    // 渲染搭配卡片
    function renderFittingCard(fitting) {
        const firstProduct = fitting.products?.[0]?.product;
        const isSelected = selectedFittings.has(fitting.id);
        const createdDate = new Date(fitting.created_at).toLocaleDateString('zh-CN');
        const score = fitting.score || 0;

        return `
            <div class="fitting-card ${isSelected ? 'selected' : ''}" data-fitting-id="${fitting.id}">
                <div class="fitting-header">
                    <div class="form-check">
                        <input class="form-check-input fitting-checkbox" type="checkbox"
                               data-fitting-id="${fitting.id}" ${isSelected ? 'checked' : ''}>
                    </div>
                    <div class="fitting-title">${fitting.name || '未命名搭配'}</div>
                    <div class="fitting-score">
                        <i class="fas fa-star text-warning"></i> ${score}
                    </div>
                </div>

                <div class="fitting-body">
                    <div class="fitting-images">
                        ${firstProduct ? `
                            <img src="${firstProduct.images?.[0] || '../assets/images/placeholder.png'}"
                                 class="fitting-main-image" alt="${firstProduct.name}">
                        ` : `
                            <div class="fitting-placeholder">
                                <i class="fas fa-image"></i>
                            </div>
                        `}
                        <div class="fitting-count">
                            ${fitting.products?.length || 0} 件商品
                        </div>
                    </div>

                    <div class="fitting-info">
                        <div class="fitting-meta">
                            <span class="fitting-date"><i class="fas fa-calendar"></i> ${createdDate}</span>
                            ${fitting.occasion ? `<span class="fitting-occasion">${fitting.occasion}</span>` : ''}
                        </div>
                        ${fitting.notes ? `<p class="fitting-notes">${fitting.notes}</p>` : ''}
                    </div>
                </div>

                <div class="fitting-actions">
                    <button class="btn btn-sm btn-outline-primary view-btn" data-fitting-id="${fitting.id}">
                        <i class="fas fa-eye"></i> 查看
                    </button>
                    <button class="btn btn-sm btn-outline-success recreate-btn" data-fitting-id="${fitting.id}">
                        <i class="fas fa-redo"></i> 重新搭配
                    </button>
                    <button class="btn btn-sm btn-outline-info share-btn" data-fitting-id="${fitting.id}">
                        <i class="fas fa-share"></i> 分享
                    </button>
                    <button class="btn btn-sm btn-outline-danger delete-btn" data-fitting-id="${fitting.id}">
                        <i class="fas fa-trash"></i> 删除
                    </button>
                </div>
            </div>
        `;
    }

    // 绑定搭配卡片事件
    function bindFittingEvents() {
        // 复选框事件
        document.querySelectorAll('.fitting-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const fittingId = this.dataset.fittingId;
                if (this.checked) {
                    selectedFittings.add(fittingId);
                } else {
                    selectedFittings.delete(fittingId);
                }
                updateBatchActions();
            });
        });

        // 查看按钮
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const fittingId = this.dataset.fittingId;
                viewFitting(fittingId);
            });
        });

        // 重新搭配按钮
        document.querySelectorAll('.recreate-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const fittingId = this.dataset.fittingId;
                recreateFitting(fittingId);
            });
        });

        // 分享按钮
        document.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const fittingId = this.dataset.fittingId;
                shareFitting(fittingId);
            });
        });

        // 删除按钮
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const fittingId = this.dataset.fittingId;
                deleteFitting(fittingId);
            });
        });
    }

    // 查看搭配详情
    function viewFitting(fittingId) {
        const fitting = allFittings.find(f => f.id === fittingId);
        if (!fitting) return;

        // 这里可以显示搭配详情模态框
        Utils.showToast('查看搭配功能开发中...', 'info');
    }

    // 重新搭配
    function recreateFitting(fittingId) {
        const fitting = allFittings.find(f => f.id === fittingId);
        if (!fitting) return;

        // 将搭配数据保存到sessionStorage，然后跳转到搭配页面
        sessionStorage.setItem('recreate_fitting', JSON.stringify(fitting));
        AuthService.redirect('index.html');
    }

    // 分享搭配
    function shareFitting(fittingId) {
        const fitting = allFittings.find(f => f.id === fittingId);
        if (!fitting) return;

        // 这里可以显示分享模态框
        Utils.showToast('分享功能开发中...', 'info');
    }

    // 删除搭配
    function deleteFitting(fittingId) {
        if (!confirm('确定要删除这个搭配方案吗？')) return;

        try {
            const result = StorageManager.deleteFitting(fittingId);
            if (result) {
                Utils.showToast('删除成功', 'success');
                allFittings = allFittings.filter(f => f.id !== fittingId);
                filteredFittings = filteredFittings.filter(f => f.id !== fittingId);
                updateStatistics();
                renderFittings();
            } else {
                Utils.showToast('删除失败', 'error');
            }
        } catch (error) {
            console.error('删除搭配失败:', error);
            Utils.showToast('删除失败', 'error');
        }
    }

    // 搜索处理
    function handleSearch() {
        const searchTerm = elements.searchInput.value.toLowerCase().trim();
        applyFilters(searchTerm);
    }

    // 筛选处理
    function handleFilter() {
        const searchTerm = elements.searchInput.value.toLowerCase().trim();
        applyFilters(searchTerm);
    }

    // 重置筛选
    function handleReset() {
        if (elements.searchInput) elements.searchInput.value = '';
        if (elements.occasionFilter) elements.occasionFilter.value = '';
        if (elements.seasonFilter) elements.seasonFilter.value = '';
        if (elements.sortBy) elements.sortBy.value = 'created_at';

        currentPage = 1;
        applyFilters();
    }

    // 应用筛选条件
    function applyFilters(searchTerm = '') {
        const occasion = elements.occasionFilter?.value || '';
        const season = elements.seasonFilter?.value || '';

        filteredFittings = allFittings.filter(fitting => {
            // 搜索筛选
            if (searchTerm && !fitting.name.toLowerCase().includes(searchTerm)) {
                return false;
            }

            // 场合筛选
            if (occasion && fitting.occasion !== occasion) {
                return false;
            }

            // 季节筛选
            if (season && fitting.season !== season) {
                return false;
            }

            return true;
        });

        // 应用排序
        handleSort();

        updateStatistics();
        currentPage = 1;
        renderFittings();
    }

    // 排序处理
    function handleSort() {
        const sortBy = elements.sortBy?.value || 'created_at';

        filteredFittings.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return (a.name || '').localeCompare(b.name || '', 'zh-CN');
                case 'score':
                    return (b.score || 0) - (a.score || 0);
                case 'created_at':
                default:
                    return new Date(b.created_at) - new Date(a.created_at);
            }
        });

        renderFittings();
    }

    // 设置视图模式
    function setViewMode(mode) {
        if (mode === 'grid') {
            elements.gridViewBtn?.classList.add('active');
            elements.listViewBtn?.classList.remove('active');
        } else {
            elements.listViewBtn?.classList.add('active');
            elements.gridViewBtn?.classList.remove('active');
        }
        // 这里可以切换视图样式
    }

    // 更新批量操作按钮状态
    function updateBatchActions() {
        const hasSelection = selectedFittings.size > 0;

        if (elements.batchDeleteBtn) {
            elements.batchDeleteBtn.disabled = !hasSelection;
        }
        if (elements.batchShareBtn) {
            elements.batchShareBtn.disabled = !hasSelection;
        }
        if (elements.batchExportBtn) {
            elements.batchExportBtn.disabled = !hasSelection;
        }
    }

    // 批量删除
    function handleBatchDelete() {
        if (selectedFittings.size === 0) {
            Utils.showToast('请先选择要删除的搭配', 'warning');
            return;
        }

        if (!confirm(`确定要删除选中的 ${selectedFittings.size} 个搭配方案吗？`)) return;

        try {
            let deletedCount = 0;
            selectedFittings.forEach(fittingId => {
                const result = StorageManager.deleteFitting(fittingId);
                if (result) deletedCount++;
            });

            Utils.showToast(`成功删除 ${deletedCount} 个搭配方案`, 'success');

            // 更新数据
            allFittings = allFittings.filter(f => !selectedFittings.has(f.id));
            selectedFittings.clear();

            applyFilters();
        } catch (error) {
            console.error('批量删除失败:', error);
            Utils.showToast('批量删除失败', 'error');
        }
    }

    // 批量分享
    function handleBatchShare() {
        if (selectedFittings.size === 0) {
            Utils.showToast('请先选择要分享的搭配', 'warning');
            return;
        }

        Utils.showToast('批量分享功能开发中...', 'info');
    }

    // 批量导出
    function handleBatchExport() {
        if (selectedFittings.size === 0) {
            Utils.showToast('请先选择要导出的搭配', 'warning');
            return;
        }

        exportFittings(Array.from(selectedFittings));
    }

    // 导出历史记录
    function handleExportHistory() {
        exportFittings(filteredFittings.map(f => f.id));
    }

    // 导出搭配数据
    function exportFittings(fittingIds) {
        try {
            const fittingsToExport = allFittings.filter(f => fittingIds.includes(f.id));
            const exportData = {
                export_date: new Date().toISOString(),
                user: currentUser.username,
                total_fittings: fittingsToExport.length,
                fittings: fittingsToExport
            };

            const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                type: 'application/json'
            });

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `搭配历史_${new Date().toLocaleDateString('zh-CN')}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            Utils.showToast('导出成功', 'success');
        } catch (error) {
            console.error('导出失败:', error);
            Utils.showToast('导出失败', 'error');
        }
    }

    // 每页显示数量变化
    function handlePageSizeChange() {
        const newSize = parseInt(elements.pageSizeSelect.value) || 12;
        if (newSize !== pageSize) {
            currentPage = 1;
            renderFittings();
        }
    }

    // 更新分页信息
    function updatePagination() {
        const totalItems = filteredFittings.length;
        const totalPages = Math.ceil(totalItems / pageSize);
        const startIndex = (currentPage - 1) * pageSize + 1;
        const endIndex = Math.min(currentPage * pageSize, totalItems);

        // 更新分页信息
        if (elements.paginationInfo) {
            elements.paginationInfo.textContent = `显示第 ${startIndex}-${endIndex} 项，共 ${totalItems} 项`;
        }

        // 更新分页控件
        if (elements.paginationControls) {
            let paginationHTML = '';

            // 上一页
            if (currentPage > 1) {
                paginationHTML += `<button class="btn btn-outline-secondary btn-sm me-1" onclick="goToPage(${currentPage - 1})">上一页</button>`;
            }

            // 页码按钮
            for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
                const activeClass = i === currentPage ? 'active' : '';
                paginationHTML += `<button class="btn btn-outline-secondary btn-sm me-1 ${activeClass}" onclick="goToPage(${i})">${i}</button>`;
            }

            // 下一页
            if (currentPage < totalPages) {
                paginationHTML += `<button class="btn btn-outline-secondary btn-sm" onclick="goToPage(${currentPage + 1})">下一页</button>`;
            }

            elements.paginationControls.innerHTML = paginationHTML;
        }
    }

    // 跳转到指定页面
    window.goToPage = function(page) {
        currentPage = page;
        renderFittings();
    };

    // 防抖函数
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

    // 初始化页面
    initPage();

    console.log('搭配历史页面初始化完成');
});