// 服装智能搭配与管理系统 - 登录页面逻辑
document.addEventListener('DOMContentLoaded', function() {

  // 检查是否已登录
  if (AuthService.isLoggedIn()) {
    const currentUser = AuthService.getCurrentUser();
    if (currentUser.role === window.APP_CONFIG.USER_ROLES.ADMIN) {
      window.location.href = 'admin/index.html';
    } else {
      window.location.href = 'user/index.html';
    }
    return;
  }

  // DOM元素引用
  const loginForm = document.getElementById('loginForm');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const rememberMeCheckbox = document.getElementById('rememberMe');
  const messageModal = new bootstrap.Modal(document.getElementById('messageModal'));

  // 密码显示/隐藏切换
  togglePasswordBtn?.addEventListener('click', function() {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);

    const icon = this.querySelector('i');
    if (type === 'text') {
      icon.classList.remove('fa-eye');
      icon.classList.add('fa-eye-slash');
    } else {
      icon.classList.remove('fa-eye-slash');
      icon.classList.add('fa-eye');
    }
  });

  // 表单验证
  function validateForm() {
    let isValid = true;

    // 用户名验证
    const username = usernameInput.value.trim();
    if (!username) {
      showFieldError(usernameInput, '请输入用户名');
      isValid = false;
    } else if (!AuthService.validateUsername(username)) {
      showFieldError(usernameInput, '用户名格式不正确');
      isValid = false;
    } else {
      clearFieldError(usernameInput);
    }

    // 密码验证
    const password = passwordInput.value;
    if (!password) {
      showFieldError(passwordInput, '请输入密码');
      isValid = false;
    } else if (password.length < 6) {
      showFieldError(passwordInput, '密码至少6位');
      isValid = false;
    } else {
      clearFieldError(passwordInput);
    }

    return isValid;
  }

  // 显示字段错误
  function showFieldError(field, message) {
    field.classList.add('is-invalid');
    const feedback = field.parentElement.querySelector('.invalid-feedback');
    if (feedback) {
      feedback.textContent = message;
    }
  }

  // 清除字段错误
  function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const feedback = field.parentElement.querySelector('.invalid-feedback');
    if (feedback) {
      feedback.textContent = '';
    }
  }

  // 表单提交处理
  loginForm?.addEventListener('submit', async function(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    const rememberMe = rememberMeCheckbox.checked;

    // 显示加载状态
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>登录中...';
    submitBtn.disabled = true;

    try {
      // 调用登录服务
      const result = await AuthService.login(username, password, rememberMe);

      if (result.success) {
        showMessage('登录成功', '欢迎回来！正在跳转...', 'success');

        // 延迟跳转以显示成功消息
        setTimeout(() => {
          if (result.user.role === window.APP_CONFIG.USER_ROLES.ADMIN) {
            window.location.href = 'admin/index.html';
          } else {
            window.location.href = 'user/index.html';
          }
        }, 1500);
      } else {
        showMessage('登录失败', result.message, 'error');
      }
    } catch (error) {
      console.error('登录错误:', error);
      showMessage('登录失败', '网络错误，请稍后重试', 'error');
    } finally {
      // 恢复按钮状态
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    }
  });

  // 实时验证
  usernameInput?.addEventListener('blur', function() {
    const username = this.value.trim();
    if (username && !AuthService.validateUsername(username)) {
      showFieldError(this, '用户名格式不正确');
    } else {
      clearFieldError(this);
    }
  });

  passwordInput?.addEventListener('blur', function() {
    const password = this.value;
    if (password && password.length < 6) {
      showFieldError(this, '密码至少6位');
    } else {
      clearFieldError(this);
    }
  });

  // 输入时清除错误提示
  [usernameInput, passwordInput].forEach(input => {
    input?.addEventListener('input', function() {
      if (this.classList.contains('is-invalid')) {
        clearFieldError(this);
      }
    });
  });

  // 显示消息
  function showMessage(title, message, type = 'info') {
    // 使用新的Utils方法显示模态框
    if (typeof Utils !== 'undefined' && Utils.showModal) {
      Utils.showModal(title, message, type);
      return;
    }

    // 如果Utils不可用，使用传统方式
    const modalTitle = document.getElementById('messageModalTitle');
    const modalBody = document.getElementById('messageModalBody');

    modalTitle.textContent = title;
    modalBody.textContent = message;

    // 安全地设置样式，不破坏模态框结构
    const modalHeader = modalTitle.parentElement;
    const modalDialog = modal.parentElement;

    // 移除之前的状态类
    modalHeader.className = modalHeader.className.replace(/bg-\w+/g, '').replace(/text-\w+/g, '');

    // 根据类型设置样式
    switch(type) {
      case 'success':
        modalHeader.classList.add('bg-success', 'text-white');
        break;
      case 'error':
        modalHeader.classList.add('bg-danger', 'text-white');
        break;
      case 'warning':
        modalHeader.classList.add('bg-warning', 'text-white');
        break;
      default:
        modalHeader.classList.add('bg-info', 'text-white');
    }

    messageModal.show();

    // 成功消息自动关闭
    if (type === 'success') {
      setTimeout(() => {
        messageModal.hide();
      }, 2000);
    }
  }

  // 快速登录按钮
  document.querySelectorAll('[data-quick-login]').forEach(btn => {
    btn.addEventListener('click', function() {
      const username = this.dataset.quickLogin;
      const demoPasswords = {
        'admin': 'admin123',
        'user': 'user123'
      };

      usernameInput.value = username;
      passwordInput.value = demoPasswords[username] || '123456';

      // 自动提交表单
      setTimeout(() => {
        loginForm.dispatchEvent(new Event('submit'));
      }, 500);
    });
  });

  // 键盘快捷键
  document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + Enter 提交表单
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      loginForm.dispatchEvent(new Event('submit'));
    }
  });

  // 检查localStorage支持
  function checkLocalStorageSupport() {
    try {
      const test = 'test';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      showMessage('系统错误', '您的浏览器不支持本地存储，请升级浏览器或使用其他浏览器', 'error');
      return false;
    }
  }

  // 页面加载时检查
  if (!checkLocalStorageSupport()) {
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '浏览器不支持';
  }

  // 记住用户名功能
  function saveUsername() {
    if (rememberMeCheckbox.checked) {
      localStorage.setItem('remembered_username', usernameInput.value);
    } else {
      localStorage.removeItem('remembered_username');
    }
  }

  function loadRememberedUsername() {
    const rememberedUsername = localStorage.getItem('remembered_username');
    if (rememberedUsername) {
      usernameInput.value = rememberedUsername;
      rememberMeCheckbox.checked = true;
      passwordInput.focus();
    } else {
      usernameInput.focus();
    }
  }

  // 页面加载时记住用户名
  loadRememberedUsername();

  // 表单提交时保存用户名
  loginForm?.addEventListener('submit', saveUsername);

  // 添加动画效果
  function addAnimations() {
    // 卡片进入动画
    const card = document.querySelector('.card');
    if (card) {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';

      setTimeout(() => {
        card.style.transition = 'all 0.5s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, 100);
    }

    // 输入框焦点效果
    const inputs = document.querySelectorAll('.form-control');
    inputs.forEach((input, index) => {
      input.style.opacity = '0';
      input.style.transform = 'translateX(-10px)';

      setTimeout(() => {
        input.style.transition = 'all 0.3s ease';
        input.style.opacity = '1';
        input.style.transform = 'translateX(0)';
      }, 200 + index * 100);
    });
  }

  addAnimations();

  // 错误处理
  window.addEventListener('error', function(e) {
    console.error('页面错误:', e.error);
  });

  window.addEventListener('unhandledrejection', function(e) {
    console.error('未处理的Promise拒绝:', e.reason);
  });

  // 页面可见性变化时的处理
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
      // 页面隐藏时的处理
      console.log('页面隐藏');
    } else {
      // 页面显示时的处理
      console.log('页面显示');
      // 检查登录状态是否改变
      if (AuthService.isLoggedIn()) {
        const currentUser = AuthService.getCurrentUser();
        if (currentUser.role === window.APP_CONFIG.USER_ROLES.ADMIN) {
          window.location.href = 'admin/index.html';
        } else {
          window.location.href = 'user/index.html';
        }
      }
    }
  });

  console.log('登录页面初始化完成');
});