// 服装智能搭配与管理系统 - 注册页面逻辑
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
  const registerForm = document.getElementById('registerForm');
  const usernameInput = document.getElementById('username');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const agreeTermsCheckbox = document.getElementById('agreeTerms');
  const passwordStrengthSpan = document.getElementById('passwordStrength');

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

  // 密码强度检测
  passwordInput?.addEventListener('input', function() {
    const password = this.value;
    const strength = Utils.checkPasswordStrength(password);

    passwordStrengthSpan.textContent = getStrengthText(strength);
    passwordStrengthSpan.className = getStrengthClass(strength);
  });

  // 获取密码强度文本
  function getStrengthText(strength) {
    switch (strength) {
      case 'weak': return '弱';
      case 'medium': return '中等';
      case 'strong': return '强';
      default: return '未输入';
    }
  }

  // 获取密码强度样式类
  function getStrengthClass(strength) {
    switch (strength) {
      case 'weak': return 'text-danger';
      case 'medium': return 'text-warning';
      case 'strong': return 'text-success';
      default: return 'text-muted';
    }
  }

  // 表单验证函数
  function validateForm() {
    let isValid = true;

    // 验证用户名
    const username = usernameInput.value.trim();
    if (!username) {
      showFieldError(usernameInput, '请输入用户名');
      isValid = false;
    } else if (!AuthService.validateUsername(username)) {
      showFieldError(usernameInput, '用户名格式不正确（3-20位字符）');
      isValid = false;
    } else {
      clearFieldError(usernameInput);
    }

    // 验证真实姓名
    const name = nameInput.value.trim();
    if (!name) {
      showFieldError(nameInput, '请输入真实姓名');
      isValid = false;
    } else if (name.length < 2 || name.length > 20) {
      showFieldError(nameInput, '姓名长度应在2-20个字符之间');
      isValid = false;
    } else {
      clearFieldError(nameInput);
    }

    // 验证邮箱
    const email = emailInput.value.trim();
    if (!email) {
      showFieldError(emailInput, '请输入邮箱地址');
      isValid = false;
    } else if (!AuthService.validateEmail(email)) {
      showFieldError(emailInput, '邮箱格式不正确');
      isValid = false;
    } else {
      clearFieldError(emailInput);
    }

    // 验证手机号（可选）
    const phone = phoneInput.value.trim();
    if (phone && !AuthService.validatePhone(phone)) {
      showFieldError(phoneInput, '手机号格式不正确');
      isValid = false;
    } else {
      clearFieldError(phoneInput);
    }

    // 验证密码
    const password = passwordInput.value;
    if (!password) {
      showFieldError(passwordInput, '请输入密码');
      isValid = false;
    } else if (!AuthService.validatePassword(password)) {
      showFieldError(passwordInput, '密码至少6位，包含字母和数字');
      isValid = false;
    } else {
      clearFieldError(passwordInput);
    }

    // 验证确认密码
    const confirmPassword = confirmPasswordInput.value;
    if (!confirmPassword) {
      showFieldError(confirmPasswordInput, '请确认密码');
      isValid = false;
    } else if (password !== confirmPassword) {
      showFieldError(confirmPasswordInput, '两次密码输入不一致');
      isValid = false;
    } else {
      clearFieldError(confirmPasswordInput);
    }

    // 验证用户协议
    if (!agreeTermsCheckbox.checked) {
      agreeTermsCheckbox.classList.add('is-invalid');
      isValid = false;
    } else {
      agreeTermsCheckbox.classList.remove('is-invalid');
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

  // 异步检查用户名是否已存在
  function checkUsernameAvailability(username) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const existingUser = StorageManager.getUserByUsername(username);
        resolve(!existingUser);
      }, 300);
    });
  }

  // 异步检查邮箱是否已存在
  function checkEmailAvailability(email) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const allUsers = StorageManager.getAllUsers();
        const existingEmail = allUsers.find(user => user.email === email);
        resolve(!existingEmail);
      }, 300);
    });
  }

  // 表单提交处理
  registerForm?.addEventListener('submit', async function(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const username = usernameInput.value.trim();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;

    // 显示加载状态
    const submitBtn = registerForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>注册中...';
    submitBtn.disabled = true;

    try {
      // 检查用户名和邮箱可用性
      const [usernameAvailable, emailAvailable] = await Promise.all([
        checkUsernameAvailability(username),
        checkEmailAvailability(email)
      ]);

      if (!usernameAvailable) {
        showFieldError(usernameInput, '用户名已存在');
        throw new Error('用户名已存在');
      }

      if (!emailAvailable) {
        showFieldError(emailInput, '邮箱已被注册');
        throw new Error('邮箱已被注册');
      }

      // 调用注册服务
      const result = await AuthService.register({
        username: username,
        name: name,
        email: email,
        phone: phone,
        password: password
      });

      if (result.success) {
        showMessage('注册成功', '欢迎加入！正在跳转到登录页面...', 'success');

        // 延迟跳转到登录页面
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 2000);
      } else {
        showMessage('注册失败', result.message, 'error');
      }

    } catch (error) {
      console.error('注册错误:', error);
      showMessage('注册失败', error.message || '网络错误，请稍后重试', 'error');
    } finally {
      // 恢复按钮状态
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    }
  });

  // 实时验证
  usernameInput?.addEventListener('blur', async function() {
    const username = this.value.trim();
    if (username && !AuthService.validateUsername(username)) {
      showFieldError(this, '用户名格式不正确（3-20位字符）');
    } else if (username) {
      // 检查用户名可用性
      const available = await checkUsernameAvailability(username);
      if (!available) {
        showFieldError(this, '用户名已存在');
      } else {
        clearFieldError(this);
        this.classList.add('is-valid');
      }
    }
  });

  emailInput?.addEventListener('blur', async function() {
    const email = this.value.trim();
    if (email && !AuthService.validateEmail(email)) {
      showFieldError(this, '邮箱格式不正确');
    } else if (email) {
      // 检查邮箱可用性
      const available = await checkEmailAvailability(email);
      if (!available) {
        showFieldError(this, '邮箱已被注册');
      } else {
        clearFieldError(this);
        this.classList.add('is-valid');
      }
    }
  });

  phoneInput?.addEventListener('blur', function() {
    const phone = this.value.trim();
    if (phone && !AuthService.validatePhone(phone)) {
      showFieldError(this, '手机号格式不正确');
    } else {
      clearFieldError(this);
      if (phone) {
        this.classList.add('is-valid');
      }
    }
  });

  passwordInput?.addEventListener('blur', function() {
    const password = this.value;
    if (password && !AuthService.validatePassword(password)) {
      showFieldError(this, '密码至少6位，包含字母和数字');
    } else {
      clearFieldError(this);
      if (password) {
        this.classList.add('is-valid');
      }
    }
  });

  confirmPasswordInput?.addEventListener('blur', function() {
    const password = passwordInput.value;
    const confirmPassword = this.value;
    if (confirmPassword && password !== confirmPassword) {
      showFieldError(this, '两次密码输入不一致');
    } else {
      clearFieldError(this);
      if (confirmPassword) {
        this.classList.add('is-valid');
      }
    }
  });

  // 输入时清除错误提示
  [usernameInput, nameInput, emailInput, phoneInput, passwordInput, confirmPasswordInput].forEach(input => {
    input?.addEventListener('input', function() {
      if (this.classList.contains('is-invalid')) {
        clearFieldError(this);
      }
      if (this.classList.contains('is-valid')) {
        this.classList.remove('is-valid');
      }
    });
  });

  // 用户协议复选框变化处理
  agreeTermsCheckbox?.addEventListener('change', function() {
    if (this.checked) {
      this.classList.remove('is-invalid');
    }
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

  // 模态框关闭时清除验证状态
  document.getElementById('termsModal')?.addEventListener('hidden.bs.modal', function() {
    agreeTermsCheckbox.focus();
  });

  document.getElementById('privacyModal')?.addEventListener('hidden.bs.modal', function() {
    agreeTermsCheckbox.focus();
  });

  // 键盘快捷键
  document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + Enter 提交表单
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      registerForm.dispatchEvent(new Event('submit'));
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
    const submitBtn = registerForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '浏览器不支持';
  }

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

  // 表单进度指示器
  function updateFormProgress() {
    const fields = [usernameInput, nameInput, emailInput, passwordInput, confirmPasswordInput];
    let filledFields = 0;

    fields.forEach(field => {
      if (field && field.value.trim()) {
        filledFields++;
      }
    });

    const progress = (filledFields / fields.length) * 100;

    // 可以添加进度条显示
    console.log(`表单完成度: ${Math.round(progress)}%`);
  }

  // 监听表单字段变化
  [usernameInput, nameInput, emailInput, passwordInput, confirmPasswordInput].forEach(input => {
    input?.addEventListener('input', updateFormProgress);
  });

  // 错误处理
  window.addEventListener('error', function(e) {
    console.error('页面错误:', e.error);
  });

  window.addEventListener('unhandledrejection', function(e) {
    console.error('未处理的Promise拒绝:', e.reason);
  });

  console.log('注册页面初始化完成');
});