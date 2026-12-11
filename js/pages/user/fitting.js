// 服装智能搭配与管理系统 - 用户搭配页面
class UserFittingPage {
  constructor() {
    // 获取全局服务
    this.app = window.FASHION_APP;
    this.auth = window.AuthService;
    this.storage = window.StorageManager;
    this.productService = window.ProductService;
    this.fittingService = window.FittingService;
    this.utils = window.Utils;

    // 页面状态
    this.fittingItems = [];
    this.currentProducts = [];
    this.filteredProducts = [];

    console.log('🔧 UserFittingPage 构造函数完成');
  }

  /**
   * 初始化页面
   */
  async init() {
    try {
      console.log('🚀 初始化用户搭配页面...');

      // 检查必要的服务
      if (!this.auth || !this.storage || !this.productService || !this.fittingService) {
        console.error('❌ 缺少必要的服务');
        alert('系统服务未正确加载，请刷新页面重试');
        return;
      }

      // 通用页面检查由 common.js 处理，这里不再重复检查登录状态
      if (!this.auth.isLoggedIn()) {
        return; // 如果未登录，common.js 会处理跳转
      }

      console.log('✅ 用户已登录');

      // 初始化页面元素
      this.initElements();
      console.log('✅ 页面元素初始化完成');

      // 加载商品数据
      await this.loadProducts();
      console.log('✅ 商品数据加载完成');

      // 绑定事件
      this.bindEvents();
      console.log('✅ 事件绑定完成');

      // 加载最近搭配
      this.loadRecentFittings();
      console.log('✅ 最近搭配加载完成');

      console.log('✅ 用户搭配页面初始化完成');

    } catch (error) {
      console.error('❌ 初始化失败:', error);
      alert('页面初始化失败: ' + error.message);
    }
  }

  /**
   * 初始化页面元素
   */
  initElements() {
    // 获取所有需要的DOM元素
    this.elements = {
      // 商品相关
      productsGrid: document.getElementById('productsGrid'),
      searchInput: document.getElementById('searchInput'),
      sortBy: document.getElementById('sortBy'),
      loadMoreBtn: document.getElementById('loadMoreBtn'),

      // 筛选器
      categoryFilter: document.getElementById('categoryFilter'),
      colorFilter: document.getElementById('colorFilter'),
      styleFilter: document.getElementById('styleFilter'),
      seasonFilter: document.getElementById('seasonFilter'),
      minPrice: document.getElementById('minPrice'),
      maxPrice: document.getElementById('maxPrice'),
      applyPriceFilter: document.getElementById('applyPriceFilter'),
      resetFilters: document.getElementById('resetFilters'),

      // 搭配区域
      fittingArea: document.getElementById('fittingArea'),
      itemCount: document.getElementById('itemCount'),
      fittingScore: document.getElementById('fittingScore'),
      totalPrice: document.getElementById('totalPrice'),
      getRecommendationsBtn: document.getElementById('getRecommendationsBtn'),
      saveFittingBtn: document.getElementById('saveFittingBtn'),
      clearFittingBtn: document.getElementById('clearFittingBtn'),

      // 推荐区域
      recommendationsCard: document.getElementById('recommendationsCard'),
      recommendationList: document.getElementById('recommendationList'),

      // 最近搭配
      recentFittings: document.getElementById('recentFittings'),

      // 模态框
      saveFittingModal: document.getElementById('saveFittingModal'),
      saveFittingForm: document.getElementById('saveFittingForm'),
      fittingName: document.getElementById('fittingName'),
      fittingOccasion: document.getElementById('fittingOccasion'),
      fittingNotes: document.getElementById('fittingNotes'),
      fittingTags: document.getElementById('fittingTags'),
      confirmSaveBtn: document.getElementById('confirmSaveBtn'),

      // 用户信息
      navUsername: document.getElementById('navUsername'),
      logoutBtn: document.getElementById('logoutBtn')
    };

    // 更新用户名
    const currentUser = this.auth.getCurrentUser();
    if (this.elements.navUsername && currentUser) {
      this.elements.navUsername.textContent = currentUser.username;
    }

    console.log('✅ DOM元素获取完成');
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    console.log('🔗 开始绑定事件...');

    // 筛选和搜索事件
    if (this.elements.searchInput) {
      this.elements.searchInput.addEventListener('input', (e) => {
        this.handleSearch(e.target.value);
      });
    }

    if (this.elements.sortBy) {
      this.elements.sortBy.addEventListener('change', (e) => {
        this.handleSort(e.target.value);
      });
    }

    // 筛选器事件
    ['category', 'color', 'style', 'season'].forEach(filter => {
      const element = this.elements[`${filter}Filter`];
      if (element) {
        element.addEventListener('change', (e) => {
          this.handleFilterChange(filter, e.target.value);
        });
      }
    });

    if (this.elements.applyPriceFilter) {
      this.elements.applyPriceFilter.addEventListener('click', () => {
        this.handlePriceFilter();
      });
    }

    if (this.elements.resetFilters) {
      this.elements.resetFilters.addEventListener('click', () => {
        this.resetFilters();
      });
    }

    // 搭配操作按钮事件
    if (this.elements.getRecommendationsBtn) {
      this.elements.getRecommendationsBtn.addEventListener('click', () => {
        this.getRecommendations();
      });
    }

    if (this.elements.saveFittingBtn) {
      this.elements.saveFittingBtn.addEventListener('click', () => {
        this.showSaveFittingModal();
      });
    }

    if (this.elements.clearFittingBtn) {
      this.elements.clearFittingBtn.addEventListener('click', () => {
        this.clearFitting();
      });
    }

    // 保存搭配
    if (this.elements.confirmSaveBtn) {
      this.elements.confirmSaveBtn.addEventListener('click', () => {
        this.saveFitting();
      });
    }

    // 绑定退出登录按钮事件（确保按钮有功能）
    this.bindLogoutEvent();

    console.log('✅ 事件绑定完成');
  }

