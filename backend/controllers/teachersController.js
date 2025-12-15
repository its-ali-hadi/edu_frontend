const { getConnection } = require('../config/database');

const teachersController = {
  // جلب جميع الأساتذة
  async getAllTeachers(req, res) {
    try {
      const conn = await getConnection();
      const [rows] = await conn.execute('SELECT * FROM teachers');
      await conn.end();
      const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
      const mapped = rows.map(t => ({
        ...t,
        profileUrl: t.profile ? `${host}/uploads/profiles/${t.profile}` : null
      }));
      res.json(mapped);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // جلب أستاذ واحد
  async getTeacherById(req, res) {
    try {
      const conn = await getConnection();
      const [rows] = await conn.execute('SELECT * FROM teachers WHERE id = ?', [req.params.id]);
      await conn.end();
      if (rows.length === 0) return res.status(404).json({ message: 'Teacher not found' });
      const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
      const t = rows[0];
      t.profileUrl = t.profile ? `${host}/uploads/profiles/${t.profile}` : null;
      res.json(t);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // إضافة أستاذ جديد
  async createTeacher(req, res) {
    try {
      const { name, email, bio } = req.body;
      const conn = await getConnection();
      const [result] = await conn.execute(
        'INSERT INTO teachers (name, email, bio) VALUES (?, ?, ?)',
        [name, email, bio]
      );
      await conn.end();
      res.status(201).json({ id: result.insertId, name, email, bio });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // تحديث بيانات أستاذ
  async updateTeacher(req, res) {
    try {
      const { name, email, bio } = req.body;
      const conn = await getConnection();
      const [result] = await conn.execute(
        'UPDATE teachers SET name = ?, email = ?, bio = ? WHERE id = ?',
        [name, email, bio, req.params.id]
      );
      await conn.end();
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Teacher not found' });
      res.json({ id: req.params.id, name, email, bio });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // حذف أستاذ
  async deleteTeacher(req, res) {
    try {
      const conn = await getConnection();
      const [result] = await conn.execute('DELETE FROM teachers WHERE id = ?', [req.params.id]);
      await conn.end();
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Teacher not found' });
      res.json({ message: 'Teacher deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // جلب كورسات أستاذ
  async getTeacherCourses(req, res) {
    try {
      const conn = await getConnection();
      const [rows] = await conn.execute('SELECT * FROM courses WHERE teacher_id = ?', [req.params.id]);
      await conn.end();
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async editTeacherAvatar(req, res) {
    try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: 'Profile image required' });
    
    const { getConnection } = require('../config/database');
    const fs = require('fs');
    const path = require('path');
    
    const conn = await getConnection();
    const [teachers] = await conn.execute('SELECT * FROM teachers WHERE id = ?', [req.params.id]);
    
    if (teachers.length === 0) {
      await conn.end();
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    const t = teachers[0];
    if (!(req.user.role === 'admin' || (req.user.role === 'teacher' && parseInt(req.user.id) === parseInt(req.params.id)))) {
      await conn.end();
      return res.status(403).json({ message: 'Only the teacher (or admin) can change the profile' });
    }

    try {
      if (t.profile) {
        const old = path.join(__dirname, '..', 'uploads', 'profiles', t.profile);
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }
    } catch (e) { console.warn('Remove old teacher profile failed', e.message); }
    
    await conn.execute('UPDATE teachers SET profile = ? WHERE id = ?', [file.filename, req.params.id]);
    await conn.end();
    
    const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
    res.json({ message: 'Teacher profile updated', profileUrl: `${host}/uploads/profiles/${file.filename}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  }
};

module.exports = teachersController;