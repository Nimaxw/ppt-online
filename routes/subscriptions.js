const express = require('express');
const { pool } = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// 创建订阅（用户提交订阅信息）
router.post('/', async (req, res) => {
  try {
    const { email, name, phone } = req.body;

    // 验证输入
    if (!email) {
      return res.status(400).json({
        success: false,
        message: '邮箱不能为空'
      });
    }

    // 检查邮箱是否已订阅
    const [existingSubscriptions] = await pool.execute(
      'SELECT * FROM subscriptions WHERE email = ?',
      [email]
    );

    if (existingSubscriptions.length > 0) {
      return res.status(400).json({
        success: false,
        message: '该邮箱已订阅'
      });
    }

    // 创建订阅
    const [result] = await pool.execute(
      'INSERT INTO subscriptions (email, name, phone, created_at) VALUES (?, ?, ?, NOW())',
      [email, name || '', phone || '']
    );

    res.status(201).json({
      success: true,
      message: '订阅成功',
      subscription: {
        id: result.insertId,
        email,
        name: name || '',
        phone: phone || ''
      }
    });
  } catch (error) {
    console.error('创建订阅错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取所有订阅（仅管理员）
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    // 分页参数
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 搜索参数
    const search = req.query.search || '';
    const searchCondition = search ? 
      `WHERE email LIKE ? OR name LIKE ? OR phone LIKE ?` : '';
    const searchParams = search ? 
      [`%${search}%`, `%${search}%`, `%${search}%`] : [];

    // 获取订阅总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM subscriptions ${searchCondition}`,
      searchParams
    );
    const total = countResult[0].total;

    // 获取订阅列表
    const query = `SELECT * FROM subscriptions ${searchCondition} 
                   ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;
    const [subscriptions] = await pool.execute(query, searchParams);

    res.json({
      success: true,
      subscriptions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取订阅列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取单个订阅详情（仅管理员）
router.get('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const subscriptionId = req.params.id;

    const [subscriptions] = await pool.execute(
      'SELECT * FROM subscriptions WHERE id = ?',
      [subscriptionId]
    );

    if (subscriptions.length === 0) {
      return res.status(404).json({
        success: false,
        message: '订阅不存在'
      });
    }

    res.json({
      success: true,
      subscription: subscriptions[0]
    });
  } catch (error) {
    console.error('获取订阅详情错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新订阅信息（仅管理员）
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const subscriptionId = req.params.id;
    const { email, name, phone, status } = req.body;

    // 检查订阅是否存在
    const [existingSubscriptions] = await pool.execute(
      'SELECT * FROM subscriptions WHERE id = ?',
      [subscriptionId]
    );

    if (existingSubscriptions.length === 0) {
      return res.status(404).json({
        success: false,
        message: '订阅不存在'
      });
    }

    // 如果更新邮箱，检查邮箱是否已被其他订阅使用
    if (email && email !== existingSubscriptions[0].email) {
      const [emailCheck] = await pool.execute(
        'SELECT * FROM subscriptions WHERE email = ? AND id != ?',
        [email, subscriptionId]
      );

      if (emailCheck.length > 0) {
        return res.status(400).json({
          success: false,
          message: '该邮箱已被其他订阅使用'
        });
      }
    }

    // 构建更新字段
    const updateFields = [];
    const updateParams = [];

    if (email) {
      updateFields.push('email = ?');
      updateParams.push(email);
    }

    if (name !== undefined) {
      updateFields.push('name = ?');
      updateParams.push(name);
    }

    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateParams.push(phone);
    }

    if (status !== undefined) {
      updateFields.push('status = ?');
      updateParams.push(status);
    }

    updateFields.push('updated_at = NOW()');

    // 更新订阅
    if (updateFields.length > 0) {
      await pool.execute(
        `UPDATE subscriptions SET ${updateFields.join(', ')} WHERE id = ?`,
        [...updateParams, subscriptionId]
      );
    }

    // 获取更新后的订阅信息
    const [updatedSubscriptions] = await pool.execute(
      'SELECT * FROM subscriptions WHERE id = ?',
      [subscriptionId]
    );

    res.json({
      success: true,
      message: '订阅更新成功',
      subscription: updatedSubscriptions[0]
    });
  } catch (error) {
    console.error('更新订阅错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 取消订阅（通过邮箱）
router.post('/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: '邮箱不能为空'
      });
    }

    // 检查订阅是否存在
    const [existingSubscriptions] = await pool.execute(
      'SELECT * FROM subscriptions WHERE email = ?',
      [email]
    );

    if (existingSubscriptions.length === 0) {
      return res.status(404).json({
        success: false,
        message: '未找到该邮箱的订阅'
      });
    }

    // 更新订阅状态为已取消
    await pool.execute(
      'UPDATE subscriptions SET status = ?, updated_at = NOW() WHERE email = ?',
      ['unsubscribed', email]
    );

    res.json({
      success: true,
      message: '已成功取消订阅'
    });
  } catch (error) {
    console.error('取消订阅错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 删除订阅（仅管理员）
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const subscriptionId = req.params.id;

    // 检查订阅是否存在
    const [existingSubscriptions] = await pool.execute(
      'SELECT * FROM subscriptions WHERE id = ?',
      [subscriptionId]
    );

    if (existingSubscriptions.length === 0) {
      return res.status(404).json({
        success: false,
        message: '订阅不存在'
      });
    }

    // 删除订阅
    await pool.execute('DELETE FROM subscriptions WHERE id = ?', [subscriptionId]);

    res.json({
      success: true,
      message: '订阅删除成功'
    });
  } catch (error) {
    console.error('删除订阅错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;