const helmet = require('helmet');
const hpp = require('hpp');
const path = require('path');
const fs = require('fs');

const securityMiddleware = [
  helmet({
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "blob:", "http://localhost:3000", "http://127.0.0.1:3000"],
        fontSrc: ["'self'"],
        connectSrc: ["'self'", "http://localhost:3000", "http://127.0.0.1:3000"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"]
      }
    },
    hsts: process.env.NODE_ENV === 'production' ? {
      maxAge: 31536000, // 1 سنة
      includeSubDomains: true,
      preload: true
    } : false,
  }), 
  hpp()
];

// بديل express-mongo-sanitize يدوي
const noSqlInjectionProtection = (req, res, next) => {
  const mongoPatterns = [
    /\$where/, /\$ne/, /\$nin/, /\$eq/, /\$or/, /\$and/,
    /\$exists/, /\$type/, /\$mod/, /\$regex/, /\$text/, /\$expr/,
    /\$geoWithin/, /\$geoIntersects/, /\$near/, /\$nearSphere/,
    /\$all/, /\$elemMatch/, /\$size/, /\$bitsAllClear/, /\$bitsAllSet/,
    /\$bitsAnyClear/, /\$bitsAnySet/
  ];

  let hasMaliciousContent = false;

  const checkObject = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === 'string') {
        for (let pattern of mongoPatterns) {
          if (pattern.test(obj[key])) {
            hasMaliciousContent = true;
            return;
          }
        }
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        checkObject(obj[key]);
      }
    }
  };

  if (req.body) checkObject(req.body);
  if (req.query) checkObject(req.query);
  
  if (hasMaliciousContent) {
    return res.status(400).json({ error: 'Invalid input detected' });
  }
  
  next();
};

// IDOR Protection
const idorProtection = (req, res, next) => {
  const userIdFromToken = req.user?.id;
  const userIdFromParams = req.params.id || req.params.userId;
  
  if (userIdFromParams && userIdFromToken && userIdFromParams !== userIdFromToken.toString()) {
    console.warn(`🚫 IDOR attempt: User ${userIdFromToken} tried to access ${userIdFromParams}`);
    return res.status(403).json({ error: 'Access denied' });
  }
  
  next();
};


// Request Size Limiter
const requestSizeLimiter = (req, res, next) => {
  const contentLength = parseInt(req.get('Content-Length') || '0');
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (contentLength > maxSize) {
    return res.status(413).json({ error: 'Request too large' });
  }

  next();
};


// CSRF Protection
const csrfProtection = (req, res, next) => {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get('Origin');
  const host = req.get('Host');
  
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return res.status(403).json({ error: 'CSRF protection: Invalid origin' });
      }
    } catch (error) {
      return res.status(403).json({ error: 'CSRF protection: Invalid origin format' });
    }
  }
  
  next();
};



// حماية SQL Injection
const sqlInjectionProtection = (req, res, next) => {
  const sqlKeywords = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|EXEC|ALTER|CREATE|TRUNCATE)\b)/i;
  
  function checkObject(obj) {
    for (let key in obj) {
      if (typeof obj[key] === 'string' && sqlKeywords.test(obj[key])) {
        return res.status(400).json({ error: 'Invalid input detected' });
      }
      if (typeof obj[key] === 'object') {
        checkObject(obj[key]);
      }
    }
  }
  
  checkObject(req.body);
  checkObject(req.query);
  checkObject(req.params);
  next();
};

