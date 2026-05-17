const { DataTypes } = require("sequelize");

const createNoteModel = (sequelize) =>
  sequelize.define(
    "Note",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      research_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "Insight",
      },
      note_content: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "notes",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );

module.exports = createNoteModel;
