/**
 * 认证服务 - 管理用户登录状态和令牌
 */

const AuthService = {
  // 存储令牌的键名
  TOKEN_KEY: 'ppt_auth_token',
  USER_KEY: 'ppt_user_info',

  // 保存令牌和用户信息到本地存储
  setAuth(token, user) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  },

  // 获取令牌
  getToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  },

  // 获取用户信息
  getUser() {
    const userJson = localStorage.getItem(this.USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  },

  // 清除认证信息
  clearAuth() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  },

  // 检查用户是否已登录
  isLoggedIn() {
    return !!this.getToken();
  },

  // 检查用户是否是管理员
  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  },

  // 注册新用户
  async register(username, email, password) {
    try {
      const response = await API.Auth.register({ username, email, password });
      this.setAuth(response.token, response.user);
      return response;
    } catch (error) {
      console.error('注册失败:', error);
      throw error;
    }
  },

  // 用户登录
  async login(email, password) {
    try {
      const response = await API.Auth.login({ email, password });
      this.setAuth(response.token, response.user);
      // 登录成功后立即更新导航栏状态
      this.updateNavbar();
      return response;
    } catch (error) {
      console.error('登录失败:', error);
      throw error;
    }
  },

  // 用户登出
  logout() {
    this.clearAuth();
    // 重定向到首页
    window.location.href = '/';
  },

  // 获取当前用户信息
  async getCurrentUser() {
    try {
      if (!this.isLoggedIn()) {
        return null;
      }

      const token = this.getToken();
      const response = await API.Auth.getCurrentUser(token);
      
      // 更新本地存储的用户信息
      localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
      
      return response.user;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      // 如果令牌无效，清除认证信息
      if (error.message.includes('令牌') || error.message.includes('token')) {
        this.clearAuth();
      }
      throw error;
    }
  },

  // 修改密码
  async changePassword(currentPassword, newPassword) {
    try {
      if (!this.isLoggedIn()) {
        throw new Error('用户未登录');
      }

      const token = this.getToken();
      return await API.Auth.changePassword({ currentPassword, newPassword }, token);
    } catch (error) {
      console.error('修改密码失败:', error);
      throw error;
    }
  },

  // 初始化认证服务
  init() {
    // 在页面加载时检查令牌有效性
    if (this.isLoggedIn()) {
      this.getCurrentUser().catch(() => {
        // 如果令牌无效，清除认证信息
        this.clearAuth();
      });
    }

    // 添加导航栏用户状态更新
    this.updateNavbar();
  },

  // 更新导航栏用户状态
  updateNavbar() {
    // 获取导航栏元素
    const navUserSection = document.getElementById('nav-user-section');
    const navGuest = document.getElementById('nav-guest');
    const navUser = document.getElementById('nav-user');
    const navUsername = document.getElementById('nav-username');
    const adminLinks = document.querySelectorAll('.admin-link');

    if (!navUserSection) return;

    if (this.isLoggedIn()) {
      const user = this.getUser();
      
      // 显示已登录状态，隐藏未登录状态
      if (navGuest) navGuest.classList.add('d-none');
      if (navUser) navUser.classList.remove('d-none');
      
      // 更新用户名显示
      if (navUsername && user) {
        navUsername.textContent = user.username;
      }

      // 显示/隐藏管理员链接
      adminLinks.forEach(link => {
        if (this.isAdmin()) {
          link.classList.remove('d-none');
        } else {
          link.classList.add('d-none');
        }
      });
    } else {
      // 显示未登录状态，隐藏已登录状态
      if (navGuest) navGuest.classList.remove('d-none');
      if (navUser) navUser.classList.add('d-none');
      
      // 隐藏管理员链接
      adminLinks.forEach(link => {
        link.classList.add('d-none');
      });
    }
  }
};

// 在页面加载完成后初始化认证服务
document.addEventListener('DOMContentLoaded', () => {
  AuthService.init();
});

// 全局暴露认证服务
window.AuthService = AuthService;