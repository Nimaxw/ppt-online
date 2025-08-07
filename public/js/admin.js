/**
 * 管理后台通用JavaScript函数
 */

// 格式化日期时间
function formatDateTime(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString();
}

// 格式化日期
function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString();
}

// 截断文本
function truncateText(text, maxLength = 50) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// 显示加载中
function showLoading(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = '<div class="text-center p-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">加载中...</span></div><p class="mt-3">加载中...</p></div>';
  }
}

// 显示错误信息
function showError(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `<div class="alert alert-danger" role="alert">${message || '加载失败，请稍后重试'}</div>`;
  }
}

// 显示空数据提示
function showEmpty(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `<div class="text-center p-5"><i class="bi bi-inbox fs-1 text-muted"></i><p class="mt-3 text-muted">${message || '暂无数据'}</p></div>`;
  }
}

// 创建分页组件
function createPagination(currentPage, totalPages, onPageChange) {
  const pagination = document.createElement('ul');
  pagination.className = 'pagination justify-content-center';
  
  // 上一页
  const prevLi = document.createElement('li');
  prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
  const prevLink = document.createElement('a');
  prevLink.className = 'page-link';
  prevLink.href = '#';
  prevLink.textContent = '上一页';
  prevLink.addEventListener('click', (e) => {
    e.preventDefault();
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  });
  prevLi.appendChild(prevLink);
  pagination.appendChild(prevLi);
  
  // 页码
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, startPage + 4);
  
  for (let i = startPage; i <= endPage; i++) {
    const pageLi = document.createElement('li');
    pageLi.className = `page-item ${i === currentPage ? 'active' : ''}`;
    const pageLink = document.createElement('a');
    pageLink.className = 'page-link';
    pageLink.href = '#';
    pageLink.textContent = i;
    pageLink.addEventListener('click', (e) => {
      e.preventDefault();
      onPageChange(i);
    });
    pageLi.appendChild(pageLink);
    pagination.appendChild(pageLi);
  }
  
  // 下一页
  const nextLi = document.createElement('li');
  nextLi.className = `page-item ${currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}`;
  const nextLink = document.createElement('a');
  nextLink.className = 'page-link';
  nextLink.href = '#';
  nextLink.textContent = '下一页';
  nextLink.addEventListener('click', (e) => {
    e.preventDefault();
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  });
  nextLi.appendChild(nextLink);
  pagination.appendChild(nextLi);
  
  return pagination;
}

// 创建星级评分显示
function createRatingStars(rating, maxRating = 5) {
  const starsContainer = document.createElement('div');
  starsContainer.className = 'rating';
  
  for (let i = 1; i <= maxRating; i++) {
    const star = document.createElement('i');
    if (i <= rating) {
      star.className = 'bi bi-star-fill text-warning';
    } else {
      star.className = 'bi bi-star text-muted';
    }
    starsContainer.appendChild(star);
  }
  
  return starsContainer;
}

// 创建状态标签
function createStatusBadge(status, statusMap) {
  const badge = document.createElement('span');
  badge.className = `badge ${statusMap[status]?.color || 'bg-secondary'}`;
  badge.textContent = statusMap[status]?.text || status;
  return badge;
}

// 显示确认对话框
function showConfirmDialog(title, message, confirmCallback, cancelCallback) {
  const modal = document.createElement('div');
  modal.className = 'modal fade';
  modal.id = 'confirm-dialog';
  modal.tabIndex = '-1';
  modal.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">${title || '确认'}</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <p>${message || '确定要执行此操作吗？'}</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
          <button type="button" class="btn btn-primary" id="confirm-dialog-btn">确定</button>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  const modalInstance = new bootstrap.Modal(modal);
  modalInstance.show();
  
  document.getElementById('confirm-dialog-btn').addEventListener('click', () => {
    modalInstance.hide();
    if (typeof confirmCallback === 'function') {
      confirmCallback();
    }
  });
  
  modal.addEventListener('hidden.bs.modal', () => {
    document.body.removeChild(modal);
    if (typeof cancelCallback === 'function') {
      cancelCallback();
    }
  });
}

