// 服装智能搭配与管理系统 - 搭配推荐服务
class FittingService {
  constructor() {
    this.config = window.APP_CONFIG;
  }

  // ========== 搭配记录管理 ==========

  /**
   * 创建新的搭配记录
   * @param {string} userId - 用户ID
   * @param {Array} products - 商品ID列表
   * @param {Object} fittingData - 搭配数据
   */
  static async createFitting(userId, products, fittingData = {}) {
    try {
      if (!userId || !products || products.length === 0) {
        throw new Error('用户ID和商品列表不能为空');
      }

      // 验证商品是否存在
      const validProducts = [];
      for (const productItem of products) {
        const product = StorageManager.getProductById(productItem.product_id);
        if (product && product.status === 'available') {
          validProducts.push({
            product_id: product.id,
            position: productItem.position || 'unknown',
            product: product
          });
        }
      }

      if (validProducts.length === 0) {
        throw new Error('没有可用的商品');
      }

      // 分析搭配特征
      const features = this.analyzeFittingFeatures(validProducts);

      // 计算搭配分数
      const score = this.calculateFittingScore(validProducts);

      // 创建搭配记录
      const fitting = {
        id: StorageManager.generateId('fit_'),
        user_id: userId,
        name: fittingData.name || this.generateFittingName(validProducts),
        products: validProducts.map(p => ({
          product_id: p.product_id,
          position: p.position
        })),
        features: features,
        score: score,
        occasion: fittingData.occasion || this.suggestOccasion(features),
        season: fittingData.season || this.suggestSeason(features),
        style: fittingData.style || this.suggestStyle(features),
        notes: fittingData.notes || '',
        tags: fittingData.tags || [],
        created_at: new Date().toISOString(),
        saved: fittingData.saved || false,
        rating: fittingData.rating || null,
        shared: fittingData.shared || false,
        share_code: fittingData.shared ? this.generateShareCode() : null
      };

      // 保存搭配记录
      const success = StorageManager.saveFitting(fitting);
      if (!success) {
        throw new Error('保存搭配记录失败');
      }

      return {
        success: true,
        message: '搭配创建成功',
        fitting: fitting
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '创建搭配失败'
      };
    }
  }

  /**
   * 更新搭配记录
   * @param {string} fittingId - 搭配ID
   * @param {Object} updateData - 更新数据
   */
  static async updateFitting(fittingId, updateData) {
    try {
      const existingFitting = StorageManager.getFittingById(fittingId);
      if (!existingFitting) {
        throw new Error('搭配记录不存在');
      }

      // 如果更新了商品，重新分析特征
      if (updateData.products) {
        const validProducts = [];
        for (const productItem of updateData.products) {
          const product = StorageManager.getProductById(productItem.product_id);
          if (product && product.status === 'available') {
            validProducts.push({
              product_id: product.id,
              position: productItem.position || 'unknown',
              product: product
            });
          }
        }

        if (validProducts.length > 0) {
          updateData.products = validProducts.map(p => ({
            product_id: p.product_id,
            position: p.position
          }));

          updateData.features = this.analyzeFittingFeatures(validProducts);
          updateData.score = this.calculateFittingScore(validProducts);
        }
      }

      // 添加更新时间
      updateData.updated_at = new Date().toISOString();

      // 更新搭配记录
      const success = StorageManager.saveFitting({
        ...existingFitting,
        ...updateData
      });

      if (!success) {
        throw new Error('更新搭配记录失败');
      }

      const updatedFitting = StorageManager.getFittingById(fittingId);
      return {
        success: true,
        message: '搭配更新成功',
        fitting: updatedFitting
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '更新搭配失败'
      };
    }
  }

