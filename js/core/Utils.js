// 服装智能搭配与管理系统 - 工具函数库
class Utils {
  constructor() {
    this.config = window.APP_CONFIG;
  }

  // ========== 数据类型检查 ==========

  /**
   * 检查是否为空值
   * @param {any} value - 要检查的值
   */
  static isEmpty(value) {
    return value === null || value === undefined || value === '' ||
           (Array.isArray(value) && value.length === 0) ||
           (typeof value === 'object' && Object.keys(value).length === 0);
  }

  /**
   * 检查是否为有效的数字
   * @param {any} value - 要检查的值
   */
  static isValidNumber(value) {
    return !isNaN(value) && isFinite(value);
  }

  /**
   * 检查是否为有效的邮箱
   * @param {string} email - 邮箱地址
   */
  static isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /**
   * 检查是否为有效的手机号
   * @param {string} phone - 手机号
   */
  static isValidPhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone);
  }

  /**
   * 检查是否为有效的URL
   * @param {string} url - URL地址
   */
  static isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // ========== 字符串处理 ==========

  /**
   * 生成随机字符串
   * @param {number} length - 字符串长度
   * @param {string} charset - 字符集
   */
  static generateRandomString(length = 8, charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789') {
    let result = '';
    for (let i = 0; i < length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return result;
  }

  /**
   * 截断字符串
   * @param {string} str - 原字符串
   * @param {number} maxLength - 最大长度
   * @param {string} suffix - 后缀
   */
  static truncateString(str, maxLength = 50, suffix = '...') {
    if (str.length <= maxLength) {
      return str;
    }
    return str.substring(0, maxLength - suffix.length) + suffix;
  }

  /**
   * 首字母大写
   * @param {string} str - 字符串
   */
  static capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  /**
   * 驼峰命名转下划线
   * @param {string} str - 驼峰命名字符串
   */
  static camelToSnake(str) {
    return str.replace(/([A-Z])/g, '_$1').toLowerCase();
  }

  /**
   * 下划线转驼峰命名
   * @param {string} str - 下划线字符串
   */
  static snakeToCamel(str) {
    return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
  }

  /**
   * 移除HTML标签
   * @param {string} str - 包含HTML的字符串
   */
  static stripHtml(str) {
    const div = document.createElement('div');
    div.innerHTML = str;
    return div.textContent || div.innerText || '';
  }

  // ========== 数组操作 ==========

  /**
   * 数组去重
   * @param {Array} array - 原数组
   * @param {string} key - 对象数组去重的键名
   */
  static unique(array, key = null) {
    if (key) {
      const seen = new Set();
      return array.filter(item => {
        const value = item[key];
        if (seen.has(value)) {
          return false;
        }
        seen.add(value);
        return true;
      });
    }
    return [...new Set(array)];
  }

  /**
   * 数组分组
   * @param {Array} array - 原数组
   * @param {string|Function} key - 分组键或函数
   */
  static groupBy(array, key) {
    return array.reduce((groups, item) => {
      const group = typeof key === 'function' ? key(item) : item[key];
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(item);
      return groups;
    }, {});
  }

  /**
   * 数组排序
   * @param {Array} array - 原数组
   * @param {string|Function} key - 排序键或函数
   * @param {string} order - 排序方向
   */
  static sortBy(array, key, order = 'asc') {
    const sorted = [...array];
    sorted.sort((a, b) => {
      let valueA, valueB;

      if (typeof key === 'function') {
        valueA = key(a);
        valueB = key(b);
      } else {
        valueA = a[key];
        valueB = b[key];
      }

      if (valueA < valueB) {
        return order === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return order === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sorted;
  }

  /**
   * 数组分块
   * @param {Array} array - 原数组
   * @param {number} size - 每块大小
   */
  static chunk(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  // ========== 对象操作 ==========

  /**
   * 深拷贝对象
   * @param {any} obj - 要拷贝的对象
   */
  static deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (obj instanceof Date) {
      return new Date(obj.getTime());
    }

    if (obj instanceof Array) {
      return obj.map(item => this.deepClone(item));
    }

    if (typeof obj === 'object') {
      const cloned = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloned[key] = this.deepClone(obj[key]);
        }
      }
      return cloned;
    }

    return obj;
  }

  /**
   * 对象合并
   * @param {Object} target - 目标对象
   * @param {...Object} sources - 源对象
   */
  static merge(target, ...sources) {
    if (!sources.length) return target;
    const source = sources.shift();

    if (this.isObject(target) && this.isObject(source)) {
      for (const key in source) {
        if (this.isObject(source[key])) {
          if (!target[key]) Object.assign(target, { [key]: {} });
          this.merge(target[key], source[key]);
        } else {
          Object.assign(target, { [key]: source[key] });
        }
      }
    }

    return this.merge(target, ...sources);
  }

  /**
   * 检查是否为对象
   * @param {any} obj - 要检查的值
   */
  static isObject(obj) {
    return obj && typeof obj === 'object' && !Array.isArray(obj);
  }

  /**
   * 获取对象嵌套属性值
   * @param {Object} obj - 对象
   * @param {string} path - 属性路径
   * @param {any} defaultValue - 默认值
   */
  static getNestedValue(obj, path, defaultValue = null) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : defaultValue;
    }, obj);
  }

  // ========== 日期时间操作 ==========

  /**
   * 格式化日期
   * @param {Date|string} date - 日期
   * @param {string} format - 格式
   */
  static formatDate(date, format = 'YYYY-MM-DD') {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds);
  }

  /**
   * 获取相对时间
   * @param {Date|string} date - 日期
   */
  static getRelativeTime(date) {
    const now = new Date();
    const target = new Date(date);
    const diff = now - target;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days}天前`;
    } else if (hours > 0) {
      return `${hours}小时前`;
    } else if (minutes > 0) {
      return `${minutes}分钟前`;
    } else {
      return '刚刚';
    }
  }

  /**
   * 添加天数到日期
   * @param {Date} date - 原日期
   * @param {number} days - 天数
   */
  static addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  // ========== 数字格式化 ==========

  /**
   * 格式化货币
   * @param {number} amount - 金额
   * @param {string} currency - 货币符号
   * @param {number} decimals - 小数位数
   */
  static formatCurrency(amount, currency = '¥', decimals = 2) {
    return currency + amount.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /**
   * 格式化百分比
   * @param {number} value - 数值
   * @param {number} decimals - 小数位数
   */
  static formatPercentage(value, decimals = 1) {
    return `${value.toFixed(decimals)}%`;
  }

  /**
   * 格式化文件大小
   * @param {number} bytes - 字节数
   */
  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // ========== DOM操作 ==========

  /**
   * 创建DOM元素
   * @param {string} tag - 标签名
   * @param {Object} attributes - 属性对象
   * @param {string|Array} children - 子元素
   */
  static createElement(tag, attributes = {}, children = []) {
    const element = document.createElement(tag);

    // 设置属性
    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value;
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(element.style, value);
      } else {
        element.setAttribute(key, value);
      }
    });

    // 添加子元素
    if (typeof children === 'string') {
      element.textContent = children;
    } else if (Array.isArray(children)) {
      children.forEach(child => {
        if (typeof child === 'string') {
          element.appendChild(document.createTextNode(child));
        } else if (child instanceof Node) {
          element.appendChild(child);
        }
      });
    }

    return element;
  }

  /**
   * 添加事件监听器
   * @param {string|Element} element - 元素或选择器
   * @param {string} event - 事件名
   * @param {Function} handler - 事件处理器
   * @param {Object} options - 选项
   */
  static on(element, event, handler, options = {}) {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el) {
      el.addEventListener(event, handler, options);
    }
  }

  /**
   * 移除事件监听器
   * @param {string|Element} element - 元素或选择器
   * @param {string} event - 事件名
   * @param {Function} handler - 事件处理器
   */
  static off(element, event, handler) {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el) {
      el.removeEventListener(event, handler);
    }
  }

  /**
   * 查找元素
   * @param {string} selector - 选择器
   * @param {Element} context - 上下文元素
   */
  static find(selector, context = document) {
    return context.querySelector(selector);
  }

  /**
   * 查找所有元素
   * @param {string} selector - 选择器
   * @param {Element} context - 上下文元素
   */
  static findAll(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
  }

  // ========== 防抖和节流 ==========

  /**
   * 防抖函数
   * @param {Function} func - 要防抖的函数
   * @param {number} wait - 等待时间
   * @param {boolean} immediate - 是否立即执行
   */
  static debounce(func, wait, immediate = false) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        timeout = null;
        if (!immediate) func(...args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func(...args);
    };
  }

  /**
   * 节流函数
   * @param {Function} func - 要节流的函数
   * @param {number} limit - 限制时间
   */
  static throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // ========== 缓存操作 ==========

  /**
   * 简单缓存类
   */
  static createCache(maxSize = 100) {
    const cache = new Map();
    const keys = [];

    return {
      get(key) {
        if (cache.has(key)) {
          // LRU: 将访问的key移到最后
          const index = keys.indexOf(key);
          if (index > -1) {
            keys.splice(index, 1);
            keys.push(key);
          }
          return cache.get(key);
        }
        return null;
      },

      set(key, value) {
        if (cache.size >= maxSize && !cache.has(key)) {
          // 删除最旧的key
          const oldestKey = keys.shift();
          cache.delete(oldestKey);
        }

        cache.set(key, value);
        if (!keys.includes(key)) {
          keys.push(key);
        }
      },

      has(key) {
        return cache.has(key);
      },

      clear() {
        cache.clear();
        keys.length = 0;
      },

      size() {
        return cache.size;
      }
    };
  }

  // ========== URL操作 ==========

  /**
   * 获取URL参数
   * @param {string} name - 参数名
   * @param {string} url - URL
   */
  static getUrlParameter(name, url = window.location.href) {
    const param = new URLSearchParams(url.split('?')[1]);
    return param.get(name);
  }

  /**
   * 设置URL参数
   * @param {string} name - 参数名
   * @param {string} value - 参数值
   */
  static setUrlParameter(name, value) {
    const url = new URL(window.location);
    url.searchParams.set(name, value);
    window.history.replaceState({}, '', url);
  }

  /**
   * 移除URL参数
   * @param {string} name - 参数名
   */
  static removeUrlParameter(name) {
    const url = new URL(window.location);
    url.searchParams.delete(name);
    window.history.replaceState({}, '', url);
  }

  // ========== 验证操作 ==========

  /**
   * 生成UUID
   */
  static generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * 检查密码强度
   * @param {string} password - 密码
   */
  static checkPasswordStrength(password) {
    let score = 0;

    // 长度检查
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;

    // 包含数字
    if (/\d/.test(password)) score++;

    // 包含小写字母
    if (/[a-z]/.test(password)) score++;

    // 包含大写字母
    if (/[A-Z]/.test(password)) score++;

    // 包含特殊字符
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

    if (score <= 2) return 'weak';
    if (score <= 4) return 'medium';
    return 'strong';
  }

  // ========== 性能监控 ==========

  /**
   * 性能计时器
   */
  static createTimer(name) {
    const startTime = performance.now();

    return {
      end() {
        const endTime = performance.now();
        const duration = endTime - startTime;
        console.log(`${name} took ${duration.toFixed(2)} milliseconds`);
        return duration;
      }
    };
  }

  /**
   * 内存使用监控
   */
  static getMemoryUsage() {
    if (performance.memory) {
      return {
        used: Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB',
        total: Math.round(performance.memory.totalJSHeapSize / 1048576) + ' MB',
        limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576) + ' MB'
      };
    }
    return null;
  }

  // ========== 错误处理 ==========

  /**
   * 安全执行函数
   * @param {Function} fn - 要执行的函数
   * @param {any} defaultValue - 默认返回值
   */
  static safeExecute(fn, defaultValue = null) {
    try {
      return fn();
    } catch (error) {
      console.error('SafeExecute error:', error);
      return defaultValue;
    }
  }

  /**
   * 重试函数
   * @param {Function} fn - 要重试的函数
   * @param {number} times - 重试次数
   * @param {number} delay - 延迟时间
   */
  static async retry(fn, times = 3, delay = 1000) {
    try {
      return await fn();
    } catch (error) {
      if (times <= 1) throw error;

      await new Promise(resolve => setTimeout(resolve, delay));
      return this.retry(fn, times - 1, delay);
    }
  }

  // ========== 设备信息 ==========

  /**
   * 获取设备信息
   */
  static getDeviceInfo() {
    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      screen: {
        width: screen.width,
        height: screen.height,
        colorDepth: screen.colorDepth
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    };
  }

  /**
   * 检测设备类型
   */
  static getDeviceType() {
    const ua = navigator.userAgent;

    if (/tablet|ipad|playbook|silk/i.test(ua)) {
      return 'tablet';
    }

    if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/i.test(ua)) {
      return 'mobile';
    }

    return 'desktop';
  }

  // ========== UI交互 ==========

  /**
   * 显示模态框
   * @param {string} title - 标题
   * @param {string} message - 消息内容
   * @param {string} type - 类型 (success, warning, error, info)
   * @param {Function} onConfirm - 确认回调
   * @param {Function} onCancel - 取消回调
   */
  static showModal(title, message, type = 'info', onConfirm = null, onCancel = null) {
    // 移除现有模态框
    const existingModal = document.getElementById('utilsModal');
    if (existingModal) {
      existingModal.remove();
    }

    // 获取类型配置
    const typeConfig = {
      success: { icon: 'check-circle', color: 'success' },
      warning: { icon: 'exclamation-triangle', color: 'warning' },
      error: { icon: 'times-circle', color: 'danger' },
      info: { icon: 'info-circle', color: 'info' }
    };

    const config = typeConfig[type] || typeConfig.info;

    // 创建模态框HTML
    const modalHTML = `
      <div class="modal fade" id="utilsModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                <i class="fas fa-${config.icon} text-${config.color} me-2"></i>
                ${title}
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <p class="mb-0">${message}</p>
            </div>
            <div class="modal-footer">
              ${onConfirm ? `
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                <button type="button" class="btn btn-${config.color}" id="modalConfirmBtn">确认</button>
              ` : `
                <button type="button" class="btn btn-${config.color}" data-bs-dismiss="modal">确定</button>
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    // 添加到页面
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // 创建模态框实例
    const modalElement = document.getElementById('utilsModal');
    const modal = new bootstrap.Modal(modalElement);

    // 绑定确认按钮事件
    if (onConfirm) {
      const confirmBtn = document.getElementById('modalConfirmBtn');
      confirmBtn.addEventListener('click', () => {
        modal.hide();
        onConfirm();
      });
    }

    // 绑定取消事件
    if (onCancel) {
      modalElement.addEventListener('hidden.bs.modal', onCancel);
    }

    // 显示模态框
    modal.show();

    // 自动清理
    modalElement.addEventListener('hidden.bs.modal', () => {
      modalElement.remove();
    });
  }

  /**
   * 显示提示消息
   * @param {string} message - 消息内容
   * @param {string} type - 类型 (success, warning, error, info)
   * @param {number} duration - 显示时长(毫秒)，0表示不自动消失
   */
  static showToast(message, type = 'info', duration = 3000) {
    // 创建容器（如果不存在）
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container position-fixed top-0 end-0 p-3';
      container.style.zIndex = '9999';
      document.body.appendChild(container);
    }

    // 生成唯一ID
    const toastId = 'toast_' + Date.now();

    // 获取类型配置
    const typeConfig = {
      success: { icon: 'check-circle', bgClass: 'bg-success' },
      warning: { icon: 'exclamation-triangle', bgClass: 'bg-warning' },
      error: { icon: 'times-circle', bgClass: 'bg-danger' },
      info: { icon: 'info-circle', bgClass: 'bg-info' }
    };

    const config = typeConfig[type] || typeConfig.info;

    // 创建Toast HTML
    const toastHTML = `
      <div id="${toastId}" class="toast align-items-center text-white ${config.bgClass} border-0" role="alert">
        <div class="d-flex">
          <div class="toast-body">
            <i class="fas fa-${config.icon} me-2"></i>
            ${message}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `;

    // 添加到容器
    container.insertAdjacentHTML('beforeend', toastHTML);

    // 获取Toast元素和实例
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, {
      delay: duration,
      autohide: duration > 0
    });

    // 显示Toast
    toast.show();

    // 自动清理
    if (duration > 0) {
      setTimeout(() => {
        if (document.getElementById(toastId)) {
          toastElement.remove();
        }
      }, duration + 500);
    }

    // 手动关闭时清理
    toastElement.addEventListener('hidden.bs.toast', () => {
      toastElement.remove();
    });
  }

  /**
   * 显示加载中提示
   * @param {string} message - 提示信息
   * @param {string} target - 目标元素选择器
   * @returns {Function} 隐藏加载的函数
   */
  static showLoading(message = '加载中...', target = null) {
    const loadingId = 'loading_' + Date.now();
    const loadingHTML = `
      <div id="${loadingId}" class="loading-overlay position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
           style="background: rgba(0,0,0,0.5); z-index: 9998;">
        <div class="bg-white p-4 rounded-3 text-center">
          <div class="spinner-border text-primary mb-3" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mb-0">${message}</p>
        </div>
      </div>
    `;

    // 添加到页面
    if (target) {
      const targetElement = document.querySelector(target);
      if (targetElement) {
        targetElement.style.position = 'relative';
        targetElement.insertAdjacentHTML('beforeend', loadingHTML);
      }
    } else {
      document.body.insertAdjacentHTML('beforeend', loadingHTML);
    }

    // 返回隐藏函数
    return () => {
      const loadingElement = document.getElementById(loadingId);
      if (loadingElement) {
        loadingElement.remove();
      }
    };
  }

  /**
   * 显示确认对话框
   * @param {string} message - 确认消息
   * @param {Function} onConfirm - 确认回调
   * @param {Function} onCancel - 取消回调
   * @param {string} title - 对话框标题
   */
  static confirm(message, onConfirm, onCancel = null, title = '确认操作') {
    this.showModal(title, message, 'warning', onConfirm, onCancel);
  }

  /**
   * 显示成功消息
   * @param {string} message - 消息内容
   * @param {number} duration - 显示时长
   */
  static success(message, duration = 3000) {
    this.showToast(message, 'success', duration);
  }

  /**
   * 显示错误消息
   * @param {string} message - 错误信息
   * @param {number} duration - 显示时长
   */
  static error(message, duration = 5000) {
    this.showToast(message, 'error', duration);
  }

  /**
   * 显示警告消息
   * @param {string} message - 警告信息
   * @param {number} duration - 显示时长
   */
  static warning(message, duration = 4000) {
    this.showToast(message, 'warning', duration);
  }

  /**
   * 显示信息消息
   * @param {string} message - 信息内容
   * @param {number} duration - 显示时长
   */
  static info(message, duration = 3000) {
    this.showToast(message, 'info', duration);
  }
}