require('dotenv').config({ quiet: true });
const cors = require('cors');

// دالة لقراءة وإعداد الـ origins المسموحة
const getAllowedOrigins = () => {
  const defaultAllowed = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000'
  ];
  
  const envOrigins = process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim()).filter(origin => origin)
    : [];
  
  return [...new Set([...defaultAllowed, ...envOrigins])];
};

// إعدادات CORS
const corsOptions = {
  origin: function (origin, callback) {
    // السماح لـ requests بدون origin في جميع البيئات
    if (!origin) {
      return callback(null, true);
    }
    
    const allowedOrigins = getAllowedOrigins();
    
    try {
      new URL(origin); // التحقق من صيغة الـ URL
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`🚫 CORS blocked: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    } catch (error) {
      callback(new Error('Invalid origin format'), false);
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With', 
    'Accept',
    'X-API-Key'
  ],
  exposedHeaders: ['X-Total-Count', 'X-RateLimit-Limit'],
  credentials: true,
  maxAge: 86400, // cache for 24 hours
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// إنشاء middleware
const corsMiddleware = cors(corsOptions);

// إضافة معلومات للإ debugging
corsMiddleware.getConfig = () => ({
  allowedOrigins: getAllowedOrigins(),
  methods: corsOptions.methods,
  allowedHeaders: corsOptions.allowedHeaders
});

// logging دائماً مفعل
console.log('🌐 CORS Configuration:', corsMiddleware.getConfig());

module.exports = corsMiddleware;