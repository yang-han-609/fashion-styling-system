// 服装智能搭配与管理系统 - 初始化数据
const INIT_DATA = {
  // 系统配置
  system_config: {
    app_name: "服装智能搭配与管理系统",
    version: "1.0.0",
    initialized: false,
    default_admin_created: false,
    sample_data_loaded: false
  },

  // 默认管理员账户
  admin_user: {
    id: "admin_001",
    username: "admin",
    password: "admin123", // 将被自动加密
    email: "admin@fashion.com",
    role: "admin",
    profile: {
      name: "系统管理员",
      avatar: "https://via.placeholder.com/150/4a90e2/ffffff?text=Admin",
      phone: "13800138000",
      created_at: new Date().toISOString(),
      last_login: null
    },
    status: "active",
    preferences: {
      theme: "light",
      language: "zh-CN",
      notifications: true
    }
  },

  // 示例普通用户
  sample_users: [
    {
      id: "user_001",
      username: "user",
      password: "user123",
      email: "user@fashion.com",
      role: "user",
      profile: {
        name: "演示用户",
        avatar: "https://via.placeholder.com/150/27ae60/ffffff?text=User",
        phone: "13800138001",
        created_at: new Date().toISOString(),
        last_login: null
      },
      status: "active",
      preferences: {
        theme: "light",
        language: "zh-CN",
        notifications: true
      }
    },
    {
      id: "user_002",
      username: "alice",
      password: "alice123",
      email: "alice@fashion.com",
      role: "user",
      profile: {
        name: "Alice",
        avatar: "https://via.placeholder.com/150/e74c3c/ffffff?text=Alice",
        phone: "13800138002",
        created_at: new Date().toISOString(),
        last_login: null
      },
      status: "active",
      preferences: {
        theme: "light",
        language: "zh-CN",
        notifications: true
      }
    }
  ],

  // 示例商品数据
  sample_products: [
    {
      id: "prod_001",
      name: "经典白色商务衬衫",
      category: "top",
      price: 299.00,
      description: "100%纯棉商务衬衫，适合正式场合穿着",
      brand: "Uniqlo",
      sku: "SHIRT-WHITE-001",
      images: [
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=600&fit=crop",
        "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["白色"],
        material: ["棉"],
        thickness: "medium",
        season: ["春季", "夏季", "秋季"],
        style: ["正式", "商务"],
        sleeve_length: "长袖",
        collar_type: "标准领",
        pattern: "纯色",
        fit_type: "修身"
      },
      stock: 50,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_002",
      name: "深蓝色牛仔裤",
      category: "bottom",
      price: 199.00,
      description: "经典直筒牛仔裤，百搭单品",
      brand: "Levi's",
      sku: "JEANS-BLUE-001",
      images: [
        "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=600&fit=crop",
        "https://images.unsplash.com/photo-1583294364152-4c9230a8beda?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["蓝色"],
        material: ["牛仔布", "棉"],
        thickness: "medium",
        season: ["春季", "夏季", "秋季"],
        style: ["休闲", "简约"],
        pattern: "纯色",
        fit_type: "标准"
      },
      stock: 80,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_003",
      name: "黑色商务皮鞋",
      category: "shoes",
      price: 599.00,
      description: "真皮商务皮鞋，舒适透气",
      brand: "Clarks",
      sku: "SHOES-BLACK-001",
      images: [
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=600&fit=crop",
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["黑色"],
        material: ["皮革"],
        thickness: "medium",
        season: ["春季", "夏季", "秋季", "冬季"],
        style: ["正式", "商务"],
        pattern: "纯色"
      },
      stock: 30,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_004",
      name: "条纹长袖T恤",
      category: "top",
      price: 159.00,
      description: "休闲条纹T恤，舒适透气",
      brand: "H&M",
      sku: "TSHIRT-STRIPES-001",
      images: [
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=600&fit=crop",
        "https://images.unsplash.com/photo-1624224971170-2f84cdb5f9d6?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["蓝色", "白色"],
        material: ["棉"],
        thickness: "thin",
        season: ["春季", "夏季"],
        style: ["休闲", "简约"],
        sleeve_length: "长袖",
        collar_type: "圆领",
        pattern: "条纹",
        fit_type: "宽松"
      },
      stock: 60,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_005",
      name: "黑色休闲西裤",
      category: "bottom",
      price: 259.00,
      description: "修身休闲西裤，适合商务休闲",
      brand: "Zara",
      sku: "PANTS-BLACK-001",
      images: [
        "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["黑色"],
        material: ["涤纶", "棉"],
        thickness: "medium",
        season: ["春季", "夏季", "秋季"],
        style: ["商务", "休闲"],
        pattern: "纯色",
        fit_type: "修身"
      },
      stock: 45,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_006",
      name: "白色运动鞋",
      category: "shoes",
      price: 399.00,
      description: "舒适透气运动鞋，适合日常穿着",
      brand: "Nike",
      sku: "SHOES-WHITE-001",
      images: [
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["白色"],
        material: ["合成材料"],
        thickness: "thin",
        season: ["春季", "夏季", "秋季"],
        style: ["运动", "休闲"],
        pattern: "纯色"
      },
      stock: 70,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_007",
      name: "红色连衣裙",
      category: "top",
      price: 459.00,
      description: "优雅红色连衣裙，适合约会场合",
      brand: "Mango",
      sku: "DRESS-RED-001",
      images: [
        "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["红色"],
        material: ["雪纺", "丝"],
        thickness: "thin",
        season: ["春季", "夏季"],
        style: ["时尚", "优雅"],
        pattern: "纯色",
        fit_type: "修身"
      },
      stock: 25,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_008",
      name: "灰色羊毛大衣",
      category: "top",
      price: 899.00,
      description: "高品质羊毛大衣，保暖时尚",
      brand: "Burberry",
      sku: "COAT-GRAY-001",
      images: [
        "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["灰色"],
        material: ["羊毛"],
        thickness: "thick",
        season: ["秋季", "冬季"],
        style: ["正式", "商务"],
        pattern: "纯色",
        fit_type: "标准"
      },
      stock: 15,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_009",
      name: "卡其色休闲短裤",
      category: "bottom",
      price: 129.00,
      description: "舒适休闲短裤，夏季必备",
      brand: "Gap",
      sku: "SHORTS-KHAKI-001",
      images: [
        "https://images.unsplash.com/photo-1586892477838-2e8e124476e0?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["卡其色"],
        material: ["棉"],
        thickness: "thin",
        season: ["夏季"],
        style: ["休闲", "运动"],
        pattern: "纯色",
        fit_type: "宽松"
      },
      stock: 55,
      status: "available",
      created_at: new Date().toISOString()
    },
    {
      id: "prod_010",
      name: "棕色休闲皮鞋",
      category: "shoes",
      price: 499.00,
      description: "经典棕色皮鞋，百搭单品",
      brand: "Timberland",
      sku: "SHOES-BROWN-001",
      images: [
        "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=600&fit=crop"
      ],
      tags: {
        color: ["棕色"],
        material: ["皮革"],
        thickness: "medium",
        season: ["春季", "夏季", "秋季"],
        style: ["休闲", "商务"],
        pattern: "纯色"
      },
      stock: 40,
      status: "available",
      created_at: new Date().toISOString()
    }
  ],

  // 示例搭配记录
  sample_fittings: [
    {
      id: "fit_001",
      user_id: "user_001",
      name: "商务正装搭配",
      products: [
        { product_id: "prod_001", position: "top" },
        { product_id: "prod_005", position: "bottom" },
        { product_id: "prod_003", position: "shoes" }
      ],
      occasion: "商务会议",
      season: "春秋",
      style: "正式",
      notes: "适合重要商务场合的搭配",
      created_at: new Date().toISOString(),
      saved: true,
      rating: 5,
      shared: false
    },
    {
      id: "fit_002",
      user_id: "user_001",
      name: "休闲周末搭配",
      products: [
        { product_id: "prod_004", position: "top" },
        { product_id: "prod_002", position: "bottom" },
        { product_id: "prod_006", position: "shoes" }
      ],
      occasion: "休闲",
      season: "夏季",
      style: "休闲",
      notes: "轻松愉快的周末搭配",
      created_at: new Date().toISOString(),
      saved: true,
      rating: 4,
      shared: false
    },
    {
      id: "fit_003",
      user_id: "user_002",
      name: "优雅约会搭配",
      products: [
        { product_id: "prod_007", position: "top" },
        { product_id: "prod_003", position: "shoes" }
      ],
      occasion: "约会",
      season: "春季",
      style: "时尚",
      notes: "浪漫约会的完美搭配",
      created_at: new Date().toISOString(),
      saved: true,
      rating: 5,
      shared: true,
      share_code: "DEMO001"
    }
  ]
};

