const { getConnection } = require('../config/database');

const databaseModel = {
  // وظائف مساعدة لقاعدة البيانات فقط
  async testConnection() {
    try {
      const conn = await getConnection();
      await conn.end();
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error.message);
      return false;
    }
  }
};

module.exports = databaseModel;