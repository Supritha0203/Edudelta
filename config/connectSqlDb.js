const mysql = require("mysql2");
const { db_port, host, database, password } = require("./configKeys");

const db = mysql.createPool({
    port: db_port,
    host: host,
    user: "admin", 
    password: password,
    database: database,
});

db.getConnection((err, connection) => {
    if(err) {
        console.log('Error connecting to Db', err);
        return;
    }
    console.log('DB is connected');
    connection.release();
});
 
module.exports = db.promise();