require('dotenv').config();
const natural = require('natural');
const express = require('express');
const logger = require('./logger'); // assumes logger.js exists
const expressPino = require('express-pino-logger')({ logger });

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(expressPino);

app.post('/sentiment', async (req, res) => {
  const { sentence } = req.query;

  if (!sentence) {
    logger.error('No sentence provided');
    return res.status(400).json({ error: 'No sentence provided' });
  }

  const { SentimentAnalyzer, PorterStemmer } = natural;
  const analyzer = new SentimentAnalyzer("English", PorterStemmer, "afinn");

  try {
    const score = analyzer.getSentiment(sentence.split(" "));
    let sentiment = "neutral";

    if (score < 0) {
      sentiment = "negative";
    } else if (score > 0.33) {
      sentiment = "positive";
    }

    logger.info(`Sentiment score: ${score}`);
    res.status(200).json({ sentimentScore: score, sentiment });
  } catch (error) {
    logger.error(`Error performing sentiment analysis: ${error}`);
    res.status(500).json({ message: 'Error performing sentiment analysis' });
  }
});

app.listen(port, () => {
  logger.info(`Server running on port ${port}`);
});
