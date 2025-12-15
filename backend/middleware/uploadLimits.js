const multer = require('multer');
const path = require('path');
const fs = require('fs');

// الأنواع المسموحة للملفات
const ALLOWED_FILE_TYPES = {
  images: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
    maxSize: 5 * 1024 * 1024 // 5MB
  },
  videos: {
    mimeTypes: ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm'],
    extensions: ['.mp4', '.mpeg', '.mov', '.avi', '.webm'],
    maxSize: 10 * 1024 * 1024 * 1024 // 10GB
  },
  documents: {
    mimeTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    extensions: ['.pdf', '.doc', '.docx'],
    maxSize: 10 * 1024 * 1024 // 10MB
  }
};

// أسماء ودية للأنواع
const FRIENDLY_TYPE_NAMES = {
  'images': 'الصور (JPG, PNG, GIF, WebP, SVG)',
  'videos': 'الفيديوهات (MP4, MOV, AVI, WebM)',
  'documents': 'المستندات (PDF, DOC, DOCX)'
};

// فحص تطابق MIME type والامتداد
const checkMimeExtensionMatch = (mimeType, fileExt) => {
  const mimeExtensionMap = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/gif': ['.gif'],
    'image/webp': ['.webp'],
    'image/svg+xml': ['.svg'],
    'video/mp4': ['.mp4'],
    'video/mpeg': ['.mpeg'],
    'video/quicktime': ['.mov'],
    'video/x-msvideo': ['.avi'],
    'video/webm': ['.webm'],
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
  };

  const allowedExtensions = mimeExtensionMap[mimeType];
  return allowedExtensions ? allowedExtensions.includes(fileExt) : true;
};

const studentUploadLimits = (req, res, next) => {
  if (req.user && req.user.role === 'student') {
    req.uploadLimit = {
      fileSize: ALLOWED_FILE_TYPES.images.maxSize,
      files: 1,
      allowedTypes: ['images'],
      friendlyNames: FRIENDLY_TYPE_NAMES.images
    };
  } else if (req.user && (req.user.role === 'teacher' || req.user.role === 'admin')) {
    req.uploadLimit = {
      fileSize: ALLOWED_FILE_TYPES.videos.maxSize,
      files: 10,
      allowedTypes: ['images', 'videos', 'documents'],
      friendlyNames: Object.values(FRIENDLY_TYPE_NAMES).join('، ')
    };
  } else {
    req.uploadLimit = {
      fileSize: 1 * 1024 * 1024,
      files: 1,
      allowedTypes: ['images'],
      friendlyNames: FRIENDLY_TYPE_NAMES.images
    };
  }
  next();
};


// فحص حجم الملف
const checkFileSize = (req, res, next) => {
  const formatFileSize = (bytes) => {
    if (bytes >= 1024 * 1024 * 1024) return (bytes / (1024 * 1024 * 1024)).toFixed(1) + 'GB';
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + 'MB';
    return (bytes / 1024).toFixed(1) + 'KB';
  };

  if (req.file) {
    const limit = req.uploadLimit.fileSize;
    if (req.file.size > limit) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(413).json({ 
        error: `الملف كبير جداً. الحد الأقصى: ${formatFileSize(limit)}، حجم الملف: ${formatFileSize(req.file.size)}` 
      });
    }
  }
  
  if (req.files) {
    const limit = req.uploadLimit.fileSize;
    for (let fieldName in req.files) {
      for (let file of req.files[fieldName]) {
        if (file.size > limit) {
          try {
            for (let fName in req.files) {
              for (let f of req.files[fName]) {
                fs.unlinkSync(f.path);
              }
            }
          } catch (e) {}
          return res.status(413).json({ 
            error: `الملف "${file.originalname}" كبير جداً. الحد الأقصى: ${formatFileSize(limit)}` 
          });
        }
      }
    }
  }
  next();
};


// فحص نوع الملف
const checkFileType = (req, res, next) => {
  const checkSingleFile = (file) => {
    const fileExt = path.extname(file.originalname).toLowerCase();
    const mimeType = file.mimetype.toLowerCase();
    
    let allowedMimeTypes = [];
    let allowedExtensions = [];
    
    req.uploadLimit.allowedTypes.forEach(type => {
      allowedMimeTypes = [...allowedMimeTypes, ...ALLOWED_FILE_TYPES[type].mimeTypes];
      allowedExtensions = [...allowedExtensions, ...ALLOWED_FILE_TYPES[type].extensions];
    });
    
    const isMimeTypeValid = allowedMimeTypes.includes(mimeType);
    const isExtensionValid = allowedExtensions.includes(fileExt);
    const isMimeExtensionMatch = checkMimeExtensionMatch(mimeType, fileExt);
    
    if (!isMimeTypeValid || !isExtensionValid) {
      return {
        valid: false,
        error: `نوع الملف غير مسموح. الأنواع المسموحة: ${req.uploadLimit.friendlyNames}`
      };
    }
    
    if (!isMimeExtensionMatch) {
      return {
        valid: false,
        error: 'امتداد الملف لا يتطابق مع نوعه'
      };
    }
    
    return { valid: true };
  };

  if (req.file) {
    const result = checkSingleFile(req.file);
    if (!result.valid) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(400).json({ error: result.error });
    }
  }
  
  if (req.files) {
    for (let fieldName in req.files) {
      for (let file of req.files[fieldName]) {
        const result = checkSingleFile(file);
        if (!result.valid) {
          try {
            for (let fName in req.files) {
              for (let f of req.files[fName]) {
                fs.unlinkSync(f.path);
              }
            }
          } catch (e) {}
          return res.status(400).json({ error: result.error });
        }
      }
    }
  }
  
  next();
};

