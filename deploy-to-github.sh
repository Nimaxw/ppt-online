#!/bin/bash

# Bash脚本：部署PPT在线网站到GitHub Pages

# 设置颜色
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 显示欢迎信息
echo -e "${CYAN}=== PPT在线网站 GitHub Pages 部署脚本 ===${NC}"
echo -e "${CYAN}此脚本将帮助您初始化Git仓库并部署网站到GitHub Pages。${NC}"
echo ""

# 检查Git是否安装
if ! command -v git &> /dev/null; then
    echo -e "${RED}错误: 未检测到Git。请先安装Git: https://git-scm.com/downloads${NC}"
    exit 1
fi

GIT_VERSION=$(git --version)
echo -e "${GREEN}检测到Git: $GIT_VERSION${NC}"

# 询问GitHub用户名和仓库名
read -p "请输入您的GitHub用户名: " GITHUB_USERNAME
read -p "请输入您想要创建的仓库名称 (例如: ppt-online): " REPO_NAME

# 确认信息
echo ""
echo -e "${YELLOW}您的网站将部署到: https://$GITHUB_USERNAME.github.io/$REPO_NAME/${NC}"
echo ""
read -p "是否继续? (Y/N): " CONFIRMATION

if [[ $CONFIRMATION != "Y" && $CONFIRMATION != "y" ]]; then
    echo -e "${RED}部署已取消。${NC}"
    exit 1
fi

# 初始化Git仓库
echo ""
echo -e "${CYAN}正在初始化Git仓库...${NC}"

# 检查是否已经是Git仓库
if [ -d ".git" ]; then
    echo -e "${YELLOW}此目录已经是Git仓库。${NC}"
else
    git init
    echo -e "${GREEN}Git仓库已初始化。${NC}"
fi

# 添加所有文件
echo -e "${CYAN}正在添加文件...${NC}"
git add .
echo -e "${GREEN}文件已添加。${NC}"

# 提交更改
echo -e "${CYAN}正在提交更改...${NC}"
git commit -m "初始提交：PPT在线网站"
echo -e "${GREEN}更改已提交。${NC}"

# 添加远程仓库
echo -e "${CYAN}正在设置远程仓库...${NC}"

# 检查是否已经有origin远程仓库
if git remote | grep -q "origin"; then
    read -p "已存在名为'origin'的远程仓库。是否移除并重新添加? (Y/N): " REMOVE_ORIGIN
    if [[ $REMOVE_ORIGIN == "Y" || $REMOVE_ORIGIN == "y" ]]; then
        git remote remove origin
        git remote add origin "https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
        echo -e "${GREEN}远程仓库已更新。${NC}"
    else
        echo -e "${YELLOW}保留现有远程仓库。${NC}"
    fi
else
    git remote add origin "https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
    echo -e "${GREEN}远程仓库已添加。${NC}"
fi

# 提示用户在GitHub上创建仓库
echo ""
echo -e "${YELLOW}请在继续之前完成以下步骤:${NC}"
echo -e "${YELLOW}1. 登录您的GitHub账户${NC}"
echo -e "${YELLOW}2. 创建一个名为 '$REPO_NAME' 的新仓库${NC}"
echo -e "${YELLOW}3. 不要添加README、.gitignore或许可证文件${NC}"
echo -e "${YELLOW}4. 仓库创建完成后，按Enter键继续${NC}"

read -p ""

# 推送到GitHub
echo ""
echo -e "${CYAN}正在推送到GitHub...${NC}"

# 检测默认分支名称
DEFAULT_BRANCH=$(git branch --show-current)
if [ -z "$DEFAULT_BRANCH" ]; then
    DEFAULT_BRANCH="main"
fi

echo -e "${GREEN}检测到默认分支: $DEFAULT_BRANCH${NC}"
git push -u origin $DEFAULT_BRANCH

# 完成
echo ""
echo -e "${GREEN}部署过程已完成!${NC}"
echo -e "${CYAN}请访问GitHub仓库设置，启用GitHub Pages:${NC}"
echo -e "${CYAN}1. 打开 https://github.com/$GITHUB_USERNAME/$REPO_NAME/settings/pages${NC}"
echo -e "${CYAN}2. 在'Source'部分，选择'$DEFAULT_BRANCH'分支和'/(root)'目录${NC}"
echo -e "${CYAN}3. 点击'Save'${NC}"
echo ""
echo -e "${GREEN}几分钟后，您的网站将可通过以下URL访问:${NC}"
echo -e "${GREEN}https://$GITHUB_USERNAME.github.io/$REPO_NAME/${NC}"
echo ""
echo -e "${CYAN}感谢使用PPT在线网站!${NC}"