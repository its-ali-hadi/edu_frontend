const { getConnection } = require('../config/database');
const fs = require('fs');
const path = require('path');

const videosController = {
  // جلب فيديو واحد
  async getVideoById(req, res) {
    try {
      const conn = await getConnection();
      const [rows] = await conn.execute(`
        SELECT v.*, t.name AS teacher_name, t.email AS teacher_email, t.profile AS teacher_profile
        FROM videos v
        LEFT JOIN courses c ON v.course_id = c.id
        LEFT JOIN teachers t ON c.teacher_id = t.id
        WHERE v.id = ?
      `, [req.params.id]);
      
      await conn.end();
      if (rows.length === 0) return res.status(404).json({ message: 'Video not found' });
      
      const v = rows[0];
      const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
      const videoUrl = `${host}/uploads/videos/${v.filename}`;
      const result = { ...v, videoUrl };
      
      if (v.thumbnail) result.thumbnailUrl = `${host}/uploads/videos/${v.thumbnail}`;
      if (v.teacher_profile) result.teacher_profileUrl = `${host}/uploads/profiles/${v.teacher_profile}`;
      
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // التحقق من الإعجاب
  async checkLike(req, res) {
    try {
      const videoId = parseInt(req.params.id, 10);
      const userId = req.user.id;
      const conn = await getConnection();
      const [rows] = await conn.execute('SELECT 1 FROM user_likes WHERE user_id = ? AND video_id = ? LIMIT 1', [userId, videoId]);
      await conn.end();
      res.json({ liked: rows.length > 0 });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // تبديل الإعجاب
  async toggleLike(req, res) {
    const videoId = parseInt(req.params.id, 10);
    const userId = req.user.id;
    if (!videoId) return res.status(400).json({ message: 'Video id required' });

    const conn = await getConnection();
    try {
      await conn.beginTransaction();
      const [exists] = await conn.execute('SELECT id FROM user_likes WHERE user_id = ? AND video_id = ? LIMIT 1 FOR UPDATE', [userId, videoId]);

      if (exists.length > 0) {
        // إزالة الإعجاب
        await conn.execute('DELETE FROM user_likes WHERE user_id = ? AND video_id = ?', [userId, videoId]);
        await conn.execute('UPDATE videos SET likes = GREATEST(likes - 1, 0) WHERE id = ?', [videoId]);
        const [vrows] = await conn.execute('SELECT likes FROM videos WHERE id = ?', [videoId]);
        const likes = vrows.length ? vrows[0].likes : 0;
        await conn.commit();
        await conn.end();
        return res.json({ liked: false, likes });
      } else {
        // إضافة إعجاب
        await conn.execute('INSERT INTO user_likes (user_id, video_id) VALUES (?, ?)', [userId, videoId]);
        await conn.execute('UPDATE videos SET likes = likes + 1 WHERE id = ?', [videoId]);
        const [vrows] = await conn.execute('SELECT likes FROM videos WHERE id = ?', [videoId]);
        const likes = vrows.length ? vrows[0].likes : 0;
        await conn.commit();
        await conn.end();
        return res.json({ liked: true, likes });
      }
    } catch (err) {
      try { await conn.rollback(); } catch (e) { /* ignore rollback error */ }
      await conn.end();
      console.error('Like toggle error:', err);
      return res.status(500).json({ error: err.message });
    }
  },

  // بث الفيديو
  async streamVideo(req, res) {
    try {
      const conn = await getConnection();
      const [videos] = await conn.execute('SELECT * FROM videos WHERE id = ?', [req.params.id]);
      await conn.end();
      
      if (videos.length === 0) return res.status(404).json({ message: 'Video not found' });
      
      const videoPath = path.join(__dirname, '..', 'uploads', 'videos', videos[0].filename);
      if (!fs.existsSync(videoPath)) return res.status(404).json({ message: 'File not found' });

      const stat = fs.statSync(videoPath);
      const fileSize = stat.size;
      const range = req.headers.range;
      
      if (!range) {
        res.writeHead(200, {
          'Content-Length': fileSize,
          'Content-Type': 'video/mp4',
        });
        fs.createReadStream(videoPath).pipe(res);
      } else {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunkSize = (end - start) + 1;
        const file = fs.createReadStream(videoPath, { start, end });
        
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunkSize,
          'Content-Type': 'video/mp4',
        });
        file.pipe(res);
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // حذف فيديو
  async deleteVideo(req, res) {
    try {
      const conn = await getConnection();
      const [videos] = await conn.execute('SELECT * FROM videos WHERE id = ?', [req.params.id]);
      
      if (videos.length === 0) {
        await conn.end();
        return res.status(404).json({ message: 'Video not found' });
      }
      
      const video = videos[0];
      const videoPath = path.join(__dirname, '..', 'uploads', 'videos', video.filename);
      
      await conn.execute('DELETE FROM videos WHERE id = ?', [req.params.id]);
      await conn.execute('UPDATE courses SET videos = videos - 1 WHERE id = ?', [video.course_id]);
      await conn.end();
      
      if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
      res.json({ message: 'Video deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = videosController;