  /**
   * 删除搭配记录
   * @param {string} fittingId - 搭配ID
   */
  static async deleteFitting(fittingId) {
    try {
      const fitting = StorageManager.getFittingById(fittingId);
      if (!fitting) {
        throw new Error('搭配记录不存在');
      }

      const success = StorageManager.deleteFitting(fittingId);
      if (!success) {
        throw new Error('删除搭配记录失败');
      }

      return {
        success: true,
        message: '搭配删除成功'
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '删除搭配失败'
      };
    }
  }

  // ========== 智能推荐 ==========

  /**
   * 生成智能搭配推荐
   * @param {Array} selectedProducts - 已选择的商品
   * @param {Object} options - 推荐选项
   */
  static async generateRecommendations(selectedProducts, options = {}) {
    try {
      if (!selectedProducts || selectedProducts.length === 0) {
        throw new Error('请先选择商品');
      }

      const {
        limit = 10,
        excludeIds = [],
        category = null,
        occasion = null,
        season = null
      } = options;

      // 获取所有可用商品
      let allProducts = StorageManager.getAllProducts().filter(p =>
        p.status === 'available' &&
        !excludeIds.includes(p.id) &&
        !selectedProducts.some(sp => sp.product_id === p.id)
      );

      // 按分类筛选
      if (category) {
        allProducts = allProducts.filter(p => p.category === category);
      }

      // 分析已选商品特征
      const selectedFeatures = this.analyzeFittingFeatures(selectedProducts);

      // 计算推荐分数
      const recommendations = allProducts.map(product => {
        const score = this.calculateRecommendationScore(
          selectedProducts, product, selectedFeatures, options
        );

        return {
          product: product,
          score: score,
          reasons: this.getRecommendationReasons(selectedProducts, product, selectedFeatures)
        };
      });

      // 排序并限制数量
      recommendations.sort((a, b) => b.score - a.score);
      const topRecommendations = recommendations.slice(0, limit);

      // 生成完整搭配方案
      const completeOutfits = this.generateCompleteOutfits(selectedProducts, topRecommendations, options);

      return {
        success: true,
        recommendations: topRecommendations,
        completeOutfits: completeOutfits,
        selectedFeatures: selectedFeatures
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '生成推荐失败',
        recommendations: [],
        completeOutfits: []
      };
    }
  }

  /**
   * 计算推荐分数
   * @param {Array} selectedProducts - 已选商品
   * @param {Object} candidateProduct - 候选商品
   * @param {Object} features - 已选商品特征
   * @param {Object} options - 选项
   */
  static calculateRecommendationScore(selectedProducts, candidateProduct, features, options) {
    let totalScore = 0;
    let weightSum = 0;

    // 兼容性分数 (40%)
    const compatibilityScore = this.calculateCompatibilityWithSelected(selectedProducts, candidateProduct);
    totalScore += compatibilityScore * 0.4;
    weightSum += 0.4;

    // 完整性分数 (25%)
    const completenessScore = this.calculateCompletenessScore(selectedProducts, candidateProduct);
    totalScore += completenessScore * 0.25;
    weightSum += 0.25;

    // 风格匹配分数 (20%)
    const styleScore = this.calculateStyleMatchScore(features, candidateProduct);
    totalScore += styleScore * 0.2;
    weightSum += 0.2;

    // 流行度分数 (10%)
    const popularityScore = this.calculatePopularityScore(candidateProduct);
    totalScore += popularityScore * 0.1;
    weightSum += 0.1;

    // 季节适应性分数 (5%)
    const seasonScore = this.calculateSeasonMatchScore(features, candidateProduct);
    totalScore += seasonScore * 0.05;
    weightSum += 0.05;

    return weightSum > 0 ? totalScore / weightSum : 0;
  }

  /**
   * 计算与已选商品的兼容性
   * @param {Array} selectedProducts - 已选商品
   * @param {Object} candidateProduct - 候选商品
   */
  static calculateCompatibilityWithSelected(selectedProducts, candidateProduct) {
    if (selectedProducts.length === 0) return 80; // 默认分数

    let totalCompatibility = 0;

    selectedProducts.forEach(selected => {
      const compatibility = ProductService.calculateCompatibility(
        selected.product || StorageManager.getProductById(selected.product_id),
        candidateProduct
      );
      totalCompatibility += compatibility;
    });

    return totalCompatibility / selectedProducts.length;
  }