// 显示提示消息
function showToast(message, type = 'success') {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    document.body.appendChild(container);
  }
  
  const toastId = 'toast-' + Date.now();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.id = toastId;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  toast.setAttribute('aria-atomic', 'true');
  
  let bgClass = 'bg-success';
  if (type === 'error') bgClass = 'bg-danger';
  if (type === 'warning') bgClass = 'bg-warning';
  if (type === 'info') bgClass = 'bg-info';
  
  toast.innerHTML = `
    <div class="toast-header ${bgClass} text-white">
      <strong class="me-auto">${type === 'success' ? '成功' : type === 'error' ? '错误' : type === 'warning' ? '警告' : '提示'}</strong>
      <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
    </div>
    <div class="toast-body">
      ${message}
    </div>
  `;
  
  document.getElementById('toast-container').appendChild(toast);
  
  const toastInstance = new bootstrap.Toast(toast, { delay: 3000 });
  toastInstance.show();
  
  toast.addEventListener('hidden.bs.toast', () => {
    document.getElementById('toast-container').removeChild(toast);
  });
}

// 格式化文件大小
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 获取文件扩展名
function getFileExtension(filename) {
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
}

// 检查是否是图片文件
function isImageFile(filename) {
  const ext = getFileExtension(filename).toLowerCase();
  return ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(ext);
}

// 检查是否是PPT文件
function isPPTFile(filename) {
  const ext = getFileExtension(filename).toLowerCase();
  return ['ppt', 'pptx'].includes(ext);
}

// 初始化富文本编辑器
function initRichTextEditor(elementId, placeholder = '请输入内容...', height = 300) {
  if (typeof ClassicEditor !== 'undefined') {
    return ClassicEditor.create(document.getElementById(elementId), {
      placeholder: placeholder,
      toolbar: [
        'heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', '|',
        'outdent', 'indent', '|', 'imageUpload', 'blockQuote', 'insertTable', 'mediaEmbed',
        'undo', 'redo'
      ],
      heading: {
        options: [
          { model: 'paragraph', title: '段落', class: 'ck-heading_paragraph' },
          { model: 'heading1', view: 'h1', title: '标题 1', class: 'ck-heading_heading1' },
          { model: 'heading2', view: 'h2', title: '标题 2', class: 'ck-heading_heading2' },
          { model: 'heading3', view: 'h3', title: '标题 3', class: 'ck-heading_heading3' }
        ]
      },
      image: {
        toolbar: [
          'imageTextAlternative', 'imageStyle:full', 'imageStyle:side'
        ]
      },
      table: {
        contentToolbar: [
          'tableColumn', 'tableRow', 'mergeTableCells'
        ]
      },
      height: height
    }).catch(error => {
      console.error('初始化富文本编辑器失败:', error);
    });
  } else {
    console.warn('未找到ClassicEditor，富文本编辑器初始化失败');
    return null;
  }
}

// 初始化图片上传预览
function initImageUploadPreview(inputId, previewId, defaultImage = null) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  
  if (defaultImage) {
    preview.src = defaultImage;
    preview.style.display = 'block';
  } else {
    preview.style.display = 'none';
  }
  
  input.addEventListener('change', function() {
    if (this.files && this.files[0]) {
      const reader = new FileReader();
      
      reader.onload = function(e) {
        preview.src = e.target.result;
        preview.style.display = 'block';
      };
      
      reader.readAsDataURL(this.files[0]);
    } else {
      preview.style.display = 'none';
    }
  });
}

// 初始化文件上传预览
function initFileUploadPreview(inputId, previewId, defaultFileName = null) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  
  if (defaultFileName) {
    preview.textContent = defaultFileName;
    preview.style.display = 'block';
  } else {
    preview.style.display = 'none';
  }
  
  input.addEventListener('change', function() {
    if (this.files && this.files[0]) {
      preview.textContent = this.files[0].name;
      preview.style.display = 'block';
    } else {
      preview.style.display = 'none';
    }
  });
}

// 初始化管理后台
document.addEventListener('DOMContentLoaded', () => {
  // 检查是否已登录
  if (!AuthService.isLoggedIn()) {
    // 如果在管理后台页面但未登录，重定向到登录页
    if (window.location.pathname.startsWith('/admin')) {
      window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
    }
  } else if (window.location.pathname.startsWith('/admin')) {
    // 如果已登录且在管理后台，检查是否是管理员
    if (!AuthService.isAdmin()) {
      alert('您没有管理员权限');
      window.location.href = '/';
    } else {
      // 设置用户名
      const user = AuthService.getUser();
      const usernameElement = document.getElementById('admin-username');
      if (usernameElement) {
        usernameElement.textContent = user.username;
      }
      
      // 设置退出登录按钮
      const logoutBtn = document.getElementById('logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
          e.preventDefault();
          AuthService.logout();
        });
      }
    }
  }
  
  // 创建Toast容器
  if (!document.getElementById('toast-container')) {
    const toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    document.body.appendChild(toastContainer);
  }
});