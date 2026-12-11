// 服装智能搭配与管理系统 - 管理员页面通用功能
class AdminPageCommon {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    /**
     * 初始化通用功能
     */
    init() {
        // 检查登录状态和权限
        if (!this.checkAdminPermission()) {
            return; // 如果权限检查失败，不继续初始化
        }

        // 绑定通用事件
        this.bindCommonEvents();

        // 更新用户界面
        this.updateUserInterface();
    }

    /**
     * 检查管理员权限
     */
    checkAdminPermission() {
        console.log('🔍 检查管理员权限...');

        // 检查必要的类是否加载
        if (typeof AuthService === 'undefined') {
            console.error('❌ AuthService 未加载');
            alert('系统组件未加载完成，请刷新页面重试');
            return false;
        }

        if (typeof Utils === 'undefined') {
            console.error('❌ Utils 未加载');
            alert('系统组件未加载完成，请刷新页面重试');
            return false;
        }

        // 检查是否登录
        if (!AuthService.isLoggedIn()) {
            console.log('❌ 用户未登录');
            if (confirm('需要登录才能访问此页面，是否跳转到登录页面？')) {
                AuthService.redirect('../login.html');
            }
            return false;
        }

        console.log('✅ 用户已登录');

        // 检查管理员权限
        if (!AuthService.isAdmin()) {
            const currentUser = AuthService.getCurrentUser();
            console.log('❌ 用户不是管理员，当前角色:', currentUser?.role);

            if (confirm('需要管理员权限才能访问此页面，是否跳转到首页？')) {
                AuthService.redirect('../index.html');
            }
            return false;
        }

        console.log('✅ 管理员权限检查通过');

        this.currentUser = AuthService.getCurrentUser();
        console.log('✅ 当前管理员用户:', this.currentUser.username);

        return true;
    }

    /**
     * 绑定通用事件
     */
    bindCommonEvents() {
        // 绑定退出登录按钮
        this.bindLogoutEvents();

        // 绑定侧边栏切换
        this.bindSidebarEvents();

        // 绑定键盘快捷键
        this.bindKeyboardEvents();
    }

