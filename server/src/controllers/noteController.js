const { Op } = require("sequelize");

const { getModels } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { serializeNote } = require("../utils/researchSerializer");

const getOwnedResearch = async (researchId, userId) => {
  const { Research } = getModels();
  return Research.findOne({
    where: {
      id: researchId,
      user_id: userId,
    },
  });
};

const listNotes = asyncHandler(async (req, res) => {
  const { search = "", category = "" } = req.query;
  const { Note, Research } = getModels();

  const where = {};

  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { note_content: { [Op.like]: `%${search}%` } },
    ];
  }

  if (category) {
    where.category = category;
  }

  const notes = await Note.findAll({
    where,
    include: [
      {
        model: Research,
        as: "research",
        attributes: ["id", "topic", "category", "user_id"],
        where: {
          user_id: req.user.id,
        },
      },
    ],
    order: [["updated_at", "DESC"]],
  });

  res.json({
    success: true,
    data: notes.map(serializeNote),
  });
});

const createNote = asyncHandler(async (req, res) => {
  const { researchId, title, noteContent, category } = req.body;

  if (!researchId || !title || !noteContent) {
    const error = new Error("Research, title, and note content are required.");
    error.statusCode = 400;
    throw error;
  }

  const research = await getOwnedResearch(researchId, req.user.id);

  if (!research) {
    const error = new Error("Selected research entry does not exist.");
    error.statusCode = 404;
    throw error;
  }

  const { Note, Research } = getModels();
  const note = await Note.create({
    research_id: researchId,
    title: title.trim(),
    category: category?.trim() || "Insight",
    note_content: noteContent.trim(),
  });

  const hydratedNote = await Note.findByPk(note.id, {
    include: [
      {
        model: Research,
        as: "research",
        attributes: ["id", "topic", "category"],
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: "Note saved successfully",
    data: serializeNote(hydratedNote),
  });
});

const updateNote = asyncHandler(async (req, res) => {
  const { title, noteContent, category } = req.body;
  const { Note, Research } = getModels();

  const note = await Note.findOne({
    where: { id: req.params.id },
    include: [
      {
        model: Research,
        as: "research",
        where: { user_id: req.user.id },
      },
    ],
  });

  if (!note) {
    const error = new Error("Note not found.");
    error.statusCode = 404;
    throw error;
  }

  if (title) {
    note.title = title.trim();
  }

  if (category) {
    note.category = category.trim();
  }

  if (noteContent) {
    note.note_content = noteContent.trim();
  }

  await note.save();

  res.json({
    success: true,
    message: "Note updated successfully",
    data: serializeNote(note),
  });
});

const deleteNote = asyncHandler(async (req, res) => {
  const { Note, Research } = getModels();
  const note = await Note.findOne({
    where: { id: req.params.id },
    include: [
      {
        model: Research,
        as: "research",
        where: { user_id: req.user.id },
      },
    ],
  });

  if (!note) {
    const error = new Error("Note not found.");
    error.statusCode = 404;
    throw error;
  }

  await note.destroy();

  res.json({
    success: true,
    message: "Note deleted successfully",
  });
});

module.exports = {
  createNote,
  deleteNote,
  listNotes,
  updateNote,
};
