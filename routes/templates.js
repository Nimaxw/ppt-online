const express = require('express');
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { uploadTemplate, uploadImage, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// 获取所有模板分类
router.get('/categories', async (req, res) => {
  try {
    const [categories] = await pool.execute(
      'SELECT * FROM template_categories ORDER BY name'
    );

    res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('获取模板分类错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 创建模板分类（仅管理员）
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
      'SELECT * FROM template_categories WHERE name = ?',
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
      'INSERT INTO template_categories (name, description, created_at) VALUES (?, ?, NOW())',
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
    console.error('创建模板分类错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新模板分类（仅管理员）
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
      'SELECT * FROM template_categories WHERE id = ?',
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
      'SELECT * FROM template_categories WHERE name = ? AND id != ?',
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
      'UPDATE template_categories SET name = ?, description = ?, updated_at = NOW() WHERE id = ?',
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
    console.error('更新模板分类错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 删除模板分类（仅管理员）
router.delete('/categories/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const categoryId = req.params.id;

    // 检查分类是否存在
    const [existingCategories] = await pool.execute(
      'SELECT * FROM template_categories WHERE id = ?',
      [categoryId]
    );

    if (existingCategories.length === 0) {
      return res.status(404).json({
        success: false,
        message: '分类不存在'
      });
    }

    // 检查是否有模板使用此分类
    const [templatesUsingCategory] = await pool.execute(
      'SELECT COUNT(*) as count FROM templates WHERE category_id = ?',
      [categoryId]
    );

    if (templatesUsingCategory[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: '无法删除分类，有模板正在使用此分类'
      });
    }

    // 删除分类
    await pool.execute(
      'DELETE FROM template_categories WHERE id = ?',
      [categoryId]
    );

    res.json({
      success: true,
      message: '分类删除成功'
    });
  } catch (error) {
    console.error('删除模板分类错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 上传模板（仅管理员）
router.post('/', verifyToken, isAdmin, uploadTemplate, handleUploadError, uploadImage, handleUploadError, async (req, res) => {
  try {
    const { title, description, category_id, price } = req.body;
    
    // 验证必填字段
    if (!title || !category_id) {
      // 删除已上传的文件
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => fs.unlinkSync(file.path));
      }
      
      return res.status(400).json({
        success: false,
        message: '标题和分类ID为必填项'
      });
    }

    // 检查分类是否存在
    const [categories] = await pool.execute(
      'SELECT * FROM template_categories WHERE id = ?',
      [category_id]
    );

    if (categories.length === 0) {
      // 删除已上传的文件
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      if (req.files && req.files.length > 0) {
        req.files.forEach(file => fs.unlinkSync(file.path));
      }
      
      return res.status(400).json({
        success: false,
        message: '指定的分类不存在'
      });
    }

    // 获取上传的文件路径
    let templatePath = null;
    let thumbnailPath = null;

    if (req.files) {
      // 多文件上传情况
      const templateFile = req.files.find(file => file.fieldname === 'template');
      const thumbnailFile = req.files.find(file => file.fieldname === 'thumbnail');
      
      if (templateFile) {
        templatePath = path.relative(process.cwd(), templateFile.path).replace(/\\/g, '/');
      }
      
      if (thumbnailFile) {
        thumbnailPath = path.relative(process.cwd(), thumbnailFile.path).replace(/\\/g, '/');
      }
    } else {
      // 单文件上传情况
      if (req.file && req.file.fieldname === 'template') {
        templatePath = path.relative(process.cwd(), req.file.path).replace(/\\/g, '/');
      }
    }

    // 如果没有上传模板文件，返回错误
    if (!templatePath) {
      if (thumbnailPath) {
        fs.unlinkSync(path.join(process.cwd(), thumbnailPath));
      }
      
      return res.status(400).json({
        success: false,
        message: '请上传模板文件'
      });
    }

    // 插入模板记录
    const [result] = await pool.execute(
      `INSERT INTO templates 
       (title, description, file_path, thumbnail, category_id, price, status, created_by, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        title,
        description || '',
        templatePath,
        thumbnailPath || '',
        category_id,
        price || 0,
        'active',
        req.user.id
      ]
    );

    res.status(201).json({
      success: true,
      message: '模板上传成功',
      template: {
        id: result.insertId,
        title,
        description: description || '',
        file_path: templatePath,
        thumbnail: thumbnailPath || '',
        category_id: parseInt(category_id),
        price: price || 0,
        status: 'active'
      }
    });
  } catch (error) {
    console.error('上传模板错误:', error);
    
    // 删除已上传的文件
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => fs.unlinkSync(file.path));
    }
    
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取所有模板（支持分页、筛选和排序）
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
    const status = req.query.status || 'active'; // 默认只显示激活状态的模板

    // 排序参数
    const sortBy = req.query.sort_by || 'created_at';
    const sortOrder = req.query.sort_order === 'asc' ? 'ASC' : 'DESC';

    // 构建查询条件
    let conditions = [];
    let params = [];

    // 只有管理员可以查看所有状态的模板，普通用户只能查看激活状态的
    if (req.user && req.user.role === 'admin') {
      if (status !== 'all') {
        conditions.push('t.status = ?');
        params.push(status);
      }
    } else {
      conditions.push('t.status = ?');
      params.push('active');
    }

    if (categoryId) {
      conditions.push('t.category_id = ?');
      params.push(categoryId);
    }

    // is_featured字段不存在，跳过精选筛选

    if (search) {
      conditions.push('(t.title LIKE ? OR t.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // 获取模板总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM templates t ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // 获取模板列表
    const query = `SELECT t.*, tc.name as category_name, u.username as created_by_username
                   FROM templates t
                   LEFT JOIN template_categories tc ON t.category_id = tc.id
                   LEFT JOIN users u ON t.created_by = u.id
                   ${whereClause}
                   ORDER BY t.${sortBy} ${sortOrder}
                   LIMIT ${limit} OFFSET ${offset}`;
    const [templates] = await pool.execute(query, params);

    res.json({
      success: true,
      templates,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取模板列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取精选模板
router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;

    const [templates] = await pool.execute(
      `SELECT t.*, tc.name as category_name
       FROM templates t
       LEFT JOIN template_categories tc ON t.category_id = tc.id
       WHERE t.status = 'active'
       ORDER BY t.created_at DESC
       LIMIT ?`,
      [limit]
    );

    res.json({
      success: true,
      templates
    });
  } catch (error) {
    console.error('获取精选模板错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取单个模板详情
router.get('/:id', async (req, res) => {
  try {
    const templateId = req.params.id;

    const [templates] = await pool.execute(
      `SELECT t.*, tc.name as category_name, u.username as created_by_username
       FROM templates t
       LEFT JOIN template_categories tc ON t.category_id = tc.id
       LEFT JOIN users u ON t.created_by = u.id
       WHERE t.id = ?`,
      [templateId]
    );

    if (templates.length === 0) {
      return res.status(404).json({
        success: false,
        message: '模板不存在'
      });
    }

    const template = templates[0];

    // 非管理员只能查看激活状态的模板
    if (template.status !== 'active' && (!req.user || req.user.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: '模板不存在或已下架'
      });
    }

    res.json({
      success: true,
      template
    });
  } catch (error) {
    console.error('获取模板详情错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 更新模板信息（仅管理员）
router.put('/:id', verifyToken, isAdmin, uploadImage, handleUploadError, async (req, res) => {
  try {
    const templateId = req.params.id;
    const { title, description, category_id, price, status } = req.body;

    // 检查模板是否存在
    const [existingTemplates] = await pool.execute(
      'SELECT * FROM templates WHERE id = ?',
      [templateId]
    );

    if (existingTemplates.length === 0) {
      // 删除已上传的文件
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      
      return res.status(404).json({
        success: false,
        message: '模板不存在'
      });
    }

    const existingTemplate = existingTemplates[0];

    // 如果更新分类，检查分类是否存在
    if (category_id) {
      const [categories] = await pool.execute(
        'SELECT * FROM template_categories WHERE id = ?',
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

    // 处理缩略图更新
    let thumbnailPath = existingTemplate.thumbnail;
    if (req.file) {
      // 删除旧缩略图
      if (existingTemplate.thumbnail) {
        const oldThumbnailPath = path.join(process.cwd(), existingTemplate.thumbnail);
        if (fs.existsSync(oldThumbnailPath)) {
          fs.unlinkSync(oldThumbnailPath);
        }
      }
      
      // 设置新缩略图路径
      thumbnailPath = path.relative(process.cwd(), req.file.path).replace(/\\/g, '/');
    }

    // 构建更新字段
    const updateFields = [];
    const updateParams = [];

    if (title) {
      updateFields.push('title = ?');
      updateParams.push(title);
    }

    if (description !== undefined) {
      updateFields.push('description = ?');
      updateParams.push(description);
    }

    if (category_id) {
      updateFields.push('category_id = ?');
      updateParams.push(category_id);
    }

    // is_featured字段不存在，跳过更新

    if (price !== undefined) {
      updateFields.push('price = ?');
      updateParams.push(parseFloat(price));
    }

    if (status) {
      updateFields.push('status = ?');
      updateParams.push(status);
    }

    if (thumbnailPath !== existingTemplate.thumbnail) {
      updateFields.push('thumbnail = ?');
      updateParams.push(thumbnailPath);
    }

    updateFields.push('updated_at = NOW()');

    // 更新模板
    if (updateFields.length > 0) {
      await pool.execute(
        `UPDATE templates SET ${updateFields.join(', ')} WHERE id = ?`,
        [...updateParams, templateId]
      );
    }

    // 获取更新后的模板信息
    const [updatedTemplates] = await pool.execute(
      `SELECT t.*, tc.name as category_name
       FROM templates t
       LEFT JOIN template_categories tc ON t.category_id = tc.id
       WHERE t.id = ?`,
      [templateId]
    );

    res.json({
      success: true,
      message: '模板更新成功',
      template: updatedTemplates[0]
    });
  } catch (error) {
    console.error('更新模板错误:', error);
    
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

// 删除模板（仅管理员）
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const templateId = req.params.id;

    // 检查模板是否存在
    const [existingTemplates] = await pool.execute(
      'SELECT * FROM templates WHERE id = ?',
      [templateId]
    );

    if (existingTemplates.length === 0) {
      return res.status(404).json({
        success: false,
        message: '模板不存在'
      });
    }

    const template = existingTemplates[0];

    // 删除模板文件
    if (template.file_path) {
      const filePath = path.join(process.cwd(), template.file_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // 删除缩略图
    if (template.thumbnail) {
      const thumbnailPath = path.join(process.cwd(), template.thumbnail);
      if (fs.existsSync(thumbnailPath)) {
        fs.unlinkSync(thumbnailPath);
      }
    }

    // 删除数据库记录
    await pool.execute('DELETE FROM templates WHERE id = ?', [templateId]);

    res.json({
      success: true,
      message: '模板删除成功'
    });
  } catch (error) {
    console.error('删除模板错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;