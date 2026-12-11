# 第三方库文件说明

本目录需要放置以下第三方库文件，请从可信的CDN下载：

## 必需文件

### 1. Bootstrap 5.3.0
- **bootstrap.min.css** - Bootstrap CSS文件
- **bootstrap.min.js** - Bootstrap JavaScript文件

下载地址：
```html
<!-- CSS -->
https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css

<!-- JS -->
https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.min.js
```

### 2. Font Awesome 6.0.0
- **fontawesome-all.min.css** - Font Awesome图标库CSS文件 ✅ 已安装
- **webfonts/** 目录（包含所有字体文件）✅ 已安装

下载地址：
```html
<!-- CSS -->
https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css
```

**字体文件说明：**
- `fa-solid-900.woff2` 和 `fa-solid-900.ttf` - 实心图标字体
- `fa-regular-400.woff2` 和 `fa-regular-400.ttf` - 常规图标字体
- `fa-brands-400.woff2` 和 `fa-brands-400.ttf` - 品牌图标字体
- `fa-v4compatibility.woff2` 和 `fa-v4compatibility.ttf` - V4版本兼容字体

**注意：** 字体文件必须放置在项目的 `webfonts/` 目录中，CSS会自动引用这些字体文件。

### 3. CryptoJS 4.1.1
- **crypto-js.min.js** - 加密库JavaScript文件

下载地址：
```html
https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js
```

## 下载说明

### 推荐CDN源（中国可访问）：
- **BootCDN** - https://www.bootcdn.cn/
- **Staticfile CDN** - https://staticfile.net/
- **jsDelivr** - https://www.jsdelivr.com/

### 下载步骤：
1. 访问上述CDN网站
2. 搜索对应的库名称
3. 选择合适版本下载
4. 将文件重命名为上面指定的文件名
5. 放置在本目录中

### 快速下载命令（使用curl）：
```bash
# 下载Bootstrap CSS
curl -o bootstrap.min.css https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css

# 下载Bootstrap JS
curl -o bootstrap.min.js https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.min.js

# 下载Font Awesome
curl -o fontawesome-all.min.css https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css

# 下载CryptoJS
curl -o crypto-js.min.js https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js
```

## 文件验证

下载完成后，请验证文件大小是否合理：
- `bootstrap.min.css` - 约160KB
- `bootstrap.min.js` - 约50KB
- `fontawesome-all.min.css` - 约100KB
- `crypto-js.min.js` - 约100KB

## 注意事项

1. 确保下载的是压缩版本（.min.）以减小文件大小
2. 如果某个CDN无法访问，请尝试其他CDN
3. 建议定期更新到最新稳定版本
4. 所有文件都应该是UTF-8编码

## 替代方案

如果无法下载这些文件，可以考虑以下替代方案：

1. **使用在线CDN**（需要网络）：
   直接修改HTML文件中的引用路径为CDN地址

2. **简化版本**：
   移除某些功能，减少依赖

3. **自建CDN**：
   将文件托管在自己的服务器上

## 许可证

请遵守各第三方库的许可证要求：
- Bootstrap: MIT License
- Font Awesome: CC BY 4.0 License
- CryptoJS: MIT License