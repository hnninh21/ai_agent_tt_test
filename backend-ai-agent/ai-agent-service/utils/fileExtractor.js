const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs').promises;

exports.extractPDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (err) {
    throw new Error('Failed to extract PDF content: ' + err.message);
  }
};

exports.extractWord = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (err) {
    throw new Error('Failed to extract Word content: ' + err.message);
  }
};

exports.extractText = async (buffer) => {
  try {
    return buffer.toString('utf8');
  } catch (err) {
    throw new Error('Failed to extract text content: ' + err.message);
  }
};