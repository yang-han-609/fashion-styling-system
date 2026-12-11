// 服装智能搭配与管理系统 - LocalStorage管理器
class StorageManager {
  constructor() {
    this.config = window.APP_CONFIG;
  }

  // ========== 基础存储操作 ==========

  /**
   * 存储数据到LocalStorage
   * @param {string} key - 存储键名
   * @param {any} value - 存储的值
   * @param {boolean} encrypt - 是否加密存储
   */
  static set(key, value, encrypt = false) {
    try {
      const data = {
        value: value,
        timestamp: Date.now(),
        version: window.APP_CONFIG.VERSION
      };

      const jsonString = JSON.stringify(data);

      if (encrypt) {
        // 简单的加密逻辑（实际项目中应使用更安全的加密方式）
        const encrypted = btoa(unescape(encodeURIComponent(jsonString)));
        localStorage.setItem(key, encrypted);
      } else {
        localStorage.setItem(key, jsonString);
      }

      return true;
    } catch (error) {
      console.error('StorageManager.set 错误:', error);
      return false;
    }
  }

  /**
   * 从LocalStorage获取数据
   * @param {string} key - 存储键名
   * @param {any} defaultValue - 默认值
   * @param {boolean} decrypt - 是否解密
   */
  static get(key, defaultValue = null, decrypt = false) {
    try {
      let storedData = localStorage.getItem(key);

      if (!storedData) {
        return defaultValue;
      }

      if (decrypt) {
        storedData = decodeURIComponent(escape(atob(storedData)));
      }

      const parsedData = JSON.parse(storedData);

      // 检查数据版本兼容性
      if (parsedData.version && parsedData.version !== window.APP_CONFIG.VERSION) {
        console.warn(`数据版本不匹配: ${key}`);
        // 可以在这里添加版本升级逻辑
      }

      return parsedData.value !== undefined ? parsedData.value : defaultValue;
    } catch (error) {
      console.error('StorageManager.get 错误:', error);
      return defaultValue;
    }
  }

