const { Op } = require("sequelize");

const { getModels } = require("../models");
const { generateResearchContent } = require("../services/aiService");
const { exportResearchRecord } = require("../services/exportService");
const { extractTextFromFile } = require("../services/fileParserService");
const asyncHandler = require("../utils/asyncHandler");
const { serializeResearch } = require("../utils/researchSerializer");

const buildResearchRecord = async ({
  userId,
  topic,
  category,
  sourceType,
  sourceDocument,
  sourceText,
}) => {
  const aiResponse = await generateResearchContent({
    topic,
    category,
    sourceText,
    sourceType,
    sourceDocument,
  });

  const { Research } = getModels();

  const research = await Research.create({
    user_id: userId,
    topic,
    category: category || "General",
    source_type: sourceType || "topic",
    source_document: sourceDocument || null,
    summary: aiResponse.summary,
    detailed_content: aiResponse.detailedExplanation,
    key_points: aiResponse.keyPoints,
    references: aiResponse.references,
    follow_up_questions: aiResponse.followUpQuestions,
  });

  return serializeResearch(research);
};

const listResearch = asyncHandler(async (req, res) => {
  const { search = "", category = "" } = req.query;
  const { Research, Note } = getModels();

  const where = {
    user_id: req.user.id,
  };

  if (search) {
    where[Op.or] = [
      { topic: { [Op.like]: `%${search}%` } },
      { summary: { [Op.like]: `%${search}%` } },
      { detailed_content: { [Op.like]: `%${search}%` } },
    ];
  }

  if (category) {
    where.category = category;
  }

  const researchList = await Research.findAll({
    where,
    include: [
      {
        model: Note,
        as: "notes",
        attributes: ["id", "title", "category", "updated_at"],
      },
    ],
    order: [["created_at", "DESC"]],
  });

  res.json({
    success: true,
    data: researchList.map(serializeResearch),
  });
});

const getResearchById = asyncHandler(async (req, res) => {
  const { Research, Note } = getModels();
  const research = await Research.findOne({
    where: {
      id: req.params.id,
      user_id: req.user.id,
    },
    include: [
      {
        model: Note,
        as: "notes",
      },
    ],
  });

  if (!research) {
    const error = new Error("Research entry not found.");
    error.statusCode = 404;
    throw error;
  }

  res.json({
    success: true,
    data: serializeResearch(research),
  });
});

const generateResearch = asyncHandler(async (req, res) => {
  const { topic, category, sourceText } = req.body;

  if (!topic) {
    const error = new Error("Research topic is required.");
    error.statusCode = 400;
    throw error;
  }

  const research = await buildResearchRecord({
    userId: req.user.id,
    topic: topic.trim(),
    category: category?.trim() || "General",
    sourceText: sourceText?.trim() || "",
    sourceType: "topic",
  });

  res.status(201).json({
    success: true,
    message: "Research generated successfully",
    data: research,
  });
});

const uploadResearchSource = asyncHandler(async (req, res) => {
  const { topic, category } = req.body;

  if (!req.file) {
    const error = new Error("Please upload a PDF or TXT file.");
    error.statusCode = 400;
    throw error;
  }

  const { extractedText, suggestedTopic } = await extractTextFromFile(req.file);
  const research = await buildResearchRecord({
    userId: req.user.id,
    topic: topic?.trim() || suggestedTopic,
    category: category?.trim() || "Document Review",
    sourceType: "document",
    sourceDocument: req.file.originalname,
    sourceText: extractedText,
  });

  res.status(201).json({
    success: true,
    message: "Document analyzed successfully",
    data: research,
  });
});

const deleteResearch = asyncHandler(async (req, res) => {
  const { Research } = getModels();
  const research = await Research.findOne({
    where: {
      id: req.params.id,
      user_id: req.user.id,
    },
  });

  if (!research) {
    const error = new Error("Research entry not found.");
    error.statusCode = 404;
    throw error;
  }

  await research.destroy();

  res.json({
    success: true,
    message: "Research entry deleted",
  });
});

const exportResearch = asyncHandler(async (req, res) => {
  const format = (req.query.format || "pdf").toString().toLowerCase();
  const { Research, Note } = getModels();

  const research = await Research.findOne({
    where: {
      id: req.params.id,
      user_id: req.user.id,
    },
    include: [
      {
        model: Note,
        as: "notes",
      },
    ],
  });

  if (!research) {
    const error = new Error("Research entry not found.");
    error.statusCode = 404;
    throw error;
  }

  const serializedResearch = serializeResearch(research);
  const { buffer, extension, contentType } = await exportResearchRecord(
    serializedResearch,
    format,
  );
  const safeName =
    serializedResearch.topic
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-") || "research-report";

  res.setHeader("Content-Type", contentType);
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${safeName}.${extension}"`,
  );
  res.send(buffer);
});

module.exports = {
  deleteResearch,
  exportResearch,
  generateResearch,
  getResearchById,
  listResearch,
  uploadResearchSource,
};
