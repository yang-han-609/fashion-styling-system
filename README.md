# 🛍️ 服装智能搭配与管理系统

一个基于纯前端技术的智能服装搭配与管理系统，采用 HTML5 + CSS3 + JavaScript + LocalStorage 构建，无需后端服务器支持。

## ✨ 功能特色

### 🏷️ 商品数字化与标签化
- 通过照片输入系统为每件服装添加详细的结构化标签
- 支持颜色、材质、厚度、季节、款式等多维度标签管理
- 智能标签提取和推荐

### 🎨 智能搭配推荐
- 基于AI算法的智能搭配推荐系统
- 兼容性评分和搭配建议
- 完整搭配方案自动生成

### 👔 虚拟试穿功能
- 客户在线选择商品进行搭配和虚拟试穿
- 生成专业的搭配效果图
- 支持多种搭配方案对比

### 📊 数据管理
- 完整的商品信息CRUD管理
- 用户搭配历史记录
- 数据统计和分析

## 🚀 快速开始

### 系统要求
- 现代浏览器（Chrome 60+, Firefox 55+, Safari 12+, Edge 79+）
- JavaScript启用
- LocalStorage支持

### 安装使用
1. **下载项目**
   ```bash
   # 克隆或下载项目文件到本地
   git clone https://github.com/your-repo/fashion-management-system.git
   cd fashion-management-system
   ```

2. **运行系统**
   ```bash
   # 直接双击 index.html 文件
   # 或使用本地服务器
   python -m http.server 8000
   # 然后访问 http://localhost:8000
   ```

3. **默认账户**
   - 管理员：admin / admin123
   - 用户：user / user123
   - 演示用户：alice / alice123

## 🔑 运行前需添加的配置

本项目是纯前端应用，**运行系统本身不需要任何 API Key 或密钥文件**，双击页面即可使用。以下内容仅在你需要使用外部 AI 命令行工具时才涉及。

### 1. 外部 AI 助手脚本（已移除）

仓库中原有的 `run_claude.bat` 曾在脚本内写死第三方模型平台的访问令牌，该文件已从项目与版本库中删除，历史提交中的旧令牌请到对应平台作废。如果本地仍需要这类启动脚本，请自行创建，并**只从环境变量读取令牌**，不要写进仓库：

```bat
@echo off
set ANTHROPIC_BASE_URL=https://open.bigmodel.cn/api/anthropic
set ANTHROPIC_AUTH_TOKEN=%YOUR_TOKEN%
npx claude
```

| 需要的配置 | 取值来源 | 说明 |
| --- | --- | --- |
| `ANTHROPIC_AUTH_TOKEN` | 你自己的模型平台控制台 | 通过系统环境变量设置，禁止写入任何被 Git 跟踪的文件 |
| `ANTHROPIC_BASE_URL` | 平台文档 | 使用官方地址时可不设置 |

### 2. 部署前必须修改的默认账号

`admin / admin123`、`user / user123`、`alice / alice123` 是演示账号，仅用于本地体验。把系统部署到公网前，请先登录并修改密码，或执行 `RESET_SYSTEM()` 后重新注册管理员。

### 3. 数据存放位置

全部业务数据保存在浏览器 LocalStorage（键名前缀 `fashion_`），换浏览器或清除站点数据即丢失，请定期用系统内的备份功能导出。

## 📁 项目结构

```
fashion-management-system/
├── index.html                     # 系统首页
├── login.html                     # 用户登录页
├── register.html                  # 用户注册页
├── admin/                         # 管理员后台
│   ├── index.html                 # 管理员仪表盘
│   ├── product_manage.html        # 商品管理
│   └── user_manage.html           # 用户管理
├── user/                          # 用户中心
│   ├── index.html                 # 用户搭配中心
│   ├── history.html               # 搭配历史
│   └── profile.html               # 个人资料
├── css/                           # 样式文件
│   ├── main.css                   # 主样式
│   ├── components.css             # 组件样式
│   └── responsive.css             # 响应式样式
├── js/                            # JavaScript文件
│   ├── core/                      # 核心模块
│   │   ├── StorageManager.js      # 存储管理
│   │   ├── AuthService.js         # 认证服务
│   │   ├── ProductService.js      # 商品服务
│   │   ├── FittingService.js      # 搭配服务
│   │   └── Utils.js               # 工具函数
│   ├── pages/                     # 页面逻辑
│   └── app.js                     # 应用主入口
├── assets/                        # 资源文件
│   ├── images/                    # 图片资源
│   └── data/                      # 初始化数据
└── lib/                           # 第三方库
```

## 🛠️ 技术栈

### 前端技术
- **HTML5** - 页面结构
- **CSS3** - 样式设计，支持响应式布局
- **JavaScript (ES6+)** - 业务逻辑实现
- **LocalStorage** - 客户端数据存储

### UI框架
- **Bootstrap 5** - 响应式UI框架
- **Font Awesome** - 图标库
- **CSS Grid & Flexbox** - 现代布局技术

### 安全与加密
- **CryptoJS** - 密码加密存储
- **SHA-256** - 密码哈希算法

## 📖 使用指南

### 管理员功能
1. **登录系统** - 使用管理员账户登录
2. **商品管理** - 添加、编辑、删除商品信息
3. **标签管理** - 配置商品标签系统
4. **用户管理** - 管理用户账户和权限
5. **数据统计** - 查看系统使用统计

