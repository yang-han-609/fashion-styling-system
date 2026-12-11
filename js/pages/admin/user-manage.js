// 服装智能搭配与管理系统 - 用户管理页面
class AdminUserManagePage {
    constructor() {
        this.currentUser = null;
        this.allUsers = [];
        this.filteredUsers = [];
        this.init();
    }

    /**
     * 初始化页面
     */
    init() {
        console.log('🔧 初始化用户管理页面...');

        // 通用检查由 common.js 处理
        if (!AuthService.isLoggedIn() || !AuthService.isAdmin()) {
            return;
        }

        this.currentUser = AuthService.getCurrentUser();

        // 加载用户数据
        this.loadUsers();

        // 绑定事件
        this.bindEvents();

        console.log('✅ 用户管理页面初始化完成');
    }

    /**
     * 加载用户数据
     */
    loadUsers() {
        try {
            this.allUsers = StorageManager.getAllUsers() || [];
            this.filteredUsers = [...this.allUsers];

            console.log('📊 加载用户数据:', this.allUsers.length, '个用户');
            this.renderUsers();
        } catch (error) {
            console.error('❌ 加载用户数据失败:', error);
        }
    }

    /**
     * 渲染用户列表
     */
    renderUsers() {
        const container = document.getElementById('usersTableBody') || document.getElementById('usersContainer');
        if (!container) {
            console.warn('⚠️ 用户列表容器不存在');
            return;
        }

        if (this.filteredUsers.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        <i class="fas fa-users fa-2x mb-2"></i>
                        <div>暂无用户数据</div>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        this.filteredUsers.forEach(user => {
            const statusClass = user.status === 'active' ? 'success' : 'danger';
            const statusText = user.status === 'active' ? '正常' : '禁用';
            const roleClass = user.role === 'admin' ? 'warning' : 'info';
            const roleText = user.role === 'admin' ? '管理员' : '普通用户';

            html += `
                <tr>
                    <td>${user.username}</td>
                    <td>${user.email || '-'}</td>
                    <td><span class="badge bg-${roleClass}">${roleText}</span></td>
                    <td><span class="badge bg-${statusClass}">${statusText}</span></td>
                    <td>${user.profile?.created_at ? new Date(user.profile.created_at).toLocaleDateString('zh-CN') : '-'}</td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-primary" onclick="viewUser('${user.id}')">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-outline-warning" onclick="editUser('${user.id}')">
                                <i class="fas fa-edit"></i>
                            </button>
                            ${user.role !== 'admin' ? `
                            <button class="btn btn-outline-danger" onclick="deleteUser('${user.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                            ` : ''}
                        </div>
                    </td>
                </tr>
            `;
        });

        container.innerHTML = html;
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });
        }

        // 状态筛选
        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.handleFilter('status', e.target.value);
            });
        }

        // 角色筛选
        const roleFilter = document.getElementById('roleFilter');
        if (roleFilter) {
            roleFilter.addEventListener('change', (e) => {
                this.handleFilter('role', e.target.value);
            });
        }

        // 添加用户按钮
        const addUserBtn = document.getElementById('addUserBtn');
        if (addUserBtn) {
            addUserBtn.addEventListener('click', () => {
                this.showAddUserModal();
            });
        }
    }

    /**
     * 处理搜索
     */
    handleSearch(searchTerm) {
        if (!searchTerm.trim()) {
            this.filteredUsers = [...this.allUsers];
        } else {
            const term = searchTerm.toLowerCase();
            this.filteredUsers = this.allUsers.filter(user =>
                user.username.toLowerCase().includes(term) ||
                (user.email && user.email.toLowerCase().includes(term)) ||
                (user.profile?.name && user.profile.name.toLowerCase().includes(term))
            );
        }
        this.renderUsers();
    }

    /**
     * 处理筛选
     */
    handleFilter(filterType, value) {
        if (!value) {
            this.filteredUsers = [...this.allUsers];
        } else {
            this.filteredUsers = this.allUsers.filter(user => {
                if (filterType === 'status') {
                    return user.status === value;
                } else if (filterType === 'role') {
                    return user.role === value;
                }
                return true;
            });
        }
        this.renderUsers();
    }

    /**
     * 显示添加用户模态框
     */
    showAddUserModal() {
        Utils.showToast('添加用户功能开发中...', 'info');
    }

    /**
     * 查看用户详情
     */
    static viewUser(userId) {
        Utils.showToast('查看用户详情功能开发中...', 'info');
    }

    /**
     * 编辑用户
     */
    static editUser(userId) {
        Utils.showToast('编辑用户功能开发中...', 'info');
    }

    /**
     * 删除用户
     */
    static deleteUser(userId) {
        if (confirm('确定要删除这个用户吗？此操作不可撤销！')) {
            Utils.showToast('删除用户功能开发中...', 'info');
        }
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔧 用户管理页面: DOM已加载');

    // 延迟初始化，确保 common.js 已经执行
    setTimeout(() => {
        if (typeof AuthService !== 'undefined' && AuthService.isLoggedIn() && AuthService.isAdmin()) {
            window.adminUserManagePage = new AdminUserManagePage();
        } else {
            console.log('⚠️ 用户管理页面: 权限检查失败或未登录');
        }
    }, 500);
});

// 导出到全局作用域供按钮调用
window.viewUser = AdminUserManagePage.viewUser;
window.editUser = AdminUserManagePage.editUser;
window.deleteUser = AdminUserManagePage.deleteUser;