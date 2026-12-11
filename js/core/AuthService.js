// 服装智能搭配与管理系统 - 用户认证服务
class AuthService {
  constructor() {
    this.config = window.APP_CONFIG;
  }

  // ========== 用户注册 ==========

  /**
   * 用户注册
   * @param {Object} userData - 用户注册数据
   */
  static async register(userData) {
    try {
      // 验证必填字段
      if (!userData.username || !userData.password || !userData.email) {
        throw new Error('用户名、密码和邮箱为必填项');
      }

      // 验证用户名格式
      if (!this.validateUsername(userData.username)) {
        throw new Error('用户名格式不正确');
      }

      // 验证密码格式
      if (!this.validatePassword(userData.password)) {
        throw new Error('密码格式不正确');
      }

      // 验证邮箱格式
      if (!this.validateEmail(userData.email)) {
        throw new Error('邮箱格式不正确');
      }

      // 检查用户名是否已存在
      const existingUser = StorageManager.getUserByUsername(userData.username);
      if (existingUser) {
        throw new Error('用户名已存在');
      }

      // 检查邮箱是否已存在
      const allUsers = StorageManager.getAllUsers();
      const existingEmail = allUsers.find(user => user.email === userData.email);
      if (existingEmail) {
        throw new Error('邮箱已被注册');
      }

      // 密码加密
      const hashedPassword = this.hashPassword(userData.password);

      // 创建用户对象
      const newUser = {
        id: StorageManager.generateId('user_'),
        username: userData.username,
        password: hashedPassword,
        email: userData.email,
        role: window.APP_CONFIG.USER_ROLES.USER,
        profile: {
          name: userData.name || userData.username,
          avatar: userData.avatar || 'assets/images/default-avatar.png',
          phone: userData.phone || '',
          created_at: new Date().toISOString(),
          last_login: null
        },
        status: 'active',
        preferences: {
          theme: 'light',
          language: 'zh-CN',
          notifications: true
        }
      };

      // 保存用户
      const success = StorageManager.saveUser(newUser);
      if (!success) {
        throw new Error('保存用户失败');
      }

      return {
        success: true,
        message: '注册成功',
        user: this.sanitizeUser(newUser)
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '注册失败'
      };
    }
  }

  // ========== 用户登录 ==========

  /**
   * 用户登录
   * @param {string} username - 用户名
   * @param {string} password - 密码
   * @param {boolean} rememberMe - 记住登录状态
   */
  static async login(username, password, rememberMe = false) {
    try {
      // 验证输入
      if (!username || !password) {
        throw new Error('请输入用户名和密码');
      }

      // 查找用户
      const user = StorageManager.getUserByUsername(username);
      if (!user) {
        throw new Error('用户名或密码错误');
      }

      // 检查用户状态
      if (user.status === 'inactive') {
        throw new Error('账户已被禁用');
      }

      // 验证密码
      const hashedInputPassword = this.hashPassword(password);
      if (user.password !== hashedInputPassword) {
        throw new Error('用户名或密码错误');
      }

      // 创建会话
      const session = this.createSession(user, rememberMe);

      // 更新最后登录时间
      StorageManager.updateUser(user.id, {
        profile: {
          ...user.profile,
          last_login: new Date().toISOString()
        }
      });

      return {
        success: true,
        message: '登录成功',
        user: this.sanitizeUser(user),
        session: session
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '登录失败'
      };
    }
  }

  /**
   * 创建用户会话
   * @param {Object} user - 用户对象
   * @param {boolean} rememberMe - 是否记住登录状态
   */
  static createSession(user, rememberMe = false) {
    const expiresTime = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000; // 7天或1天

    const session = {
      userId: user.id,
      username: user.username,
      role: user.role,
      loginTime: new Date().toISOString(),
      expires: Date.now() + expiresTime,
      rememberMe: rememberMe,
      userAgent: navigator.userAgent,
      lastActivity: Date.now()
    };

    StorageManager.set(window.APP_CONFIG.STORAGE_KEYS.USER_SESSION, session);
    return session;
  }

  // ========== 用户登出 ==========

  /**
   * 用户登出
   */
  static logout() {
    try {
      StorageManager.remove(window.APP_CONFIG.STORAGE_KEYS.USER_SESSION);
      return { success: true, message: '登出成功' };
    } catch (error) {
      return { success: false, message: '登出失败' };
    }
  }

  // ========== 会话管理 ==========

