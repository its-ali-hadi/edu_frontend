const { getConnection } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

const commentsController = {
	// قائمة التعليقات لفيديو (عام، مع دعم توكن اختياري لحساب canEdit)
	async listByVideo(req, res) {
		try {
			const videoId = parseInt(req.params.id, 10);
			if (!videoId) return res.status(400).json({ message: 'Invalid video id' });

			let currentUserId = null;
			try {
				const authHeader = req.headers['authorization'];
				const token = authHeader && authHeader.split(' ')[1];
				if (token) {
					const user = await verifyToken(token);
					currentUserId = user && user.id ? parseInt(user.id, 10) : null;
				}
			} catch (e) {
				// ignore invalid token for public list
			}

			const conn = await getConnection();
			// Ensure video exists
			const [vrows] = await conn.execute('SELECT id FROM videos WHERE id = ? LIMIT 1', [videoId]);
			if (!vrows || vrows.length === 0) {
				await conn.end();
				return res.status(404).json({ message: 'Video not found' });
			}

			const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
			const [rows] = await conn.execute(`
				SELECT c.id, c.user_id, c.video_id, c.content, c.created_at, c.updated_at,
				       u.name AS user_name, u.profile AS user_profile
				FROM comments c
				JOIN users u ON u.id = c.user_id
				WHERE c.video_id = ?
				ORDER BY c.created_at DESC
			`, [videoId]);
			await conn.end();

			const data = rows.map(r => ({
				id: r.id,
				text: r.content,
				date: r.created_at,
				user: {
					id: r.user_id,
					name: r.user_name,
					image: r.user_profile ? `${host}/uploads/profiles/${r.user_profile}` : null
				},
				canEdit: currentUserId !== null && currentUserId === r.user_id
			}));

			return res.json(data);
		} catch (err) {
			return res.status(500).json({ error: err.message });
		}
	},

	// إضافة تعليق (يتطلب توكن)
	async add(req, res) {
		try {
			const videoId = parseInt(req.params.id, 10);
			const userId = req.user && req.user.id;
			const { content } = req.body || {};
			if (!videoId) return res.status(400).json({ message: 'Invalid video id' });
			if (!content || !String(content).trim()) return res.status(400).json({ message: 'content is required' });

			const conn = await getConnection();
			const [vrows] = await conn.execute('SELECT id FROM videos WHERE id = ? LIMIT 1', [videoId]);
			if (!vrows || vrows.length === 0) {
				await conn.end();
				return res.status(404).json({ message: 'Video not found' });
			}

			const [result] = await conn.execute('INSERT INTO comments (video_id, user_id, content) VALUES (?, ?, ?)', [videoId, userId, String(content).trim()]);
			// fetch inserted with user info
			const host = process.env.HOST_URL || `http://localhost:${process.env.PORT || 3000}`;
			const [rows] = await conn.execute(`
				SELECT c.id, c.user_id, c.video_id, c.content, c.created_at, u.name AS user_name, u.profile AS user_profile
				FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ? LIMIT 1
			`, [result.insertId]);
			await conn.end();

			if (!rows || rows.length === 0) return res.status(201).json({ id: result.insertId });
			const r = rows[0];
			return res.status(201).json({
				id: r.id,
				text: r.content,
				date: r.created_at,
				user: { id: r.user_id, name: r.user_name, image: r.user_profile ? `${host}/uploads/profiles/${r.user_profile}` : null },
				canEdit: true
			});
		} catch (err) {
			return res.status(500).json({ error: err.message });
		}
	},

	// تعديل تعليق (مالك التعليق فقط)
	async update(req, res) {
		try {
			const commentId = parseInt(req.params.commentId, 10);
			const userId = req.user && parseInt(req.user.id, 10);
			const { content } = req.body || {};
			if (!commentId) return res.status(400).json({ message: 'Invalid comment id' });
			if (!content || !String(content).trim()) return res.status(400).json({ message: 'content is required' });

			const conn = await getConnection();
			const [rows] = await conn.execute('SELECT id, user_id FROM comments WHERE id = ? LIMIT 1', [commentId]);
			if (!rows || rows.length === 0) {
				await conn.end();
				return res.status(404).json({ message: 'Comment not found' });
			}
			const comment = rows[0];
			const isOwner = parseInt(comment.user_id, 10) === userId;
			const isAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'superadmin');
			if (!isOwner && !isAdmin) {
				await conn.end();
				return res.status(403).json({ message: 'Not allowed' });
			}

			await conn.execute('UPDATE comments SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [String(content).trim(), commentId]);
			await conn.end();
			return res.json({ message: 'Comment updated' });
		} catch (err) {
			return res.status(500).json({ error: err.message });
		}
	},

	// حذف تعليق (مالك التعليق أو أدمن)
	async remove(req, res) {
		try {
			const commentId = parseInt(req.params.commentId, 10);
			const userId = req.user && parseInt(req.user.id, 10);
			if (!commentId) return res.status(400).json({ message: 'Invalid comment id' });

			const conn = await getConnection();
			const [rows] = await conn.execute('SELECT id, user_id FROM comments WHERE id = ? LIMIT 1', [commentId]);
			if (!rows || rows.length === 0) {
				await conn.end();
				return res.status(404).json({ message: 'Comment not found' });
			}
			const comment = rows[0];
			const isOwner = parseInt(comment.user_id, 10) === userId;
			const isAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'superadmin');
			if (!isOwner && !isAdmin) {
				await conn.end();
				return res.status(403).json({ message: 'Not allowed' });
			}

			await conn.execute('DELETE FROM comments WHERE id = ?', [commentId]);
			await conn.end();
			return res.json({ message: 'Comment deleted' });
		} catch (err) {
			return res.status(500).json({ error: err.message });
		}
	}
};

module.exports = commentsController;


