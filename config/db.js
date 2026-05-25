const mysql = require('mysql2');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',      // Change if you have a MySQL username
    password: '',      // Change if you have a MySQL password
    database: 'xm_bakeries',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool.promise();