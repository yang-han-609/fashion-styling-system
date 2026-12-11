// 服装智能搭配与管理系统 - 应用程序主入口
class FashionApp {
  constructor() {
    this.config = window.APP_CONFIG;
    this.modules = {};
    this.components = {};
    this.currentPage = null;
    this.currentUser = null;
    this.initialized = false;
  }

  /**
   * 初始化应用程序
   */
  async init() {
    try {
      console.log('🚀 启动服装智能搭配与管理系统...');

      // 检查依赖（不阻塞初始化）
      const dependenciesOk = this.checkDependencies();
      if (!dependenciesOk) {
        console.warn('⚠️ 依赖检查未完全通过，尝试继续初始化...');
        // 等待一下让其他脚本有机会加载
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // 初始化核心模块
      await this.initCoreModules();

      // 初始化UI组件
      this.initUIComponents();

      // 初始化路由
      this.initRouter();

      // 初始化主题
      this.initTheme();

      // 检查用户登录状态
      await this.checkAuthStatus();

      // 绑定全局事件
      this.bindGlobalEvents();

      // 初始化完成
      this.initialized = true;
      console.log('✅ 应用程序初始化完成');

      // 触发初始化完成事件
      this.emit('app:initialized');

    } catch (error) {
      console.error('❌ 应用程序初始化失败:', error);
      this.handleInitError(error);
    }
  }

  /**
   * 检查依赖
   */
  checkDependencies() {
    console.log('🔍 检查系统依赖...');

    const requiredDependencies = [
      { name: 'StorageManager', optional: false },
      { name: 'AuthService', optional: false },
      { name: 'ProductService', optional: false },
      { name: 'FittingService', optional: false },
      { name: 'Utils', optional: false },
      { name: 'APP_CONFIG', optional: false }
    ];

    const criticalDependencies = [];
    const optionalDependencies = [];

    requiredDependencies.forEach(dep => {
      const isAvailable = typeof window[dep.name] !== 'undefined';

      if (isAvailable) {
        console.log(`   ✓ ${dep.name} 已加载`);
      } else {
        if (dep.optional) {
          console.warn(`   ⚠️ ${dep.name} 未加载（可选）`);
          optionalDependencies.push(dep.name);
        } else {
          console.error(`   ❌ ${dep.name} 未加载（必需）`);
          criticalDependencies.push(dep.name);
        }
      }
    });

    // 检查是否有关键依赖缺失
    if (criticalDependencies.length > 0) {
      console.error('💥 关键依赖缺失:', criticalDependencies.join(', '));

      // 尝试自动修复一些常见问题
      this.attemptDependencyFix(criticalDependencies);

      // 显示友好的错误信息
      this.showDependencyError(criticalDependencies);
      return false;
    }

    console.log('✅ 所有核心依赖检查通过');
    return true;
  }

  /**
   * 尝试自动修复依赖问题
   */
  attemptDependencyFix(missingDependencies) {
    console.log('🔧 尝试自动修复依赖问题...');

    // 这里可以添加一些自动修复逻辑
    // 例如，如果 APP_CONFIG 缺失，提供默认配置
    if (missingDependencies.includes('APP_CONFIG')) {
      console.log('   🔧 提供默认配置...');
      window.APP_CONFIG = {
        APP_NAME: '服装智能搭配系统',
        VERSION: '1.0.0',
        USER_ROLES: { ADMIN: 'admin', USER: 'user' },
        STORAGE_KEYS: { USER_SESSION: 'fashion_user_session' }
      };
      console.log('   ✓ 默认配置已设置');
    }
  }

  /**
   * 显示依赖错误信息
   */
  showDependencyError(missingDependencies) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-warning alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
    errorDiv.style.zIndex = '9999';
    errorDiv.style.maxWidth = '600px';
    errorDiv.innerHTML = `
      <div class="d-flex align-items-center">
        <i class="fas fa-exclamation-triangle me-3"></i>
        <div class="flex-grow-1">
          <strong>系统组件加载中</strong><br>
          <small>正在加载必要组件: ${missingDependencies.join(', ')}</small><br>
          <small>如果页面长时间无响应，请刷新页面</small>
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
      </div>
    `;

    document.body.appendChild(errorDiv);

    // 5秒后自动移除提示
    setTimeout(() => {
      if (errorDiv.parentNode) {
        errorDiv.parentNode.removeChild(errorDiv);
      }
    }, 5000);
  }