  /**
   * 获取当前用户会话
   */
  static getCurrentSession() {
    const session = StorageManager.get(window.APP_CONFIG.STORAGE_KEYS.USER_SESSION);
    if (!session) {
      return null;
    }

    // 检查会话是否过期
    if (session.expires < Date.now()) {
      this.logout();
      return null;
    }

    return session;
  }

  /**
   * 获取当前登录用户
   */
  static getCurrentUser() {
    const session = this.getCurrentSession();
    if (!session) {
      return null;
    }

    const user = StorageManager.getUserById(session.userId);
    if (!user) {
      this.logout();
      return null;
    }

    return this.sanitizeUser(user);
  }

  /**
   * 检查用户是否已登录
   */
  static isLoggedIn() {
    return this.getCurrentSession() !== null;
  }

  /**
   * 更新会话活动时间
   */
  static updateSessionActivity() {
    const session = this.getCurrentSession();
    if (session) {
      session.lastActivity = Date.now();
      StorageManager.set(window.APP_CONFIG.STORAGE_KEYS.USER_SESSION, session);
    }
  }

  // ========== 权限检查 ==========

  /**
   * 检查用户角色
   * @param {string} role - 要检查的角色
   */
  static hasRole(role) {
    const session = this.getCurrentSession();
    return session && session.role === role;
  }

  /**
   * 检查是否为管理员
   */
  static isAdmin() {
    return this.hasRole(window.APP_CONFIG.USER_ROLES.ADMIN);
  }

  /**
   * 检查是否为普通用户
   */
  static isUser() {
    return this.hasRole(window.APP_CONFIG.USER_ROLES.USER);
  }

  /**
   * 权限拦截 - 需要登录
   * @param {string} redirectUrl - 重定向URL
   */
  static requireAuth(redirectUrl = 'login.html') {
    if (!this.isLoggedIn()) {
      this.redirect(redirectUrl);
      return false;
    }
    return true;
  }

  /**
   * 管理员权限拦截
   * @param {string} redirectUrl - 重定向URL
   */
  static requireAdmin(redirectUrl = 'login.html') {
    if (!this.isLoggedIn()) {
      this.redirect(redirectUrl);
      return false;
    }

    if (!this.isAdmin()) {
      alert('需要管理员权限访问此页面');
      this.redirect(redirectUrl);
      return false;
    }

    return true;
  }

  // ========== 密码管理 ==========

  /**
   * 密码加密
   * @param {string} password - 原始密码
   */
  static hashPassword(password) {
    // 使用CryptoJS进行SHA-256加密
    if (typeof CryptoJS !== 'undefined' && CryptoJS.SHA256) {
      return CryptoJS.SHA256(password).toString();
    }

    // 如果没有CryptoJS，使用简单的加密（仅用于演示）
    console.warn('CryptoJS未加载，使用简单加密');
    return btoa(password + '_fashion_salt');
  }

  /**
   * 验证密码格式
   * @param {string} password - 密码
   */
  static validatePassword(password) {
    const config = window.APP_CONFIG.VALIDATION.PASSWORD;

    if (password.length < config.MIN_LENGTH || password.length > config.MAX_LENGTH) {
      return false;
    }

    return config.PATTERN.test(password);
  }

  /**
   * 修改密码
   * @param {string} userId - 用户ID
   * @param {string} oldPassword - 旧密码
   * @param {string} newPassword - 新密码
   */
  static async changePassword(userId, oldPassword, newPassword) {
    try {
      // 获取用户信息
      const user = StorageManager.getUserById(userId);
      if (!user) {
        throw new Error('用户不存在');
      }

      // 验证旧密码
      const hashedOldPassword = this.hashPassword(oldPassword);
      if (user.password !== hashedOldPassword) {
        throw new Error('旧密码错误');
      }

      // 验证新密码格式
      if (!this.validatePassword(newPassword)) {
        throw new Error('新密码格式不正确');
      }

      // 检查新密码是否与旧密码相同
      const hashedNewPassword = this.hashPassword(newPassword);
      if (user.password === hashedNewPassword) {
        throw new Error('新密码不能与旧密码相同');
      }

      // 更新密码
      const success = StorageManager.updateUser(userId, {
        password: hashedNewPassword,
        updated_at: new Date().toISOString()
      });

      if (!success) {
        throw new Error('密码更新失败');
      }

      return { success: true, message: '密码修改成功' };

    } catch (error) {
      return { success: false, message: error.message || '密码修改失败' };
    }
  }

  // ========== 用户信息验证 ==========

