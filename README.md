# PPT在线 - 您的PPT资源中心

## 项目概述

这是一个关于PPT的网站，提供PPT模板、教程和工具等资源。网站采用HTML、CSS和JavaScript构建，无需任何框架或后端支持，可以直接在浏览器中运行。

## 功能特点

- 响应式设计，适配各种设备屏幕
- 精美的UI界面，提供良好的用户体验
- 模板筛选功能，方便用户查找所需模板
- 平滑滚动和动画效果，增强用户体验
- 移动端友好的导航菜单

## 文件结构

```
├── index.html                # 主HTML文件
├── styles.css                # CSS样式文件
├── script.js                 # JavaScript脚本文件
├── images/                   # 图片资源目录
│   ├── logo.svg              # 网站logo
│   ├── hero-image.svg        # 首页主图
│   ├── about-us.svg          # 关于我们页面图片
│   ├── template1-6.svg       # 模板预览图
│   ├── tutorial1-4.svg       # 教程预览图
│   └── user1-3.svg           # 用户头像
├── .github/workflows/        # GitHub Actions工作流配置
│   └── deploy.yml            # GitHub Pages自动部署配置
├── CNAME                     # 自定义域名配置文件
├── GITHUB_DEPLOYMENT.md      # GitHub部署指南
├── LICENSE                   # 许可证文件
├── .gitignore                # Git忽略文件配置
└── README.md                 # 项目说明文档
```

## 使用方法

1. 直接在浏览器中打开`index.html`文件即可查看网站
2. 如需修改内容，可编辑相应的HTML、CSS或JavaScript文件
3. 如需添加新的图片资源，请放置在`images`目录下
4. 您也可以通过GitHub Pages在线访问此网站（部署方法见下文）

## 自定义修改

### 添加新模板

在`index.html`文件中找到模板区域（`id="templates"`），按照现有模板卡片的格式添加新的模板：

```html
<div class="template-card" data-category="您的分类">
    <div class="template-image">
        <img src="images/您的图片.jpg" alt="模板描述">
        <div class="template-overlay">
            <a href="#" class="btn btn-small">查看详情</a>
        </div>
    </div>
    <div class="template-info">
        <h3>模板标题</h3>
        <div class="template-meta">
            <span class="template-category">分类名称</span>
            <span class="template-downloads"><i class="fas fa-download"></i> 下载次数</span>
        </div>
    </div>
</div>
```

### 添加新教程

在`index.html`文件中找到教程区域（`id="tutorials"`），按照现有教程卡片的格式添加新的教程：

```html
<div class="tutorial-card">
    <div class="tutorial-image">
        <img src="images/您的图片.jpg" alt="教程描述">
        <span class="tutorial-level 难度等级">难度文本</span>
    </div>
    <div class="tutorial-info">
        <h3>教程标题</h3>
        <p>教程简介</p>
        <a href="#" class="tutorial-link">开始学习 <i class="fas fa-arrow-right"></i></a>
    </div>
</div>
```

## 注意事项

- 网站中的图片资源使用了SVG格式，确保良好的显示效果和加载性能
- 网站使用了Font Awesome图标库，通过CDN引入，确保网络连接以正常显示图标
- 当前版本为静态网站，不包含后端功能，如需添加后端功能（如用户注册、模板下载等），需要额外开发

## 未来计划

- 添加更多精美模板和教程资源
- 实现模板预览和下载功能
- 添加用户注册和登录系统
- 实现在线PPT编辑功能
- 添加社区讨论和分享功能
- 优化网站性能和用户体验

## 部署到GitHub Pages

本项目已配置GitHub Actions工作流，可以自动部署到GitHub Pages。详细的部署步骤请参阅[GitHub部署指南](GITHUB_DEPLOYMENT.md)。

### 使用部署脚本（推荐）

为了简化部署过程，我们提供了自动化部署脚本：

- Windows用户：运行 `deploy-to-github.ps1`（PowerShell脚本）
- Linux/macOS用户：运行 `deploy-to-github.sh`（Bash脚本）

这些脚本将引导您完成整个部署过程，包括初始化Git仓库、添加远程仓库和推送代码到GitHub。

### 手动部署步骤

如果您不想使用部署脚本，也可以按照以下步骤手动部署：

1. Fork或克隆本仓库到您的GitHub账户
2. 启用GitHub Pages（在仓库设置中）
3. 推送更改后，网站将自动部署

您可以通过以下URL访问部署后的网站：
```
https://您的用户名.github.io/仓库名/
```

### 自定义域名

如果您想使用自定义域名，请编辑`CNAME`文件，将其中的内容替换为您的域名。然后按照[GitHub部署指南](GITHUB_DEPLOYMENT.md)中的自定义域名部分进行配置。

### 故障排查

如果您在部署过程中遇到问题（如404错误），请参阅[故障排查指南](TROUBLESHOOTING.md)获取常见问题的解决方案。

## 许可证

本项目采用MIT许可证。详情请参阅LICENSE文件。