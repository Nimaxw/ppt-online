# GitHub Pages 部署问题排查指南

## 404 错误排查

如果您在访问 GitHub Pages 网站时遇到 404 错误，请按照以下步骤进行排查：

### 1. 确认仓库名称和URL格式

- 您的仓库地址是：`https://github.com/Nimaxw/ppt-online.git/`
- 正确的GitHub Pages访问地址应为：`https://nimaxw.github.io/ppt-online/`

> 注意：GitHub Pages的URL格式为 `https://用户名.github.io/仓库名/`，而不是仓库的Git地址。

### 2. 检查GitHub Pages是否已启用

1. 访问您的仓库设置页面：`https://github.com/Nimaxw/ppt-online/settings`
2. 在左侧菜单中，点击「Pages」
3. 在「Source」部分，确保已选择正确的分支（通常是main或master）
4. 确保「/(root)」目录被选中
5. 点击「Save」按钮
6. 等待几分钟，GitHub需要一些时间来构建和部署您的网站

### 3. 检查部署状态

1. 访问您的仓库主页：`https://github.com/Nimaxw/ppt-online`
2. 点击「Actions」选项卡
3. 查看最近的工作流运行状态
4. 如果有失败的工作流，点击查看详细错误信息

### 4. 常见问题解决方案

#### 问题1：仓库刚创建，GitHub Pages尚未激活

- **解决方案**：首次设置GitHub Pages后，可能需要等待5-10分钟才能生效。请耐心等待并稍后再试。

#### 问题2：分支名称不正确

- **解决方案**：确保您在GitHub Pages设置中选择的分支（main或master）与您实际使用的分支名称一致。

#### 问题3：文件路径问题

- **解决方案**：确保您的index.html文件位于仓库的根目录，而不是子目录中。

#### 问题4：GitHub Actions权限问题

- **解决方案**：
  1. 访问仓库设置 -> Actions -> General
  2. 确保「Workflow permissions」设置为「Read and write permissions」

### 5. 手动触发部署

如果自动部署没有启动，您可以手动触发部署：

1. 访问仓库的「Actions」选项卡
2. 在左侧找到「部署到GitHub Pages」工作流
3. 点击「Run workflow」按钮
4. 选择分支并点击「Run workflow」

### 6. 检查自定义域名设置

如果您使用了自定义域名：

1. 确保CNAME文件中只包含您的域名，没有注释或其他内容
2. 确保您的DNS提供商已正确配置CNAME记录，指向`nimaxw.github.io`

## 其他常见问题

### 资源加载失败

如果网站加载但图片或样式表无法显示：

1. 检查浏览器控制台中的错误信息
2. 确保所有资源路径使用相对路径，而不是绝对路径
3. 确保资源文件已正确推送到GitHub

### 更新不生效

如果您的更改没有反映在GitHub Pages上：

1. 确保更改已提交并推送到正确的分支
2. 检查Actions工作流是否成功运行
3. 清除浏览器缓存后重试

## 联系支持

如果您尝试了上述所有方法仍然无法解决问题，请：

1. 在GitHub仓库中创建一个Issue，详细描述您遇到的问题
2. 或者联系我们的支持团队：781010195@qq.com