  /**
   * 删除存储的数据
   * @param {string} key - 存储键名
   */
  static remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('StorageManager.remove 错误:', error);
      return false;
    }
  }

  /**
   * 清空所有存储数据
   */
  static clear() {
    try {
      // 只清空本应用相关的数据
      const keys = Object.values(window.APP_CONFIG.STORAGE_KEYS);
      keys.forEach(key => {
        localStorage.removeItem(key);
      });
      return true;
    } catch (error) {
      console.error('StorageManager.clear 错误:', error);
      return false;
    }
  }

  /**
   * 获取存储大小（估算）
   */
  static getStorageSize() {
    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return total;
  }

  // ========== 用户相关操作 ==========

  /**
   * 保存用户信息
   * @param {Object} user - 用户对象
   */
  static saveUser(user) {
    const users = this.getAllUsers();
    const existingIndex = users.findIndex(u => u.id === user.id || u.username === user.username);

    if (existingIndex >= 0) {
      users[existingIndex] = { ...users[existingIndex], ...user, updated_at: new Date().toISOString() };
    } else {
      user.created_at = new Date().toISOString();
      user.updated_at = user.created_at;
      users.push(user);
    }

    return this.set(window.APP_CONFIG.STORAGE_KEYS.USERS, users);
  }

  /**
   * 根据ID获取用户
   * @param {string} userId - 用户ID
   */
  static getUserById(userId) {
    const users = this.getAllUsers();
    return users.find(user => user.id === userId);
  }

  /**
   * 根据用户名获取用户
   * @param {string} username - 用户名
   */
  static getUserByUsername(username) {
    const users = this.getAllUsers();
    return users.find(user => user.username === username);
  }

  /**
   * 更新用户信息
   * @param {string} userId - 用户ID
   * @param {Object} updates - 更新的字段
   */
  static updateUser(userId, updates) {
    const users = this.getAllUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return false;
    }

    users[userIndex] = { ...users[userIndex], ...updates, updated_at: new Date().toISOString() };
    return this.set(window.APP_CONFIG.STORAGE_KEYS.USERS, users);
  }

  /**
   * 删除用户
   * @param {string} userId - 用户ID
   */
  static deleteUser(userId) {
    const users = this.getAllUsers();
    const filteredUsers = users.filter(user => user.id !== userId);
    return this.set(window.APP_CONFIG.STORAGE_KEYS.USERS, filteredUsers);
  }

  /**
   * 获取所有用户
   */
  static getAllUsers() {
    return this.get(window.APP_CONFIG.STORAGE_KEYS.USERS, []);
  }

  // ========== 商品相关操作 ==========

  /**
   * 保存商品信息
   * @param {Object} product - 商品对象
   */
  static saveProduct(product) {
    const products = this.getAllProducts();
    const existingIndex = products.findIndex(p => p.id === product.id);

    if (existingIndex >= 0) {
      products[existingIndex] = { ...products[existingIndex], ...product, updated_at: new Date().toISOString() };
    } else {
      product.created_at = new Date().toISOString();
      product.updated_at = product.created_at;
      product.id = product.id || this.generateId('prod_');
      products.push(product);
    }

    return this.set(window.APP_CONFIG.STORAGE_KEYS.PRODUCTS, products);
  }

  /**
   * 根据ID获取商品
   * @param {string} productId - 商品ID
   */
  static getProductById(productId) {
    const products = this.getAllProducts();
    return products.find(product => product.id === productId);
  }

  /**
   * 更新商品信息
   * @param {string} productId - 商品ID
   * @param {Object} updates - 更新的字段
   */
  static updateProduct(productId, updates) {
    const products = this.getAllProducts();
    const productIndex = products.findIndex(p => p.id === productId);

    if (productIndex === -1) {
      return false;
    }

    products[productIndex] = { ...products[productIndex], ...updates, updated_at: new Date().toISOString() };
    return this.set(window.APP_CONFIG.STORAGE_KEYS.PRODUCTS, products);
  }

  /**
   * 删除商品
   * @param {string} productId - 商品ID
   */
  static deleteProduct(productId) {
    const products = this.getAllProducts();
    const filteredProducts = products.filter(product => product.id !== productId);
    return this.set(window.APP_CONFIG.STORAGE_KEYS.PRODUCTS, filteredProducts);
  }

  /**
   * 获取所有商品
   */
  static getAllProducts() {
    return this.get(window.APP_CONFIG.STORAGE_KEYS.PRODUCTS, []);
  }

  /**
   * 根据分类获取商品
   * @param {string} category - 商品分类
   */
  static getProductsByCategory(category) {
    const products = this.getAllProducts();
    return products.filter(product => product.category === category);
  }

  /**
   * 根据标签筛选商品
   * @param {Object} filters - 筛选条件
   */
  static getProductsByTags(filters = {}) {
    const products = this.getAllProducts();

    return products.filter(product => {
      // 检查每个筛选条件
      for (const [key, values] of Object.entries(filters)) {
        if (!values || values.length === 0) continue;

        const productTags = product.tags[key];
        if (!productTags) return false;

        // 检查是否有匹配的标签
        const hasMatchingTag = values.some(value =>
          productTags.includes(value) || productTags.includes(value.toString())
        );

        if (!hasMatchingTag) return false;
      }

      return true;
    });
  }

  /**
   * 搜索商品
   * @param {string} query - 搜索关键词
   */
  static searchProducts(query) {
    const products = this.getAllProducts();
    const searchTerm = query.toLowerCase();

    return products.filter(product => {
      return product.name.toLowerCase().includes(searchTerm) ||
             (product.description && product.description.toLowerCase().includes(searchTerm)) ||
             Object.values(product.tags).some(tagArray =>
               tagArray && tagArray.some(tag =>
                 tag && tag.toLowerCase().includes(searchTerm)
               )
             );
    });
  }

  // ========== 搭配记录相关操作 ==========

  /**
   * 保存搭配记录
   * @param {Object} fitting - 搭配记录对象
   */
  static saveFitting(fitting) {
    const fittings = this.getAllFittings();
    const existingIndex = fittings.findIndex(f => f.id === fitting.id);

    if (existingIndex >= 0) {
      fittings[existingIndex] = { ...fittings[existingIndex], ...fitting };
    } else {
      fitting.created_at = new Date().toISOString();
      fitting.id = fitting.id || this.generateId('fit_');
      fittings.push(fitting);
    }

    return this.set(window.APP_CONFIG.STORAGE_KEYS.FITTINGS, fittings);
  }

  /**
   * 根据ID获取搭配记录
   * @param {string} fittingId - 搭配记录ID
   */
  static getFittingById(fittingId) {
    const fittings = this.getAllFittings();
    return fittings.find(fitting => fitting.id === fittingId);
  }

  /**
   * 获取用户的搭配记录
   * @param {string} userId - 用户ID
   */
  static getUserFittings(userId) {
    const fittings = this.getAllFittings();
    return fittings
      .filter(fitting => fitting.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  /**
   * 删除搭配记录
   * @param {string} fittingId - 搭配记录ID
   */
  static deleteFitting(fittingId) {
    const fittings = this.getAllFittings();
    const filteredFittings = fittings.filter(fitting => fitting.id !== fittingId);
    return this.set(window.APP_CONFIG.STORAGE_KEYS.FITTINGS, filteredFittings);
  }

  /**
   * 获取所有搭配记录
   */
  static getAllFittings() {
    return this.get(window.APP_CONFIG.STORAGE_KEYS.FITTINGS, []);
  }

  // ========== 配置相关操作 ==========

  /**
   * 获取标签配置
   */
  static getTagsConfig() {
    return this.get(window.APP_CONFIG.STORAGE_KEYS.TAGS_CONFIG, window.APP_CONFIG.TAGS);
  }

  /**
   * 保存标签配置
   * @param {Object} config - 标签配置
   */
  static saveTagsConfig(config) {
    return this.set(window.APP_CONFIG.STORAGE_KEYS.TAGS_CONFIG, config);
  }

  /**
   * 获取系统配置
   */
  static getSystemConfig() {
    return this.get(window.APP_CONFIG.STORAGE_KEYS.CONFIG, {
      initialized: false,
      version: window.APP_CONFIG.VERSION
    });
  }

  /**
   * 保存系统配置
   * @param {Object} config - 系统配置
   */
  static saveSystemConfig(config) {
    return this.set(window.APP_CONFIG.STORAGE_KEYS.CONFIG, config);
  }

  // ========== 工具方法 ==========

  /**
   * 生成唯一ID
   * @param {string} prefix - ID前缀
   */
  static generateId(prefix = 'id_') {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${prefix}${timestamp}_${random}`;
  }

  /**
   * 验证数据完整性
   * @param {string} key - 存储键名
   */
  static validateData(key) {
    try {
      const data = this.get(key);

      // 检查数据格式
      if (data === null || typeof data !== 'object') {
        return false;
      }

      // 可以添加更多验证逻辑
      return true;
    } catch (error) {
      console.error('数据验证错误:', error);
      return false;
    }
  }

  /**
   * 备份数据
   */
  static backupData() {
    try {
      const backup = {};
      const keys = Object.values(window.APP_CONFIG.STORAGE_KEYS);

      keys.forEach(key => {
        backup[key] = this.get(key);
      });

      const backupString = JSON.stringify(backup);
      const blob = new Blob([backupString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `fashion_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();

      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      console.error('数据备份错误:', error);
      return false;
    }
  }

  /**
   * 恢复数据
   * @param {Object} backup - 备份数据
   */
  static restoreData(backup) {
    try {
      for (const [key, value] of Object.entries(backup)) {
        this.set(key, value);
      }
      return true;
    } catch (error) {
      console.error('数据恢复错误:', error);
      return false;
    }
  }

  /**
   * 清理过期数据
   */
  static cleanupExpiredData() {
    try {
      const sessionData = this.get(window.APP_CONFIG.STORAGE_KEYS.USER_SESSION);

      if (sessionData && sessionData.expires && sessionData.expires < Date.now()) {
        this.remove(window.APP_CONFIG.STORAGE_KEYS.USER_SESSION);
      }

      // 可以添加更多清理逻辑
      return true;
    } catch (error) {
      console.error('数据清理错误:', error);
      return false;
    }
  }
}

// 定期清理过期数据
setInterval(() => {
  StorageManager.cleanupExpiredData();
}, 60000); // 每分钟检查一次