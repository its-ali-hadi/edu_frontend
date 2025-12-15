const { getConnection } = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

const authController = {
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      // التحقق من البيانات
      if (!email || !email.trim()) {
        return res.status(400).json({ message: 'Email is required' });
      }
      if (!password || !password.trim()) {
        return res.status(400).json({ message: 'Password is required' });
      }
      if (password.length < 3) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }
      
      // تحقق من صيغة الإيميل
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Please provide a valid email' });
      }

      const conn = await getConnection();

      // التحقق من الأدمن أولاً
      const [admins] = await conn.execute('SELECT * FROM admins WHERE email = ?', [email]);
      if (admins.length > 0) {
        const a = admins[0];
        const validPass = await bcrypt.compare(password, a.password);
        if (!validPass) {
          await conn.end();
          return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = jwt.sign({ id: a.id, email: a.email, role: a.role || 'admin' }, JWT_SECRET, { expiresIn: '7d' });
        await conn.end();
        return res.json({ token, user: { id: a.id, name: a.name, email: a.email, role: a.role || 'admin' } });
      }

      // التحقق من الأساتذة
      const [teachers] = await conn.execute('SELECT * FROM teachers WHERE email = ?', [email]);
      if (teachers.length > 0) {
        const teacher = teachers[0];
        const validPass = await bcrypt.compare(password, teacher.password);
        if (!validPass) {
          await conn.end();
          return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = jwt.sign({ id: teacher.id, email: teacher.email, role: 'teacher' }, JWT_SECRET, { expiresIn: '7d' });
        await conn.end();
        return res.json({ token, user: { id: teacher.id, name: teacher.name, email: teacher.email, role: 'teacher' } });
      }

      // التحقق من الطلاب
      const [users] = await conn.execute('SELECT * FROM users WHERE email = ?', [email]);
      if (users.length > 0) {
        const user = users[0];
        const validPass = await bcrypt.compare(password, user.password);
        if (!validPass) {
          await conn.end();
          return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = jwt.sign({ id: user.id, email: user.email, role: 'student' }, JWT_SECRET, { expiresIn: '7d' });
        await conn.end();
        return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: 'student' } });
      }

      await conn.end();
      return res.status(401).json({ message: 'Invalid credentials' });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: err.message });
    }
  },

  async logout(req, res) {
    res.json({ message: 'Logged out' });
  }
};

module.exports = authController;