  /**
   * 计算完整性分数
   * @param {Array} selectedProducts - 已选商品
   * @param {Object} candidateProduct - 候选商品
   */
  static calculateCompletenessScore(selectedProducts, candidateProduct) {
    const selectedCategories = selectedProducts.map(sp =>
      (sp.product || StorageManager.getProductById(sp.product_id)).category
    );

    // 检查候选商品是否填补了缺失的分类
    if (!selectedCategories.includes(candidateProduct.category)) {
      return 90; // 高分，因为填补了空白
    }

    // 如果分类已存在，检查是否是更好的替代品
    const sameCategoryProducts = selectedProducts.filter(sp =>
      (sp.product || StorageManager.getProductById(sp.product_id)).category === candidateProduct.category
    );

    if (sameCategoryProducts.length > 0) {
      return 60; // 中等分数，可作为替代品
    }

    return 50; // 低分，冗余商品
  }

  /**
   * 计算风格匹配分数
   * @param {Object} features - 已选商品特征
   * @param {Object} candidateProduct - 候选商品
   */
  static calculateStyleMatchScore(features, candidateProduct) {
    if (!features.styles || features.styles.length === 0) return 70;

    const candidateStyles = candidateProduct.tags?.style || [];
    let matchScore = 0;

    features.styles.forEach(style => {
      if (candidateStyles.includes(style)) {
        matchScore += 25;
      }
    });

    return Math.min(matchScore, 100);
  }

  /**
   * 计算流行度分数
   * @param {Object} product - 商品
   */
  static calculatePopularityScore(product) {
    // 基于商品价格、库存等简单计算流行度
    let score = 50; // 基础分数

    // 价格适中加分
    if (product.price >= 100 && product.price <= 500) {
      score += 20;
    }

    // 库存充足加分
    if (product.stock > 20) {
      score += 15;
    }

    // 品牌知名加分
    if (product.brand && ['Nike', 'Adidas', 'Uniqlo', 'Zara'].includes(product.brand)) {
      score += 15;
    }

    return Math.min(score, 100);
  }

  /**
   * 计算季节匹配分数
   * @param {Object} features - 已选商品特征
   * @param {Object} candidateProduct - 候选商品
   */
  static calculateSeasonMatchScore(features, candidateProduct) {
    if (!features.seasons || features.seasons.length === 0) return 70;

    const candidateSeasons = candidateProduct.tags?.season || [];
    let matchScore = 0;

    features.seasons.forEach(season => {
      if (candidateSeasons.includes(season)) {
        matchScore += 25;
      }
    });

    return Math.min(matchScore, 100);
  }

  /**
   * 生成完整搭配方案
   * @param {Array} selectedProducts - 已选商品
   * @param {Array} recommendations - 推荐商品
   * @param {Object} options - 选项
   */
  static generateCompleteOutfits(selectedProducts, recommendations, options) {
    const outfits = [];
    const requiredCategories = ['top', 'bottom', 'shoes'];

    // 按分类组织推荐商品
    const recommendationsByCategory = recommendations.reduce((acc, rec) => {
      const category = rec.product.category;
      if (!acc[category]) acc[category] = [];
      acc[category].push(rec);
      return acc;
    }, {});

    // 生成多个搭配方案
    for (let i = 0; i < 3; i++) {
      const outfit = [...selectedProducts];

      requiredCategories.forEach(category => {
        const hasCategory = outfit.some(item =>
          (item.product || StorageManager.getProductById(item.product_id)).category === category
        );

        if (!hasCategory && recommendationsByCategory[category]) {
          const topRecommendation = recommendationsByCategory[category][i % recommendationsByCategory[category].length];
          if (topRecommendation) {
            outfit.push({
              product_id: topRecommendation.product.id,
              position: category,
              product: topRecommendation.product
            });
          }
        }
      });

      if (outfit.length >= selectedProducts.length) {
        outfits.push({
          id: StorageManager.generateId('outfit_'),
          name: `智能搭配方案 ${i + 1}`,
          products: outfit.map(item => ({
            product_id: item.product_id,
            position: item.position
          })),
          score: this.calculateFittingScore(outfit),
          features: this.analyzeFittingFeatures(outfit)
        });
      }
    }

    return outfits;
  }

