const { getConnection } = require('../config/database');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const adminController = {
  // جلب قائمة الأدمن
  async getAdmins(req, res) {
    try {
      const conn = await getConnection();
      const [rows] = await conn.execute('SELECT id, name, email, role, created_at FROM admins ORDER BY created_at DESC');
      await conn.end();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // إضافة أستاذ (بواسطة الأدمن)
  async addTeacher(req, res) {
    try {
      const { name, email, bio, password } = req.body;
      
      // التحقق من البيانات
      if (!name || !name.trim()) {
        return res.status(400).json({ message: 'Name is required' });
      }
      if (name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters long' });
      }
      if (!email || !email.trim()) {
        return res.status(400).json({ message: 'Email is required' });
      }
      if (!password || !password.trim()) {
        return res.status(400).json({ message: 'Password is required' });
      }
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }
      
      // تحقق من صيغة الإيميل
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Please provide a valid email' });
      }

      const conn = await getConnection();
      const [teachers] = await conn.execute('SELECT * FROM teachers WHERE email = ?', [email]);
      
      if (teachers.length > 0) {
        await conn.end();
        return res.status(409).json({ message: 'Email already exists' });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      
      if (req.file) {
        try {
          const [result] = await conn.execute(
            'INSERT INTO teachers (name, email, bio, password, profile) VALUES (?, ?, ?, ?, ?)',
            [name, email, bio || '', hashedPassword, req.file.filename]
          );
          await conn.end();
          return res.status(201).json({ id: result.insertId, name, email, bio, profile: req.file.filename });
        } catch (err) {
          console.warn('Insert teacher with profile failed, retrying without profile:', err.message);
        }
      }
      
      const [result] = await conn.execute(
        'INSERT INTO teachers (name, email, bio, password) VALUES (?, ?, ?, ?)',
        [name, email, bio || '', hashedPassword]
      );
      await conn.end();
      
      res.status(201).json({ id: result.insertId, name, email, bio });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // إضافة أدمن (بواسطة سوبر أدمن)
  async addAdmin(req, res) {
    try {
      const { name, email, password } = req.body;
      
      // التحقق من البيانات
      if (!name || !name.trim()) {
        return res.status(400).json({ message: 'Name is required' });
      }
      if (name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters long' });
      }
      if (!email || !email.trim()) {
        return res.status(400).json({ message: 'Email is required' });
      }
      if (!password || !password.trim()) {
        return res.status(400).json({ message: 'Password is required' });
      }
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }
      
      // تحقق من صيغة الإيميل
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Please provide a valid email' });
      }

      const conn = await getConnection();
      const [existing] = await conn.execute('SELECT * FROM admins WHERE email = ?', [email]);
      
      if (existing.length > 0) {
        await conn.end();
        return res.status(409).json({ message: 'Email already exists' });
      }
      
      const hashed = await bcrypt.hash(password, 10);
      
      if (req.file) {
        try {
          const [r] = await conn.execute('INSERT INTO admins (name, email, password, role, profile) VALUES (?, ?, ?, ?, ?)', [name, email, hashed, 'admin', req.file.filename]);
          await conn.end();
          return res.status(201).json({ id: r.insertId, name, email, role: 'admin', profile: req.file.filename });
        } catch (err) {
          console.warn('Insert admin with profile failed, retrying without profile:', err.message);
        }
      }
      
      const [r2] = await conn.execute('INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashed, 'admin']);
      await conn.end();
      
      res.status(201).json({ id: r2.insertId, name, email, role: 'admin' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // إنشاء أكواد برومو
  async createPromoCodes(req, res) {
    try {
      const { course_id, count = 1, uses_left = null, expires_at = null, prefix = '' } = req.body;
      
      // التحقق من البيانات
      if (!course_id) {
        return res.status(400).json({ message: 'Course ID is required' });
      }
      if (isNaN(course_id) || parseInt(course_id) < 1) {
        return res.status(400).json({ message: 'Course ID must be a valid number' });
      }
      if (count && (isNaN(count) || parseInt(count) < 1 || parseInt(count) > 100)) {
        return res.status(400).json({ message: 'Count must be between 1 and 100' });
      }
      if (uses_left && (isNaN(uses_left) || parseInt(uses_left) < 1)) {
        return res.status(400).json({ message: 'Uses left must be a positive number' });
      }
      if (expires_at && isNaN(Date.parse(expires_at))) {
        return res.status(400).json({ message: 'Expires at must be a valid date' });
      }
      if (prefix && prefix.length > 10) {
        return res.status(400).json({ message: 'Prefix must be less than 10 characters' });
      }
      
      const n = Math.max(1, parseInt(count, 10) || 1);
      const conn = await getConnection();
      
      await conn.beginTransaction();
      try {
        const [courses] = await conn.execute('SELECT id FROM courses WHERE id = ?', [course_id]);
        if (courses.length === 0) {
          await conn.rollback();
          await conn.end();
          return res.status(404).json({ message: 'Course not found' });
        }

        const inserted = [];
        for (let i = 0; i < n; i++) {
          const code = prefix + Math.random().toString(36).substring(2, 10).toUpperCase() + Date.now().toString(36).slice(-4);
          const [result] = await conn.execute('INSERT INTO promo_codes (code, course_id, uses_left, expires_at, active, used_by) VALUES (?, ?, ?, ?, ?, ?)', [code, course_id, uses_left, expires_at || null, 1, JSON.stringify([])]);
          inserted.push({ id: result.insertId, code, uses_left, expires_at });
        }
        
        await conn.commit();
        await conn.end();
        return res.status(201).json({ created: inserted });
      } catch (e) {
        await conn.rollback().catch(() => {});
        await conn.end();
        throw e;
      }
    } catch (err) {
      console.error('Admin create promo error:', err);
      res.status(500).json({ error: err.message });
    }
  },

  // جلب أكواد البرومو
  async getPromoCodes(req, res) {
    try {
      const courseId = req.query.course_id;
      
      // التحقق من course_id في query
      if (courseId && (isNaN(courseId) || parseInt(courseId) < 1)) {
        return res.status(400).json({ message: 'Course ID must be a valid number' });
      }

      const conn = await getConnection();
      let rows;
      
      if (courseId) {
        const [r] = await conn.execute('SELECT * FROM promo_codes WHERE course_id = ? ORDER BY id DESC', [courseId]);
        rows = r;
      } else {
        const [r] = await conn.execute('SELECT * FROM promo_codes ORDER BY id DESC');
        rows = r;
      }
      
      await conn.end();
      
      const mapped = rows.map(p => {
        let used_by = [];
        if (p.used_by) {
          if (typeof p.used_by === 'string') {
            try { used_by = JSON.parse(p.used_by); } catch (e) { used_by = []; }
          } else if (Array.isArray(p.used_by)) {
            used_by = p.used_by;
          } else {
            try { used_by = JSON.parse(JSON.stringify(p.used_by)); } catch (e) { used_by = []; }
          }
        }
        return { ...p, used_by };
      });
      
      res.json(mapped);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // تحديث كود برومو
  async updatePromoCode(req, res) {
    try {
      const id = req.params.id;
      const { active, uses_left, expires_at } = req.body;
      
      // التحقق من البيانات
      if (isNaN(id) || parseInt(id) < 1) {
        return res.status(400).json({ message: 'Promo ID must be a valid number' });
      }
      if (active !== undefined && typeof active !== 'boolean') {
        return res.status(400).json({ message: 'Active must be a boolean' });
      }
      if (uses_left !== undefined && (isNaN(uses_left) || parseInt(uses_left) < 0)) {
        return res.status(400).json({ message: 'Uses left must be a non-negative number' });
      }
      if (expires_at && expires_at !== null && isNaN(Date.parse(expires_at))) {
        return res.status(400).json({ message: 'Expires at must be a valid date' });
      }

      const conn = await getConnection();
      
      const [rows] = await conn.execute('SELECT * FROM promo_codes WHERE id = ?', [id]);
      if (rows.length === 0) {
        await conn.end();
        return res.status(404).json({ message: 'Promo not found' });
      }
      
      const updates = [];
      const params = [];
      if (typeof active !== 'undefined') { updates.push('active = ?'); params.push(active ? 1 : 0); }
      if (typeof uses_left !== 'undefined') { updates.push('uses_left = ?'); params.push(uses_left); }
      if (typeof expires_at !== 'undefined') { updates.push('expires_at = ?'); params.push(expires_at || null); }
      
      if (updates.length === 0) {
        await conn.end();
        return res.status(400).json({ message: 'Nothing to update' });
      }
      
      params.push(id);
      await conn.execute(`UPDATE promo_codes SET ${updates.join(', ')} WHERE id = ?`, params);
      
      const [newRow] = await conn.execute('SELECT * FROM promo_codes WHERE id = ?', [id]);
      await conn.end();
      
      const p = newRow[0];
      if (p.used_by) {
        if (typeof p.used_by === 'string') {
          try { p.used_by = JSON.parse(p.used_by); } catch (e) { p.used_by = []; }
        } else if (Array.isArray(p.used_by)) {
          // already array
        } else {
          try { p.used_by = JSON.parse(JSON.stringify(p.used_by)); } catch (e) { p.used_by = []; }
        }
      } else {
        p.used_by = [];
      }
      
      res.json(p);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = adminController;