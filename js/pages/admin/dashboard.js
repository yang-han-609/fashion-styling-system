// 服装智能搭配与管理系统 - 管理员仪表板
class AdminDashboard {
    constructor() {
        this.config = window.APP_CONFIG;
        this.stats = {
            totalUsers: 0,
            totalProducts: 0,
            totalFittings: 0,
            activeUsers: 0
        };

        this.init();
    }

    /**
     * 初始化仪表板
     */
    async init() {
        try {
            // 检查用户权限
            if (!this.checkPermissions()) {
                return;
            }

            // 加载数据
            await this.loadDashboardData();

            // 绑定事件
            this.bindEvents();

            // 更新UI
            this.updateDashboard();

        } catch (error) {
            console.error('仪表板初始化失败:', error);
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
     * 加载仪表板数据
     */
    async loadDashboardData() {
        try {
            // 获取统计数据
            const allUsers = StorageManager.getAllUsers() || [];
            const allProducts = StorageManager.getAllProducts() || [];
            const allFittings = StorageManager.getAllFittings() || [];

            this.stats = {
                totalUsers: allUsers.length,
                totalProducts: allProducts.length,
                totalFittings: allFittings.length,
                activeUsers: allUsers.filter(user => user.status === 'active').length
            };

            // 获取最近活动
            this.recentActivities = this.getRecentActivities(allUsers, allProducts, allFittings);

        } catch (error) {
            console.error('加载仪表板数据失败:', error);
            throw error;
        }
    }

    /**
     * 获取最近活动
     */
    getRecentActivities(users, products, fittings) {
        const activities = [];

        // 添加用户注册活动
        users.forEach(user => {
            if (user.profile && user.profile.created_at) {
                activities.push({
                    type: 'user_register',
                    title: '新用户注册',
                    description: `${user.profile.name || user.username} 注册了账户`,
                    time: new Date(user.profile.created_at),
                    icon: 'user-plus',
                    color: 'success'
                });
            }
        });

        // 添加商品添加活动
        products.forEach(product => {
            if (product.created_at) {
                activities.push({
                    type: 'product_add',
                    title: '商品添加',
                    description: `商品 "${product.name}" 已添加`,
                    time: new Date(product.created_at),
                    icon: 'box',
                    color: 'primary'
                });
            }
        });

        // 添加搭配创建活动
        fittings.forEach(fitting => {
            if (fitting.created_at) {
                activities.push({
                    type: 'fitting_create',
                    title: '搭配创建',
                    description: `新的搭配方案已创建`,
                    time: new Date(fitting.created_at),
                    icon: 'magic',
                    color: 'info'
                });
            }
        });

        // 按时间排序，返回最近的10条
        return activities
            .sort((a, b) => b.time - a.time)
            .slice(0, 10);
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 退出登录按钮现在由 common.js 统一处理

        // 快捷操作按钮
        const quickAddProduct = document.getElementById('quickAddProduct');
        const quickManageUsers = document.getElementById('quickManageUsers');
        const quickViewAnalytics = document.getElementById('quickViewAnalytics');

        if (quickAddProduct) quickAddProduct.addEventListener('click', () => {
            AuthService.redirect('product_manage.html');
        });

        if (quickManageUsers) quickManageUsers.addEventListener('click', () => {
            AuthService.redirect('user_manage.html');
        });

        if (quickViewAnalytics) quickViewAnalytics.addEventListener('click', () => {
            Utils.showToast('数据分析功能开发中...', 'info');
        });

        // 移动端侧边栏切换
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebarOverlay = document.getElementById('sidebarOverlay');

        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', this.toggleSidebar.bind(this));
        }
        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', this.closeSidebar.bind(this));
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
     * 更新仪表板显示
     */
    updateDashboard() {
        this.updateStatCards();
        this.updateChart();
        this.updateActivityList();
        this.updateUserinfo();
    }

    /**
     * 更新统计卡片
     */
    updateStatCards() {
        const statCards = [
            { id: 'totalUsers', value: this.stats.totalUsers, icon: 'users', color: 'primary' },
            { id: 'totalProducts', value: this.stats.totalProducts, icon: 'box', color: 'success' },
            { id: 'totalFittings', value: this.stats.totalFittings, icon: 'magic', color: 'info' },
            { id: 'activeUsers', value: this.stats.activeUsers, icon: 'user-check', color: 'warning' }
        ];

        statCards.forEach(card => {
            const element = document.getElementById(card.id);
            if (element) {
                element.textContent = card.value;
            }
        });
    }

    /**
     * 更新图表
     */
    updateChart() {
        // 这里可以添加图表初始化逻辑
        // 比如使用Chart.js或其他图表库
        console.log('图表功能开发中...');
    }

    /**
     * 更新活动列表
     */
    updateActivityList() {
        const container = document.getElementById('recentActivities');
        if (!container || !this.recentActivities) return;

        if (this.recentActivities.length === 0) {
            container.innerHTML = `
                <div class="text-center text-muted py-3">
                    <i class="fas fa-clock fa-2x mb-2"></i>
                    <p>暂无最近活动</p>
                </div>
            `;
            return;
        }

        const activitiesHTML = this.recentActivities.map(activity => {
            const timeAgo = this.getTimeAgo(activity.time);
            return `
                <div class="activity-item">
                    <div class="activity-icon bg-${activity.color}-light text-${activity.color}">
                        <i class="fas fa-${activity.icon}"></i>
                    </div>
                    <div class="activity-content">
                        <h6 class="activity-title">${activity.title}</h6>
                        <p class="activity-description">${activity.description}</p>
                        <small class="text-muted">${timeAgo}</small>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = activitiesHTML;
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
     * 处理退出登录
     */
    // 退出登录现在由 common.js 统一处理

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
     * 计算时间差
     */
    getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);

        if (seconds < 60) return '刚刚';
        if (seconds < 3600) return `${Math.floor(seconds / 60)} 分钟前`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} 小时前`;
        if (seconds < 2592000) return `${Math.floor(seconds / 86400)} 天前`;

        return date.toLocaleDateString('zh-CN');
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 等待所有必要的脚本加载完成
    if (typeof AuthService !== 'undefined' && typeof StorageManager !== 'undefined' && typeof Utils !== 'undefined') {
        window.adminDashboard = new AdminDashboard();
    } else {
        console.error('缺少必要的依赖类');
        Utils.showToast('页面加载失败，请刷新页面重试', 'error');
    }
});