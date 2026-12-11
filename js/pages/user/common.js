// 服装智能搭配与管理系统 - 用户页面通用功能
class UserPageCommon {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    /**
     * 初始化通用功能
     */
    init() {
        // 检查登录状态
        this.checkLoginStatus();

        // 绑定通用事件
        this.bindCommonEvents();

        // 更新用户界面
        this.updateUserInterface();
    }

    /**
     * 检查登录状态
     */
    checkLoginStatus() {
        // 确保 AuthService 和 Utils 可用
        if (typeof AuthService === 'undefined') {
            console.error('AuthService 未加载');
            this.showFallbackLoginMessage();
            return false;
        }

        if (!AuthService.isLoggedIn()) {
            if (typeof Utils !== 'undefined' && Utils.showModal) {
                Utils.showModal('需要登录', '请先登录后再访问此页面', 'warning', () => {
                    AuthService.redirect('../login.html');
                });
            } else {
                // 备用方法
                this.showFallbackLoginMessage();
            }
            return false;
        }

        this.currentUser = AuthService.getCurrentUser();
        return true;
    }

    /**
     * 显示备用登录消息
     */
    showFallbackLoginMessage() {
        const message = document.createElement('div');
        message.className = 'alert alert-warning alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
        message.style.zIndex = '9999';
        message.innerHTML = `
            <strong>需要登录</strong> 请先登录后再访问此页面
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        document.body.appendChild(message);

        // 3秒后自动跳转
        setTimeout(() => {
            if (typeof AuthService !== 'undefined') {
                AuthService.redirect('../login.html');
            } else {
                window.location.href = '../login.html';
            }
        }, 3000);
    }

    /**
     * 绑定通用事件
     */
    bindCommonEvents() {
        // 绑定退出登录按钮
        this.bindLogoutEvents();

        // 绑定导航栏链接
        this.bindNavigationEvents();

        // 绑定键盘快捷键
        this.bindKeyboardEvents();
    }

    /**
     * 绑定退出登录事件
     */
    bindLogoutEvents() {
        // 查找所有退出登录按钮
        const logoutBtns = document.querySelectorAll('#logoutBtn, [data-action="logout"]');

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
     * 绑定导航栏事件
     */
    bindNavigationEvents() {
        // 用户名点击跳转到个人中心
        const navUsername = document.getElementById('navUsername');
        if (navUsername) {
            navUsername.style.cursor = 'pointer';
            navUsername.addEventListener('click', () => {
                AuthService.redirect('profile.html');
            });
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

            // Ctrl/Cmd + P 跳转到个人中心
            if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
                e.preventDefault();
                AuthService.redirect('profile.html');
            }

            // Ctrl/Cmd + H 跳转到历史记录
            if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
                e.preventDefault();
                AuthService.redirect('history.html');
            }

            // Ctrl/Cmd + F 跳转到搭配中心
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                e.preventDefault();
                AuthService.redirect('index.html');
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
        const usernameElements = document.querySelectorAll('#navUsername, .username, [data-field="username"]');
        usernameElements.forEach(element => {
            if (element) {
                element.textContent = this.currentUser.username;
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
        const roleText = this.currentUser.role === 'admin' ? '管理员' : '普通用户';

        roleElements.forEach(element => {
            if (element) {
                element.textContent = roleText;
            }
        });
    }

    /**
     * 显示用户信息
     */
    showUserInfo() {
        if (!this.currentUser) return;

        const userInfo = `
            用户名: ${this.currentUser.username}
            邮箱: ${this.currentUser.email || '未设置'}
            角色: ${this.currentUser.role === 'admin' ? '管理员' : '普通用户'}
            注册时间: ${this.currentUser.profile?.created_at ? new Date(this.currentUser.profile.created_at).toLocaleDateString('zh-CN') : '未知'}
            最后登录: ${this.currentUser.profile?.last_login ? new Date(this.currentUser.profile.last_login).toLocaleDateString('zh-CN') : '未知'}
        `;

        console.log('当前用户信息:', userInfo);
        return userInfo;
    }

    /**
     * 检查用户权限
     */
    checkPermission(permission) {
        return AuthService.hasPermission(permission);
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
            <div class="loading-overlay" id="loadingOverlay">
                <div class="loading-spinner">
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
            const overlay = document.getElementById('loadingOverlay');
            if (overlay) {
                overlay.style.opacity = '1';
            }
        }, 10);
    }

    /**
     * 隐藏加载指示器
     */
    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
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
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 等待必要的脚本加载完成
    if (typeof AuthService !== 'undefined' && typeof Utils !== 'undefined') {
        window.userPageCommon = new UserPageCommon();

        // 初始化 Bootstrap dropdowns
        initializeBootstrapComponents();
    } else {
        console.error('缺少必要的依赖类');
    }
});

// 初始化 Bootstrap 组件
function initializeBootstrapComponents() {
    try {
        console.log('🔧 初始化 Bootstrap 组件...');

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

        console.log(`✅ Bootstrap 组件初始化完成: ${initializedDropdowns} 个 dropdowns, ${initializedTooltips} 个 tooltips, ${initializedModals} 个 modals`);

        // 添加全局事件监听，处理动态添加的组件
        document.addEventListener('click', function(e) {
            // 处理动态添加的 dropdown
            if (e.target.closest('[data-bs-toggle="dropdown"]')) {
                const dropdownElement = e.target.closest('[data-bs-toggle="dropdown"]');
                if (!dropdownElement.bootstrapDropdown) {
                    try {
                        dropdownElement.bootstrapDropdown = new bootstrap.Dropdown(dropdownElement);
                    } catch (error) {
                        console.warn('动态 Dropdown 初始化失败:', error);
                    }
                }
            }
        });

    } catch (error) {
        console.error('❌ Bootstrap 组件初始化失败:', error);

        // 提供备用方案
        initializeFallbackComponents();
    }
}

// 备用组件初始化（当 Bootstrap 不可用时）
function initializeFallbackComponents() {
    console.log('🔧 使用备用组件初始化...');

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

    console.log('✅ 备用组件初始化完成');
}

// 导出到全局作用域
window.UserPageCommon = UserPageCommon;