  // ========== 搭配分析 ==========

  /**
   * 分析搭配特征
   * @param {Array} products - 商品列表
   */
  static analyzeFittingFeatures(products) {
    const features = {
      colors: new Set(),
      styles: new Set(),
      seasons: new Set(),
      materials: new Set(),
      categories: new Set(),
      formality_level: 0,
      temperature_suitability: 0,
      price_range: { min: Infinity, max: 0 },
      total_price: 0
    };

    products.forEach(item => {
      const product = item.product || StorageManager.getProductById(item.product_id);
      if (!product) return;

      // 收集颜色
      if (product.tags?.color) {
        product.tags.color.forEach(color => features.colors.add(color));
      }

      // 收集风格
      if (product.tags?.style) {
        product.tags.style.forEach(style => features.styles.add(style));
      }

      // 收集季节
      if (product.tags?.season) {
        product.tags.season.forEach(season => features.seasons.add(season));
      }

      // 收集材质
      if (product.tags?.material) {
        product.tags.material.forEach(material => features.materials.add(material));
      }

      // 收集分类
      features.categories.add(product.category);

      // 计算正式程度
      features.formality_level += this.getProductFormalityScore(product);

      // 计算温度适应性
      features.temperature_suitability += this.getProductTemperatureScore(product);

      // 价格统计
      features.price_range.min = Math.min(features.price_range.min, product.price);
      features.price_range.max = Math.max(features.price_range.max, product.price);
      features.total_price += product.price;
    });

    // 转换为数组并标准化
    features.colors = Array.from(features.colors);
    features.styles = Array.from(features.styles);
    features.seasons = Array.from(features.seasons);
    features.materials = Array.from(features.materials);
    features.categories = Array.from(features.categories);

    // 平均化数值特征
    const productCount = products.length;
    features.formality_level = Math.round(features.formality_level / productCount);
    features.temperature_suitability = Math.round(features.temperature_suitability / productCount);

    if (features.price_range.min === Infinity) {
      features.price_range = { min: 0, max: 0 };
    }

    return features;
  }

  /**
   * 获取商品正式程度分数
   * @param {Object} product - 商品
   */
  static getProductFormalityScore(product) {
    const scores = this.config.FITTING_RULES.FORMALITY_SCORES;
    if (product.tags?.style) {
      return Math.max(...product.tags.style.map(style => scores[style] || 5));
    }
    return 5;
  }

  /**
   * 获取商品温度适应性分数
   * @param {Object} product - 商品
   */
  static getProductTemperatureScore(product) {
    const scores = this.config.FITTING_RULES.THICKNESS_SCORES;
    const thickness = product.tags?.thickness || 'medium';
    return scores[thickness] || 6;
  }

  /**
   * 计算搭配分数
   * @param {Array} products - 商品列表
   */
  static calculateFittingScore(products) {
    if (products.length < 2) return 50;

    let totalCompatibility = 0;
    let pairCount = 0;

    // 计算所有商品对的兼容性
    for (let i = 0; i < products.length; i++) {
      for (let j = i + 1; j < products.length; j++) {
        const product1 = products[i].product || StorageManager.getProductById(products[i].product_id);
        const product2 = products[j].product || StorageManager.getProductById(products[j].product_id);

        if (product1 && product2) {
          const compatibility = ProductService.calculateCompatibility(product1, product2);
          totalCompatibility += compatibility;
          pairCount++;
        }
      }
    }

    if (pairCount === 0) return 50;

    const averageCompatibility = totalCompatibility / pairCount;

    // 完整性加分
    const categories = products.map(item =>
      (item.product || StorageManager.getProductById(item.product_id)).category
    );
    const uniqueCategories = new Set(categories);
    const completenessBonus = uniqueCategories.size >= 3 ? 10 : uniqueCategories.size >= 2 ? 5 : 0;

    return Math.min(Math.round(averageCompatibility + completenessBonus), 100);
  }

