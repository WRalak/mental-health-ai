const { pipeline } = require('@xenova/transformers');

let classifier = null;

async function initClassifier() {
  if (!classifier) {
    classifier = await pipeline('text-classification', 'gooohjy/suicidal-electra');
  }
  return classifier;
}

async function detectRisk(text) {
  const model = await initClassifier();
  const result = await model(text);
  const isRisky = result[0].label === 'LABEL_1' && result[0].score > 0.5; // Assuming LABEL_1 is suicidal
  return { isRisky, score: result[0].score };
}

module.exports = { detectRisk };