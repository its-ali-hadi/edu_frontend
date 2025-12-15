const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

// التحقق من وجود JWT_SECRET
if (!JWT_SECRET) {
  console.error('❌ JWT_SECRET is not defined in environment variables.');
  process.exit(1);
}

// دالة مساعدة للتحقق من التوكن
async function verifyToken(token) {
  return new Promise((resolve, reject) => {
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) reject(err);
      else resolve(user);
    });
  });
}

async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied, token missing' });
    }
    
    const user = await verifyToken(token);
    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid token' });
  }
}

async function authenticateAdmin(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied, token missing' });
    }
    
    const user = await verifyToken(token);
    const isAdmin = user.role === 'admin' || user.role === 'superadmin';
    
    if (isAdmin) {
      req.user = user;
      next();
    } else {
      return res.status(403).json({ message: 'Admin only' });
    }
  } catch (err) {
    return res.status(403).json({ message: 'Invalid token' });
  }
}

async function authenticateSuperAdmin(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied, token missing' });
    }
    
    const user = await verifyToken(token);
    
    if (user.role === 'superadmin') {
      req.user = user;
      next();
    } else {
      return res.status(403).json({ message: 'Superadmin only' });
    }
  } catch (err) {
    return res.status(403).json({ message: 'Invalid token' });
  }
}

module.exports = {
  authenticateToken,
  authenticateAdmin,
  authenticateSuperAdmin,
  verifyToken
};