  // ========== 搭配建议 ==========

  /**
   * 建议场合
   * @param {Object} features - 搭配特征
   */
  static suggestOccasion(features) {
    const formality = features.formality_level;

    if (formality >= 8) {
      return '正式场合';
    } else if (formality >= 6) {
      return '商务';
    } else if (formality >= 4) {
      return '休闲';
    } else {
      return '运动';
    }
  }

  /**
   * 建议季节
   * @param {Object} features - 搭配特征
   */
  static suggestSeason(features) {
    if (!features.seasons || features.seasons.length === 0) {
      return '春秋';
    }

    const seasonCount = {};
    features.seasons.forEach(season => {
      seasonCount[season] = (seasonCount[season] || 0) + 1;
    });

    return Object.keys(seasonCount).reduce((a, b) =>
      seasonCount[a] > seasonCount[b] ? a : b
    );
  }

  /**
   * 建议风格
   * @param {Object} features - 搭配特征
   */
  static suggestStyle(features) {
    if (!features.styles || features.styles.length === 0) {
      return '休闲';
    }

    const styleCount = {};
    features.styles.forEach(style => {
      styleCount[style] = (styleCount[style] || 0) + 1;
    });

    return Object.keys(styleCount).reduce((a, b) =>
      styleCount[a] > styleCount[b] ? a : b
    );
  }

  /**
   * 生成搭配名称
   * @param {Array} products - 商品列表
   */
  static generateFittingName(products) {
    const occasion = this.suggestOccasion(this.analyzeFittingFeatures(products));
    const season = this.suggestSeason(this.analyzeFittingFeatures(products));
    const date = Utils.formatDate(new Date(), 'MM-DD');

    return `${occasion}${season}搭配 (${date})`;
  }

  /**
   * 获取推荐理由
   * @param {Array} selectedProducts - 已选商品
   * @param {Object} candidateProduct - 候选商品
   * @param {Object} features - 已选商品特征
   */
  static getRecommendationReasons(selectedProducts, candidateProduct, features) {
    const reasons = [];

    // 兼容性理由
    const compatibility = this.calculateCompatibilityWithSelected(selectedProducts, candidateProduct);
    if (compatibility >= 80) {
      reasons.push('与已选商品非常搭配');
    } else if (compatibility >= 60) {
      reasons.push('与已选商品较为搭配');
    }

    // 完整性理由
    const selectedCategories = selectedProducts.map(sp =>
      (sp.product || StorageManager.getProductById(sp.product_id)).category
    );
    if (!selectedCategories.includes(candidateProduct.category)) {
      reasons.push(`补充${this.getCategoryName(candidateProduct.category)}分类`);
    }

    // 风格理由
    if (features.styles && candidateProduct.tags?.style) {
      const matchingStyles = features.styles.filter(style =>
        candidateProduct.tags.style.includes(style)
      );
      if (matchingStyles.length > 0) {
        reasons.push(`匹配${matchingStyles.join('、')}风格`);
      }
    }

    // 季节理由
    if (features.seasons && candidateProduct.tags?.season) {
      const matchingSeasons = features.seasons.filter(season =>
        candidateProduct.tags.season.includes(season)
      );
      if (matchingSeasons.length > 0) {
        reasons.push(`适合${matchingSeasons.join('、')}`);
      }
    }

    return reasons.length > 0 ? reasons : ['推荐搭配'];
  }

