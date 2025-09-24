const express = require('express');
const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const { detectRisk } = require('../middleware/classifier');
const router = express.Router();

// Middleware to verify JWT
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// POST /api/chat/message - Send message (non-streaming for simplicity, but triggers SSE)
router.post('/message', auth, async (req, res) => {
  const { text } = req.body;
  const risk = await detectRisk(text);
  let response = 'Thanks for sharing. How can I support you today?'; // Simulated LLM

  if (risk.isRisky) {
    response = 'I care about you. Please reach out to the National Suicide Prevention Lifeline at 988 (US) or a local helpline. You are not alone.';
    await Message.create({ userId: req.userId, text, response, riskDetected: true });
    return res.json({ response, riskDetected: true });
  }

  // Simulate streaming prep: In real LLM, generate tokens here
  await Message.create({ userId: req.userId, text, response, riskDetected: false });
  res.json({ response, riskDetected: false });
});

// GET /api/chat/stream/:messageId - SSE endpoint for streaming response
router.get('/stream/:messageId', auth, (req, res) => {
  const messageId = req.params.messageId;
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  // Simulate streaming tokens (replace with real LLM stream)
  const fullResponse = 'Thanks for sharing. [streamed token 1] How can I [token 2] support you today?'; // From DB or generate
  const tokens = fullResponse.split(' ');
  let i = 0;

  const interval = setInterval(() => {
    if (i < tokens.length) {
      res.write(`data: ${tokens[i]}\n\n`);
      i++;
    } else {
      res.write('data: [DONE]\n\n');
      clearInterval(interval);
      res.end();
    }
  }, 200); // 200ms per token for real-time feel

  req.on('close', () => clearInterval(interval));
});

module.exports = router;