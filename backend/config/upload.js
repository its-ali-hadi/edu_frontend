const multer = require('multer');
const fs = require('fs');
const path = require('path');

// إعداد مجلدات الرفع
const uploadsConfig = {
  videos: path.join(__dirname, '..', 'uploads', 'videos'),
  profiles: path.join(__dirname, '..', 'uploads', 'profiles'),
  courses: path.join(__dirname, '..', 'uploads', 'courses')
};

// إنشاء المجلدات إذا لم تكن موجودة
Object.values(uploadsConfig).forEach(dir => {
  fs.mkdirSync(dir, { recursive: true });
});

// إعداد multer مع حدود ديناميكية
const createMulterConfig = (fileSizeLimit = 5 * 1024 * 1024) => {
  return multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        let uploadPath = uploadsConfig.profiles;
        if (file.fieldname === 'video') {
          uploadPath = uploadsConfig.videos;
        } else if (file.fieldname === 'thumb') {
          uploadPath = uploadsConfig.courses;
        }
        cb(null, uploadPath);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
      }
    }),
    limits: {
      fileSize: fileSizeLimit // سيتم تعيينه ديناميكياً من middleware
    }
  });
};

// إنشاء instances من multer
const profileUpload = createMulterConfig(); // سيتم تعديل الحدود في middleware
const courseUpload = createMulterConfig();
const upload = createMulterConfig();
const videoUpload = createMulterConfig(1024 * 1024 * 1024); // 100MB للفيديوهات

module.exports = {
  upload,
  profileUpload,
  courseUpload,
  uploadsConfig,
  createMulterConfig, // لاستخدامها في الـ middleware
  videoUpload
};