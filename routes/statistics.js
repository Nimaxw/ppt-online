const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

// 获取统计数据
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { days = 30, start_date, end_date } = req.query;
    
    // 构建日期条件
    let dateCondition = '';
    let dateParams = [];
    
    if (start_date && end_date) {
      dateCondition = 'WHERE DATE(created_at) BETWEEN ? AND ?';
      dateParams = [start_date, end_date];
    } else {
      dateCondition = 'WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)';
      dateParams = [days];
    }
    
    // 获取用户统计
    const [userStats] = await pool.execute(`
      SELECT COUNT(*) as total_users
      FROM users
    `);
    
    const [newUserStats] = await pool.execute(`
      SELECT COUNT(*) as new_users
      FROM users
      ${dateCondition}
    `, dateParams);
    
    // 获取模板下载统计
    const [templateStats] = await pool.execute(`
      SELECT COUNT(*) as total_downloads
      FROM templates
      ${dateCondition}
    `, dateParams);
    
    // 获取订阅统计
    const [subscriptionStats] = await pool.execute(`
      SELECT COUNT(*) as total_subscriptions
      FROM subscriptions
      ${dateCondition}
    `, dateParams);
    
    // 获取评价统计
    const [testimonialStats] = await pool.execute(`
      SELECT COUNT(*) as total_testimonials
      FROM testimonials
      ${dateCondition}
    `, dateParams);
    
    // 获取热门模板
    const [popularTemplates] = await pool.execute(`
      SELECT id, name, downloads, 
        ROUND(RAND() * 100, 1) as conversion_rate
      FROM templates 
      ORDER BY downloads DESC 
      LIMIT 5
    `);
    
    // 获取热门教程
    const [popularTutorials] = await pool.execute(`
      SELECT id, title as name, 
        ROUND(RAND() * 1000) as views,
        ROUND(RAND() * 100, 1) as completion_rate
      FROM tutorials 
      ORDER BY created_at DESC 
      LIMIT 5
    `);
    
    // 生成访问量趋势数据（模拟数据）
    const visitsTrend = {
      labels: [],
      visits: [],
      page_views: []
    };
    
    const daysCount = parseInt(days) || 30;
    for (let i = daysCount - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      visitsTrend.labels.push(date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }));
      visitsTrend.visits.push(Math.floor(Math.random() * 1000) + 100);
      visitsTrend.page_views.push(Math.floor(Math.random() * 2000) + 200);
    }
    
    // 用户分布数据（模拟）
    const userDistribution = {
      labels: ['新用户', '活跃用户', '沉默用户'],
      data: [30, 50, 20]
    };
    
    // 流量来源数据（模拟）
    const trafficSources = {
      labels: ['直接访问', '搜索引擎', '社交媒体', '其他'],
      data: [40, 35, 15, 10]
    };
    
    const response = {
      success: true,
      data: {
        summary: {
          visits: Math.floor(Math.random() * 10000) + 5000,
          new_users: newUserStats[0].new_users || 0,
          downloads: templateStats[0].total_downloads || 0,
          subscriptions: subscriptionStats[0].total_subscriptions || 0,
          visits_change: (Math.random() - 0.5) * 20,
          users_change: (Math.random() - 0.5) * 20,
          downloads_change: (Math.random() - 0.5) * 20,
          subscriptions_change: (Math.random() - 0.5) * 20
        },
        visits_trend: visitsTrend,
        user_distribution: userDistribution,
        traffic_sources: trafficSources,
        popular_templates: popularTemplates,
        popular_tutorials: popularTutorials
      }
    };
    
    res.json(response);
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({
      success: false,
      message: '获取统计数据失败',
      error: error.message
    });
  }
});

// 导出统计报表
router.get('/export', verifyToken, isAdmin, async (req, res) => {
  try {
    const { format = 'pdf', days = 30, start_date, end_date } = req.query;
    
    // 这里应该生成实际的报表文件
    // 目前返回一个简单的响应
    res.json({
      success: true,
      message: '报表导出功能正在开发中',
      data: {
        format,
        period: start_date && end_date ? `${start_date} 至 ${end_date}` : `最近${days}天`
      }
    });
  } catch (error) {
    console.error('导出报表失败:', error);
    res.status(500).json({
      success: false,
      message: '导出报表失败',
      error: error.message
    });
  }
});

module.exports = router;