const { getConnection } = require('../config/database');
const fs = require('fs');
const path = require('path');

const coursesController = {
  // جلب جميع الكورسات
  async getAllCourses(req, res) {
    try {
      const conn = await getConnection();
      const [rows] = await conn.execute(`
        SELECT courses.*, teachers.name AS teacher_name, teachers.email AS teacher_email, teachers.profile AS teacher_profile
        FROM courses
        LEFT JOIN teachers ON courses.teacher_id = teachers.id
      `);
      await conn.end();
      const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
      const mapped = rows.map(r => ({
        ...r,
        thumb: r.thumb ? `${host}/uploads/courses/${r.thumb}` : null,
        teacher_profileUrl: r.teacher_profile ? `${host}/uploads/profiles/${r.teacher_profile}` : null
      }));
      res.json(mapped);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // جلب كورس واحد
  async getCourseById(req, res) {
    try {
      const conn = await getConnection();
      const [courses] = await conn.execute(`
        SELECT courses.*, teachers.name AS teacher_name, teachers.email AS teacher_email, teachers.profile AS teacher_profile
        FROM courses
        LEFT JOIN teachers ON courses.teacher_id = teachers.id
        WHERE courses.id = ?
      `, [req.params.id]);
      
      if (courses.length === 0) return res.status(404).json({ message: 'Course not found' });
      
      const [videos] = await conn.execute('SELECT * FROM videos WHERE course_id = ?', [req.params.id]);
      await conn.end();
      
      const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
      const course = courses[0];
      const mappedVideos = videos.map(v => ({
        ...v,
        videoUrl: `${host}/uploads/videos/${v.filename}`,
        thumbnailUrl: v.thumbnail ? `${host}/uploads/videos/${v.thumbnail}` : null
      }));
      
      const courseThumb = course.thumb ? `${host}/uploads/courses/${course.thumb}` : null;
      const teacher_profileUrl = course.teacher_profile ? `${host}/uploads/profiles/${course.teacher_profile}` : null;

      res.json({ ...course, thumb: courseThumb, videos: mappedVideos, teacher_profileUrl });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // إضافة كورس جديد
  async createCourse(req, res) {
    try {
      const { title, description } = req.body;
      const conn = await getConnection();
      const [teachers] = await conn.execute('SELECT * FROM teachers WHERE email = ?', [req.user.email]);
      
      if (teachers.length === 0) {
        await conn.end();
        return res.status(403).json({ message: 'Only teachers can add courses' });
      }
      
      const teacher = teachers[0];
      const [result] = await conn.execute(
        'INSERT INTO courses (title, description, teacher_id) VALUES (?, ?, ?)',
        [title, description, teacher.id]
      );
      await conn.end();
      res.status(201).json({ id: result.insertId, title, description, teacher_id: teacher.id });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // تحديث ثامبنيل الكورس
  async updateCourseThumb(req, res) {
    try {
      const file = req.file;
      if (!file) return res.status(400).json({ message: 'Thumb file required' });
      
      const conn = await getConnection();
      const [courses] = await conn.execute('SELECT * FROM courses WHERE id = ?', [req.params.id]);
      
      if (courses.length === 0) {
        await conn.end();
        return res.status(404).json({ message: 'Course not found' });
      }
      
      const course = courses[0];
      const [teachers] = await conn.execute('SELECT * FROM teachers WHERE id = ?', [course.teacher_id]);
      
      if (teachers.length === 0 || teachers[0].email !== req.user.email) {
        await conn.end();
        return res.status(403).json({ message: 'Only the course teacher can change thumbnail' });
      }

      // حذف الصورة القديمة
      try {
        if (course.thumb) {
          const oldPath = path.join(__dirname, '..', 'uploads', 'courses', course.thumb);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
      } catch (e) { console.warn('Failed to remove old course thumb', e.message); }

      await conn.execute('UPDATE courses SET thumb = ? WHERE id = ?', [file.filename, req.params.id]);
      await conn.end();
      
      const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
      res.json({ message: 'Thumbnail updated', thumbUrl: `${host}/uploads/courses/${file.filename}` });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // حذف كورس
  async deleteCourse(req, res) {
    try {
      const courseId = req.params.id;
      const conn = await getConnection();
      const [courses] = await conn.execute('SELECT * FROM courses WHERE id = ?', [courseId]);
      
      if (courses.length === 0) {
        await conn.end();
        return res.status(404).json({ message: 'Course not found' });
      }
      
      const course = courses[0];
      const [teachers] = await conn.execute('SELECT * FROM teachers WHERE id = ?', [course.teacher_id]);
      
      if (teachers.length === 0 || teachers[0].email !== req.user.email) {
        await conn.end();
        return res.status(403).json({ message: 'Only the course teacher can delete the course' });
      }

      // حذف ملفات الفيديوهات
      const [videos] = await conn.execute('SELECT * FROM videos WHERE course_id = ?', [courseId]);
      for (const v of videos) {
        try {
          const vp = path.join(__dirname, '..', 'uploads', 'videos', v.filename);
          if (fs.existsSync(vp)) fs.unlinkSync(vp);
          if (v.thumbnail) {
            const tp = path.join(__dirname, '..', 'uploads', 'videos', v.thumbnail);
            if (fs.existsSync(tp)) fs.unlinkSync(tp);
          }
        } catch (e) { console.warn('Failed to remove video file', e.message); }
      }
      
      await conn.execute('DELETE FROM videos WHERE course_id = ?', [courseId]);
      
      // حذف صورة الكورس
      try {
        if (course.thumb) {
          const cp = path.join(__dirname, '..', 'uploads', 'courses', course.thumb);
          if (fs.existsSync(cp)) fs.unlinkSync(cp);
        }
      } catch (e) { console.warn('Failed to remove course thumb', e.message); }
      
      await conn.execute('DELETE FROM user_courses WHERE course_id = ?', [courseId]);
      await conn.execute('DELETE FROM courses WHERE id = ?', [courseId]);
      await conn.end();
      
      res.json({ message: 'Course deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
    // إضافة فيديو لكورس (نقلت من routes)
  async addVideoToCourse(req, res) {
    try {
      const videoFile = req.files && req.files.video && req.files.video[0];
      const thumbFile = req.files && req.files.thumbnail && req.files.thumbnail[1];
      
      if (!videoFile) return res.status(400).json({ message: 'Video file is required' });
      
      const { originalname, filename, size } = videoFile;
      const { title, description } = req.body;
      const courseId = req.params.courseId;
      
      const conn = await getConnection();
      const [courses] = await conn.execute('SELECT * FROM courses WHERE id = ?', [courseId]);
      
      if (courses.length === 0) {
        await conn.end();
        return res.status(404).json({ message: 'Course not found' });
      }
      
      const course = courses[0];
      const [teachers] = await conn.execute('SELECT * FROM teachers WHERE id = ?', [course.teacher_id]);
      
      if (teachers.length === 0 || teachers[0].email !== req.user.email) {
        await conn.end();
        return res.status(403).json({ message: 'Only the course teacher can upload videos' });
      }

      let result;
      try {
        if (thumbFile) {
          const thumbName = thumbFile.filename;
          const thumbOriginal = thumbFile.originalname;
          [result] = await conn.execute(
            'INSERT INTO videos (title, description, filename, originalname, size, thumbnail, thumbnail_originalname, course_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, description, filename, originalname, size, thumbName, thumbOriginal, courseId]
          );
        } else {
          [result] = await conn.execute(
            'INSERT INTO videos (title, description, filename, originalname, size, course_id) VALUES (?, ?, ?, ?, ?, ?)',
            [title, description, filename, originalname, size, courseId]
          );
        }
      } catch (dbErr) {
        console.warn('Insert with thumbnail failed, retrying without thumbnail:', dbErr.message);
        [result] = await conn.execute(
          'INSERT INTO videos (title, description, filename, originalname, size, course_id) VALUES (?, ?, ?, ?, ?, ?)',
          [title, description, filename, originalname, size, courseId]
        );
      }

      await conn.execute('UPDATE courses SET videos = videos + 1 WHERE id = ?', [courseId]);

      try {
        if (thumbFile) {
          const [courseRows] = await conn.execute('SELECT thumb FROM courses WHERE id = ?', [courseId]);
          if (courseRows.length > 0 && !courseRows[0].thumb) {
            await conn.execute('UPDATE courses SET thumb = ? WHERE id = ?', [thumbFile.filename, courseId]);
          }
        }
      } catch (e) {
        console.warn('Failed to update course thumb:', e.message);
      }
      
      await conn.end();
      
      const response = { id: result.insertId, title, description, filename, originalname, size, course_id: courseId };
      if (thumbFile) response.thumbnail = thumbFile.filename;
      
      res.status(201).json(response);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async getAllCourseVideos(req, res) {
    try {
    const courseId = req.params.courseId;
    const conn = await getConnection();
    const [courses] = await conn.execute('SELECT * FROM courses WHERE id = ?', [courseId]);
    
    if (courses.length === 0) {
      await conn.end();
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const [videos] = await conn.execute('SELECT * FROM videos WHERE course_id = ?', [courseId]);
    await conn.end();
    res.json(videos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  }
};


module.exports = coursesController;