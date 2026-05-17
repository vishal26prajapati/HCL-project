const express = require("express");
const multer = require("multer");

const {
  deleteResearch,
  exportResearch,
  generateResearch,
  getResearchById,
  listResearch,
  uploadResearchSource,
} = require("../controllers/researchController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();
const maxUploadSizeMb = Number(process.env.MAX_UPLOAD_SIZE_MB || 5);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxUploadSizeMb * 1024 * 1024,
  },
});

router.get("/", protect, listResearch);
router.post("/generate", protect, generateResearch);
router.post("/upload", protect, upload.single("file"), uploadResearchSource);
router.get("/:id/export", protect, exportResearch);
router.get("/:id", protect, getResearchById);
router.delete("/:id", protect, deleteResearch);

module.exports = router;