  /**
   * 验证用户名格式
   * @param {string} username - 用户名
   */
  static validateUsername(username) {
    const config = window.APP_CONFIG.VALIDATION.USERNAME;

    if (username.length < config.MIN_LENGTH || username.length > config.MAX_LENGTH) {
      return false;
    }

    return config.PATTERN.test(username);
  }

  /**
   * 验证邮箱格式
   * @param {string} email - 邮箱
   */
  static validateEmail(email) {
    return window.APP_CONFIG.VALIDATION.EMAIL.PATTERN.test(email);
  }

  /**
   * 验证手机号格式
   * @param {string} phone - 手机号
   */
  static validatePhone(phone) {
    if (!phone) return true; // 手机号为可选
    return window.APP_CONFIG.VALIDATION.PHONE.PATTERN.test(phone);
  }

  // ========== 用户资料管理 ==========

  /**
   * 更新用户资料
   * @param {string} userId - 用户ID
   * @param {Object} profileData - 资料数据
   */
  static async updateProfile(userId, profileData) {
    try {
      // 验证邮箱格式
      if (profileData.email && !this.validateEmail(profileData.email)) {
        throw new Error('邮箱格式不正确');
      }

      // 验证手机号格式
      if (profileData.phone && !this.validatePhone(profileData.phone)) {
        throw new Error('手机号格式不正确');
      }

      // 检查邮箱是否被其他用户使用
      if (profileData.email) {
        const allUsers = StorageManager.getAllUsers();
        const existingEmail = allUsers.find(user =>
          user.email === profileData.email && user.id !== userId
        );
        if (existingEmail) {
          throw new Error('邮箱已被其他用户使用');
        }
      }

      // 更新用户资料
      const user = StorageManager.getUserById(userId);
      if (!user) {
        throw new Error('用户不存在');
      }

      const updatedProfile = {
        ...user.profile,
        ...profileData,
        updated_at: new Date().toISOString()
      };

      const success = StorageManager.updateUser(userId, {
        profile: updatedProfile,
        updated_at: new Date().toISOString()
      });

      if (!success) {
        throw new Error('更新用户资料失败');
      }

      return { success: true, message: '资料更新成功' };

    } catch (error) {
      return { success: false, message: error.message || '资料更新失败' };
    }
  }

  // ========== 工具方法 ==========

  /**
   * 清理用户敏感信息
   * @param {Object} user - 用户对象
   */
  static sanitizeUser(user) {
    const sanitized = { ...user };
    delete sanitized.password;
    return sanitized;
  }

  /**
   * 页面重定向
   * @param {string} url - 重定向URL
   */
  static redirect(url) {
    window.location.href = url;
  }

  /**
   * 获取登录状态（用于页面初始化检查）
   */
  static getLoginStatus() {
    return {
      isLoggedIn: this.isLoggedIn(),
      currentUser: this.getCurrentUser(),
      isExpired: this.isSessionExpired()
    };
  }

  /**
   * 检查会话是否过期
   */
  static isSessionExpired() {
    const session = StorageManager.get(window.APP_CONFIG.STORAGE_KEYS.USER_SESSION);
    return !session || session.expires < Date.now();
  }

  /**
   * 刷新会话
   */
  static refreshSession() {
    const session = this.getCurrentSession();
    if (session) {
      const user = StorageManager.getUserById(session.userId);
      if (user) {
        return this.createSession(user, session.rememberMe);
      }
    }
    return null;
  }

  /**
   * 获取用户权限列表
   */
  static getUserPermissions() {
    const user = this.getCurrentUser();
    if (!user) {
      return [];
    }

    const permissions = ['user']; // 基础用户权限

    if (user.role === window.APP_CONFIG.USER_ROLES.ADMIN) {
      permissions.push(
        'admin',
        'user_management',
        'product_management',
        'system_management'
      );
    }

    return permissions;
  }

  /**
   * 检查特定权限
   * @param {string} permission - 权限名称
   */
  static hasPermission(permission) {
    const permissions = this.getUserPermissions();
    return permissions.includes(permission);
  }
}

// 页面加载时自动检查登录状态
document.addEventListener('DOMContentLoaded', function() {
  // 更新会话活动时间
  AuthService.updateSessionActivity();

  // 定期检查会话状态（每5分钟）
  setInterval(() => {
    if (!AuthService.isLoggedIn()) {
      // 如果会话过期，刷新页面
      if (window.location.pathname !== '/login.html' &&
          window.location.pathname !== '/register.html' &&
          window.location.pathname !== '/index.html') {
        AuthService.redirect('login.html');
      }
    }
  }, 300000);
});