/**
 * 系统初始化函数
 */
function initializeSystem() {
  console.log('正在初始化服装智能搭配与管理系统...');

  try {
    // 检查是否已初始化
    const config = StorageManager.getSystemConfig();
    if (config.initialized) {
      console.log('系统已初始化，跳过初始化过程');
      return;
    }

    console.log('开始创建默认数据...');

    // 1. 创建默认管理员
    console.log('创建默认管理员账户...');
    const adminUser = { ...INIT_DATA.admin_user };

    // 检查CryptoJS是否可用
    if (typeof CryptoJS !== 'undefined' && CryptoJS.SHA256) {
      adminUser.password = CryptoJS.SHA256(adminUser.password).toString();
      console.log('管理员密码已加密');
    } else {
      console.warn('CryptoJS未加载，使用简单加密');
      adminUser.password = btoa(adminUser.password + '_fashion_salt');
    }

    StorageManager.saveUser(adminUser);
    console.log('管理员账户创建成功');

    // 2. 创建示例用户
    console.log('创建示例用户...');
    INIT_DATA.sample_users.forEach((user, index) => {
      const userData = { ...user };

      if (typeof CryptoJS !== 'undefined' && CryptoJS.SHA256) {
        userData.password = CryptoJS.SHA256(userData.password).toString();
      } else {
        userData.password = btoa(userData.password + '_fashion_salt');
      }

      StorageManager.saveUser(userData);
      console.log(`示例用户 ${index + 1} 创建成功`);
    });

    // 3. 创建示例商品
    console.log('创建示例商品...');
    INIT_DATA.sample_products.forEach((product, index) => {
      StorageManager.saveProduct(product);
      console.log(`示例商品 ${index + 1} 创建成功`);
    });

    // 4. 创建示例搭配记录
    console.log('创建示例搭配记录...');
    INIT_DATA.sample_fittings.forEach((fitting, index) => {
      StorageManager.saveFitting(fitting);
      console.log(`示例搭配记录 ${index + 1} 创建成功`);
    });

    // 5. 保存标签配置
    console.log('保存标签配置...');
    StorageManager.saveTagsConfig(window.APP_CONFIG.TAGS);

    // 6. 更新系统配置
    console.log('更新系统配置...');
    const systemConfig = {
      ...INIT_DATA.system_config,
      initialized: true,
      default_admin_created: true,
      sample_data_loaded: true,
      init_date: new Date().toISOString(),
      version: window.APP_CONFIG.VERSION
    };

    StorageManager.saveSystemConfig(systemConfig);

    console.log('✅ 系统初始化完成！');
    console.log('📋 默认账户信息：');
    console.log('   管理员: admin / admin123');
    console.log('   用户: user / user123');
    console.log('   用户2: alice / alice123');

    // 显示初始化成功消息
    showInitializationSuccess();

  } catch (error) {
    console.error('❌ 系统初始化失败:', error);
    showInitializationError(error.message);
  }
}