### 用户功能
1. **注册/登录** - 创建账户或登录系统
2. **浏览商品** - 浏览和筛选商品
3. **创建搭配** - 选择商品进行搭配
4. **查看推荐** - 获取智能搭配建议
5. **管理历史** - 查看和管理搭配历史

### 搭配功能
1. **选择商品** - 从不同分类选择商品
2. **智能推荐** - 系统自动推荐搭配商品
3. **搭配评分** - 系统对搭配效果进行评分
4. **保存方案** - 保存搭配方案到历史记录
5. **分享搭配** - 生成分享码分享搭配

## 🔧 配置说明

### 系统配置
系统配置文件位于 `js/config.js`，包含以下主要配置：

```javascript
APP_CONFIG = {
  // 应用基本信息
  APP_NAME: '服装智能搭配与管理系统',
  VERSION: '1.0.0',

  // LocalStorage键名
  STORAGE_KEYS: {
    USERS: 'fashion_users',
    PRODUCTS: 'fashion_products',
    // ...
  },

  // 商品分类
  PRODUCT_CATEGORIES: {
    TOP: 'top',
    BOTTOM: 'bottom',
    SHOES: 'shoes',
    ACCESSORIES: 'accessories'
  },

  // 标签配置
  TAGS: {
    COLOR: ['白色', '黑色', '蓝色', /* ... */],
    MATERIAL: ['棉', '麻', '丝', /* ... */],
    // ...
  }
}
```

### 自定义配置
- **标签系统** - 在 `config.js` 中修改 `TAGS` 配置
- **搭配规则** - 在 `config.js` 中修改 `FITTING_RULES` 配置
- **图片设置** - 在 `config.js` 中修改 `IMAGE` 配置

## 🔄 数据管理

### 数据存储
- 所有数据存储在浏览器的 LocalStorage 中
- 支持数据导入导出功能
- 自动数据备份和恢复

### 数据结构
- **用户数据** - 用户信息、权限、偏好设置
- **商品数据** - 商品信息、标签、库存状态
- **搭配数据** - 搭配记录、评分、分享信息
- **系统配置** - 标签配置、搭配规则等

### 数据备份
```javascript
// 备份所有数据
StorageManager.backupData();

// 恢复数据
StorageManager.restoreData(backupObject);
```

## 🎨 界面定制

### 主题配置
系统支持主题切换，可通过以下方式配置：

```javascript
// 设置主题
FASHION_APP.setTheme('dark');

// 可用主题：light, dark
```

### 样式定制
- 修改 `css/main.css` 中的 CSS 变量
- 支持 Bootstrap 5 主题定制
- 响应式设计适配移动端

## 🔒 安全特性

- **密码加密** - 使用 SHA-256 加密存储密码
- **会话管理** - 安全的用户会话管理
- **权限控制** - 基于角色的访问控制
- **数据验证** - 完整的输入数据验证

## 📱 浏览器兼容性

| 浏览器 | 版本 | 支持状态 |
|--------|------|----------|
| Chrome | 60+ | ✅ 完全支持 |
| Firefox | 55+ | ✅ 完全支持 |
| Safari | 12+ | ✅ 完全支持 |
| Edge | 79+ | ✅ 完全支持 |
| IE | - | ❌ 不支持 |

## 🚀 部署指南

### 本地部署
1. 下载项目文件到本地
2. 使用本地服务器运行（推荐）
3. 直接双击 index.html 运行

### 服务器部署
1. 将项目文件上传到 Web 服务器
2. 配置 HTTPS（推荐）
3. 设置适当的缓存策略

### CDN 部署
可以使用 CDN 加速第三方库加载：
```html
<!-- Bootstrap CSS -->
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">

<!-- Font Awesome -->
<link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">

<!-- CryptoJS -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js"></script>
```

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程
1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 发起 Pull Request

### 代码规范
- 使用 ES6+ 语法
- 遵循 JavaScript Standard Style
- 添加适当的注释
- 保持代码简洁易读

## 📄 许可证

本项目采用 MIT 许可证，详见 [LICENSE](LICENSE) 文件。

## 🆘 常见问题

### Q: 数据会丢失吗？
A: 数据存储在浏览器的 LocalStorage 中，清除浏览器数据会导致数据丢失。建议定期备份数据。

### Q: 支持多用户吗？
A: 支持多用户，每个用户有独立的账户和数据空间。

### Q: 可以在没有网络的情况下使用吗？
A: 完全支持离线使用，所有功能都在浏览器本地完成。

### Q: 如何重置系统？
A: 可以在控制台执行 `RESET_SYSTEM()` 重置所有数据。

### Q: 图片存储在哪里？
A: 图片以 Base64 格式存储在 LocalStorage 中，建议控制图片大小。

## 📞 技术支持

如果您在使用过程中遇到问题，可以通过以下方式获取帮助：

- 📧 邮箱：support@fashion-system.com
- 🐛 问题反馈：[GitHub Issues](https://github.com/your-repo/fashion-management-system/issues)
- 📖 文档：[在线文档](https://your-docs-site.com)

---

**服装智能搭配与管理系统** - 让搭配更智能，让时尚更简单！ ✨