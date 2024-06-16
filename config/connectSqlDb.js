const mysql = require("mysql2");
const { db_port, host, database, password } = require("./configKeys");

const db = mysql.createPool({
    port: db_port,
    host: host,
    user: "admin", 
    password: password,
    database: database,
    multipleStatements: true,
});

db.getConnection((err, connection) => {
    if(err) {
        console.log('Error connecting to Db', err);
        return;
    }
    console.log('DB is connected');

    const createTables = `
        CREATE TABLE IF NOT EXISTS curriculum_developer (
            id VARCHAR(255),
            email VARCHAR(255),
            name VARCHAR(255),
            gender VARCHAR(10),
            university VARCHAR(255),
            college VARCHAR(255),
            resume_file_id VARCHAR(255),
            password VARCHAR(255),
            department VARCHAR(255),
            specialization VARCHAR(255),
            status CHAR(1),
            group_id VARCHAR(255),
            creation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        );
        CREATE TABLE IF NOT EXISTS curriculum_draft (
            id VARCHAR(255),
            department VARCHAR(255),
            mongo_file_id VARCHAR(255),
            status CHAR(1),
            message TEXT,
            title VARCHAR(255)
        );
        CREATE TABLE IF NOT EXISTS department_head (
            id VARCHAR(255),
            email VARCHAR(255),
            password VARCHAR(255),
            name VARCHAR(255),
            department VARCHAR(255),
            college VARCHAR(255),
            designation VARCHAR(255),
            creation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS educator (
            id VARCHAR(255),
            email VARCHAR(255),
            name VARCHAR(255),
            university VARCHAR(255),
            college VARCHAR(255),
            designation VARCHAR(255),
            password VARCHAR(255),
            department VARCHAR(255) DEFAULT 'Computer Engineering'
        );
        CREATE TABLE IF NOT EXISTS feedback (
            id VARCHAR(255),
            subject VARCHAR(255),
            department VARCHAR(255),
            educator_id VARCHAR(255),
            quality_content VARCHAR(255),
            utility_content VARCHAR(255),
            affectiveness VARCHAR(255),
            goals VARCHAR(255),
            evaluation VARCHAR(255),
            feedback_message TEXT
        );
        CREATE TABLE IF NOT EXISTS guideline (
            id VARCHAR(255),
            title VARCHAR(255),
            description TEXT,
            mongo_file_id VARCHAR(255)
        );
        CREATE TABLE IF NOT EXISTS notifications (
            guideline_id VARCHAR(255),
            title VARCHAR(255),
            description TEXT,
            user_id VARCHAR(255),
            creation_time DATETIME,
            isUnread TINYINT(1)
        );
        CREATE TABLE IF NOT EXISTS requirement (
            id VARCHAR(255) PRIMARY KEY,
            department VARCHAR(255),
            subject VARCHAR(255),
            educator_id VARCHAR(255),
            requirement_text TEXT,
            created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS subject (
            subject_id VARCHAR(255),
            name VARCHAR(255),
            department VARCHAR(255),
            subject_code VARCHAR(255),
            semester VARCHAR(255),
            type VARCHAR(255),
            learning VARCHAR(255),
            tutorial VARCHAR(255),
            practical VARCHAR(255),
            credits VARCHAR(255)
        );
        CREATE TABLE IF NOT EXISTS subject_group (
            id VARCHAR(255),
            department VARCHAR(255),
            subject_name VARCHAR(255),
            creation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS resource (
            id VARCHAR(255) PRIMARY KEY,
            subject_id VARCHAR(255),
            book_name VARCHAR(255),
            author VARCHAR(255),
            rating INT,
            book_url VARCHAR(255),
            creation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        );
    `;

    connection.query(createTables, (err, results) => {
        if(err) {
            console.log('Error creating tables', err);
            return;
        }
        console.log('Tables created successfully');
    });

    connection.release();
});
 
module.exports = db.promise();