    /**
     * 绑定退出登录事件
     */
    bindLogoutEvents() {
        // 查找所有退出登录按钮
        const logoutBtns = document.querySelectorAll('#logoutBtn, #headerLogoutBtn, [data-action="logout"]');

        logoutBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleLogout();
            });
        });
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
                const result = AuthService.logout();
                if (result.success) {
                    Utils.showToast('退出登录成功', 'success');
                    setTimeout(() => {
                        AuthService.redirect('../index.html');
                    }, 1000);
                } else {
                    Utils.showToast('退出登录失败', 'error');
                }
            }
        );
    }

    /**
     * 绑定侧边栏事件
     */
    bindSidebarEvents() {
        // 移动端侧边栏切换
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        const sidebar = document.getElementById('adminSidebar');

        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', () => {
                this.closeSidebar();
            });
        }

        // 设置和分析链接
        const settingsLink = document.getElementById('settingsLink');
        const analyticsLink = document.getElementById('analyticsLink');

        if (settingsLink) {
            settingsLink.addEventListener('click', (e) => {
                e.preventDefault();
                Utils.showToast('系统设置功能开发中...', 'info');
            });
        }

        if (analyticsLink) {
            analyticsLink.addEventListener('click', (e) => {
                e.preventDefault();
                Utils.showToast('数据分析功能开发中...', 'info');
            });
        }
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
     * 绑定键盘快捷键
     */
    bindKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + L 快速退出登录
            if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
                e.preventDefault();
                this.handleLogout();
            }

            // Ctrl/Cmd + D 跳转到仪表盘
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                e.preventDefault();
                AuthService.redirect('index.html');
            }

            // Ctrl/Cmd + P 跳转到商品管理
            if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
                e.preventDefault();
                AuthService.redirect('product_manage.html');
            }

            // Ctrl/Cmd + U 跳转到用户管理
            if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
                e.preventDefault();
                AuthService.redirect('user_manage.html');
            }

            // Ctrl/Cmd + M 切换侧边栏（移动端）
            if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
                e.preventDefault();
                this.toggleSidebar();
            }
        });
    }

    /**
     * 更新用户界面
     */
    updateUserInterface() {
        if (!this.currentUser) return;

        // 更新用户名显示
        this.updateUsernameDisplay();

        // 更新用户头像
        this.updateUserAvatar();

        // 更新用户权限显示
        this.updateUserRole();
    }

    /**
     * 更新用户名显示
     */
    updateUsernameDisplay() {
        const usernameElements = document.querySelectorAll('.username, [data-field="username"]');
        usernameElements.forEach(element => {
            if (element) {
                element.textContent = this.currentUser.profile?.name || this.currentUser.username;
            }
        });
    }

    /**
     * 更新用户头像
     */
    updateUserAvatar() {
        const avatarElements = document.querySelectorAll('.user-avatar, img[alt="用户头像"]');
        const avatarSrc = this.currentUser.profile?.avatar || '../assets/images/default-avatar.png';

        avatarElements.forEach(element => {
            if (element && element.tagName === 'IMG') {
                element.src = avatarSrc;
            }
        });
    }

    /**
     * 更新用户权限显示
     */
    updateUserRole() {
        const roleElements = document.querySelectorAll('[data-field="role"], .user-role');
        roleElements.forEach(element => {
            if (element) {
                element.textContent = '管理员';
            }
        });
    }

    /**
     * 显示管理员信息
     */
    showAdminInfo() {
        if (!this.currentUser) return;

        const adminInfo = `
            用户名: ${this.currentUser.username}
            姓名: ${this.currentUser.profile?.name || '未设置'}
            邮箱: ${this.currentUser.email || '未设置'}
            角色: 管理员
            注册时间: ${this.currentUser.profile?.created_at ? new Date(this.currentUser.profile.created_at).toLocaleDateString('zh-CN') : '未知'}
            最后登录: ${this.currentUser.profile?.last_login ? new Date(this.currentUser.profile.last_login).toLocaleDateString('zh-CN') : '未知'}
        `;

        console.log('当前管理员信息:', adminInfo);
        return adminInfo;
    }

    /**
     * 检查管理员权限
     */
    checkPermission(permission) {
        // 管理员拥有所有权限
        return this.currentUser && this.currentUser.role === 'admin';
    }

    /**
     * 显示消息提示
     */
    showMessage(type, title, message) {
        Utils.showToast(`${title}: ${message}`, type);
    }

    /**
     * 确认对话框
     */
    confirm(title, message, callback) {
        Utils.showModal(title, message, 'warning', callback);
    }

    /**
     * 加载指示器
     */
    showLoading(message = '加载中...') {
        // 创建加载指示器
        const loadingHTML = `
            <div class="admin-loading-overlay" id="adminLoadingOverlay">
                <div class="admin-loading-spinner">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <div class="loading-text">${message}</div>
                </div>
            </div>
        `;

        // 添加到页面
        const loadingElement = document.createElement('div');
        loadingElement.innerHTML = loadingHTML;
        document.body.appendChild(loadingElement);

        // 显示加载指示器
        setTimeout(() => {
            const overlay = document.getElementById('adminLoadingOverlay');
            if (overlay) {
                overlay.style.opacity = '1';
            }
        }, 10);
    }

    /**
     * 隐藏加载指示器
     */
    hideLoading() {
        const overlay = document.getElementById('adminLoadingOverlay');
        if (overlay) {
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.remove();
            }, 300);
        }
    }

    /**
     * 格式化日期
     */
    formatDate(dateString, format = 'YYYY-MM-DD') {
        if (!dateString) return '-';

        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        switch (format) {
            case 'YYYY-MM-DD':
                return `${year}-${month}-${day}`;
            case 'YYYY/MM/DD':
                return `${year}/${month}/${day}`;
            case 'MM-DD':
                return `${month}-${day}`;
            default:
                return date.toLocaleDateString('zh-CN');
        }
    }

    /**
     * 格式化文件大小
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';

        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * 获取统计数据
     */
    getSystemStats() {
        try {
            const allUsers = StorageManager.getAllUsers() || [];
            const allProducts = StorageManager.getAllProducts() || [];
            const allFittings = StorageManager.getAllFittings() || [];

            return {
                totalUsers: allUsers.length,
                activeUsers: allUsers.filter(user => user.status === 'active').length,
                totalProducts: allProducts.length,
                availableProducts: allProducts.filter(product => product.status === 'available').length,
                totalFittings: allFittings.length,
                recentActivity: this.getRecentActivity()
            };
        } catch (error) {
            console.error('获取统计数据失败:', error);
            return {
                totalUsers: 0,
                activeUsers: 0,
                totalProducts: 0,
                availableProducts: 0,
                totalFittings: 0,
                recentActivity: []
            };
        }
    }

    /**
     * 获取最近活动
     */
    getRecentActivity() {
        // 这里可以实现获取最近系统活动的逻辑
        return [];
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 等待必要的脚本加载完成
    if (typeof AuthService !== 'undefined' && typeof Utils !== 'undefined') {
        window.adminPageCommon = new AdminPageCommon();

        // 初始化 Bootstrap dropdowns
        initializeBootstrapComponents();
    } else {
        console.error('缺少必要的依赖类');
    }
});

