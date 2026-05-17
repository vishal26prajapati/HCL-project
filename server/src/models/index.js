const createNoteModel = require("./Note");
const createResearchModel = require("./Research");
const createUserModel = require("./User");

let initialized = false;
let User;
let Research;
let Note;

const syncModels = (sequelize) => {
  if (initialized) {
    return { User, Research, Note };
  }

  User = createUserModel(sequelize);
  Research = createResearchModel(sequelize);
  Note = createNoteModel(sequelize);

  User.hasMany(Research, {
    foreignKey: "user_id",
    as: "researchItems",
    onDelete: "CASCADE",
  });
  Research.belongsTo(User, {
    foreignKey: "user_id",
    as: "user",
  });

  Research.hasMany(Note, {
    foreignKey: "research_id",
    as: "notes",
    onDelete: "CASCADE",
  });
  Note.belongsTo(Research, {
    foreignKey: "research_id",
    as: "research",
  });

  initialized = true;

  return { User, Research, Note };
};

const getModels = () => {
  if (!initialized) {
    throw new Error("Database models have not been initialized yet.");
  }

  return { User, Research, Note };
};

module.exports = {
  getModels,
  syncModels,
};
