
require('dotenv').config();
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'psu_issue_report',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});

// Test Connection on Startup
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Database Connection Failed:', err.code);
        console.error('   Hint: Check if XAMPP/MySQL is running and .env matches your credentials.');
    } else {
        console.log('✅ Database Connected Successfully');
        connection.release();
    }
});

module.exports = pool.promise();
