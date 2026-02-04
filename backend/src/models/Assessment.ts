import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection';

interface AssessmentAttributes {
  id: string;
  vendor_id: string;
  vendor_name: string;
  status: 'not-started' | 'in-progress' | 'submitted' | 'reviewed';
  responses: string;
  overall_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  created_at: Date;
  submitted_at?: Date;
  reviewed_at?: Date;
  ai_summary?: string;
}

interface AssessmentCreationAttributes extends Optional<AssessmentAttributes, 'id' | 'created_at' | 'overall_score' | 'risk_level'> {}

export class Assessment extends Model<AssessmentAttributes, AssessmentCreationAttributes> implements AssessmentAttributes {
  public id!: string;
  public vendor_id!: string;
  public vendor_name!: string;
  public status!: 'not-started' | 'in-progress' | 'submitted' | 'reviewed';
  public responses!: string;
  public overall_score!: number;
  public risk_level!: 'low' | 'medium' | 'high' | 'critical';
  public created_at!: Date;
  public submitted_at?: Date;
  public reviewed_at?: Date;
  public ai_summary?: string;

  public readonly updated_at!: Date;
}

Assessment.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false
    },
    vendor_id: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'vendors',
        key: 'id'
      }
    },
    vendor_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('not-started', 'in-progress', 'submitted', 'reviewed'),
      defaultValue: 'not-started'
    },
    responses: {
      type: DataTypes.TEXT
    },
    overall_score: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    risk_level: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      defaultValue: 'medium'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    submitted_at: {
      type: DataTypes.DATE
    },
    reviewed_at: {
      type: DataTypes.DATE
    },
    ai_summary: {
      type: DataTypes.TEXT
    }
  },
  {
    sequelize,
    modelName: 'Assessment',
    tableName: 'assessments',
    timestamps: true,
    underscored: true
  }
);