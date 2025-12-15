const multer = require('multer');
const path = require('path');
const fs = require('fs');

// تأكد من وجود مجلد uploads
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// تكوين storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = 'uploads/';
    
    if (file.mimetype.startsWith('video/')) {
      folder = 'uploads/videos/';
    } else if (file.mimetype.startsWith('image/')) {
      folder = 'uploads/thumbnails/';
    }
    
    // إنشاء المجلد إذا لم يكن موجوداً
    const fullPath = path.join(__dirname, '../', folder);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    
    cb(null, folder);
  },
  filename: function (req, file, cb) {
    // اسم فريد للملف
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

// فلتر الملفات
const fileFilter = (req, file, cb) => {
  // السماح بالفيديوهات والصور فقط
  if (file.mimetype.startsWith('video/') || file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('نوع الملف غير مدعوم! يرجى رفع فيديو أو صورة فقط.'), false);
  }
};

// إنشاء multer instance
const videoUpload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB للفيديوهات
  },
  fileFilter: fileFilter
});

// تصدير videoUpload
module.exports = { videoUpload };