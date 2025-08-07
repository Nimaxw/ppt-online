/**
 * API服务 - 与后端API交互的客户端服务
 */

const API_BASE_URL = '/api';

// 通用请求函数
async function request(url, method = 'GET', data = null, token = null) {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers
  };

  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, options);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || '请求失败');
    }

    return result;
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
}

// 身份验证API
const AuthAPI = {
  // 用户注册
  register: async (userData) => {
    return await request('/auth/register', 'POST', userData);
  },

  // 用户登录
  login: async (credentials) => {
    return await request('/auth/login', 'POST', credentials);
  },

  // 获取当前用户信息
  getCurrentUser: async (token) => {
    return await request('/auth/me', 'GET', null, token);
  },

  // 修改密码
  changePassword: async (passwordData, token) => {
    return await request('/auth/change-password', 'PUT', passwordData, token);
  }
};

// 用户管理API
const UserAPI = {
  // 获取所有用户（管理员）
  getAllUsers: async (params, token) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/users?${queryString}`, 'GET', null, token);
  },

  // 获取单个用户
  getUser: async (userId, token) => {
    return await request(`/users/${userId}`, 'GET', null, token);
  },

  // 更新用户信息
  updateUser: async (userId, userData, token) => {
    return await request(`/users/${userId}`, 'PUT', userData, token);
  },

  // 更新用户角色（管理员）
  updateUserRole: async (userId, roleData, token) => {
    return await request(`/users/${userId}/role`, 'PUT', roleData, token);
  },

  // 删除用户（管理员）
  deleteUser: async (userId, token) => {
    return await request(`/users/${userId}`, 'DELETE', null, token);
  }
};

// 模板管理API
const TemplateAPI = {
  // 获取所有模板分类
  getAllCategories: async () => {
    return await request('/templates/categories');
  },

  // 创建模板分类（管理员）
  createCategory: async (categoryData, token) => {
    return await request('/templates/categories', 'POST', categoryData, token);
  },

  // 更新模板分类（管理员）
  updateCategory: async (categoryId, categoryData, token) => {
    return await request(`/templates/categories/${categoryId}`, 'PUT', categoryData, token);
  },

  // 删除模板分类（管理员）
  deleteCategory: async (categoryId, token) => {
    return await request(`/templates/categories/${categoryId}`, 'DELETE', null, token);
  },

  // 获取所有模板
  getAllTemplates: async (params) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/templates?${queryString}`);
  },

  // 获取精选模板
  getFeaturedTemplates: async (limit = 6) => {
    return await request(`/templates/featured?limit=${limit}`);
  },

  // 获取单个模板详情
  getTemplate: async (templateId) => {
    return await request(`/templates/${templateId}`);
  },

  // 上传模板（管理员）
  uploadTemplate: async (formData, token) => {
    const headers = {
      'Authorization': `Bearer ${token}`
    };

    try {
      const response = await fetch(`${API_BASE_URL}/templates`, {
        method: 'POST',
        headers,
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || '上传失败');
      }

      return result;
    } catch (error) {
      console.error('上传模板错误:', error);
      throw error;
    }
  },

  // 更新模板（管理员）
  updateTemplate: async (templateId, formData, token) => {
    const headers = {
      'Authorization': `Bearer ${token}`
    };

    try {
      const response = await fetch(`${API_BASE_URL}/templates/${templateId}`, {
        method: 'PUT',
        headers,
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || '更新失败');
      }

      return result;
    } catch (error) {
      console.error('更新模板错误:', error);
      throw error;
    }
  },

  // 删除模板（管理员）
  deleteTemplate: async (templateId, token) => {
    return await request(`/templates/${templateId}`, 'DELETE', null, token);
  }
};

// 教程管理API
const TutorialAPI = {
  // 获取所有教程分类
  getAllCategories: async () => {
    return await request('/tutorials/categories');
  },

  // 创建教程分类（管理员）
  createCategory: async (categoryData, token) => {
    return await request('/tutorials/categories', 'POST', categoryData, token);
  },

  // 更新教程分类（管理员）
  updateCategory: async (categoryId, categoryData, token) => {
    return await request(`/tutorials/categories/${categoryId}`, 'PUT', categoryData, token);
  },

  // 删除教程分类（管理员）
  deleteCategory: async (categoryId, token) => {
    return await request(`/tutorials/categories/${categoryId}`, 'DELETE', null, token);
  },

  // 获取所有教程
  getAllTutorials: async (params) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/tutorials?${queryString}`);
  },

  // 获取精选教程
  getFeaturedTutorials: async (limit = 4) => {
    return await request(`/tutorials/featured?limit=${limit}`);
  },

  // 获取单个教程详情
  getTutorial: async (tutorialId) => {
    return await request(`/tutorials/${tutorialId}`);
  },

  // 创建教程（管理员）
  createTutorial: async (formData, token) => {
    const headers = {
      'Authorization': `Bearer ${token}`
    };

    try {
      const response = await fetch(`${API_BASE_URL}/tutorials`, {
        method: 'POST',
        headers,
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || '创建失败');
      }

      return result;
    } catch (error) {
      console.error('创建教程错误:', error);
      throw error;
    }
  },

  // 更新教程（管理员）
  updateTutorial: async (tutorialId, formData, token) => {
    const headers = {
      'Authorization': `Bearer ${token}`
    };

    try {
      const response = await fetch(`${API_BASE_URL}/tutorials/${tutorialId}`, {
        method: 'PUT',
        headers,
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || '更新失败');
      }

      return result;
    } catch (error) {
      console.error('更新教程错误:', error);
      throw error;
    }
  },

  // 删除教程（管理员）
  deleteTutorial: async (tutorialId, token) => {
    return await request(`/tutorials/${tutorialId}`, 'DELETE', null, token);
  }
};

// 用户评价API
const TestimonialAPI = {
  // 获取所有评价
  getAllTestimonials: async (params, token) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/testimonials?${queryString}`, 'GET', null, token);
  },

  // 获取单个评价详情（管理员）
  getTestimonial: async (testimonialId, token) => {
    return await request(`/testimonials/${testimonialId}`, 'GET', null, token);
  },

  // 创建评价
  createTestimonial: async (testimonialData, token) => {
    return await request('/testimonials', 'POST', testimonialData, token);
  },

  // 获取当前用户的评价
  getUserTestimonial: async (token) => {
    return await request('/testimonials/me', 'GET', null, token);
  },

  // 更新评价
  updateTestimonial: async (testimonialId, testimonialData, token) => {
    return await request(`/testimonials/${testimonialId}`, 'PUT', testimonialData, token);
  },

  // 更新评价状态（管理员）
  updateTestimonialStatus: async (testimonialId, statusData, token) => {
    return await request(`/testimonials/${testimonialId}/status`, 'PUT', statusData, token);
  },

  // 删除评价
  deleteTestimonial: async (testimonialId, token) => {
    return await request(`/testimonials/${testimonialId}`, 'DELETE', null, token);
  }
};