  /**
   * 绑定退出登录事件
   */
  bindLogoutEvent() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log('🔓 退出登录按钮被点击');
        this.handleLogout();
      });
    }
  }

  /**
   * 处理退出登录
   */
  handleLogout() {
    console.log('🔓 开始处理退出登录');

    if (confirm('确定要退出登录吗？')) {
      try {
        // 调用 AuthService 的退出方法
        if (this.auth && typeof this.auth.logout === 'function') {
          const result = this.auth.logout();
          console.log('退出登录结果:', result);

          if (result.success) {
            this.showMessage('success', '退出成功', '正在跳转到首页...');
            setTimeout(() => {
              window.location.href = '../index.html';
            }, 1000);
          } else {
            this.showMessage('error', '退出失败', result.message || '未知错误');
          }
        } else {
          // 备用方法：直接跳转
          console.warn('AuthService.logout 不可用，使用备用方法');
          window.location.href = '../index.html';
        }
      } catch (error) {
        console.error('退出登录时发生错误:', error);
        this.showMessage('error', '退出失败', error.message);
      }
    }
  }

  /**
   * 加载商品数据
   */
  async loadProducts() {
    try {
      console.log('📦 开始加载商品...');

      // 获取所有商品
      const allProducts = this.storage.getAllProducts();
      console.log('📦 获取到商品数量:', allProducts.length);

      if (allProducts.length === 0) {
        console.warn('⚠️ 没有找到商品数据');
        this.showMessage('warning', '没有商品数据', '请先添加一些商品数据');
        return;
      }

      // 筛选可用商品
      this.currentProducts = allProducts.filter(product =>
        product && product.status === 'available'
      );

      console.log('📦 可用商品数量:', this.currentProducts.length);

      // 应用筛选
      this.applyFilters();

      // 渲染商品
      this.renderProducts();

      console.log('✅ 商品加载完成');

    } catch (error) {
      console.error('❌ 加载商品失败:', error);
      this.showMessage('error', '加载失败', '无法加载商品数据');
    }
  }

  /**
   * 应用筛选条件
   */
  applyFilters() {
    let filtered = [...this.currentProducts];

    // 这里可以添加各种筛选逻辑
    // 暂时不做筛选，显示所有商品
    this.filteredProducts = filtered;
  }

  /**
   * 渲染商品列表
   */
  renderProducts() {
    if (!this.elements.productsGrid) {
      console.error('❌ productsGrid 不存在');
      return;
    }

    console.log('🎨 开始渲染商品，数量:', this.filteredProducts.length);

    if (this.filteredProducts.length === 0) {
      this.elements.productsGrid.innerHTML = `
        <div class="col-12 text-center py-5">
          <i class="fas fa-box-open fa-3x text-muted mb-3"></i>
          <h5>没有找到商品</h5>
          <p class="text-muted">请尝试调整筛选条件</p>
        </div>
      `;
      return;
    }

    // 生成商品卡片
    let productsHTML = '<div class="row g-3">';

    this.filteredProducts.forEach((product, index) => {
      const isInFitting = this.fittingItems.some(item => item.product_id === product.id);

      productsHTML += `
        <div class="col-lg-4 col-md-6">
          <div class="card product-card h-100" data-product-id="${product.id}">
            <div class="product-image-container position-relative">
              <img src="${product.images?.[0] || '../assets/images/placeholder.png'}"
                   class="card-img-top product-image"
                   alt="${product.name}"
                   style="height: 200px; object-fit: cover;">
              <div class="product-overlay position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50 opacity-0 hover-opacity-100 transition-opacity">
                <button class="btn btn-primary quick-add-btn"
                        data-product-id="${product.id}"
                        ${isInFitting ? 'disabled' : ''}>
                  <i class="fas fa-plus"></i>
                  ${isInFitting ? '已添加' : '添加到搭配'}
                </button>
              </div>
            </div>
            <div class="card-body">
              <h6 class="card-title">${product.name}</h6>
              <p class="card-text">
                <small class="text-muted">${product.brand || ''}</small><br>
                <strong class="text-primary">¥${product.price}</strong>
              </p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="badge bg-secondary">${this.getCategoryName(product.category)}</span>
                <small class="text-muted">库存: ${product.stock || 0}</small>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    productsHTML += '</div>';
    this.elements.productsGrid.innerHTML = productsHTML;

    // 绑定商品卡片事件
    this.bindProductEvents();

    console.log('✅ 商品渲染完成');
  }

  /**
   * 绑定商品卡片事件
   */
  bindProductEvents() {
    // 绑定快速添加按钮
    document.querySelectorAll('.quick-add-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const productId = btn.dataset.productId;
        const product = this.storage.getProductById(productId);

        if (product && !btn.disabled) {
          this.addToFitting(product);
        }
      });
    });

    console.log('✅ 商品事件绑定完成');
  }

  /**
   * 添加商品到搭配
   */
  addToFitting(product) {
    console.log('🛒 添加商品到搭配:', product.name);

    if (!product) {
      console.error('❌ 商品不存在');
      return;
    }

    // 检查是否已添加
    if (this.fittingItems.some(item => item.product_id === product.id)) {
      this.showMessage('warning', '商品已存在', '该商品已在搭配中');
      return;
    }

    // 检查同类型商品
    const sameCategoryItem = this.fittingItems.find(item => {
      const itemProduct = this.storage.getProductById(item.product_id);
      return itemProduct && itemProduct.category === product.category;
    });

    if (sameCategoryItem) {
      if (confirm(`您已选择了${this.getCategoryName(product.category)}，是否替换？`)) {
        // 替换商品
        const index = this.fittingItems.indexOf(sameCategoryItem);
        this.fittingItems[index] = {
          product_id: product.id,
          position: product.category,
          product: product
        };
        this.showMessage('success', '替换成功', `${product.name} 已替换到搭配中`);
      }
    } else {
      // 直接添加
      this.fittingItems.push({
        product_id: product.id,
        position: product.category,
        product: product
      });
      this.showMessage('success', '添加成功', `${product.name} 已添加到搭配中`);
    }

    // 更新显示
    this.updateFittingDisplay();
    this.renderProducts(); // 重新渲染商品以更新按钮状态
  }

  /**
   * 更新搭配显示
   */
  updateFittingDisplay() {
    if (!this.elements.fittingArea) return;

    console.log('🔄 更新搭配显示，商品数量:', this.fittingItems.length);

    if (this.fittingItems.length === 0) {
      // 显示占位符
      this.elements.fittingArea.innerHTML = `
        <div class="text-center py-4 fitting-placeholder">
          <i class="fas fa-plus-circle fa-3x text-muted mb-3"></i>
          <p class="text-muted">点击商品添加到搭配</p>
          <small class="text-muted">支持上装、下装、鞋子搭配</small>
        </div>
      `;

      // 禁用操作按钮
      this.setButtonStates(false, false, false);
    } else {
      // 显示搭配商品
      let fittingHTML = '<div class="fitting-items">';

      this.fittingItems.forEach((item, index) => {
        const product = item.product || this.storage.getProductById(item.product_id);
        if (product) {
          fittingHTML += `
            <div class="d-flex align-items-center mb-2 p-2 bg-light rounded">
              <img src="${product.images?.[0] || '../assets/images/placeholder.png'}"
                   class="me-3 rounded"
                   style="width: 50px; height: 50px; object-fit: cover;"
                   alt="${product.name}">
              <div class="flex-grow-1">
                <div class="fw-bold">${product.name}</div>
                <div class="text-muted small">¥${product.price} • ${this.getCategoryName(product.category)}</div>
              </div>
              <button class="btn btn-sm btn-danger remove-item-btn" data-product-id="${product.id}">
                <i class="fas fa-times"></i>
              </button>
            </div>
          `;
        }
      });

      fittingHTML += '</div>';
      this.elements.fittingArea.innerHTML = fittingHTML;

      // 启用操作按钮
      this.setButtonStates(true, true, true);

      // 绑定移除按钮事件
      this.bindRemoveEvents();
    }

    // 更新统计信息
    this.updateFittingStats();
  }

  /**
   * 设置按钮状态
   */
  setButtonStates(getRecommendations, saveFitting, clearFitting) {
    if (this.elements.getRecommendationsBtn) {
      this.elements.getRecommendationsBtn.disabled = !getRecommendations;
    }
    if (this.elements.saveFittingBtn) {
      this.elements.saveFittingBtn.disabled = !saveFitting;
    }
    if (this.elements.clearFittingBtn) {
      this.elements.clearFittingBtn.disabled = !clearFitting;
    }
  }

  /**
   * 绑定移除按钮事件
   */
  bindRemoveEvents() {
    document.querySelectorAll('.remove-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const productId = btn.dataset.productId;
        this.removeFromFitting(productId);
      });
    });
  }

  /**
   * 从搭配中移除商品
   */
  removeFromFitting(productId) {
    const index = this.fittingItems.findIndex(item => item.product_id === productId);
    if (index > -1) {
      const product = this.fittingItems[index].product || this.storage.getProductById(productId);
      this.fittingItems.splice(index, 1);
      this.updateFittingDisplay();
      this.renderProducts(); // 重新渲染商品以更新按钮状态
      this.showMessage('success', '移除成功', `${product.name} 已从搭配中移除`);
    }
  }

  /**
   * 更新搭配统计
   */
  updateFittingStats() {
    // 商品数量
    if (this.elements.itemCount) {
      this.elements.itemCount.textContent = this.fittingItems.length;
    }

    // 总价
    const totalPrice = this.fittingItems.reduce((sum, item) => {
      const product = item.product || this.storage.getProductById(item.product_id);
      return sum + (product?.price || 0);
    }, 0);

    if (this.elements.totalPrice) {
      this.elements.totalPrice.textContent = `¥${totalPrice}`;
    }

    // 搭配分数
    if (this.fittingItems.length >= 2) {
      // 简单的分数计算逻辑
      let score = 50; // 基础分数
      if (this.fittingItems.length >= 3) score += 20; // 完整性加分

      // 检查分类多样性
      const categories = this.fittingItems.map(item => {
        const product = item.product || this.storage.getProductById(item.product_id);
        return product?.category;
      }).filter(cat => cat);

      const uniqueCategories = new Set(categories);
      if (uniqueCategories.size >= 2) score += 15;
      if (uniqueCategories.size >= 3) score += 15;

      score = Math.min(score, 100);

      if (this.elements.fittingScore) {
        this.elements.fittingScore.textContent = score;
        this.elements.fittingScore.className = `fw-bold text-${this.getScoreClass(score)}`;
      }
    } else {
      if (this.elements.fittingScore) {
        this.elements.fittingScore.textContent = '-';
        this.elements.fittingScore.className = 'fw-bold text-primary';
      }
    }
  }

  /**
   * 获取分数等级样式
   */
  getScoreClass(score) {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  }

  /**
   * 获取推荐
   */
  async getRecommendations() {
    if (this.fittingItems.length === 0) {
      this.showMessage('warning', '请先选择商品', '需要至少选择一个商品才能获取推荐');
      return;
    }

    try {
      console.log('💡 开始获取推荐...');

      // 显示加载状态
      if (this.elements.recommendationList) {
        this.elements.recommendationList.innerHTML = `
          <div class="text-center py-3">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">加载中...</span>
            </div>
            <p class="mt-2">正在生成推荐...</p>
          </div>
        `;
      }

      // 显示推荐卡片
      if (this.elements.recommendationsCard) {
        this.elements.recommendationsCard.style.display = 'block';
      }

      // 获取推荐商品（使用所有商品中不在当前搭配中的商品）
      const currentProductIds = this.fittingItems.map(item => item.product_id);
      const recommendations = this.currentProducts.filter(product =>
        !currentProductIds.includes(product.id)
      ).slice(0, 6); // 取前6个作为推荐

      console.log('💡 推荐商品数量:', recommendations.length);

      // 渲染推荐商品
      if (recommendations.length > 0) {
        let recommendationHTML = '<div class="row g-3">';

        recommendations.forEach(product => {
          recommendationHTML += `
            <div class="col-md-6 col-lg-4">
              <div class="card recommendation-item">
                <div class="card-img-top position-relative">
                  <img src="${product.images?.[0] || '../assets/images/placeholder.png'}"
                       class="card-img-top"
                       alt="${product.name}"
                       style="height: 120px; object-fit: cover;">
                  <button class="btn btn-sm btn-primary position-absolute top-50 start-50 translate-middle add-rec-btn"
                          data-product-id="${product.id}">
                    <i class="fas fa-plus"></i> 添加
                  </button>
                </div>
                <div class="card-body p-2">
                  <h6 class="card-title small mb-1">${product.name}</h6>
                  <p class="card-text small mb-0">
                    <span class="text-primary fw-bold">¥${product.price}</span>
                    <small class="text-muted ms-2">${this.getCategoryName(product.category)}</small>
                  </p>
                </div>
              </div>
            </div>
          `;
        });

        recommendationHTML += '</div>';

        if (this.elements.recommendationList) {
          this.elements.recommendationList.innerHTML = recommendationHTML;
        }

        // 绑定推荐商品的添加按钮
        document.querySelectorAll('.add-rec-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const productId = btn.dataset.productId;
            const product = this.storage.getProductById(productId);
            if (product) {
              this.addToFitting(product);
            }
          });
        });

      } else {
        if (this.elements.recommendationList) {
          this.elements.recommendationList.innerHTML = `
            <div class="text-center py-3">
              <i class="fas fa-lightbulb fa-2x text-muted"></i>
              <p class="mt-2 text-muted">暂无推荐商品</p>
            </div>
          `;
        }
      }

    } catch (error) {
      console.error('❌ 获取推荐失败:', error);
      this.showMessage('error', '获取推荐失败', error.message);
    }
  }

  /**
   * 显示保存搭配模态框
   */
  showSaveFittingModal() {
    if (this.fittingItems.length === 0) {
      this.showMessage('warning', '搭配为空', '请先添加商品到搭配');
      return;
    }

    // 生成默认名称
    const defaultName = `我的搭配 ${new Date().toLocaleDateString()}`;
    if (this.elements.fittingName) {
      this.elements.fittingName.value = defaultName;
    }

    // 重置表单
    if (this.elements.saveFittingForm) {
      this.elements.saveFittingForm.reset();
      if (this.elements.fittingName) {
        this.elements.fittingName.value = defaultName;
      }
    }

    // 显示模态框
    const modal = new bootstrap.Modal(this.elements.saveFittingModal);
    modal.show();
  }

  /**
   * 保存搭配
   */
  async saveFitting() {
    try {
      if (this.fittingItems.length === 0) {
        this.showMessage('warning', '搭配为空', '请先添加商品到搭配');
        return;
      }

      // 获取表单数据
      const fittingData = {
        name: this.elements.fittingName?.value || `我的搭配 ${new Date().toLocaleDateString()}`,
        occasion: this.elements.fittingOccasion?.value || '',
        notes: this.elements.fittingNotes?.value || '',
        tags: [], // 可以从标签选择中获取
        saved: true
      };

      console.log('💾 开始保存搭配:', fittingData);

      // 使用FittingService保存搭配
      const currentUser = this.auth.getCurrentUser();
      const result = await this.fittingService.createFitting(
        currentUser.id,
        this.fittingItems,
        fittingData
      );

      if (result.success) {
        this.showMessage('success', '保存成功', '搭配方案已保存');

        // 关闭模态框
        const modal = bootstrap.Modal.getInstance(this.elements.saveFittingModal);
        if (modal) modal.hide();

        // 清空搭配
        this.clearFitting();

        // 重新加载最近搭配
        this.loadRecentFittings();
      } else {
        this.showMessage('error', '保存失败', result.message);
      }

    } catch (error) {
      console.error('❌ 保存搭配失败:', error);
      this.showMessage('error', '保存失败', error.message);
    }
  }

  /**
   * 清空搭配
   */
  clearFitting() {
    if (this.fittingItems.length === 0) return;

    if (confirm('确定要清空当前搭配吗？')) {
      this.fittingItems = [];
      this.updateFittingDisplay();
      this.renderProducts(); // 重新渲染商品以更新按钮状态

      // 隐藏推荐区域
      if (this.elements.recommendationsCard) {
        this.elements.recommendationsCard.style.display = 'none';
      }

      this.showMessage('success', '清空成功', '搭配已清空');
    }
  }

  /**
   * 加载最近搭配
   */
  loadRecentFittings() {
    if (!this.elements.recentFittings) return;

    const currentUser = this.auth.getCurrentUser();
    const userFittings = this.storage.getUserFittings(currentUser.id);

    console.log('📚 加载最近搭配，数量:', userFittings.length);

    if (userFittings.length === 0) {
      this.elements.recentFittings.innerHTML = `
        <div class="text-center py-3">
          <i class="fas fa-clock fa-2x text-muted"></i>
          <p class="mt-2 text-muted small">暂无搭配记录</p>
        </div>
      `;
    } else {
      // 按时间排序，取最近5条
      const recentFittings = userFittings
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);

      let fittingsHTML = '';
      recentFittings.forEach(fitting => {
        const firstProduct = fitting.products?.[0]?.product;
        fittingsHTML += `
          <div class="d-flex align-items-center mb-2 p-2 border-bottom">
            ${firstProduct ?
              `<img src="${firstProduct.images?.[0] || '../assets/images/placeholder.png'}"
                    class="me-2 rounded"
                    style="width: 40px; height: 40px; object-fit: cover;"
                    alt="${firstProduct.name}">` :
              `<div class="me-2 rounded bg-light d-flex align-items-center justify-content-center"
                    style="width: 40px; height: 40px;">
                <i class="fas fa-image text-muted"></i>
              </div>`
            }
            <div class="flex-grow-1">
              <div class="fw-bold small">${fitting.name}</div>
              <div class="text-muted small">
                ${new Date(fitting.created_at).toLocaleDateString()}
                ${fitting.rating ? `• <i class="fas fa-star text-warning"></i> ${fitting.rating}` : ''}
              </div>
            </div>
          </div>
        `;
      });

      this.elements.recentFittings.innerHTML = fittingsHTML;
    }
  }

  /**
   * 处理搜索
   */
  handleSearch(searchTerm) {
    console.log('🔍 搜索:', searchTerm);

    if (!searchTerm.trim()) {
      this.filteredProducts = [...this.currentProducts];
    } else {
      const term = searchTerm.toLowerCase();
      this.filteredProducts = this.currentProducts.filter(product =>
        product.name.toLowerCase().includes(term) ||
        (product.brand && product.brand.toLowerCase().includes(term)) ||
        (product.description && product.description.toLowerCase().includes(term))
      );
    }

    this.renderProducts();
  }

  /**
   * 处理排序
   */
  handleSort(sortBy) {
    console.log('📊 排序:', sortBy);

    switch (sortBy) {
      case 'price_asc':
        this.filteredProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        this.filteredProducts.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
        break;
      case 'created_at':
      default:
        this.filteredProducts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
    }

    this.renderProducts();
  }

  /**
   * 处理筛选变化
   */
  handleFilterChange(filterType, value) {
    console.log('🎛️ 筛选变化:', filterType, value);

    if (!value) {
      // 移除筛选
      this.applyFilters();
    } else {
      // 应用筛选
      this.filteredProducts = this.currentProducts.filter(product => {
        switch (filterType) {
          case 'category':
            return product.category === value;
          case 'color':
            return product.tags?.color?.includes(value);
          case 'style':
            return product.tags?.style?.includes(value);
          case 'season':
            return product.tags?.season?.includes(value);
          default:
            return true;
        }
      });
    }

    this.renderProducts();
  }

  /**
   * 处理价格筛选
   */
  handlePriceFilter() {
    const minPrice = parseFloat(this.elements.minPrice?.value) || 0;
    const maxPrice = parseFloat(this.elements.maxPrice?.value) || Infinity;

    console.log('💰 价格筛选:', minPrice, '-', maxPrice);

    this.filteredProducts = this.currentProducts.filter(product =>
      product.price >= minPrice && product.price <= maxPrice
    );

    this.renderProducts();
  }

  /**
   * 重置筛选器
   */
  resetFilters() {
    console.log('🔄 重置筛选器');

    // 重置筛选器UI
    ['category', 'color', 'style', 'season'].forEach(filter => {
      const element = this.elements[`${filter}Filter`];
      if (element) element.value = '';
    });

    if (this.elements.minPrice) this.elements.minPrice.value = '';
    if (this.elements.maxPrice) this.elements.maxPrice.value = '';
    if (this.elements.searchInput) this.elements.searchInput.value = '';
    if (this.elements.sortBy) this.elements.sortBy.value = 'created_at';

    // 重新应用筛选
    this.applyFilters();
    this.renderProducts();
  }

  /**
   * 显示消息
   */
  showMessage(type, title, message) {
    // 使用Bootstrap的toast组件
    const toastContainer = document.getElementById('toastContainer') || this.createToastContainer();

    const toastHTML = `
      <div class="toast align-items-center text-white bg-${type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'success'} border-0" role="alert">
        <div class="d-flex">
          <div class="toast-body">
            <strong>${title}</strong><br>
            ${message}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `;

    const toastElement = document.createElement('div');
    toastElement.innerHTML = toastHTML;
    toastContainer.appendChild(toastElement);

    const toast = new bootstrap.Toast(toastElement.querySelector('.toast'));
    toast.show();

    // 自动移除
    setTimeout(() => {
      toastElement.remove();
    }, 5000);
  }

  /**
   * 创建Toast容器
   */
  createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
  }

  /**
   * 获取分类名称
   */
  getCategoryName(category) {
    const categoryNames = {
      'top': '上装',
      'bottom': '下装',
      'shoes': '鞋子',
      'accessories': '配饰'
    };
    return categoryNames[category] || category;
  }
}

// 创建页面实例
let userFittingPage;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
  console.log('🔧 Fitting.js: DOM已加载');

  // 等待应用初始化
  function initializePage() {
    try {
      // 检查必要的依赖
      const requiredGlobals = ['StorageManager', 'AuthService', 'ProductService', 'FittingService', 'Utils'];
      const missingDeps = requiredGlobals.filter(dep => typeof window[dep] === 'undefined');

      if (missingDeps.length > 0) {
        console.error('🔧 Fitting.js: 缺少依赖:', missingDeps);
        // 尝试使用备用初始化
        initializePageWithFallback();
        return;
      }

      if (window.FASHION_APP && window.FASHION_APP.initialized) {
        console.log('🔧 Fitting.js: 应用已初始化，开始初始化页面');
        userFittingPage = new UserFittingPage();
        userFittingPage.init();
      } else {
        console.log('🔧 Fitting.js: 等待应用初始化...');
        // 设置超时，避免无限等待
        setTimeout(() => {
          if (!window.FASHION_APP || !window.FASHION_APP.initialized) {
            console.warn('🔧 Fitting.js: 应用初始化超时，使用备用方法');
            initializePageWithFallback();
          } else {
            initializePage();
          }
        }, 3000);
      }
    } catch (error) {
      console.error('🔧 Fitting.js: 初始化过程中发生错误:', error);
      // 尝试使用备用初始化
      initializePageWithFallback();
    }
  }

  // 备用初始化方法
  function initializePageWithFallback() {
    try {
      console.log('🔧 Fitting.js: 使用备用初始化方法');

      // 创建必要的全局对象
      if (!window.FASHION_APP) {
        window.FASHION_APP = {
          initialized: true,
          modules: {},
          components: {}
        };
      }

      // 创建页面实例
      userFittingPage = new UserFittingPage();

      // 手动设置必要的服务
      userFittingPage.storage = window.StorageManager;
      userFittingPage.auth = window.AuthService;
      userFittingPage.productService = window.ProductService;
      userFittingPage.fittingService = window.FittingService;
      userFittingPage.utils = window.Utils;

      // 初始化页面
      userFittingPage.init();

    } catch (error) {
      console.error('🔧 Fitting.js: 备用初始化也失败了:', error);

      // 显示用户友好的错误信息
      document.body.innerHTML = `
        <div class="container py-5">
          <div class="alert alert-danger" role="alert">
            <h4 class="alert-heading">页面初始化失败</h4>
            <p>无法正确初始化搭配页面功能，这可能是由于：</p>
            <ul>
              <li>JavaScript 文件加载失败</li>
              <li>浏览器兼容性问题</li>
              <li>网络连接问题</li>
            </ul>
            <hr>
            <p class="mb-0">请尝试刷新页面或联系技术支持。</p>
            <button class="btn btn-primary mt-3" onclick="location.reload()">刷新页面</button>
          </div>
        </div>
      `;
    }
  }

  initializePage();
});

// 页面实例已在上面导出到全局作用域，无需使用 export