// فحص اسم الملف (حماية من path traversal في اسم الملف)
const checkFileName = (req, res, next) => {
  const maliciousPatterns = [
    /\.\.\//, /\.\.\\/, /\/etc\//, /\/proc\//, /\.env/, /\.htaccess/,
    /\.php/, /\.exe/, /\.bat/, /\.sh/, /\.js$/
  ];
  
  const checkSingleFileName = (filename) => {
    return maliciousPatterns.some(pattern => pattern.test(filename));
  };

  if (req.file && checkSingleFileName(req.file.originalname)) {
    try { fs.unlinkSync(req.file.path); } catch (e) {}
    return res.status(400).json({ error: 'Invalid file name' });
  }
  
  if (req.files) {
    for (let fieldName in req.files) {
      for (let file of req.files[fieldName]) {
        if (checkSingleFileName(file.originalname)) {
          // حذف جميع الملفات
          try {
            for (let fName in req.files) {
              for (let f of req.files[fName]) {
                fs.unlinkSync(f.path);
              }
            }
          } catch (e) {}
          return res.status(400).json({ error: 'Invalid file name detected' });
        }
      }
    }
  }
  
  next();
};

// فحص محتوى الملف (كشف الملفات الخطرة)
const checkFileContent = (req, res, next) => {
  // هذا فحص أساسي - يمكن إضافة مكتبات متقدمة مثل file-type
  const checkSingleFileContent = (file) => {
    // فحص الملفات التنفيذية
    const executableSignatures = [
      Buffer.from('4D5A', 'hex'), // EXE
      Buffer.from('7F454C46', 'hex'), // ELF
      Buffer.from('2321', 'hex') // Script
    ];
    
    try {
      const buffer = fs.readFileSync(file.path);
      const fileHeader = buffer.slice(0, 4);
      
      for (let signature of executableSignatures) {
        if (fileHeader.includes(signature)) {
          return { valid: false, error: 'Executable files are not allowed' };
        }
      }
      
      // فحص الملفات الفارغة
      if (buffer.length === 0) {
        return { valid: false, error: 'Empty file' };
      }
      
    } catch (error) {
      return { valid: false, error: 'Cannot read file content' };
    }
    
    return { valid: true };
  };

  if (req.file) {
    const result = checkSingleFileContent(req.file);
    if (!result.valid) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(400).json({ error: result.error });
    }
  }
  
  if (req.files) {
    for (let fieldName in req.files) {
      for (let file of req.files[fieldName]) {
        const result = checkSingleFileContent(file);
        if (!result.valid) {
          // حذف جميع الملفات
          try {
            for (let fName in req.files) {
              for (let f of req.files[fName]) {
                fs.unlinkSync(f.path);
              }
            }
          } catch (e) {}
          return res.status(400).json({ error: result.error });
        }
      }
    }
  }
  
  next();
};

// middleware خاص للفيديوهات (للأساتذة فقط)
const videoUploadLimits = (req, res, next) => {
  if (req.user && (req.user.role === 'teacher' || req.user.role === 'admin')) {
    req.uploadLimit = {
      fileSize: 10 * 1024 * 1024 * 1024, // 10GB للفيديوهات
      files: 5,
      allowedTypes: ['videos'] // الفيديوهات فقط
    };
  } else {
    return res.status(403).json({ error: 'Only teachers can upload videos' });
  }
  next();
};

// middleware للصور الشخصية
const profileImageLimits = (req, res, next) => {
  req.uploadLimit = {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    allowedTypes: ['images'],
    friendlyNames: FRIENDLY_TYPE_NAMES.images
  };
  next();
};

// middleware لصور الكورسات
const courseThumbLimits = (req, res, next) => {
  req.uploadLimit = {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    allowedTypes: ['images'],
    friendlyNames: FRIENDLY_TYPE_NAMES.images
  };
  next();
};

// تجميع كل حمايات الملفات
const fileUploadSecurity = [
  checkFileName,
  checkFileType,
  checkFileContent,
  checkFileSize
];

module.exports = { 
  studentUploadLimits, 
  checkFileSize, 
  checkFileType,
  checkFileName,
  checkFileContent,
  videoUploadLimits,
  profileImageLimits,
  courseThumbLimits,
  fileUploadSecurity,
  ALLOWED_FILE_TYPES,
  FRIENDLY_TYPE_NAMES
};