// 订阅API
const SubscriptionAPI = {
  // 创建订阅
  subscribe: async (subscriptionData) => {
    return await request('/subscriptions', 'POST', subscriptionData);
  },

  // 获取所有订阅（管理员）
  getAllSubscriptions: async (params, token) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/subscriptions?${queryString}`, 'GET', null, token);
  },

  // 获取单个订阅详情（管理员）
  getSubscription: async (subscriptionId, token) => {
    return await request(`/subscriptions/${subscriptionId}`, 'GET', null, token);
  },

  // 更新订阅信息（管理员）
  updateSubscription: async (subscriptionId, subscriptionData, token) => {
    return await request(`/subscriptions/${subscriptionId}`, 'PUT', subscriptionData, token);
  },

  // 取消订阅
  unsubscribe: async (email) => {
    return await request('/subscriptions/unsubscribe', 'POST', { email });
  },

  // 删除订阅（管理员）
  deleteSubscription: async (subscriptionId, token) => {
    return await request(`/subscriptions/${subscriptionId}`, 'DELETE', null, token);
  }
};

// 统计API
const StatisticsAPI = {
  /**
   * 获取网站统计数据
   * @param {Object} params - 查询参数
   * @param {number} [params.days] - 最近几天的数据
   * @param {string} [params.start_date] - 开始日期 (YYYY-MM-DD)
   * @param {string} [params.end_date] - 结束日期 (YYYY-MM-DD)
   * @returns {Promise<Object>} 统计数据
   */
  getStatistics: async (params = {}, token) => {
    const queryString = new URLSearchParams(params).toString();
    return await request(`/statistics?${queryString}`, 'GET', null, token);
  },

  /**
   * 获取访问量趋势数据
   * @param {Object} params - 查询参数
   * @param {number} [params.days] - 最近几天的数据
   * @param {string} [params.start_date] - 开始日期 (YYYY-MM-DD)
   * @param {string} [params.end_date] - 结束日期 (YYYY-MM-DD)
   * @returns {Promise<Object>} 访问量趋势数据
   */
  getVisitsTrend: async (params = {}) => {
    return await request('/api/statistics/visits', 'GET', null, params);
  },

  /**
   * 获取用户分布数据
   * @returns {Promise<Object>} 用户分布数据
   */
  getUserDistribution: async () => {
    return await request('/api/statistics/users', 'GET');
  },

  /**
   * 获取流量来源数据
   * @param {Object} params - 查询参数
   * @param {number} [params.days] - 最近几天的数据
   * @returns {Promise<Object>} 流量来源数据
   */
  getTrafficSources: async (params = {}) => {
    return await request('/api/statistics/traffic', 'GET', null, params);
  },

  /**
   * 获取热门模板数据
   * @param {Object} params - 查询参数
   * @param {number} [params.limit] - 返回结果数量限制
   * @returns {Promise<Array>} 热门模板数据
   */
  getPopularTemplates: async (params = {}) => {
    return await request('/api/statistics/templates', 'GET', null, params);
  },

  /**
   * 获取热门教程数据
   * @param {Object} params - 查询参数
   * @param {number} [params.limit] - 返回结果数量限制
   * @returns {Promise<Array>} 热门教程数据
   */
  getPopularTutorials: async (params = {}) => {
    return await request('/api/statistics/tutorials', 'GET', null, params);
  },

  /**
   * 导出统计报表
   * @param {Object} params - 查询参数
   * @param {string} [params.format] - 导出格式 (pdf, excel, csv)
   * @param {number} [params.days] - 最近几天的数据
   * @param {string} [params.start_date] - 开始日期 (YYYY-MM-DD)
   * @param {string} [params.end_date] - 结束日期 (YYYY-MM-DD)
   * @returns {Promise<Blob>} 报表文件Blob对象
   */
  exportReport: async (params = {}) => {
    const response = await fetch(`${API_BASE_URL}/api/statistics/export?${new URLSearchParams(params)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || '导出报表失败');
    }
    
    return await response.blob();
  }
};

// 导出所有API服务
const API = {
  Auth: AuthAPI,
  User: UserAPI,
  Template: TemplateAPI,
  Tutorial: TutorialAPI,
  Testimonial: TestimonialAPI,
  Subscription: SubscriptionAPI,
  Statistics: StatisticsAPI
};

// 全局暴露API对象
window.API = API;