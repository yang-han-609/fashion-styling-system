// 服装智能搭配与管理系统 - 商品管理服务
class ProductService {
  constructor() {
    this.config = window.APP_CONFIG;
  }

  // ========== 商品CRUD操作 ==========

  /**
   * 创建新商品
   * @param {Object} productData - 商品数据
   */
  static async createProduct(productData) {
    try {
      // 验证必填字段
      if (!productData.name || !productData.category || !productData.price) {
        throw new Error('商品名称、分类和价格为必填项');
      }

      // 验证商品名称
      if (!this.validateProductName(productData.name)) {
        throw new Error('商品名称格式不正确');
      }

      // 验证价格
      if (!this.validatePrice(productData.price)) {
        throw new Error('商品价格格式不正确');
      }

      // 验证分类
      if (!this.validateCategory(productData.category)) {
        throw new Error('商品分类不正确');
      }

      // 处理图片数据
      const images = await this.processImages(productData.images || []);

      // 生成商品标签
      const tags = this.generateProductTags(productData);

      // 创建商品对象
      const product = {
        id: StorageManager.generateId('prod_'),
        name: productData.name,
        category: productData.category,
        price: parseFloat(productData.price),
        images: images,
        tags: tags,
        stock: parseInt(productData.stock) || 0,
        status: productData.status || 'available',
        description: productData.description || '',
        brand: productData.brand || '',
        sku: productData.sku || this.generateSKU(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: AuthService.getCurrentUser()?.id || null
      };

      // 保存商品
      const success = StorageManager.saveProduct(product);
      if (!success) {
        throw new Error('保存商品失败');
      }

      return {
        success: true,
        message: '商品创建成功',
        product: product
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '商品创建失败'
      };
    }
  }

  /**
   * 更新商品信息
   * @param {string} productId - 商品ID
   * @param {Object} updateData - 更新数据
   */
  static async updateProduct(productId, updateData) {
    try {
      // 获取原商品信息
      const existingProduct = StorageManager.getProductById(productId);
      if (!existingProduct) {
        throw new Error('商品不存在');
      }

      // 验证更新的数据
      if (updateData.name && !this.validateProductName(updateData.name)) {
        throw new Error('商品名称格式不正确');
      }

      if (updateData.price && !this.validatePrice(updateData.price)) {
        throw new Error('商品价格格式不正确');
      }

      if (updateData.category && !this.validateCategory(updateData.category)) {
        throw new Error('商品分类不正确');
      }

      // 处理图片更新
      if (updateData.images) {
        updateData.images = await this.processImages(updateData.images);
      }

      // 重新生成标签
      if (updateData.name || updateData.description || updateData.tags) {
        const mergedData = { ...existingProduct, ...updateData };
        updateData.tags = this.generateProductTags(mergedData);
      }

      // 添加更新时间和更新者
      updateData.updated_at = new Date().toISOString();
      updateData.updated_by = AuthService.getCurrentUser()?.id || null;

      // 更新商品
      const success = StorageManager.updateProduct(productId, updateData);
      if (!success) {
        throw new Error('更新商品失败');
      }

      const updatedProduct = StorageManager.getProductById(productId);
      return {
        success: true,
        message: '商品更新成功',
        product: updatedProduct
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '商品更新失败'
      };
    }
  }

  /**
   * 删除商品
   * @param {string} productId - 商品ID
   */
  static async deleteProduct(productId) {
    try {
      const product = StorageManager.getProductById(productId);
      if (!product) {
        throw new Error('商品不存在');
      }

      // 检查商品是否在搭配记录中被使用
      const fittings = StorageManager.getAllFittings();
      const usedInFittings = fittings.some(fitting =>
        fitting.products.some(p => p.product_id === productId)
      );

      if (usedInFittings) {
        // 如果商品在搭配中被使用，标记为已下架而不是删除
        const success = StorageManager.updateProduct(productId, {
          status: 'discontinued',
          updated_at: new Date().toISOString()
        });

        if (!success) {
          throw new Error('下架商品失败');
        }

        return {
          success: true,
          message: '商品已下架（因为它在搭配记录中被使用）'
        };
      }

      // 完全删除商品
      const success = StorageManager.deleteProduct(productId);
      if (!success) {
        throw new Error('删除商品失败');
      }

      return {
        success: true,
        message: '商品删除成功'
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '删除商品失败'
      };
    }
  }

  // ========== 商品查询 ==========

  /**
   * 获取单个商品详情
   * @param {string} productId - 商品ID
   */
  static getProduct(productId) {
    const product = StorageManager.getProductById(productId);
    if (!product) {
      return {
        success: false,
        message: '商品不存在'
      };
    }

    return {
      success: true,
      product: product
    };
  }

  /**
   * 获取商品列表
   * @param {Object} options - 查询选项
   */
  static getProducts(options = {}) {
    try {
      const {
        page = 1,
        pageSize = this.config.PAGINATION.DEFAULT_PAGE_SIZE,
        category = null,
        status = 'available',
        sortBy = 'created_at',
        sortOrder = 'desc',
        search = null,
        filters = {}
      } = options;

      let products = StorageManager.getAllProducts();

      // 状态筛选
      if (status) {
        products = products.filter(product => product.status === status);
      }

      // 分类筛选
      if (category) {
        products = products.filter(product => product.category === category);
      }

      // 搜索筛选
      if (search) {
        products = this.searchProducts(products, search);
      }

      // 标签筛选
      if (filters && Object.keys(filters).length > 0) {
        products = this.filterProductsByTags(products, filters);
      }

      // 排序
      products = this.sortProducts(products, sortBy, sortOrder);

      // 分页
      const total = products.length;
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedProducts = products.slice(startIndex, endIndex);

      return {
        success: true,
        products: paginatedProducts,
        pagination: {
          page: page,
          pageSize: pageSize,
          total: total,
          totalPages: Math.ceil(total / pageSize)
        }
      };

    } catch (error) {
      return {
        success: false,
        message: '获取商品列表失败',
        products: [],
        pagination: { page: 1, pageSize: pageSize, total: 0, totalPages: 0 }
      };
    }
  }

  /**
   * 获取推荐商品
   * @param {string} productId - 基础商品ID
   * @param {number} limit - 推荐数量
   */
  static getRecommendations(productId, limit = 6) {
    try {
      const baseProduct = StorageManager.getProductById(productId);
      if (!baseProduct) {
        return {
          success: false,
          message: '商品不存在',
          recommendations: []
        };
      }

      const allProducts = StorageManager.getAllProducts();
      const availableProducts = allProducts.filter(p =>
        p.id !== productId && p.status === 'available'
      );

      // 计算兼容性分数并排序
      const recommendations = availableProducts.map(product => ({
        product: product,
        score: this.calculateCompatibility(baseProduct, product)
      }));

      // 按分数降序排序并取前N个
      recommendations.sort((a, b) => b.score - a.score);
      const topRecommendations = recommendations.slice(0, limit);

      return {
        success: true,
        recommendations: topRecommendations
      };

    } catch (error) {
      return {
        success: false,
        message: '获取推荐商品失败',
        recommendations: []
      };
    }
  }

  // ========== 商品搜索和筛选 ==========

  /**
   * 搜索商品
   * @param {Array} products - 商品列表
   * @param {string} query - 搜索关键词
   */
  static searchProducts(products, query) {
    const searchTerm = query.toLowerCase();

    return products.filter(product => {
      // 搜索商品名称
      if (product.name.toLowerCase().includes(searchTerm)) {
        return true;
      }

      // 搜索描述
      if (product.description && product.description.toLowerCase().includes(searchTerm)) {
        return true;
      }

      // 搜索品牌
      if (product.brand && product.brand.toLowerCase().includes(searchTerm)) {
        return true;
      }

      // 搜索标签
      if (product.tags) {
        for (const [key, values] of Object.entries(product.tags)) {
          if (Array.isArray(values) && values.some(value =>
            value && value.toLowerCase().includes(searchTerm)
          )) {
            return true;
          }
        }
      }

      // 搜索SKU
      if (product.sku && product.sku.toLowerCase().includes(searchTerm)) {
        return true;
      }

      return false;
    });
  }

  /**
   * 根据标签筛选商品
   * @param {Array} products - 商品列表
   * @param {Object} filters - 筛选条件
   */
  static filterProductsByTags(products, filters) {
    return products.filter(product => {
      // 检查每个筛选条件
      for (const [key, values] of Object.entries(filters)) {
        if (!values || values.length === 0) continue;

        const productTags = product.tags && product.tags[key];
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
   * 价格范围筛选
   * @param {Array} products - 商品列表
   * @param {number} minPrice - 最低价格
   * @param {number} maxPrice - 最高价格
   */
  static filterByPriceRange(products, minPrice = 0, maxPrice = Infinity) {
    return products.filter(product =>
      product.price >= minPrice && product.price <= maxPrice
    );
  }

  // ========== 商品标签生成 ==========

  /**
   * 生成商品标签
   * @param {Object} productData - 商品数据
   */
  static generateProductTags(productData) {
    const tags = {
      color: productData.tags?.color || this.extractColorTags(productData.name, productData.description),
      material: productData.tags?.material || this.extractMaterialTags(productData.name, productData.description),
      thickness: productData.tags?.thickness || 'medium',
      season: productData.tags?.season || this.determineSeasonTags(productData),
      style: productData.tags?.style || this.determineStyleTags(productData.name, productData.category),
      sleeve_length: productData.tags?.sleeve_length || null,
      collar_type: productData.tags?.collar_type || null,
      pattern: productData.tags?.pattern || '纯色',
      fit_type: productData.tags?.fit_type || '标准'
    };

    // 清理空值
    Object.keys(tags).forEach(key => {
      if (!tags[key] || (Array.isArray(tags[key]) && tags[key].length === 0)) {
        delete tags[key];
      }
    });

    return tags;
  }

  /**
   * 提取颜色标签
   * @param {string} name - 商品名称
   * @param {string} description - 商品描述
   */
  static extractColorTags(name, description) {
    const text = `${name} ${description || ''}`.toLowerCase();
    const foundColors = [];

    for (const color of this.config.TAGS.COLOR) {
      if (text.includes(color.toLowerCase())) {
        foundColors.push(color);
      }
    }

    return foundColors.length > 0 ? foundColors : ['其他'];
  }

  /**
   * 提取材质标签
   * @param {string} name - 商品名称
   * @param {string} description - 商品描述
   */
  static extractMaterialTags(name, description) {
    const text = `${name} ${description || ''}`.toLowerCase();
    const foundMaterials = [];

    for (const material of this.config.TAGS.MATERIAL) {
      if (text.includes(material.toLowerCase())) {
        foundMaterials.push(material);
      }
    }

    return foundMaterials.length > 0 ? foundMaterials : ['棉'];
  }

  /**
   * 判断季节标签
   * @param {Object} productData - 商品数据
   */
  static determineSeasonTags(productData) {
    const seasons = new Set();
    const thickness = productData.tags?.thickness || 'medium';
    const material = productData.tags?.material?.[0] || '棉';

    // 根据厚度判断季节
    const seasonMap = {
      'thin': ['夏季'],
      'medium': ['春季', '秋季'],
      'thick': ['冬季']
    };

    if (seasonMap[thickness]) {
      seasonMap[thickness].forEach(season => seasons.add(season));
    }

    // 根据材质调整季节
    const materialSeasonMap = {
      '棉': ['春季', '夏季', '秋季'],
      '麻': ['夏季'],
      '羊毛': ['秋季', '冬季'],
      '丝': ['夏季', '春季'],
      '雪纺': ['夏季', '春季'],
      '呢绒': ['秋季', '冬季']
    };

    if (materialSeasonMap[material]) {
      materialSeasonMap[material].forEach(season => seasons.add(season));
    }

    // 如果没有季节标签，默认为春秋
    if (seasons.size === 0) {
      seasons.add('春季');
      seasons.add('秋季');
    }

    return Array.from(seasons);
  }

  /**
   * 判断风格标签
   * @param {string} name - 商品名称
   * @param {string} category - 商品分类
   */
  static determineStyleTags(name, category) {
    const text = name.toLowerCase();
    const foundStyles = [];

    // 根据关键词判断风格
    const styleKeywords = {
      '正式': ['西装', '衬衫', '正装', '商务'],
      '休闲': ['休闲', '日常', '舒适', '简约'],
      '运动': ['运动', '健身', '跑步', '篮球'],
      '商务': ['商务', '职场', '办公'],
      '时尚': ['时尚', '潮流', '流行', '新款'],
      '复古': ['复古', '怀旧', '经典'],
      '街头': ['街头', '嘻哈', '潮流']
    };

    for (const [style, keywords] of Object.entries(styleKeywords)) {
      if (keywords.some(keyword => text.includes(keyword))) {
        foundStyles.push(style);
      }
    }

    // 如果没有找到特定风格，根据分类给默认风格
    if (foundStyles.length === 0) {
      if (category === 'top' || category === 'bottom') {
        foundStyles.push('休闲');
      } else if (category === 'shoes') {
        foundStyles.push('休闲');
      } else {
        foundStyles.push('时尚');
      }
    }

    return foundStyles;
  }

  // ========== 搭配兼容性计算 ==========

  /**
   * 计算商品兼容性
   * @param {Object} product1 - 商品1
   * @param {Object} product2 - 商品2
   */
  static calculateCompatibility(product1, product2) {
    let compatibility = 0;
    let factors = 0;

    // 颜色兼容性 (30%)
    if (product1.tags?.color && product2.tags?.color) {
      const colorScore = this.calculateColorCompatibility(
        product1.tags.color, product2.tags.color
      );
      compatibility += colorScore * 0.3;
      factors++;
    }

    // 风格兼容性 (25%)
    if (product1.tags?.style && product2.tags?.style) {
      const styleScore = this.calculateStyleCompatibility(
        product1.tags.style, product2.tags.style
      );
      compatibility += styleScore * 0.25;
      factors++;
    }

    // 季节兼容性 (20%)
    if (product1.tags?.season && product2.tags?.season) {
      const seasonScore = this.calculateSeasonCompatibility(
        product1.tags.season, product2.tags.season
      );
      compatibility += seasonScore * 0.2;
      factors++;
    }

    // 正式程度兼容性 (15%)
    const formalityScore = this.calculateFormalityCompatibility(product1, product2);
    compatibility += formalityScore * 0.15;
    factors++;

    // 厚度兼容性 (10%)
    const thicknessScore = this.calculateThicknessCompatibility(product1, product2);
    compatibility += thicknessScore * 0.1;
    factors++;

    return factors > 0 ? compatibility : 50; // 默认50分
  }

  /**
   * 计算颜色兼容性
   * @param {Array} colors1 - 商品1颜色
   * @param {Array} colors2 - 商品2颜色
   */
  static calculateColorCompatibility(colors1, colors2) {
    const rules = this.config.FITTING_RULES.COLOR_COMPATIBILITY;
    let maxScore = 0;

    for (const color1 of colors1) {
      for (const color2 of colors2) {
        const key1 = `${color1}-${color2}`;
        const key2 = `${color2}-${color1}`;
        const score = rules[key1] || rules[key2] || rules.default;
        maxScore = Math.max(maxScore, score);
      }
    }

    return maxScore;
  }

  /**
   * 计算风格兼容性
   * @param {Array} styles1 - 商品1风格
   * @param {Array} styles2 - 商品2风格
   */
  static calculateStyleCompatibility(styles1, styles2) {
    const rules = this.config.FITTING_RULES.STYLE_COMPATIBILITY;
    let maxScore = 0;

    for (const style1 of styles1) {
      for (const style2 of styles2) {
        const key1 = `${style1}-${style2}`;
        const key2 = `${style2}-${style1}`;
        const score = rules[key1] || rules[key2] || rules.default;
        maxScore = Math.max(maxScore, score);
      }
    }

    return maxScore;
  }

  /**
   * 计算季节兼容性
   * @param {Array} seasons1 - 商品1季节
   * @param {Array} seasons2 - 商品2季节
   */
  static calculateSeasonCompatibility(seasons1, seasons2) {
    const commonSeasons = seasons1.filter(season => seasons2.includes(season));
    const totalSeasons = new Set([...seasons1, ...seasons2]).size;

    if (commonSeasons.length === 0) {
      return 30; // 季节不匹配的低分
    }

    return Math.round((commonSeasons.length / totalSeasons) * 100);
  }

  /**
   * 计算正式程度兼容性
   * @param {Object} product1 - 商品1
   * @param {Object} product2 - 商品2
   */
  static calculateFormalityCompatibility(product1, product2) {
    const scores = this.config.FITTING_RULES.FORMALITY_SCORES;

    const getFormalityScore = (product) => {
      if (product.tags?.style) {
        return Math.max(...product.tags.style.map(style => scores[style] || 5));
      }
      return 5; // 默认中等正式程度
    };

    const score1 = getFormalityScore(product1);
    const score2 = getFormalityScore(product2);

    // 正式程度差异越小，兼容性越高
    const difference = Math.abs(score1 - score2);
    return Math.max(100 - difference * 10, 20);
  }

  /**
   * 计算厚度兼容性
   * @param {Object} product1 - 商品1
   * @param {Object} product2 - 商品2
   */
  static calculateThicknessCompatibility(product1, product2) {
    const scores = this.config.FITTING_RULES.THICKNESS_SCORES;

    const thickness1 = product1.tags?.thickness || 'medium';
    const thickness2 = product2.tags?.thickness || 'medium';

    const score1 = scores[thickness1] || 6;
    const score2 = scores[thickness2] || 6;

    // 厚度差异越小，兼容性越高
    const difference = Math.abs(score1 - score2);
    return Math.max(100 - difference * 8, 30);
  }

  // ========== 商品排序 ==========

  /**
   * 排序商品
   * @param {Array} products - 商品列表
   * @param {string} sortBy - 排序字段
   * @param {string} sortOrder - 排序方向
   */
  static sortProducts(products, sortBy, sortOrder = 'asc') {
    const sorted = [...products];

    sorted.sort((a, b) => {
      let valueA, valueB;

      switch (sortBy) {
        case 'name':
          valueA = a.name;
          valueB = b.name;
          break;
        case 'price':
          valueA = a.price;
          valueB = b.price;
          break;
        case 'created_at':
          valueA = new Date(a.created_at);
          valueB = new Date(b.created_at);
          break;
        case 'updated_at':
          valueA = new Date(a.updated_at);
          valueB = new Date(b.updated_at);
          break;
        case 'stock':
          valueA = a.stock;
          valueB = b.stock;
          break;
        default:
          valueA = a.name;
          valueB = b.name;
      }

      if (valueA < valueB) {
        return sortOrder === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sorted;
  }

  // ========== 图片处理 ==========

  /**
   * 处理图片数据
   * @param {Array} images - 图片数组
   */
  static async processImages(images) {
    if (!images || images.length === 0) {
      // 返回默认图片
      return ['https://via.placeholder.com/400x300/cccccc/666666?text=No+Image'];
    }

    const processedImages = [];

    for (const image of images) {
      if (typeof image === 'string') {
        // 如果是字符串，直接使用
        processedImages.push(image);
      } else if (image instanceof File) {
        // 如果是文件对象，转换为base64
        const base64 = await this.fileToBase64(image);
        processedImages.push(base64);
      }
    }

    return processedImages;
  }

  /**
   * 文件转base64
   * @param {File} file - 文件对象
   */
  static fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ========== 商品统计 ==========

  /**
   * 获取商品统计信息
   */
  static getProductStats() {
    const products = StorageManager.getAllProducts();

    const stats = {
      total: products.length,
      available: products.filter(p => p.status === 'available').length,
      outOfStock: products.filter(p => p.stock === 0).length,
      discontinued: products.filter(p => p.status === 'discontinued').length,
      totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
      categoryStats: {},
      priceRanges: {
        low: products.filter(p => p.price < 100).length,
        medium: products.filter(p => p.price >= 100 && p.price < 500).length,
        high: products.filter(p => p.price >= 500).length
      }
    };

    // 按分类统计
    Object.values(this.config.PRODUCT_CATEGORIES).forEach(category => {
      stats.categoryStats[category] = products.filter(p => p.category === category).length;
    });

    return stats;
  }

  // ========== 验证方法 ==========

  /**
   * 验证商品名称
   * @param {string} name - 商品名称
   */
  static validateProductName(name) {
    const config = this.config.VALIDATION.PRODUCT_NAME;
    return name && name.length >= config.MIN_LENGTH && name.length <= config.MAX_LENGTH;
  }

  /**
   * 验证价格
   * @param {number} price - 价格
   */
  static validatePrice(price) {
    const config = this.config.VALIDATION.PRODUCT_PRICE;
    const priceNum = parseFloat(price);
    return !isNaN(priceNum) && priceNum >= config.MIN && priceNum <= config.MAX;
  }

  /**
   * 验证分类
   * @param {string} category - 分类
   */
  static validateCategory(category) {
    return Object.values(this.config.PRODUCT_CATEGORIES).includes(category);
  }

  /**
   * 生成SKU
   */
  static generateSKU() {
    const prefix = 'FSH'; // Fashion System
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  }

  // ========== 批量操作 ==========

  /**
   * 批量更新商品状态
   * @param {Array} productIds - 商品ID数组
   * @param {string} status - 新状态
   */
  static async batchUpdateStatus(productIds, status) {
    try {
      const results = [];

      for (const productId of productIds) {
        const result = await this.updateProduct(productId, { status });
        results.push({
          productId: productId,
          success: result.success,
          message: result.message
        });
      }

      const successCount = results.filter(r => r.success).length;
      return {
        success: successCount > 0,
        message: `成功更新 ${successCount}/${productIds.length} 个商品`,
        results: results
      };

    } catch (error) {
      return {
        success: false,
        message: '批量更新失败',
        results: []
      };
    }
  }

  /**
   * 批量删除商品
   * @param {Array} productIds - 商品ID数组
   */
  static async batchDeleteProducts(productIds) {
    try {
      const results = [];

      for (const productId of productIds) {
        const result = await this.deleteProduct(productId);
        results.push({
          productId: productId,
          success: result.success,
          message: result.message
        });
      }

      const successCount = results.filter(r => r.success).length;
      return {
        success: successCount > 0,
        message: `成功删除 ${successCount}/${productIds.length} 个商品`,
        results: results
      };

    } catch (error) {
      return {
        success: false,
        message: '批量删除失败',
        results: []
      };
    }
  }
}