  /**
   * 初始化核心模块
   */
  async initCoreModules() {
    console.log('📦 初始化核心模块...');

    // 初始化存储管理器
    this.modules.storage = StorageManager;
    console.log('   ✓ StorageManager 已初始化');

    // 初始化认证服务
    this.modules.auth = AuthService;
    console.log('   ✓ AuthService 已初始化');

    // 初始化商品服务
    this.modules.product = ProductService;
    console.log('   ✓ ProductService 已初始化');

    // 初始化搭配服务
    this.modules.fitting = FittingService;
    console.log('   ✓ FittingService 已初始化');

    // 初始化工具库
    this.modules.utils = Utils;
    console.log('   ✓ Utils 已初始化');

    // 初始化缓存
    this.modules.cache = Utils.createCache(this.config.PERFORMANCE.CACHE_SIZE);
    console.log('   ✓ 缓存系统已初始化');
  }

  /**
   * 初始化UI组件
   */
  initUIComponents() {
    console.log('🎨 初始化UI组件...');

    // 初始化消息提示组件
    this.components.toast = this.initToastComponent();

    // 初始化加载组件
    this.components.loading = this.initLoadingComponent();

    // 初始化确认对话框组件
    this.components.confirm = this.initConfirmComponent();

    // 初始化图片预览组件
    this.components.imageViewer = this.initImageViewerComponent();

    console.log('✅ UI组件初始化完成');
  }

  /**
   * 初始化消息提示组件
   */
  initToastComponent() {
    return {
      show: (title, message, type = 'info', duration = 3000) => {
        const toast = document.createElement('div');
        toast.className = `message-toast ${type}`;

        const icons = {
          success: 'fa-check-circle',
          error: 'fa-exclamation-circle',
          warning: 'fa-exclamation-triangle',
          info: 'fa-info-circle'
        };

        toast.innerHTML = `
          <div class="message-toast-icon">
            <i class="fas ${icons[type] || icons.info}"></i>
          </div>
          <div class="message-toast-content">
            <div class="message-toast-title">${title}</div>
            <div class="message-toast-message">${message}</div>
          </div>
          <button class="message-toast-close">
            <i class="fas fa-times"></i>
          </button>
        `;

        document.body.appendChild(toast);

        // 添加关闭事件
        toast.querySelector('.message-toast-close').addEventListener('click', () => {
          this.removeToast(toast);
        });

        // 自动移除
        if (duration > 0) {
          setTimeout(() => {
            this.removeToast(toast);
          }, duration);
        }

        // 限制消息数量
        this.limitToasts();

        return toast;
      },

      success: (title, message) => this.components.toast.show(title, message, 'success'),
      error: (title, message) => this.components.toast.show(title, message, 'error'),
      warning: (title, message) => this.components.toast.show(title, message, 'warning'),
      info: (title, message) => this.components.toast.show(title, message, 'info')
    };
  }

  /**
   * 移除消息提示
   */
  removeToast(toast) {
    if (toast && toast.parentNode) {
      toast.style.animation = 'slideOutRight 0.3s ease';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }
  }

  /**
   * 限制消息数量
   */
  limitToasts() {
    const toasts = document.querySelectorAll('.message-toast');
    const maxToasts = this.config.TOAST.MAX_TOASTS;

    if (toasts.length > maxToasts) {
      for (let i = 0; i < toasts.length - maxToasts; i++) {
        this.removeToast(toasts[i]);
      }
    }
  }

