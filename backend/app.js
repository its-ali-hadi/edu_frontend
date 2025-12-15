require('dotenv').config({ quiet: true });
const express = require('express');
const path = require('path');
const compression = require('compression');
const morgan = require('morgan');

// استيراد Middleware
const corsMiddleware = require('./middleware/cors');
const databaseModel = require('./models/database');
const { comprehensiveSecurity } = require('./middleware/security');
const { generalLimiter, loginLimiter } = require('./middleware/rateLimit');
// استيراد Controllers (مهم!)
const usersController = require('./controllers/usersController'); // أضف هذا

// استيراد Routes
const teachersRoutes = require('./routes/teachers');
const coursesRoutes = require('./routes/courses');
const videosRoutes = require('./routes/videos');
const usersRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const commentsRoutes = require('./routes/comments');
const { sendWelcomeMessage } = require('./utils/welcome');

const app = express();
const PORT = process.env.PORT || 3000;

// ========== MIDDLEWARE ORDER (مهم!) ==========

app.use('/uploads', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
});

// 1. الحمايات الشاملة
// app.use(comprehensiveSecurity);

// 2. CORS (يجب يكون بعد Security)
// app.use(corsMiddleware);
const cors = require("cors");
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,

}))





// 3. Compression (للإنتاج)
if (process.env.NODE_ENV === 'production') {
  app.use(compression());
}

// 4. Logging (للتطوير)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 5. Body Parsing (يجب يكون بعد Security)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 6. Rate Limiting
// app.use('/api/', generalLimiter);
app.use('/api/auth/login', loginLimiter);

// 7. Routes
app.use('/api/teachers', teachersRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/videos', videosRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', commentsRoutes);

// 8. Static Files (يجب يكون بعد الـ Routes)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// 9. Routes إضافية
app.get('/api/stats', async (req, res) => {
  try {
    const { getConnection } = require('./config/database');
    const conn = await getConnection();
    const [[coursesCount]] = await conn.query('SELECT COUNT(*) AS count FROM courses');
    const [[teachersCount]] = await conn.query('SELECT COUNT(*) AS count FROM teachers');
    const [[usersCount]] = await conn.query('SELECT COUNT(*) AS count FROM users');
    const [[videosCount]] = await conn.query('SELECT COUNT(*) AS count FROM videos');
    await conn.end();
    res.json({ 
      courses: coursesCount.count || 0, 
      teachers: teachersCount.count || 0, 
      users: usersCount.count || 0, 
      videos: videosCount.count || 0 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Route: إرسال رسالة ترحيبية تجريبية إلى بريد محدد
app.get('/api/test-email', async (req, res) => {
  try {
    const target = 'alihadih20072007@gmail.com';
    const result = await sendWelcomeMessage({ name: 'اختبار', email: target });
    return res.json({ ok: true, to: target, result });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err && err.message ? err.message : String(err) });
  }
});

// 10. Route لصور الملفات الشخصية
app.get('/api/users/:id/photo', async (req, res) => {
  try {
    const id = req.params.id;
    const { getConnection } = require('./config/database');
    const fs = require('fs');
    const conn = await getConnection();
    
    let filename = null;
    const [urows] = await conn.execute('SELECT profile FROM users WHERE id = ?', [id]);
    if (urows && urows.length) filename = urows[0].profile;
    
    if (!filename) {
      const [trows] = await conn.execute('SELECT profile FROM teachers WHERE id = ?', [id]);
      if (trows && trows.length) filename = trows[0].profile;
    }
    
    if (!filename) {
      const [arows] = await conn.execute('SELECT profile FROM admins WHERE id = ?', [id]);
      if (arows && arows.length) filename = arows[0].profile;
    }
    
    await conn.end();
    
    const defaultImg = path.join(__dirname, 'uploads', 'profiles', 'pic-1.jpg');

    if (!filename) {
      if (fs.existsSync(defaultImg)) return res.sendFile(defaultImg);
      return res.status(404).json({ message: 'Profile image not found' });
    }

    const p = path.join(__dirname, 'uploads', 'profiles', filename);
    if (!fs.existsSync(p)) {
      if (fs.existsSync(defaultImg)) return res.sendFile(defaultImg);
      return res.status(404).json({ message: 'Profile file not found' });
    }
    
    return res.sendFile(p);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 11. Route الأساسي
app.get('/', (req, res) => {
  res.send('Educational Video API with Teachers is running');
});

// 12. Error Handling (يجب يكون آخر middleware)
app.use((err, req, res, next) => {
  console.error('🔥 Error:', err.message);
  
  // CORS errors
  if (err.message.includes('CORS')) {
    return res.status(403).json({ error: 'CORS error: Not allowed' });
  }
  
  // Default error
  res.status(500).json({ 
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error' 
  });
});

// 13. 404 Handler (يجب يكون آخر شيء)
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
});

// اختبار الاتصال بقاعدة البيانات
databaseModel.testConnection().then(success => {
  if (success) {
    console.log('✅ Database connection successful');
  } else {
    console.log('❌ Database connection failed - check MySQL server and .env configuration');
  }
});

// تشغيل السيرفر
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Access the API at http://localhost:${PORT}/`);
  console.log(`🎯 CORS Allowed Origins: ${process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').join(', ') : 'Not Set'}`);
});