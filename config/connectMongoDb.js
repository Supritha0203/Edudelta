const mongoose = require('mongoose');
const { mongoURI } = require("./configKeys")
const Grid = require("gridfs-stream");

const connectMongoDB = async() => {
    const conn = await mongoose.connect(mongoURI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        useCreateIndex: true,
        useFindAndModify: false,
        dbName: "Edudelta"
    });

    conn.connection.on('error', function (error) {
        console.log(`MongoDB :: connection ${this.name} ${JSON.stringify(error)}`);
        conn.close().catch(() => console.log(`MongoDB :: failed to close connection ${this.name}`));
    });

    conn.connection.on('connected', function () {
        gfs = Grid(conn.connection.db, mongoose.mongo);
        gfs.collection("uploads");
        mongoose.set('debug', function (col, method, query, doc) {
            console.log(`MongoDB :: ${this.conn.name} ${col}.${method}(${JSON.stringify(query)},${JSON.stringify(doc)})`);
        });
        console.log(`MongoDB :: connected ${this.name}`);
    });

    conn.connection.on('disconnected', function () {
        console.log(`MongoDB :: disconnected ${this.name}`);
    });

    return conn;
}

module.exports = connectMongoDB