  /**
   * 初始化加载组件
   */
  initLoadingComponent() {
    return {
      show: (target = document.body, message = '加载中...') => {
        const overlay = document.createElement('div');
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
          <div class="loading-spinner-container">
            <div class="loading-spinner"></div>
            <div class="loading-text">${message}</div>
          </div>
        `;

        target.style.position = 'relative';
        target.appendChild(overlay);

        return overlay;
      },

      hide: (overlay) => {
        if (overlay && overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      }
    };
  }

  /**
   * 初始化确认对话框组件
   */
  initConfirmComponent() {
    return {
      show: (title, message, onConfirm, onCancel = null) => {
        return new Promise((resolve) => {
          const modal = document.createElement('div');
          modal.className = 'modal fade';
          modal.innerHTML = `
            <div class="modal-dialog">
              <div class="modal-content">
                <div class="modal-header">
                  <h5 class="modal-title">${title}</h5>
                  <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                  <p>${message}</p>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                  <button type="button" class="btn btn-primary confirm-btn">确定</button>
                </div>
              </div>
            </div>
          `;

          document.body.appendChild(modal);

          const modalInstance = new bootstrap.Modal(modal);

          const confirmBtn = modal.querySelector('.confirm-btn');
          confirmBtn.addEventListener('click', () => {
            modalInstance.hide();
            if (onConfirm) onConfirm();
            resolve(true);
          });

          modal.addEventListener('hidden.bs.modal', () => {
            document.body.removeChild(modal);
            if (onCancel) onCancel();
            resolve(false);
          });

          modalInstance.show();
        });
      }
    };
  }

  /**
   * 初始化图片查看器组件
   */
  initImageViewerComponent() {
    return {
      show: (images, startIndex = 0) => {
        const viewer = document.createElement('div');
        viewer.className = 'image-viewer';
        viewer.innerHTML = `
          <div class="image-viewer-overlay"></div>
          <div class="image-viewer-container">
            <button class="image-viewer-close">
              <i class="fas fa-times"></i>
            </button>
            <button class="image-viewer-prev">
              <i class="fas fa-chevron-left"></i>
            </button>
            <button class="image-viewer-next">
              <i class="fas fa-chevron-right"></i>
            </button>
            <div class="image-viewer-image">
              <img src="${images[startIndex]}" alt="预览图片">
            </div>
            <div class="image-viewer-counter">
              ${startIndex + 1} / ${images.length}
            </div>
          </div>
        `;

        document.body.appendChild(viewer);

        let currentIndex = startIndex;

        const updateImage = (index) => {
          currentIndex = index;
          viewer.querySelector('img').src = images[index];
          viewer.querySelector('.image-viewer-counter').textContent = `${index + 1} / ${images.length}`;
        };

        // 绑定事件
        viewer.querySelector('.image-viewer-close').addEventListener('click', () => {
          document.body.removeChild(viewer);
        });

        viewer.querySelector('.image-viewer-prev').addEventListener('click', () => {
          const newIndex = (currentIndex - 1 + images.length) % images.length;
          updateImage(newIndex);
        });

        viewer.querySelector('.image-viewer-next').addEventListener('click', () => {
          const newIndex = (currentIndex + 1) % images.length;
          updateImage(newIndex);
        });

        viewer.addEventListener('click', (e) => {
          if (e.target === viewer || e.target.classList.contains('image-viewer-overlay')) {
            document.body.removeChild(viewer);
          }
        });

        // 键盘事件
        const handleKeydown = (e) => {
          if (e.key === 'Escape') {
            document.body.removeChild(viewer);
            document.removeEventListener('keydown', handleKeydown);
          } else if (e.key === 'ArrowLeft') {
            const newIndex = (currentIndex - 1 + images.length) % images.length;
            updateImage(newIndex);
          } else if (e.key === 'ArrowRight') {
            const newIndex = (currentIndex + 1) % images.length;
            updateImage(newIndex);
          }
        };

        document.addEventListener('keydown', handleKeydown);
      }
    };
  }

  /**
   * 初始化路由
   */
  initRouter() {
    console.log('🛣️ 初始化路由系统...');

    // 获取当前页面
    this.currentPage = this.getCurrentPage();

    // 根据页面进行权限检查和初始化
    this.initPage();

    console.log(`✅ 路由初始化完成，当前页面: ${this.currentPage}`);
  }

  /**
   * 获取当前页面
   */
  getCurrentPage() {
    const path = window.location.pathname;
    const fileName = path.split('/').pop();

    // 管理员页面
    if (path.includes('/admin/')) {
      return 'admin_' + (fileName.replace('.html', '') || 'dashboard');
    }

    // 用户页面
    if (path.includes('/user/')) {
      return 'user_' + (fileName.replace('.html', '') || 'dashboard');
    }

    // 公共页面
    switch (fileName) {
      case 'index.html':
      case '':
        return 'home';
      case 'login.html':
        return 'login';
      case 'register.html':
        return 'register';
      default:
        return 'unknown';
    }
  }

  /**
   * 初始化页面
   */
  initPage() {
    // 管理员页面权限检查
    if (this.currentPage.startsWith('admin_')) {
      if (!AuthService.requireAdmin()) {
        return;
      }
    }

    // 需要登录的页面检查
    const protectedPages = ['user_', 'admin_'];
    if (protectedPages.some(prefix => this.currentPage.startsWith(prefix))) {
      if (!AuthService.requireAuth()) {
        return;
      }
    }

    // 页面特定初始化
    switch (this.currentPage) {
      case 'admin_dashboard':
        this.initAdminDashboard();
        break;
      case 'admin_product_manage':
        this.initAdminProductManage();
        break;
      case 'user_dashboard':
        this.initUserDashboard();
        break;
      case 'user_index':
        this.initUserFitting();
        break;
    }
  }

  /**
   * 初始化主题
   */
  initTheme() {
    const savedTheme = localStorage.getItem('fashion_theme') || this.config.THEME.DEFAULT;
    this.setTheme(savedTheme);
  }

  /**
   * 设置主题
   */
  setTheme(theme) {
    document.body.className = document.body.className.replace(/theme-\w+/g, '');
    if (theme !== 'light') {
      document.body.classList.add(`theme-${theme}`);
    }
    localStorage.setItem('fashion_theme', theme);
  }

  /**
   * 检查用户认证状态
   */
  async checkAuthStatus() {
    this.currentUser = AuthService.getCurrentUser();
    if (this.currentUser) {
      console.log(`✅ 用户已登录: ${this.currentUser.username}`);
      this.emit('user:login', this.currentUser);
    } else {
      console.log('ℹ️ 用户未登录');
      this.emit('user:logout');
    }
  }

  /**
   * 绑定全局事件
   */
  bindGlobalEvents() {
    // 页面可见性变化
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.emit('app:hidden');
      } else {
        this.emit('app:visible');
        // 检查会话状态
        if (this.currentUser && !AuthService.isLoggedIn()) {
          this.emit('session:expired');
          this.components.toast.error('会话已过期', '请重新登录');
          setTimeout(() => {
            window.location.href = 'login.html';
          }, 2000);
        }
      }
    });

    // 窗口大小变化
    const handleResize = Utils.throttle(() => {
      this.emit('app:resize', {
        width: window.innerWidth,
        height: window.innerHeight
      });
    }, 250);

    window.addEventListener('resize', handleResize);

    // 网络状态变化
    window.addEventListener('online', () => {
      this.emit('app:online');
      this.components.toast.success('网络连接恢复', '可以正常使用系统');
    });

    window.addEventListener('offline', () => {
      this.emit('app:offline');
      this.components.toast.warning('网络连接断开', '部分功能可能无法使用');
    });

    // 错误处理
    window.addEventListener('error', (e) => {
      console.error('全局错误:', e.error);
      this.emit('app:error', e.error);
      if (this.config.DEVELOPMENT.DEBUG) {
        this.components.toast.error('系统错误', e.error.message);
      }
    });

    window.addEventListener('unhandledrejection', (e) => {
      console.error('未处理的Promise拒绝:', e.reason);
      this.emit('app:promise_rejection', e.reason);
    });

    console.log('✅ 全局事件绑定完成');
  }

  /**
   * 事件系统
   */
  events = {};

  /**
   * 监听事件
   */
  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  /**
   * 移除事件监听
   */
  off(event, callback) {
    if (this.events[event]) {
      const index = this.events[event].indexOf(callback);
      if (index > -1) {
        this.events[event].splice(index, 1);
      }
    }
  }

  /**
   * 触发事件
   */
  emit(event, data = null) {
    if (this.events[event]) {
      this.events[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`事件处理错误 (${event}):`, error);
        }
      });
    }
  }

  /**
   * 处理初始化错误
   */
  handleInitError(error) {
    // 显示错误信息
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger position-fixed top-0 start-50 translate-middle-x mt-3';
    errorDiv.style.zIndex = '9999';
    errorDiv.innerHTML = `
      <div class="d-flex align-items-center">
        <i class="fas fa-exclamation-triangle me-2"></i>
        <div>
          <strong>系统初始化失败</strong><br>
          <small>${error.message}</small><br>
          <small>请刷新页面重试，或联系技术支持</small>
        </div>
        <button type="button" class="btn-close ms-3" onclick="location.reload()"></button>
      </div>
    `;

    document.body.appendChild(errorDiv);
  }

  /**
   * 管理员仪表盘初始化
   */
  initAdminDashboard() {
    console.log('初始化管理员仪表盘...');
    // 这里可以添加仪表盘特定的初始化逻辑
  }

  /**
   * 管理员商品管理初始化
   */
  initAdminProductManage() {
    console.log('初始化商品管理页面...');
    // 这里可以添加商品管理特定的初始化逻辑
  }

  /**
   * 用户仪表盘初始化
   */
  initUserDashboard() {
    console.log('初始化用户仪表盘...');
    // 这里可以添加用户仪表盘特定的初始化逻辑
  }

  /**
   * 用户搭配页面初始化
   */
  initUserFitting() {
    console.log('初始化用户搭配页面...');
    // 这里可以添加搭配页面特定的初始化逻辑
  }

  /**
   * 获取应用信息
   */
  getInfo() {
    return {
      name: this.config.APP_NAME,
      version: this.config.VERSION,
      initialized: this.initialized,
      currentPage: this.currentPage,
      currentUser: this.currentUser,
      deviceInfo: Utils.getDeviceInfo(),
      memoryUsage: Utils.getMemoryUsage()
    };
  }
}

// 创建全局应用实例
window.FASHION_APP = new FashionApp();

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', async function() {
  try {
    await window.FASHION_APP.init();
  } catch (error) {
    console.error('应用启动失败:', error);
  }
});

// 应用实例已在上面导出到全局作用域，无需使用 export