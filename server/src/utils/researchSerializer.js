const parseArray = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_error) {
      return [];
    }
  }

  return [];
};

const serializeNote = (note) => {
  const plainNote = note.get ? note.get({ plain: true }) : note;

  return {
    id: plainNote.id,
    research_id: plainNote.research_id,
    title: plainNote.title,
    category: plainNote.category,
    note_content: plainNote.note_content,
    created_at: plainNote.created_at,
    updated_at: plainNote.updated_at,
    research: plainNote.research
      ? {
          id: plainNote.research.id,
          topic: plainNote.research.topic,
          category: plainNote.research.category,
        }
      : undefined,
  };
};

const serializeResearch = (research) => {
  const plainResearch = research.get ? research.get({ plain: true }) : research;

  return {
    id: plainResearch.id,
    user_id: plainResearch.user_id,
    topic: plainResearch.topic,
    category: plainResearch.category,
    source_type: plainResearch.source_type,
    source_document: plainResearch.source_document,
    summary: plainResearch.summary,
    detailed_content: plainResearch.detailed_content,
    key_points: parseArray(plainResearch.key_points),
    references: parseArray(plainResearch.references),
    follow_up_questions: parseArray(plainResearch.follow_up_questions),
    created_at: plainResearch.created_at,
    updated_at: plainResearch.updated_at,
    notes: Array.isArray(plainResearch.notes)
      ? plainResearch.notes.map(serializeNote)
      : [],
  };
};

module.exports = {
  serializeNote,
  serializeResearch,
};
