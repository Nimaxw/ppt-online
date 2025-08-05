# PowerShell脚本：部署PPT在线网站到GitHub Pages

# 显示欢迎信息
Write-Host "=== PPT在线网站 GitHub Pages 部署脚本 ===" -ForegroundColor Cyan
Write-Host "此脚本将帮助您初始化Git仓库并部署网站到GitHub Pages。" -ForegroundColor Cyan
Write-Host ""

# 检查Git是否安装
try {
    $gitVersion = git --version
    Write-Host "检测到Git: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "错误: 未检测到Git。请先安装Git: https://git-scm.com/downloads" -ForegroundColor Red
    exit
}

# 询问GitHub用户名和仓库名
$githubUsername = Read-Host "请输入您的GitHub用户名"
$repoName = Read-Host "请输入您想要创建的仓库名称 (例如: ppt-online)"

# 确认信息
Write-Host ""
Write-Host "您的网站将部署到: https://$githubUsername.github.io/$repoName/" -ForegroundColor Yellow
Write-Host ""
$confirmation = Read-Host "是否继续? (Y/N)"

if ($confirmation -ne "Y" -and $confirmation -ne "y") {
    Write-Host "部署已取消。" -ForegroundColor Red
    exit
}

# 初始化Git仓库
Write-Host ""
Write-Host "正在初始化Git仓库..." -ForegroundColor Cyan

# 检查是否已经是Git仓库
if (Test-Path ".git") {
    Write-Host "此目录已经是Git仓库。" -ForegroundColor Yellow
} else {
    git init
    Write-Host "Git仓库已初始化。" -ForegroundColor Green
}

# 添加所有文件
Write-Host "正在添加文件..." -ForegroundColor Cyan
git add .
Write-Host "文件已添加。" -ForegroundColor Green

# 提交更改
Write-Host "正在提交更改..." -ForegroundColor Cyan
git commit -m "初始提交：PPT在线网站"
Write-Host "更改已提交。" -ForegroundColor Green

# 添加远程仓库
Write-Host "正在设置远程仓库..." -ForegroundColor Cyan

# 检查是否已经有origin远程仓库
$remotes = git remote
if ($remotes -contains "origin") {
    $removeOrigin = Read-Host "已存在名为'origin'的远程仓库。是否移除并重新添加? (Y/N)"
    if ($removeOrigin -eq "Y" -or $removeOrigin -eq "y") {
        git remote remove origin
        git remote add origin "https://github.com/$githubUsername/$repoName.git"
        Write-Host "远程仓库已更新。" -ForegroundColor Green
    } else {
        Write-Host "保留现有远程仓库。" -ForegroundColor Yellow
    }
} else {
    git remote add origin "https://github.com/$githubUsername/$repoName.git"
    Write-Host "远程仓库已添加。" -ForegroundColor Green
}

# 提示用户在GitHub上创建仓库
Write-Host ""
Write-Host "请在继续之前完成以下步骤:" -ForegroundColor Yellow
Write-Host "1. 登录您的GitHub账户" -ForegroundColor Yellow
Write-Host "2. 创建一个名为 '$repoName' 的新仓库" -ForegroundColor Yellow
Write-Host "3. 不要添加README、.gitignore或许可证文件" -ForegroundColor Yellow
Write-Host "4. 仓库创建完成后，按任意键继续" -ForegroundColor Yellow

$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# 推送到GitHub
Write-Host ""
Write-Host "正在推送到GitHub..." -ForegroundColor Cyan

# 检测默认分支名称
$defaultBranch = git branch --show-current
if ([string]::IsNullOrEmpty($defaultBranch)) {
    $defaultBranch = "main"
}

Write-Host "检测到默认分支: $defaultBranch" -ForegroundColor Green
git push -u origin $defaultBranch

# 完成
Write-Host ""
Write-Host "部署过程已完成!" -ForegroundColor Green
Write-Host "请访问GitHub仓库设置，启用GitHub Pages:" -ForegroundColor Cyan
Write-Host "1. 打开 https://github.com/$githubUsername/$repoName/settings/pages" -ForegroundColor Cyan
Write-Host "2. 在'Source'部分，选择'$defaultBranch'分支和'/(root)'目录" -ForegroundColor Cyan
Write-Host "3. 点击'Save'" -ForegroundColor Cyan
Write-Host ""
Write-Host "几分钟后，您的网站将可通过以下URL访问:" -ForegroundColor Green
Write-Host "https://$githubUsername.github.io/$repoName/" -ForegroundColor Green
Write-Host ""
Write-Host "感谢使用PPT在线网站!" -ForegroundColor Cyan