  /**
   * 获取分类名称
   * @param {string} category - 分类代码
   */
  static getCategoryName(category) {
    const categoryNames = {
      'top': '上装',
      'bottom': '下装',
      'shoes': '鞋子',
      'accessories': '配饰'
    };
    return categoryNames[category] || category;
  }

  // ========== 搭配分享 ==========

  /**
   * 生成分享代码
   */
  static generateShareCode() {
    return Utils.generateRandomString(8, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');
  }

  /**
   * 通过分享码获取搭配
   * @param {string} shareCode - 分享码
   */
  static getFittingByShareCode(shareCode) {
    const allFittings = StorageManager.getAllFittings();
    return allFittings.find(fitting => fitting.share_code === shareCode);
  }

  // ========== 搭配评分 ==========

  /**
   * 评价搭配
   * @param {string} fittingId - 搭配ID
   * @param {number} rating - 评分 1-5
   * @param {string} comment - 评论
   */
  static async rateFitting(fittingId, rating, comment = '') {
    try {
      if (rating < 1 || rating > 5) {
        throw new Error('评分必须在1-5之间');
      }

      const fitting = StorageManager.getFittingById(fittingId);
      if (!fitting) {
        throw new Error('搭配记录不存在');
      }

      const success = StorageManager.saveFitting({
        ...fitting,
        rating: rating,
        comment: comment,
        rated_at: new Date().toISOString()
      });

      if (!success) {
        throw new Error('评分失败');
      }

      return {
        success: true,
        message: '评分成功'
      };

    } catch (error) {
      return {
        success: false,
        message: error.message || '评分失败'
      };
    }
  }

  // ========== 统计分析 ==========

  /**
   * 获取用户搭配统计
   * @param {string} userId - 用户ID
   */
  static getUserFittingStats(userId) {
    const userFittings = StorageManager.getUserFittings(userId);

    const stats = {
      total: userFittings.length,
      saved: userFittings.filter(f => f.saved).length,
      shared: userFittings.filter(f => f.shared).length,
      averageRating: 0,
      categoryStats: {},
      styleStats: {},
      occasionStats: {},
      seasonalStats: {}
    };

    if (userFittings.length === 0) {
      return stats;
    }

    // 计算平均评分
    const ratedFittings = userFittings.filter(f => f.rating);
    if (ratedFittings.length > 0) {
      stats.averageRating = ratedFittings.reduce((sum, f) => sum + f.rating, 0) / ratedFittings.length;
    }

    // 统计分类、风格、场合、季节
    userFittings.forEach(fitting => {
      // 分类统计
      if (fitting.features?.categories) {
        fitting.features.categories.forEach(category => {
          stats.categoryStats[category] = (stats.categoryStats[category] || 0) + 1;
        });
      }

      // 风格统计
      if (fitting.style) {
        stats.styleStats[fitting.style] = (stats.styleStats[fitting.style] || 0) + 1;
      }

      // 场合统计
      if (fitting.occasion) {
        stats.occasionStats[fitting.occasion] = (stats.occasionStats[fitting.occasion] || 0) + 1;
      }

      // 季节统计
      if (fitting.season) {
        stats.seasonalStats[fitting.season] = (stats.seasonalStats[fitting.season] || 0) + 1;
      }
    });

    return stats;
  }

  /**
   * 获取热门搭配
   * @param {number} limit - 数量限制
   */
  static getPopularFittings(limit = 10) {
    const allFittings = StorageManager.getAllFittings();

    // 按评分和分享次数排序
    const sortedFittings = allFittings
      .filter(f => f.rating && f.rating >= 4)
      .sort((a, b) => {
        const scoreA = (a.rating || 0) + (a.shared ? 1 : 0);
        const scoreB = (b.rating || 0) + (b.shared ? 1 : 0);
        return scoreB - scoreA;
      })
      .slice(0, limit);

    return sortedFittings;
  }
}