// 服装智能搭配与管理系统 - 配置文件
window.APP_CONFIG = {
  // 应用基本信息
  APP_NAME: '服装智能搭配与管理系统',
  VERSION: '1.0.0',
  AUTHOR: 'Fashion Team',

  // LocalStorage 键名
  STORAGE_KEYS: {
    USERS: 'fashion_users',
    PRODUCTS: 'fashion_products',
    FITTINGS: 'fashion_fittings',
    TAGS_CONFIG: 'fashion_tags_config',
    CONFIG: 'fashion_config',
    USER_SESSION: 'fashion_session',
    SEARCH_HISTORY: 'fashion_search_history'
  },

  // 用户角色
  USER_ROLES: {
    ADMIN: 'admin',
    USER: 'user'
  },

  // 商品分类
  PRODUCT_CATEGORIES: {
    TOP: 'top',           // 上装
    BOTTOM: 'bottom',     // 下装
    SHOES: 'shoes',       // 鞋子
    ACCESSORIES: 'accessories' // 配饰
  },

  // 标签配置
  TAGS: {
    COLOR: [
      '白色', '黑色', '灰色', '蓝色', '红色', '绿色',
      '黄色', '粉色', '紫色', '棕色', '米色', '卡其色'
    ],
    MATERIAL: [
      '棉', '麻', '丝', '羊毛', '涤纶', '牛仔布',
      '皮革', '雪纺', '针织', '呢绒', '灯芯绒', '天鹅绒'
    ],
    THICKNESS: ['thin', 'medium', 'thick'],
    THICKNESS_LABELS: {
      'thin': '薄款',
      'medium': '中等',
      'thick': '厚款'
    },
    SEASON: ['春季', '夏季', '秋季', '冬季'],
    STYLE: [
      '正式', '休闲', '运动', '商务', '时尚',
      '复古', '街头', '简约', '优雅', '潮流'
    ],
    SLEEVE_LENGTH: ['短袖', '长袖', '无袖', '中袖'],
    COLLAR_TYPE: [
      '标准领', '立领', 'V领', '圆领',
      '翻领', '高领', '帽领', '无领'
    ],
    PATTERN: [
      '纯色', '条纹', '格子', '印花',
      '拼接', '刺绣', '文字', '图案'
    ],
    FIT_TYPE: ['修身', '宽松', '紧身', '标准'],
    OCCASION: [
      '商务', '休闲', '约会', '运动',
      '聚会', '旅行', '日常', '正式场合'
    ]
  },

  // 搭配规则
  FITTING_RULES: {
    // 颜色搭配兼容度
    COLOR_COMPATIBILITY: {
      '白色-黑色': 95,
      '白色-灰色': 90,
      '黑色-灰色': 85,
      '蓝色-白色': 90,
      '蓝色-灰色': 80,
      '蓝色-棕色': 75,
      '红色-白色': 85,
      '红色-黑色': 80,
      '绿色-棕色': 70,
      '黄色-蓝色': 75,
      '粉色-白色': 90,
      '紫色-白色': 85,
      'default': 60
    },

    // 风格兼容度
    STYLE_COMPATIBILITY: {
      '正式-商务': 95,
      '休闲-简约': 90,
      '运动-休闲': 85,
      '时尚-潮流': 90,
      '优雅-正式': 85,
      '街头-休闲': 80,
      '复古-优雅': 75,
      'default': 60
    },

    // 正式程度评分
    FORMALITY_SCORES: {
      '正式': 9,
      '商务': 8,
      '优雅': 7,
      '简约': 6,
      '时尚': 5,
      '休闲': 4,
      '街头': 3,
      '运动': 2,
      '潮流': 5
    },

    // 厚度适应性评分
    THICKNESS_SCORES: {
      'thin': 3,    // 适合夏季
      'medium': 6,  // 适合春秋
      'thick': 9    // 适合冬季
    }
  },

  // 图片配置
  IMAGE: {
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    MAX_WIDTH: 800,
    MAX_HEIGHT: 600,
    THUMBNAIL_SIZE: 200,
    QUALITY: 0.8
  },

  // 分页配置
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 12,
    PAGE_SIZES: [8, 12, 16, 20, 24],
    MAX_PAGE_BUTTONS: 5
  },

  // 搜索配置
  SEARCH: {
    MIN_QUERY_LENGTH: 2,
    MAX_HISTORY_ITEMS: 10,
    DEBOUNCE_DELAY: 300
  },

  // 消息提示配置
  TOAST: {
    DURATION: 3000,
    MAX_TOASTS: 5,
    POSITIONS: ['top-right', 'top-left', 'bottom-right', 'bottom-left']
  },

  // 验证规则
  VALIDATION: {
    USERNAME: {
      MIN_LENGTH: 3,
      MAX_LENGTH: 20,
      PATTERN: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/
    },
    PASSWORD: {
      MIN_LENGTH: 6,
      MAX_LENGTH: 20,
      PATTERN: /^(?=.*[a-zA-Z])(?=.*\d).+$/
    },
    EMAIL: {
      PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    PHONE: {
      PATTERN: /^1[3-9]\d{9}$/
    },
    PRODUCT_NAME: {
      MIN_LENGTH: 2,
      MAX_LENGTH: 50
    },
    PRODUCT_PRICE: {
      MIN: 0,
      MAX: 99999
    }
  },

  // 动画配置
  ANIMATION: {
    DURATION: {
      FAST: 150,
      NORMAL: 300,
      SLOW: 500
    },
    EASING: {
      EASE: 'ease',
      EASE_IN: 'ease-in',
      EASE_OUT: 'ease-out',
      EASE_IN_OUT: 'ease-in-out'
    }
  },

  // API配置（模拟）
  API: {
    BASE_URL: '/api',
    TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000
  },

  // 主题配置
  THEME: {
    DEFAULT: 'light',
    AVAILABLE: ['light', 'dark'],
    STORAGE_KEY: 'fashion_theme'
  },

  // 性能配置
  PERFORMANCE: {
    LAZY_LOAD_THRESHOLD: 200,
    DEBOUNCE_DELAY: 300,
    THROTTLE_DELAY: 100,
    CACHE_SIZE: 100
  },

  // 开发配置
  DEVELOPMENT: {
    DEBUG: true,
    LOG_LEVEL: 'info', // 'debug', 'info', 'warn', 'error'
    MOCK_DATA: true,
    PERFORMANCE_MONITORING: false
  }
};

// 冻结配置对象，防止意外修改
if (typeof Object.freeze === 'function') {
  Object.freeze(window.APP_CONFIG);
}