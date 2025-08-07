const express = require('express');
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { uploadImage, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// 获取所有教程分类
router.get('/categories', async (req, res) => {
  try {
    const [categories] = await pool.execute(
      'SELECT * FROM tutorial_categories ORDER BY name'
    );

    res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('获取教程分类错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 创建教程分类（仅管理员）
router.post('/categories', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: '分类名称不能为空'
      });
    }

    // 检查分类名称是否已存在
    const [existingCategories] = await pool.execute(
      'SELECT * FROM tutorial_categories WHERE name = ?',
      [name]
    );

    if (existingCategories.length > 0) {
      return res.status(400).json({
        success: false,
        message: '分类名称已存在'
      });
    }

    // 创建分类
    const [result] = await pool.execute(
      'INSERT INTO tutorial_categories (name, description, created_at) VALUES (?, ?, NOW())',
      [name, description || '']
    );

    res.status(201).json({
      success: true,
      message: '分类创建成功',
      category: {
        id: result.insertId,
        name,
        description: description || ''
      }
    });
  } catch (error) {
    console.error('创建教程分类错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新教程分类（仅管理员）
router.put('/categories/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const categoryId = req.params.id;
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: '分类名称不能为空'
      });
    }

    // 检查分类是否存在
    const [existingCategories] = await pool.execute(
      'SELECT * FROM tutorial_categories WHERE id = ?',
      [categoryId]
    );

    if (existingCategories.length === 0) {
      return res.status(404).json({
        success: false,
        message: '分类不存在'
      });
    }

    // 检查名称是否与其他分类重复
    const [duplicateCheck] = await pool.execute(
      'SELECT * FROM tutorial_categories WHERE name = ? AND id != ?',
      [name, categoryId]
    );

    if (duplicateCheck.length > 0) {
      return res.status(400).json({
        success: false,
        message: '分类名称已被使用'
      });
    }

    // 更新分类
    await pool.execute(
      'UPDATE tutorial_categories SET name = ?, description = ?, updated_at = NOW() WHERE id = ?',
      [name, description || '', categoryId]
    );

    res.json({
      success: true,
      message: '分类更新成功',
      category: {
        id: parseInt(categoryId),
        name,
        description: description || ''
      }
    });
  } catch (error) {
    console.error('更新教程分类错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 删除教程分类（仅管理员）
router.delete('/categories/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const categoryId = req.params.id;

    // 检查分类是否存在
    const [existingCategories] = await pool.execute(
      'SELECT * FROM tutorial_categories WHERE id = ?',
      [categoryId]
    );

    if (existingCategories.length === 0) {
      return res.status(404).json({
        success: false,
        message: '分类不存在'
      });
    }

    // 检查是否有教程使用此分类
    const [tutorialsUsingCategory] = await pool.execute(
      'SELECT COUNT(*) as count FROM tutorials WHERE category_id = ?',
      [categoryId]
    );

    if (tutorialsUsingCategory[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: '无法删除分类，有教程正在使用此分类'
      });
    }

    // 删除分类
    await pool.execute(
      'DELETE FROM tutorial_categories WHERE id = ?',
      [categoryId]
    );

    res.json({
      success: true,
      message: '分类删除成功'
    });
  } catch (error) {
    console.error('删除教程分类错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 创建教程（仅管理员）
router.post('/', verifyToken, isAdmin, uploadImage, handleUploadError, async (req, res) => {
  try {
    const { title, content, category_id } = req.body;
    
    // 验证必填字段
    if (!title || !content || !category_id) {
      // 删除已上传的文件
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      
      return res.status(400).json({
        success: false,
        message: '标题、内容和分类ID为必填项'
      });
    }

    // 检查分类是否存在
    const [categories] = await pool.execute(
      'SELECT * FROM tutorial_categories WHERE id = ?',
      [category_id]
    );

    if (categories.length === 0) {
      // 删除已上传的文件
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      
      return res.status(400).json({
        success: false,
        message: '指定的分类不存在'
      });
    }

    // 获取上传的图片路径
    let imagePath = null;
    if (req.file) {
      imagePath = path.relative(process.cwd(), req.file.path).replace(/\\/g, '/');
    }

    // 插入教程记录
    const [result] = await pool.execute(
      `INSERT INTO tutorials 
       (title, content, image_path, category_id, created_by, created_at)
          VALUES (?, ?, ?, ?, ?, NOW())`,
      [
          title,
          content,
          imagePath || '',
          category_id,
          req.user.id
        ]
    );

    res.status(201).json({
      success: true,
      message: '教程创建成功',
      tutorial: {
        id: result.insertId,
        title,
        summary: summary || '',
        image_path: imagePath || '',
        category_id: parseInt(category_id),

      }
    });
  } catch (error) {
    console.error('创建教程错误:', error);
    
    // 删除已上传的文件
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取所有教程（支持分页、筛选和排序）
router.get('/', async (req, res) => {
  try {
    // 分页参数
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 筛选参数
    const categoryId = req.query.category_id;
    const featured = req.query.featured;
    const search = req.query.search || '';

    // 排序参数
    const sortBy = req.query.sort_by || 'created_at';
    const sortOrder = req.query.sort_order === 'asc' ? 'ASC' : 'DESC';

    // 构建查询条件
    let conditions = [];
    let params = [];

    if (categoryId) {
      conditions.push('t.category_id = ?');
      params.push(categoryId);
    }

    // is_featured字段不存在，跳过精选筛选

    if (search) {
      conditions.push('(t.title LIKE ? OR t.content LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // 获取教程总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM tutorials t ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // 获取教程列表（不返回完整内容）
    const query = `SELECT t.id, t.title, t.content, t.image_path, t.category_id, 
                            t.created_at, t.updated_at, tc.name as category_name, 
                            u.username as created_by_username
                   FROM tutorials t
                   LEFT JOIN tutorial_categories tc ON t.category_id = tc.id
                   LEFT JOIN users u ON t.created_by = u.id
                   ${whereClause}
                   ORDER BY t.${sortBy} ${sortOrder}
                   LIMIT ${limit} OFFSET ${offset}`;
    const [tutorials] = await pool.execute(query, params);

    res.json({
      success: true,
      tutorials,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取教程列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取精选教程
router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 4;

    const [tutorials] = await pool.execute(
      `SELECT t.id, t.title, t.content, t.image_path, t.category_id, t.created_at, 
              tc.name as category_name
       FROM tutorials t
       LEFT JOIN tutorial_categories tc ON t.category_id = tc.id
       WHERE t.status = 'active'
       ORDER BY t.created_at DESC
       LIMIT ?`,
      [limit]
    );

    res.json({
      success: true,
      tutorials
    });
  } catch (error) {
    console.error('获取精选教程错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取单个教程详情
router.get('/:id', async (req, res) => {
  try {
    const tutorialId = req.params.id;

    const [tutorials] = await pool.execute(
      `SELECT t.*, tc.name as category_name, u.username as created_by_username
       FROM tutorials t
       LEFT JOIN tutorial_categories tc ON t.category_id = tc.id
       LEFT JOIN users u ON t.created_by = u.id
       WHERE t.id = ?`,
      [tutorialId]
    );

    if (tutorials.length === 0) {
      return res.status(404).json({
        success: false,
        message: '教程不存在'
      });
    }

    res.json({
      success: true,
      tutorial: tutorials[0]
    });
  } catch (error) {
    console.error('获取教程详情错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新教程（仅管理员）
router.put('/:id', verifyToken, isAdmin, uploadImage, handleUploadError, async (req, res) => {
  try {
    const tutorialId = req.params.id;
    const { title, content, category_id } = req.body;

    // 检查教程是否存在
    const [existingTutorials] = await pool.execute(
      'SELECT * FROM tutorials WHERE id = ?',
      [tutorialId]
    );

    if (existingTutorials.length === 0) {
      // 删除已上传的文件
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      
      return res.status(404).json({
        success: false,
        message: '教程不存在'
      });
    }

    const existingTutorial = existingTutorials[0];

    // 如果更新分类，检查分类是否存在
    if (category_id) {
      const [categories] = await pool.execute(
        'SELECT * FROM tutorial_categories WHERE id = ?',
        [category_id]
      );

      if (categories.length === 0) {
        // 删除已上传的文件
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        
        return res.status(400).json({
          success: false,
          message: '指定的分类不存在'
        });
      }
    }

    // 处理图片更新
    let imagePath = existingTutorial.image_path;
    if (req.file) {
      // 删除旧图片
      if (existingTutorial.image_path) {
        const oldImagePath = path.join(process.cwd(), existingTutorial.image_path);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      
      // 设置新图片路径
      imagePath = path.relative(process.cwd(), req.file.path).replace(/\\/g, '/');
    }

    // 构建更新字段
    const updateFields = [];
    const updateParams = [];

    if (title) {
      updateFields.push('title = ?');
      updateParams.push(title);
    }

    if (content) {
      updateFields.push('content = ?');
      updateParams.push(content);
    }

    if (summary !== undefined) {
      updateFields.push('summary = ?');
      updateParams.push(summary);
    }

    if (category_id) {
      updateFields.push('category_id = ?');
      updateParams.push(category_id);
    }

    // is_featured字段不存在，跳过更新

    if (imagePath !== existingTutorial.image_path) {
      updateFields.push('image_path = ?');
      updateParams.push(imagePath);
    }

    updateFields.push('updated_at = NOW()');

    // 更新教程
    if (updateFields.length > 0) {
      await pool.execute(
        `UPDATE tutorials SET ${updateFields.join(', ')} WHERE id = ?`,
        [...updateParams, tutorialId]
      );
    }

    // 获取更新后的教程信息
    const [updatedTutorials] = await pool.execute(
      `SELECT t.*, tc.name as category_name
       FROM tutorials t
       LEFT JOIN tutorial_categories tc ON t.category_id = tc.id
       WHERE t.id = ?`,
      [tutorialId]
    );

    res.json({
      success: true,
      message: '教程更新成功',
      tutorial: updatedTutorials[0]
    });
  } catch (error) {
    console.error('更新教程错误:', error);
    
    // 删除已上传的文件
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 删除教程（仅管理员）
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const tutorialId = req.params.id;

    // 检查教程是否存在
    const [existingTutorials] = await pool.execute(
      'SELECT * FROM tutorials WHERE id = ?',
      [tutorialId]
    );

    if (existingTutorials.length === 0) {
      return res.status(404).json({
        success: false,
        message: '教程不存在'
      });
    }

    const tutorial = existingTutorials[0];

    // 删除教程图片
    if (tutorial.image_path) {
      const imagePath = path.join(process.cwd(), tutorial.image_path);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // 删除数据库记录
    await pool.execute('DELETE FROM tutorials WHERE id = ?', [tutorialId]);

    res.json({
      success: true,
      message: '教程删除成功'
    });
  } catch (error) {
    console.error('删除教程错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;