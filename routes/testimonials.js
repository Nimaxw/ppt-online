const express = require('express');
const { pool } = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// 获取所有用户评价（支持分页）
router.get('/', async (req, res) => {
  try {
    // 分页参数
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 筛选参数
    const status = req.query.status || 'approved'; // 默认只显示已批准的评价

    // 构建查询条件
    let conditions = [];
    let params = [];

    // 只有管理员可以查看所有状态的评价，普通用户只能查看已批准的
    if (req.user && req.user.role === 'admin') {
      if (status !== 'all') {
        conditions.push('t.status = ?');
        params.push(status);
      }
    } else {
      conditions.push('t.status = ?');
      params.push('approved');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // 获取评价总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM testimonials t ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // 获取评价列表
    const query = `SELECT t.*
                   FROM testimonials t
                   ${whereClause}
                   ORDER BY t.created_at DESC
                   LIMIT ${limit} OFFSET ${offset}`;
    const [testimonials] = await pool.execute(query, params);

    res.json({
      success: true,
      testimonials,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取用户评价列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 创建用户评价
router.post('/', verifyToken, async (req, res) => {
  try {
    const { content, rating } = req.body;
    const userId = req.user.id;

    // 验证输入
    if (!content) {
      return res.status(400).json({
        success: false,
        message: '评价内容不能为空'
      });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: '评分必须在1-5之间'
      });
    }

    // 检查用户是否已经提交过评价
    const [existingTestimonials] = await pool.execute(
      'SELECT * FROM testimonials WHERE user_name = (SELECT username FROM users WHERE id = ?)',
      [userId]
    );

    if (existingTestimonials.length > 0) {
      return res.status(400).json({
        success: false,
        message: '您已经提交过评价，请勿重复提交'
      });
    }

    // 获取用户名
    const [users] = await pool.execute(
      'SELECT username FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    const username = users[0].username;
    
    // 创建评价（默认状态为待审核）
    const [result] = await pool.execute(
      'INSERT INTO testimonials (user_name, content, rating, status, created_at) VALUES (?, ?, ?, ?, NOW())',
      [username, content, rating, 'pending']
    );

    res.status(201).json({
      success: true,
      message: '评价提交成功，等待管理员审核',
      testimonial: {
        id: result.insertId,
        user_name: username,
        content,
        rating,
        status: 'pending'
      }
    });
  } catch (error) {
    console.error('创建用户评价错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取单个评价详情（管理员）
router.get('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const testimonialId = req.params.id;

    const [testimonials] = await pool.execute(
      'SELECT * FROM testimonials WHERE id = ?',
      [testimonialId]
    );

    if (testimonials.length === 0) {
      return res.status(404).json({
        success: false,
        message: '评价不存在'
      });
    }

    const testimonial = testimonials[0];

    res.json({
      success: true,
      testimonial
    });
  } catch (error) {
    console.error('获取评价详情错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取当前用户的评价
router.get('/me', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [testimonials] = await pool.execute(
      'SELECT * FROM testimonials WHERE user_name = (SELECT username FROM users WHERE id = ?)',
      [userId]
    );

    if (testimonials.length === 0) {
      return res.json({
        success: true,
        message: '您尚未提交评价',
        testimonial: null
      });
    }

    res.json({
      success: true,
      testimonial: testimonials[0]
    });
  } catch (error) {
    console.error('获取用户评价错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新用户评价
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const testimonialId = req.params.id;
    const { content, rating } = req.body;
    const userId = req.user.id;

    // 验证输入
    if (!content) {
      return res.status(400).json({
        success: false,
        message: '评价内容不能为空'
      });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: '评分必须在1-5之间'
      });
    }

    // 检查评价是否存在
    const [existingTestimonials] = await pool.execute(
      'SELECT * FROM testimonials WHERE id = ?',
      [testimonialId]
    );

    if (existingTestimonials.length === 0) {
      return res.status(404).json({
        success: false,
        message: '评价不存在'
      });
    }

    const testimonial = existingTestimonials[0];

    // 获取当前用户名
    const [users] = await pool.execute(
      'SELECT username FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    const username = users[0].username;
    
    // 检查权限（只有评价的创建者或管理员可以更新）
    if (testimonial.user_name !== username && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '没有权限更新此评价'
      });
    }

    // 更新评价（如果不是管理员，状态重置为待审核）
    const newStatus = req.user.role === 'admin' ? testimonial.status : 'pending';
    
    await pool.execute(
      'UPDATE testimonials SET content = ?, rating = ?, status = ?, updated_at = NOW() WHERE id = ?',
      [content, rating, newStatus, testimonialId]
    );

    res.json({
      success: true,
      message: req.user.role === 'admin' ? '评价更新成功' : '评价更新成功，等待管理员审核',
      testimonial: {
        id: parseInt(testimonialId),
        user_name: testimonial.user_name,
        content,
        rating,
        status: newStatus
      }
    });
  } catch (error) {
    console.error('更新用户评价错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新评价状态（仅管理员）
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
  try {
    const testimonialId = req.params.id;
    const { status } = req.body;

    // 验证状态值
    if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: '无效的状态值'
      });
    }

    // 检查评价是否存在
    const [existingTestimonials] = await pool.execute(
      'SELECT * FROM testimonials WHERE id = ?',
      [testimonialId]
    );

    if (existingTestimonials.length === 0) {
      return res.status(404).json({
        success: false,
        message: '评价不存在'
      });
    }

    // 更新评价状态
    await pool.execute(
      'UPDATE testimonials SET status = ?, updated_at = NOW() WHERE id = ?',
      [status, testimonialId]
    );

    res.json({
      success: true,
      message: '评价状态更新成功',
      status
    });
  } catch (error) {
    console.error('更新评价状态错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 删除评价
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const testimonialId = req.params.id;
    const userId = req.user.id;

    // 检查评价是否存在
    const [existingTestimonials] = await pool.execute(
      'SELECT * FROM testimonials WHERE id = ?',
      [testimonialId]
    );

    if (existingTestimonials.length === 0) {
      return res.status(404).json({
        success: false,
        message: '评价不存在'
      });
    }

    const testimonial = existingTestimonials[0];

    // 获取当前用户名
    const [users] = await pool.execute(
      'SELECT username FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    const username = users[0].username;
    
    // 检查权限（只有评价的创建者或管理员可以删除）
    if (testimonial.user_name !== username && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '没有权限删除此评价'
      });
    }

    // 删除评价
    await pool.execute('DELETE FROM testimonials WHERE id = ?', [testimonialId]);

    res.json({
      success: true,
      message: '评价删除成功'
    });
  } catch (error) {
    console.error('删除评价错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;