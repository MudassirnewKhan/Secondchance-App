const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');
require('dotenv').config();

// Search for gifts
router.get('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection(process.env.MONGO_COLLECTION);

        let query = {};

        if (req.query.name && req.query.name.trim() !== '') {
            const rawName = req.query.name.trim();
            query.name = { $regex: new RegExp(`\\s*${rawName}\\s*`, 'i') };
        }

        if (req.query.category) {
            query.category = req.query.category;
        }
        if (req.query.condition) {
            query.condition = req.query.condition;
        }
        if (req.query.age_years) {
            query.age_years = { $lte: parseInt(req.query.age_years) };
        }

        const gifts = await collection.find(query).toArray();

        // Sanitize _id by trimming after converting to string
        const sanitized = gifts.map(gift => ({
            ...gift,
            _id: String(gift._id).trim()
        }));

        res.json(sanitized);
    } catch (e) {
        next(e);
    }
});
module.exports = router;