/**
 * 显示初始化成功消息
 */
function showInitializationSuccess() {
  const successMessage = document.createElement('div');
  successMessage.className = 'alert alert-success alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
  successMessage.style.zIndex = '9999';
  successMessage.innerHTML = `
    <div class="d-flex align-items-center">
      <i class="fas fa-check-circle me-2"></i>
      <div>
        <strong>初始化成功！</strong><br>
        <small>系统已准备就绪，可以开始使用</small>
      </div>
      <button type="button" class="btn-close ms-3" data-bs-dismiss="alert"></button>
    </div>
  `;

  document.body.appendChild(successMessage);

  // 3秒后自动移除
  setTimeout(() => {
    if (successMessage.parentNode) {
      successMessage.parentNode.removeChild(successMessage);
    }
  }, 3000);
}

/**
 * 显示初始化错误消息
 */
function showInitializationError(errorMessage) {
  const errorMessageDiv = document.createElement('div');
  errorMessageDiv.className = 'alert alert-danger alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
  errorMessageDiv.style.zIndex = '9999';
  errorMessageDiv.innerHTML = `
    <div class="d-flex align-items-center">
      <i class="fas fa-exclamation-triangle me-2"></i>
      <div>
        <strong>初始化失败！</strong><br>
        <small>${errorMessage}</small>
      </div>
      <button type="button" class="btn-close ms-3" data-bs-dismiss="alert"></button>
    </div>
  `;

  document.body.appendChild(errorMessageDiv);
}

/**
 * 检查系统状态
 */
function checkSystemStatus() {
  const config = StorageManager.getSystemConfig();
  const users = StorageManager.getAllUsers();
  const products = StorageManager.getAllProducts();

  console.log('=== 系统状态检查 ===');
  console.log('初始化状态:', config.initialized ? '✅ 已初始化' : '❌ 未初始化');
  console.log('用户数量:', users.length);
  console.log('商品数量:', products.length);
  console.log('版本信息:', config.version || '未知');
  console.log('初始化日期:', config.init_date || '未知');

  // 检查LocalStorage支持
  try {
    localStorage.setItem('test', 'test');
    localStorage.removeItem('test');
    console.log('LocalStorage支持: ✅ 正常');
  } catch (error) {
    console.error('LocalStorage支持: ❌ 异常', error);
  }

  // 检查必要的依赖
  const dependencies = ['StorageManager', 'AuthService', 'ProductService'];
  dependencies.forEach(dep => {
    const status = window[dep] ? '✅' : '❌';
    console.log(`${dep}模块: ${status}`);
  });
}

/**
 * 重置系统数据（仅用于开发测试）
 */
function resetSystem() {
  if (!confirm('⚠️ 确定要重置所有数据吗？此操作不可恢复！')) {
    return;
  }

  console.log('正在重置系统...');

  // 清空所有数据
  StorageManager.clear();

  // 重新初始化
  initializeSystem();

  console.log('系统重置完成');
}

// 页面加载时执行初始化
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 服装智能搭配与管理系统启动');

  // 延迟执行初始化，确保所有脚本都已加载
  setTimeout(() => {
    initializeSystem();
    checkSystemStatus();
  }, 500);
});

// 将初始化函数暴露到全局作用域（方便调试）
window.INIT_SYSTEM = initializeSystem;
window.RESET_SYSTEM = resetSystem;
window.CHECK_SYSTEM = checkSystemStatus;