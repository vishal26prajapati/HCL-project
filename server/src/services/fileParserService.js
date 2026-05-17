const path = require("path");

const pdfParse = require("pdf-parse");

const deriveTopicFromFileName = (fileName) =>
  path
    .basename(fileName, path.extname(fileName))
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const extractTextFromFile = async (file) => {
  const extension = path.extname(file.originalname || "").toLowerCase();

  if (extension === ".pdf" || file.mimetype === "application/pdf") {
    const data = await pdfParse(file.buffer);

    if (!data.text?.trim()) {
      throw new Error("The uploaded PDF did not contain extractable text.");
    }

    return {
      extractedText: data.text.trim(),
      suggestedTopic:
        deriveTopicFromFileName(file.originalname) || "Uploaded PDF research",
    };
  }

  if (
    extension === ".txt" ||
    extension === ".md" ||
    file.mimetype?.startsWith("text/")
  ) {
    const extractedText = file.buffer.toString("utf-8").trim();

    if (!extractedText) {
      throw new Error("The uploaded text file is empty.");
    }

    return {
      extractedText,
      suggestedTopic:
        deriveTopicFromFileName(file.originalname) || "Uploaded text research",
    };
  }

  const error = new Error("Unsupported file type. Upload a PDF, TXT, or MD file.");
  error.statusCode = 400;
  throw error;
};

module.exports = {
  extractTextFromFile,
};