// 初始化 Bootstrap 组件
function initializeBootstrapComponents() {
    try {
        console.log('🔧 初始化管理员页面 Bootstrap 组件...');

        // 检查 Bootstrap 是否可用
        if (typeof bootstrap === 'undefined') {
            console.warn('⚠️ Bootstrap 未加载，跳过组件初始化');
            return;
        }

        // 初始化所有 dropdown
        const dropdownElements = document.querySelectorAll('[data-bs-toggle="dropdown"]');
        let initializedDropdowns = 0;
        dropdownElements.forEach(element => {
            try {
                // 确保元素有必要的属性
                if (!element.getAttribute('aria-expanded')) {
                    element.setAttribute('aria-expanded', 'false');
                }

                new bootstrap.Dropdown(element);
                initializedDropdowns++;
            } catch (error) {
                console.warn('Dropdown 初始化失败:', error, element);
            }
        });

        // 初始化所有 tooltip（可选）
        const tooltipElements = document.querySelectorAll('[data-bs-toggle="tooltip"]');
        let initializedTooltips = 0;
        tooltipElements.forEach(element => {
            try {
                new bootstrap.Tooltip(element);
                initializedTooltips++;
            } catch (error) {
                console.warn('Tooltip 初始化失败:', error, element);
            }
        });

        // 初始化所有 modal
        const modalElements = document.querySelectorAll('.modal');
        let initializedModals = 0;
        modalElements.forEach(element => {
            try {
                new bootstrap.Modal(element);
                initializedModals++;
            } catch (error) {
                console.warn('Modal 初始化失败:', error, element);
            }
        });

        console.log(`✅ 管理员页面 Bootstrap 组件初始化完成: ${initializedDropdowns} 个 dropdowns, ${initializedTooltips} 个 tooltips, ${initializedModals} 个 modals`);

    } catch (error) {
        console.error('❌ 管理员页面 Bootstrap 组件初始化失败:', error);
        initializeFallbackComponents();
    }
}

// 备用组件初始化（当 Bootstrap 不可用时）
function initializeFallbackComponents() {
    console.log('🔧 管理员页面使用备用组件初始化...');

    // 备用 dropdown 处理
    document.addEventListener('click', function(e) {
        const dropdownToggle = e.target.closest('[data-bs-toggle="dropdown"]');
        if (dropdownToggle) {
            e.preventDefault();
            const dropdownMenu = dropdownToggle.nextElementSibling ||
                                dropdownToggle.parentElement.querySelector('.dropdown-menu');

            if (dropdownMenu) {
                // 切换显示状态
                const isVisible = dropdownMenu.style.display === 'block';
                dropdownMenu.style.display = isVisible ? 'none' : 'block';

                // 更新 aria-expanded 属性
                dropdownToggle.setAttribute('aria-expanded', !isVisible);

                // 点击其他地方关闭
                if (!isVisible) {
                    setTimeout(() => {
                        document.addEventListener('click', function closeDropdown(e) {
                            if (!dropdownToggle.contains(e.target) && !dropdownMenu.contains(e.target)) {
                                dropdownMenu.style.display = 'none';
                                dropdownToggle.setAttribute('aria-expanded', 'false');
                                document.removeEventListener('click', closeDropdown);
                            }
                        });
                    }, 100);
                }
            }
        }
    });

    console.log('✅ 管理员页面备用组件初始化完成');
}

// 导出到全局作用域
window.AdminPageCommon = AdminPageCommon;