// حماية XSS
const xssProtection = (req, res, next) => {
  if (req.body) {
    const cleanObject = (obj) => {
      for (let key in obj) {
        if (typeof obj[key] === 'string') {
          obj[key] = obj[key]
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/'/g, '&#x27;')
            .replace(/"/g, '&quot;')
            .replace(/\//g, '&#x2F;')
            .replace(/\\/g, '&#x5C;')
            .replace(/`/g, '&#96;');
        } else if (typeof obj[key] === 'object') {
          cleanObject(obj[key]);
        }
      }
    };
    cleanObject(req.body);
  }
  next();
};

// حماية Directory Traversal
const pathTraversalProtection = (req, res, next) => {
  const maliciousPatterns = [
    /\.\.\//, /\.\.\\/, /\/\.\.\//, /\\\.\.\\/,
    /\/etc\/passwd/, /\/etc\/shadow/, /\/proc\/self/,
    /\.env/, /\.git/, /\.htaccess/, /web\.config/
  ];
  
  const checkString = (input) => {
    if (typeof input !== 'string') return false;
    return maliciousPatterns.some(pattern => pattern.test(input));
  };
  
  // فحص URL
  if (checkString(req.url)) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  
  // فحص query parameters
  for (let key in req.query) {
    if (checkString(req.query[key])) {
      return res.status(400).json({ error: 'Invalid input detected' });
    }
  }
  
  // فحص body parameters
  if (req.body) {
    const checkObject = (obj) => {
      for (let key in obj) {
        if (typeof obj[key] === 'string' && checkString(obj[key])) {
          return true;
        }
        if (typeof obj[key] === 'object') {
          if (checkObject(obj[key])) return true;
        }
      }
      return false;
    };
    
    if (checkObject(req.body)) {
      return res.status(400).json({ error: 'Invalid input detected' });
    }
  }
  
  next();
};

// حماية من Brute Force Attacks
const failedAttempts = new Map();

const bruteForceProtection = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 دقيقة
  
  if (!failedAttempts.has(ip)) {
    failedAttempts.set(ip, { count: 0, lastAttempt: now });
  }
  
  const attemptData = failedAttempts.get(ip);
  
  // Reset إذا انتهت الفترة
  if (now - attemptData.lastAttempt > windowMs) {
    attemptData.count = 0;
  }
  
  attemptData.count++;
  attemptData.lastAttempt = now;
  
  // إذا تعدى 10 محاولات فاشلة خلال 15 دقيقة
  if (attemptData.count > 10) {
    return res.status(429).json({ 
      error: 'Too many failed attempts. Please try again later.' 
    });
  }
  
  // تنظيف الذاكرة القديمة
  if (failedAttempts.size > 1000) {
    for (let [key, value] of failedAttempts) {
      if (now - value.lastAttempt > windowMs) {
        failedAttempts.delete(key);
      }
    }
  }
  
  next();
};

// حماية من Data Bomb/JSON Bomb
const jsonBombProtection = (req, res, next) => {
  if (req.body && JSON.stringify(req.body).length > 1024 * 1024) { // 1MB
    return res.status(413).json({ error: 'Payload too large' });
  }
  next();
};

// حماية من Clickjacking
const clickjackingProtection = (req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
  next();
};

// Security Headers إضافية
const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Download-Options', 'noopen');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), location=()');
  next();
};

// حماية من Regex DoS
const regexDosProtection = (req, res, next) => {
  function checkLength(obj) {
    for (let key in obj) {
      if (typeof obj[key] === 'string' && obj[key].length > 1000) {
        return res.status(400).json({ error: 'Input too long' });
      }
      if (typeof obj[key] === 'object') {
        checkLength(obj[key]);
      }
    }
  }
  
  checkLength(req.body);
  checkLength(req.query);
  next();
};

// حماية من File Upload Attacks (فحص أساسي)
const fileUploadProtection = (req, res, next) => {
  if (req.file) {
    const allowedMimeTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'video/mp4', 'video/mpeg', 'video/quicktime', "video/mov"
    ];
    
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp4', '.mov'];
    
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    
    if (!allowedMimeTypes.includes(req.file.mimetype) || 
        !allowedExtensions.includes(fileExt)) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(400).json({ error: 'File type not allowed' });
    }
    
    const maliciousPatterns = [/\.\.\//, /\.\.\\/, /\.php/, /\.exe/, /\.bat/, /\.sh/];
    if (maliciousPatterns.some(pattern => pattern.test(req.file.originalname))) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(400).json({ error: 'Invalid file name' });
    }
  }
  next();
};

// تجميع كل الحمايات الإضافية
const additionalSecurity = [
  noSqlInjectionProtection,
  pathTraversalProtection,
  jsonBombProtection,
  clickjackingProtection,
  securityHeaders,
  regexDosProtection,
  fileUploadProtection,
  csrfProtection,
  requestSizeLimiter
];

// حماية خاصة بـ API routes
const apiSecurity = [
  bruteForceProtection,
  sqlInjectionProtection,
  xssProtection,
  idorProtection
];

// حماية شاملة لكل التطبيق
const comprehensiveSecurity = [
  ...securityMiddleware,
  ...additionalSecurity,
  ...apiSecurity
];

module.exports = {
  securityMiddleware,
  additionalSecurity,
  apiSecurity,
  comprehensiveSecurity,
  noSqlInjectionProtection, // تصدير البديل
  sqlInjectionProtection,
  xssProtection,
  pathTraversalProtection,
  bruteForceProtection,
  jsonBombProtection,
  clickjackingProtection,
  securityHeaders,
  regexDosProtection,
  fileUploadProtection,
  csrfProtection,
  idorProtection,
  requestSizeLimiter
};