const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// 获取所有用户（仅管理员）
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    // 分页参数
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 搜索参数
    const search = req.query.search || '';
    const searchCondition = search ? 
      `WHERE username LIKE ? OR email LIKE ?` : '';
    const searchParams = search ? 
      [`%${search}%`, `%${search}%`] : [];

    // 获取用户总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM users ${searchCondition}`,
      searchParams
    );
    const total = countResult[0].total;

    // 获取用户列表（不返回密码）
    const query = `SELECT id, username, email, role, created_at, updated_at 
                   FROM users ${searchCondition} 
                   ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;
    const [users] = await pool.execute(query, searchParams);

    res.json({
      success: true,
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取单个用户信息
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const userId = req.params.id;
    
    // 检查权限（只有管理员或用户本人可以查看）
    if (req.user.role !== 'admin' && req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        message: '没有权限查看此用户信息'
      });
    }

    // 获取用户信息（不返回密码）
    const [users] = await pool.execute(
      `SELECT id, username, email, role, created_at, updated_at 
       FROM users WHERE id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      user: users[0]
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新用户信息
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const userId = req.params.id;
    const { username, email } = req.body;
    
    // 检查权限（只有管理员或用户本人可以更新）
    if (req.user.role !== 'admin' && req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        message: '没有权限更新此用户信息'
      });
    }

    // 检查用户是否存在
    const [existingUsers] = await pool.execute(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );

    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 如果更新邮箱，检查邮箱是否已被其他用户使用
    if (email && email !== existingUsers[0].email) {
      const [emailCheck] = await pool.execute(
        'SELECT * FROM users WHERE email = ? AND id != ?',
        [email, userId]
      );

      if (emailCheck.length > 0) {
        return res.status(400).json({
          success: false,
          message: '该邮箱已被其他用户使用'
        });
      }
    }

    // 更新用户信息
    await pool.execute(
      `UPDATE users SET 
       ${username ? 'username = ?,' : ''} 
       ${email ? 'email = ?,' : ''} 
       updated_at = NOW() 
       WHERE id = ?`,
      [
        ...(username ? [username] : []),
        ...(email ? [email] : []),
        userId
      ]
    );

    // 获取更新后的用户信息
    const [updatedUsers] = await pool.execute(
      `SELECT id, username, email, role, created_at, updated_at 
       FROM users WHERE id = ?`,
      [userId]
    );

    res.json({
      success: true,
      message: '用户信息更新成功',
      user: updatedUsers[0]
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新用户角色（仅管理员）
router.put('/:id/role', verifyToken, isAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const { role } = req.body;
    
    // 验证角色值
    if (!role || !['admin', 'user'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: '无效的角色值'
      });
    }

    // 检查用户是否存在
    const [existingUsers] = await pool.execute(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );

    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 防止管理员降级自己的权限
    if (parseInt(userId) === req.user.id && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: '不能降级自己的管理员权限'
      });
    }

    // 更新用户角色
    await pool.execute(
      'UPDATE users SET role = ?, updated_at = NOW() WHERE id = ?',
      [role, userId]
    );

    res.json({
      success: true,
      message: '用户角色更新成功'
    });
  } catch (error) {
    console.error('更新用户角色错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 删除用户（仅管理员）
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    
    // 检查用户是否存在
    const [existingUsers] = await pool.execute(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );

    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 防止管理员删除自己
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: '不能删除自己的账户'
      });
    }

    // 删除用户
    await pool.execute('DELETE FROM users WHERE id = ?', [userId]);

    res.json({
      success: true,
      message: '用户删除成功'
    });
  } catch (error) {
    console.error('删除用户错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;