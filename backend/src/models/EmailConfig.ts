import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection';

interface EmailConfigAttributes {
  id: string;
  service: string;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from_name: string;
  from_email: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

interface EmailConfigCreationAttributes extends Optional<EmailConfigAttributes, 'id' | 'created_at' | 'updated_at'> {}

export class EmailConfig extends Model<EmailConfigAttributes, EmailConfigCreationAttributes> implements EmailConfigAttributes {
  public id!: string;
  public service!: string;
  public host!: string;
  public port!: number;
  public secure!: boolean;
  public user!: string;
  public password!: string;
  public from_name!: string;
  public from_email!: string;
  public is_active!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

EmailConfig.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false
    },
    service: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'gmail'
    },
    host: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'smtp.gmail.com'
    },
    port: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 587
    },
    secure: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    user: {
      type: DataTypes.STRING,
      allowNull: false
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    from_name: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'TrustGuard AI'
    },
    from_email: {
      type: DataTypes.STRING,
      allowNull: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    modelName: 'EmailConfig',
    tableName: 'email_configs',
    timestamps: true,
    underscored: true
  }
);