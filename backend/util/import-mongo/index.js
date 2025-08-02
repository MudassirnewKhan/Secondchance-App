require('dotenv').config();
const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');

// File path and MongoDB setup
const filename = path.join(__dirname, 'secondChanceItems.json');
const data = JSON.parse(fs.readFileSync(filename, 'utf8')).docs;

const url = process.env.MONGO_URL;
const dbName = 'secondChance';
const collectionName = 'secondChanceItems';

async function loadData() {
    const client = new MongoClient(url);

    try {
        await client.connect();
        console.log("✅ Connected to MongoDB");

        const db = client.db(dbName);
        const collection = db.collection(collectionName);

        const existing = await collection.countDocuments();

        if (existing === 0) {
            if (!Array.isArray(data)) throw new Error("❌ JSON 'docs' is not an array");
            const result = await collection.insertMany(data);
            console.log(`✅ Inserted ${Object.keys(result.insertedIds).length} documents`);
        } else {
            console.log("ℹ️ Items already exist in the DB");
        }

    } catch (err) {
        console.error("❌ Error during data load:", err.message);
    } finally {
        await client.close();
        console.log("🔌 MongoDB connection closed");
    }
}

loadData();

module.exports = { loadData };
