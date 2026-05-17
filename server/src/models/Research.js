const { DataTypes } = require("sequelize");

const createResearchModel = (sequelize) =>
  sequelize.define(
    "Research",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      topic: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "General",
      },
      source_type: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "topic",
      },
      source_document: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      summary: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
      },
      detailed_content: {
        type: DataTypes.TEXT("long"),
        allowNull: false,
      },
      key_points: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },
      references: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },
      follow_up_questions: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "research",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );

module.exports = createResearchModel;
