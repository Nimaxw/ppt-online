# GitHub Pages 部署指南

本文档提供了将PPT在线网站部署到GitHub Pages的详细步骤。

## 前提条件

1. 拥有GitHub账户
2. 安装Git（如果尚未安装）
3. 基本的命令行操作知识

## 部署步骤

### 使用自动部署脚本（推荐）

为了简化部署过程，我们提供了自动化部署脚本：

- **Windows用户**：在PowerShell中运行 `./deploy-to-github.ps1`
- **Linux/macOS用户**：在终端中运行 `bash ./deploy-to-github.sh` 或 `chmod +x ./deploy-to-github.sh && ./deploy-to-github.sh`

这些脚本将引导您完成整个部署过程，包括初始化Git仓库、添加远程仓库和推送代码到GitHub。

### 手动部署步骤

#### 1. 创建GitHub仓库

1. 登录您的GitHub账户
2. 点击右上角的"+"按钮，选择"New repository"
3. 输入仓库名称（例如：ppt-online）
4. 选择公开（Public）仓库
5. 点击"Create repository"

#### 2. 初始化本地Git仓库并推送到GitHub

```bash
# 在项目根目录下打开命令行

# 初始化Git仓库
git init

# 添加所有文件到暂存区
git add .

# 提交更改
git commit -m "初始提交：PPT在线网站"

# 添加远程仓库（替换YOUR_USERNAME为您的GitHub用户名，REPO_NAME为您创建的仓库名称）
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# 推送到GitHub
git push -u origin main
# 如果您的默认分支是master，请使用：git push -u origin master
```

#### 3. 配置GitHub Pages

1. 在GitHub上导航到您的仓库
2. 点击"Settings"选项卡
3. 在左侧菜单中，点击"Pages"
4. 在"Source"部分，选择分支（通常是main或master）
5. 选择根目录（/(root)）
6. 点击"Save"

#### 4. 访问您的网站

部署完成后，您可以通过以下URL访问您的网站：

```
https://nimaxw.github.io/ppt-online/
```

> 注意：GitHub Pages的URL格式为 `https://用户名.github.io/仓库名/`，而不是仓库的Git地址。如果您使用的是不同的GitHub账户，请将上述URL中的用户名替换为您的GitHub用户名。

## 更新网站

当您对网站进行更改后，只需执行以下命令将更改推送到GitHub：

```bash
# 添加更改的文件
git add .

# 提交更改（添加描述性的提交消息）
git commit -m "更新：描述您的更改"

# 推送到GitHub
git push
```

## 自定义域名（可选）

如果您想使用自定义域名，请按照以下步骤操作：

1. 在您的DNS提供商处添加CNAME记录，指向YOUR_USERNAME.github.io
2. 在项目根目录创建名为CNAME的文件（无扩展名），内容为您的域名
3. 推送更改到GitHub
4. 在GitHub Pages设置中，在"Custom domain"字段输入您的域名，并点击"Save"

## 故障排除

如果您在部署过程中遇到问题，请参考以下常见问题解决方案：

- **页面未显示或显示404错误**：确保您的仓库名称和URL正确，并且GitHub Pages已正确配置。
- **样式或图像未加载**：检查文件路径是否正确，确保所有资源都已推送到GitHub。
- **部署延迟**：GitHub Pages的更改可能需要几分钟才能生效，请耐心等待。

更详细的故障排查指南，请参阅[故障排查指南](TROUBLESHOOTING.md)。

## 其他资源

- [GitHub Pages 文档](https://docs.github.com/cn/pages)
- [Git 基础教程](https://git-scm.com/book/zh/v2)

如有任何问题，请随时联系我们的支持团队。