import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection';

interface QuestionAttributes {
  id: string;
  category: string;
  question: string;
  type: 'single-choice' | 'multiple-choice' | 'text' | 'boolean';
  options?: string;
  weight: number;
  risk_impact: 'low' | 'medium' | 'high';
}

interface QuestionCreationAttributes extends Optional<QuestionAttributes, 'id'> {}

export class Question extends Model<QuestionAttributes, QuestionCreationAttributes> implements QuestionAttributes {
  public id!: string;
  public category!: string;
  public question!: string;
  public type!: 'single-choice' | 'multiple-choice' | 'text' | 'boolean';
  public options?: string;
  public weight!: number;
  public risk_impact!: 'low' | 'medium' | 'high';

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Question.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('single-choice', 'multiple-choice', 'text', 'boolean'),
      allowNull: false
    },
    options: {
      type: DataTypes.TEXT
    },
    weight: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    risk_impact: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      allowNull: false,
      defaultValue: 'medium'
    }
  },
  {
    sequelize,
    modelName: 'Question',
    tableName: 'questions',
    timestamps: true,
    underscored: true
  }
);