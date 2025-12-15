const rateLimit = require('express-rate-limit');

// دالة مساعدة لإنشاء limiters مع logging
const createLimiter = (options) => {
  return rateLimit({
    ...options,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      const userInfo = req.user ? `User: ${req.user.id} (${req.user.role})` : 'Guest';
      console.warn(`🚫 Rate limit exceeded: ${req.ip} - ${req.method} ${req.url} - ${userInfo}`);
      res.status(429).json(options.message);
    },
    // onLimitReached: (req) => {
    //   console.warn(`⚠️ Rate limit approaching: ${req.ip} - ${req.method} ${req.url}`);
    // }
  });
};

// Rate limit عام
const generalLimiter = createLimiter({
  windowMs: 5 * 60 * 1000, // 15 دقيقة
  max: 10000, // قيمة ثابتة بدلاً من التغيير حسب البيئة
  message: { error: 'Too many requests, please try again later.' }
});

// Rate limit للتسجيل
const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5, // قيمة ثابتة بدلاً من التغيير حسب البيئة
  message: { error: 'Too many login attempts, please try again after 15 minutes.' },
  skipSuccessfulRequests: true
});

// Rate limit للطلاب فقط
const studentLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 50, // قيمة ثابتة بدلاً من التغيير حسب البيئة
  message: { error: 'Student rate limit exceeded. Please try again in 15 minutes.' },
  skip: (req) => !req.user || req.user.role !== 'student'
});

// Rate limit لإنشاء المحتوى (للأساتذة)
const contentCreationLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10, // قيمة ثابتة بدلاً من التغيير حسب البيئة
  message: { error: 'Too much content creation, please slow down.' },
  skip: (req) => !req.user || (req.user.role !== 'teacher' && req.user.role !== 'admin')
});

// Rate limit لرفع الملفات
const uploadLimiter = createLimiter({
  windowMs: 60 * 60 * 1000, // 1 ساعة
  max: 20, // قيمة ثابتة بدلاً من التغيير حسب البيئة
  message: { error: 'Too many file uploads, please try again later.' }
});

// Rate limit لأكواد البرومو
const promoCodeLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5, // قيمة ثابتة بدلاً من التغيير حسب البيئة
  message: { error: 'Too many promo code attempts. Please try again in an hour.' },
  skipSuccessfulRequests: true
});

// Rate limit للـ API العام
const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 200, // قيمة ثابتة بدلاً من التغيير حسب البيئة
  message: { error: 'API rate limit exceeded.' },
  skip: (req) => req.user && (req.user.role === 'teacher' || req.user.role === 'admin')
});

module.exports = { 
  generalLimiter, 
  loginLimiter, 
  studentLimiter,
  contentCreationLimiter,
  uploadLimiter,
  promoCodeLimiter,
  apiLimiter
};