require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URL;
const dbName = process.env.MONGO_DB;

let dbInstance;

async function connectToDatabase() {
    if (dbInstance) return dbInstance;

    const client = new MongoClient(uri, {
        serverApi: { version: '1', strict: true, deprecationErrors: true }
    });

    try {
        await client.connect();
        console.log("✅ Pinged MongoDB successfully");
        dbInstance = client.db(dbName);
        return dbInstance;
    } catch (err) {
        console.error("❌ MongoDB connection failed:", err);
        throw err;
    }
}

module.exports = connectToDatabase;
