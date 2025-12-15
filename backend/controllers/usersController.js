const { getConnection } = require('../config/database');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { sendWelcomeMessage } = require('../utils/welcome');

const usersController = {
  // تسجيل مستخدم جديد
  async register(req, res) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
      
      console.log('Register attempt:', { name, email, hasFile: !!req.file });
      const conn = await getConnection();
      
      const [users] = await conn.execute('SELECT * FROM users WHERE email = ?', [email]);
      if (users.length > 0) {
        await conn.end();
        return res.status(409).json({ message: 'Email already exists' });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      
      if (req.file) {
        try {
          const [result] = await conn.execute('INSERT INTO users (name, email, password, profile) VALUES (?, ?, ?, ?)', [name, email, hashedPassword, req.file.filename]);
          // Fire-and-forget welcome message
          try { sendWelcomeMessage({ name, email }); } catch (e) { /* ignore */ }
          await conn.end();
          return res.status(201).json({ id: result.insertId, name, email });
        } catch (err) {
          console.warn('Insert with profile failed, retrying without profile:', err.message);
        }
      }
      
      const [result] = await conn.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword]);
      // Fire-and-forget welcome message
      try { sendWelcomeMessage({ name, email }); } catch (e) { /* ignore */ }
      await conn.end();
      res.status(201).json({ id: result.insertId, name, email });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ error: err.message, code: err.code || null });
    }
  },

  // جلب بيانات مستخدم
  async getUserById(req, res) {
    try {
      const conn = await getConnection();
      const [rows] = await conn.execute('SELECT id, name, email, profile, created_at FROM users WHERE id = ?', [req.params.id]);
      await conn.end();
      
      if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
      
      const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
      const u = rows[0];
      u.profileUrl = u.profile ? `${host}/uploads/profiles/${u.profile}` : null;
      
      res.json(u);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // تحديث الصورة الشخصية
  async updateProfileImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // يمكنك الوصول لمعلومات الـ upload limit
    const uploadLimit = req.uploadLimit;
    console.log(`Upload limits: ${uploadLimit.fileSize} bytes, allowed: ${uploadLimit.friendlyNames}`);

    // معالجة الملف...
    const result = await processUploadedFile(req.file);
    
    res.json({
      message: 'Profile image updated successfully',
      fileInfo: {
        originalName: req.file.originalname,
        filename: req.file.filename,
        size: req.file.size,
        allowedTypes: uploadLimit.friendlyNames
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
},

  // جلب كورسات المستخدم
  async getUserCourses(req, res) {
    try {
      if (parseInt(req.params.id) !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
      
      const conn = await getConnection();
      const [userRows] = await conn.execute('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id]);
      
      if (userRows.length === 0) {
        await conn.end();
        return res.status(404).json({ message: 'User not found' });
      }
      
      const [courses] = await conn.execute(`
        SELECT c.* FROM courses c
        JOIN user_courses uc ON c.id = uc.course_id
        WHERE uc.user_id = ?
      `, [req.user.id]);
      
      await conn.end();
      res.json({ user: userRows[0], courses });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // إضافة كورس للمستخدم
  async addUserCourse(req, res) {
    try {
      if (parseInt(req.params.id) !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
      
      const { course_id } = req.body;
      if (!course_id) return res.status(400).json({ message: 'course_id is required' });
      
      const conn = await getConnection();
      const [courses] = await conn.execute('SELECT * FROM courses WHERE id = ?', [course_id]);
      
      if (courses.length === 0) {
        await conn.end();
        return res.status(404).json({ message: 'Course not found' });
      }
      
      const [exists] = await conn.execute('SELECT * FROM user_courses WHERE user_id = ? AND course_id = ?', [req.user.id, course_id]);
      
      if (exists.length > 0) {
        await conn.end();
        return res.status(409).json({ message: 'Already subscribed' });
      }
      
      await conn.execute('INSERT INTO user_courses (user_id, course_id) VALUES (?, ?)', [req.user.id, course_id]);
      await conn.end();
      
      res.status(201).json({ message: 'Course added to user' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // حذف حساب مستخدم
  async deleteUser(req, res) {
    try {
      if (parseInt(req.params.id) !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
      
      const conn = await getConnection();
      await conn.execute('DELETE FROM users WHERE id = ?', [req.user.id]);
      await conn.end();
      
      res.json({ message: 'Account deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // الاشتراك بكود برومو  
  async subscribeWithPromoCode(req, res) {
    try {
    if (parseInt(req.params.id) !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    
    const { course_id, promo_code } = req.body;
    if (!course_id) return res.status(400).json({ message: 'course_id is required' });
    if (!promo_code) return res.status(400).json({ message: 'promo_code is required' });

    const conn = await getConnection();
    const [courses] = await conn.execute('SELECT * FROM courses WHERE id = ?', [course_id]);
    
    if (courses.length === 0) {
      await conn.end();
      return res.status(404).json({ message: 'Course not found' });
    }

    const [exists] = await conn.execute('SELECT * FROM user_courses WHERE user_id = ? AND course_id = ?', [req.user.id, course_id]);
    if (exists.length > 0) {
      await conn.end();
      return res.status(409).json({ message: 'Already subscribed' });
    }

    await conn.beginTransaction();
    try {
      const [promoRows] = await conn.execute('SELECT * FROM promo_codes WHERE code = ? AND active = 1 LIMIT 1 FOR UPDATE', [promo_code]);
      if (!promoRows || promoRows.length === 0) {
        await conn.rollback();
        await conn.end();
        return res.status(400).json({ message: 'Invalid promo code (not found)' });
      }
      
      const promo = promoRows[0];

      if (promo.course_id !== null && promo.course_id !== undefined) {
        if (parseInt(promo.course_id) !== parseInt(course_id)) {
          await conn.rollback();
          await conn.end();
          return res.status(400).json({ message: 'Promo code not valid for this course' });
        }
      }

      if (promo.expires_at) {
        const expires = new Date(promo.expires_at);
        const now = new Date();
        if (expires < now) {
          await conn.rollback();
          await conn.end();
          return res.status(400).json({ message: 'Promo code has expired' });
        }
      }

      if (promo.uses_left !== null && promo.uses_left !== undefined) {
        if (parseInt(promo.uses_left) <= 0) {
          await conn.rollback();
          await conn.end();
          return res.status(400).json({ message: 'Promo code has no remaining uses' });
        }
        
        const newLeft = parseInt(promo.uses_left) - 1;
        const activeFlag = newLeft <= 0 ? 0 : promo.active;
        await conn.execute('UPDATE promo_codes SET uses_left = ?, active = ? WHERE id = ?', [newLeft, activeFlag, promo.id]);
      }

      await conn.execute('INSERT INTO user_courses (user_id, course_id) VALUES (?, ?)', [req.user.id, course_id]);

      try {
        let used = [];
        if (promo.used_by) {
          if (typeof promo.used_by === 'string') {
            try { used = JSON.parse(promo.used_by); } catch (e) { used = []; }
          } else if (Array.isArray(promo.used_by)) {
            used = promo.used_by;
          } else {
            try { used = JSON.parse(JSON.stringify(promo.used_by)); } catch (e) { used = []; }
          }
        }
        
        if (!used.includes(req.user.id)) used.push(req.user.id);
        await conn.execute('UPDATE promo_codes SET used_by = ? WHERE id = ?', [JSON.stringify(used), promo.id]);
      } catch (e) {
        console.warn('Failed to update promo used_by:', e && e.message ? e.message : e);
      }

      await conn.commit();
      await conn.end();
      return res.status(201).json({ message: 'Subscribed successfully' });
    } catch (txnErr) {
      try { await conn.rollback(); } catch (e) { /* ignore */ }
      await conn.end();
      console.error('Promo transaction error:', txnErr);
      return res.status(500).json({ error: 'Internal server error' });
    }
  } catch (err) {
    console.error('Subscribe with promo error:', err);
    res.status(500).json({ error: err.message });
  }
  }
};

module.exports = usersController;