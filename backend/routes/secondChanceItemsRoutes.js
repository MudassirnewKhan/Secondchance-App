const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const connectToDatabase = require('../models/db');
const logger = require('../logger');

// Define the upload directory path
const directoryPath = 'public/images';

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, directoryPath); // Specify the upload directory
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname); // Use the original file name
  },
});

const upload = multer({ storage: storage });


// Get all secondChanceItems
router.get('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();

        const collection = db.collection("secondChanceItems");
        const secondChanceItems = await collection.find({}).toArray();
        res.json(secondChanceItems);
    } catch (e) {
        logger.console.error('Something went wrong ', e)
        next(e);
    }
});

// Get a single secondChanceItem by ID
const { ObjectId } = require('mongodb');

// Get a single secondChanceItem by ID
router.get('/:id', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection("secondChanceItems");
        const rawId = req.params.id.trim();

        const query = ObjectId.isValid(rawId)
            ? { _id: new ObjectId(rawId) }
            : { id: rawId };

        const secondChanceItem = await collection.findOne(query);

        if (!secondChanceItem) {
            return res.status(404).send("secondChanceItem not found");
        }

        res.json({
            ...secondChanceItem,
            _id: String(secondChanceItem._id).trim()
        });
    } catch (e) {
        console.error('Error in GET /secondchance/:id', e);
        next(e);
    }
});

// Add a new item
router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection("secondChanceItems");

    const lastItemQuery = await collection.find().sort({ id: -1 }).limit(1);
    let secondChanceItem = req.body;

    // Set ID
    await lastItemQuery.forEach(item => {
      secondChanceItem.id = (parseInt(item.id) + 1).toString();
    });

    // Add date
    const date_added = Math.floor(new Date().getTime() / 1000);
    secondChanceItem.date_added = date_added;

    // ✅ Add the userId from the request body (if frontend sends it)
    secondChanceItem.posted_by = req.body.userId || req.query.userId;

    // Initialize comments as empty array to avoid MongoDB errors when pushing comments later
    secondChanceItem.comments = [];

    // Insert into DB
    const result = await collection.insertOne(secondChanceItem);
    
    console.log(result);
    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
});


// Update and existing item
router.put('/:id', async(req, res,next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection("secondChanceItems");
        const id = req.params.id;
        const secondChanceItem = await collection.findOne({ id });

        if (!secondChanceItem) {
            logger.error('secondChanceItem not found');
            return res.status(404).json({ error: "secondChanceItem not found" });
        }

        secondChanceItem.category = req.body.category;
        secondChanceItem.condition = req.body.condition;
        secondChanceItem.age_days = req.body.age_days;
        secondChanceItem.description = req.body.description;
        secondChanceItem.age_years = Number((secondChanceItem.age_days/365).toFixed(1));
        secondChanceItem.updatedAt = new Date();

        const updatepreloveItem = await collection.findOneAndUpdate(
            { id },
            { $set: secondChanceItem },
            { returnDocument: 'after' }
        );


        if(updatepreloveItem) {
            res.json({"uploaded":"success"});
        } else {
            res.json({"uploaded":"failed"});
        }

    } catch (e) {
        next(e);
    }
});

// Add a comment to a specific item
// Add a comment to a specific item
router.post('/:id/comments', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection("secondChanceItems");

    const itemId = req.params.id;
    const { author, comment } = req.body;

    if (!author || !comment) {
      return res.status(400).json({ error: "Missing author or comment" });
    }

    const commentObj = {
      _id: new ObjectId(), // ✅ generate a unique ID per comment
      author,
      comment
    };

    const result = await collection.updateOne(
      { _id: new ObjectId(itemId) },
      { $push: { comments: commentObj } }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ error: "Item not found or comment not added" });
    }

    return res.status(200).json(commentObj); // ✅ return the saved comment
  } catch (error) {
    console.error("[Add Comment Error]", error);
    return res.status(500).json({ error: "Server error" });
  }
});

// delete comment
router.delete('/:id/comments', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection("secondChanceItems");
    const itemId = req.params.id;
    const { author, comment } = req.body;

    console.log("[Delete Request] itemId:", itemId, "author:", author, "comment:", comment);

    const result = await collection.updateOne(
      { _id: new ObjectId(itemId) },  // ✅ FIXED
      { $pull: { comments: { author, comment } } }
    );

    if (result.modifiedCount === 0) {
      console.warn("[Comment Delete] Nothing modified");
      return res.status(404).json({ error: "Comment not found or not deleted" });
    }

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error("[Delete Comment Error]", err);
    res.status(500).json({ error: "Internal server error" });
  }
});


// Delete an existing item

router.delete('/:id', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection("secondChanceItems");
    const id = req.params.id;
    const loggedInUserId = req.query.userId;

    // Convert to ObjectId
    const objectId = new ObjectId(id);

    // Find by _id
    const item = await collection.findOne({ _id: objectId });

    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    if (item.posted_by !== loggedInUserId) {
      return res.status(403).json({ error: "You are not allowed to delete this item" });
    }

    await collection.deleteOne({ _id: objectId });

    res.json({ deleted: "success" });
  } catch (e) {
    console.error("[Delete Route Error]", e);
    next(e);
  }
});

module.exports = router;