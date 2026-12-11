// 服装智能搭配与管理系统 - 个人中心页面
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

        const profileUsername = document.getElementById('profileUsername');
        if (profileUsername) {
            profileUsername.textContent = currentUser.username;
        }

        const profileEmail = document.getElementById('profileEmail');
        if (profileEmail && currentUser.email) {
            profileEmail.textContent = currentUser.email;
        }

        const usernameField = document.getElementById('username');
        if (usernameField) {
            usernameField.value = currentUser.username;
        }

        // 填充其他基本信息
        if (currentUser.profile) {
            const realNameField = document.getElementById('realName');
            if (realNameField && currentUser.profile.name) {
                realNameField.value = currentUser.profile.name;
            }

            const emailField = document.getElementById('email');
            if (emailField && currentUser.email) {
                emailField.value = currentUser.email;
            }

            const phoneField = document.getElementById('phone');
            if (phoneField && currentUser.profile.phone) {
                phoneField.value = currentUser.profile.phone;
            }

            const bioField = document.getElementById('bio');
            if (bioField && currentUser.profile.bio) {
                bioField.value = currentUser.profile.bio || '';
            }
        }

        // 显示注册时间和最后登录时间
        if (currentUser.profile) {
            const joinDateElement = document.getElementById('joinDate');
            if (joinDateElement && currentUser.profile.created_at) {
                joinDateElement.textContent = new Date(currentUser.profile.created_at).toLocaleDateString('zh-CN');
            }

            const lastLoginElement = document.getElementById('lastLoginDate');
            if (lastLoginElement && currentUser.profile.last_login) {
                lastLoginElement.textContent = new Date(currentUser.profile.last_login).toLocaleDateString('zh-CN');
            }
        }
    }

    // 退出登录现在由 common.js 统一处理

    // 头像上传功能
    const avatarInput = document.getElementById('avatarInput');
    const avatarPreview = document.getElementById('avatarPreview');
    const avatarUploadOverlay = document.querySelector('.avatar-upload-overlay');

    if (avatarUploadOverlay) {
        avatarUploadOverlay.addEventListener('click', () => {
            avatarInput?.click();
        });
    }

    if (avatarInput) {
        avatarInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    if (avatarPreview) {
                        avatarPreview.src = e.target.result;
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // 密码显示/隐藏切换
    const toggleCurrentPassword = document.getElementById('toggleCurrentPassword');
    const currentPassword = document.getElementById('currentPassword');

    if (toggleCurrentPassword && currentPassword) {
        toggleCurrentPassword.addEventListener('click', function() {
            const type = currentPassword.type === 'password' ? 'text' : 'password';
            currentPassword.type = type;

            const icon = this.querySelector('i');
            if (type === 'text') {
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    const toggleNewPassword = document.getElementById('toggleNewPassword');
    const newPassword = document.getElementById('newPassword');

    if (toggleNewPassword && newPassword) {
        toggleNewPassword.addEventListener('click', function() {
            const type = newPassword.type === 'password' ? 'text' : 'password';
            newPassword.type = type;

            const icon = this.querySelector('i');
            if (type === 'text') {
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const confirmPassword = document.getElementById('confirmPassword');

    if (toggleConfirmPassword && confirmPassword) {
        toggleConfirmPassword.addEventListener('click', function() {
            const type = confirmPassword.type === 'password' ? 'text' : 'password';
            confirmPassword.type = type;

            const icon = this.querySelector('i');
            if (type === 'text') {
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    // 密码强度检测
    const passwordStrength = document.getElementById('passwordStrength');
    if (newPassword && passwordStrength) {
        newPassword.addEventListener('input', function() {
            const password = this.value;
            let strength = '弱';
            let strengthClass = 'text-danger';

            if (password.length >= 8) {
                if (/[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password)) {
                    strength = '强';
                    strengthClass = 'text-success';
                } else if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) {
                    strength = '中';
                    strengthClass = 'text-warning';
                }
            }

            passwordStrength.textContent = strength;
            passwordStrength.className = strengthClass;
        });
    }

    // 表单提交处理
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            if (!currentUser) return;

            const profileData = {
                name: document.getElementById('realName')?.value || '',
                email: document.getElementById('email')?.value || '',
                phone: document.getElementById('phone')?.value || '',
                bio: document.getElementById('bio')?.value || ''
            };

            const result = await AuthService.updateProfile(currentUser.id, profileData);

            if (result.success) {
                Utils.showToast('个人资料更新成功', 'success');
                // 重新加载用户信息
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } else {
                Utils.showToast('更新失败: ' + result.message, 'error');
            }
        });
    }

    // 密码修改表单处理
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            if (!currentUser) return;

            const currentPassword = document.getElementById('currentPassword')?.value;
            const newPassword = document.getElementById('newPassword')?.value;
            const confirmPassword = document.getElementById('confirmPassword')?.value;

            // 验证新密码
            if (newPassword !== confirmPassword) {
                Utils.showToast('两次输入的密码不一致', 'error');
                return;
            }

            if (newPassword.length < 6) {
                Utils.showToast('新密码长度至少6位', 'error');
                return;
            }

            const result = await AuthService.changePassword(currentUser.id, currentPassword, newPassword);

            if (result.success) {
                Utils.showToast('密码修改成功', 'success');
                passwordForm.reset();
            } else {
                Utils.showToast('密码修改失败: ' + result.message, 'error');
            }
        });
    }

    // 偏好设置表单处理
    const preferencesForm = document.getElementById('preferencesForm');
    if (preferencesForm) {
        preferencesForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            if (!currentUser) return;

            const preferences = {
                theme: document.getElementById('theme')?.value || 'light',
                language: document.getElementById('language')?.value || 'zh-CN',
                notifications: document.getElementById('notifications')?.checked || false,
                emailNotifications: document.getElementById('emailNotifications')?.checked || false,
                autoSave: document.getElementById('autoSave')?.checked || false
            };

            const result = await AuthService.updateProfile(currentUser.id, { preferences });

            if (result.success) {
                Utils.showToast('偏好设置保存成功', 'success');
            } else {
                Utils.showToast('保存失败: ' + result.message, 'error');
            }
        });
    }

    // 快捷操作按钮
    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', function() {
            Utils.showToast('数据导出功能开发中...', 'info');
        });
    }

    const clearCacheBtn = document.getElementById('clearCacheBtn');
    if (clearCacheBtn) {
        clearCacheBtn.addEventListener('click', function() {
            if (confirm('确定要清除本地缓存吗？')) {
                localStorage.clear();
                Utils.showToast('缓存已清除', 'success');
            }
        });
    }

    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    const deleteAccountModal = document.getElementById('deleteAccountModal');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

    if (deleteAccountBtn && deleteAccountModal) {
        deleteAccountBtn.addEventListener('click', function() {
            const modal = new bootstrap.Modal(deleteAccountModal);
            modal.show();
        });
    }

    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', async function() {
            const deletePassword = document.getElementById('deletePassword')?.value;
            const confirmDelete = document.getElementById('confirmDelete')?.checked;

            if (!confirmDelete) {
                Utils.showToast('请确认删除账户操作', 'error');
                return;
            }

            if (!deletePassword) {
                Utils.showToast('请输入密码', 'error');
                return;
            }

            // 这里应该调用删除账户的API
            Utils.showToast('账户删除功能开发中...', 'info');

            const modal = bootstrap.Modal.getInstance(deleteAccountModal);
            if (modal) modal.hide();
        });
    }

    // 显示浏览器信息
    const browserInfo = document.getElementById('browserInfo');
    if (browserInfo) {
        const userAgent = navigator.userAgent;
        let browserName = '未知浏览器';

        if (userAgent.includes('Chrome')) browserName = 'Chrome';
        else if (userAgent.includes('Firefox')) browserName = 'Firefox';
        else if (userAgent.includes('Safari')) browserName = 'Safari';
        else if (userAgent.includes('Edge')) browserName = 'Edge';

        browserInfo.textContent = browserName;
    }

    // 显示存储使用情况
    const storageUsage = document.getElementById('storageUsage');
    if (storageUsage) {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length;
            }
        }
        const sizeInKB = (total / 1024).toFixed(2);
        storageUsage.textContent = sizeInKB + ' KB';
    }

    console.log('个人中心页面初始化完成');
});