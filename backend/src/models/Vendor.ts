import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection';

interface VendorAttributes {
  id: string;
  name: string;
  category: string;
  status: 'pending' | 'in-review' | 'approved' | 'rejected';
  risk_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  last_assessment: string;
  contact_email: string;
  industry: string;
  contact_person?: string;
  contact_phone?: string;
  address_street?: string;
  address_city?: string;
  address_state?: string;
  address_country?: string;
  address_postal_code?: string;
}

interface VendorCreationAttributes extends Optional<VendorAttributes, 'id' | 'last_assessment' | 'risk_score' | 'risk_level'> {}

export class Vendor extends Model<VendorAttributes, VendorCreationAttributes> implements VendorAttributes {
  public id!: string;
  public name!: string;
  public category!: string;
  public status!: 'pending' | 'in-review' | 'approved' | 'rejected';
  public risk_score!: number;
  public risk_level!: 'low' | 'medium' | 'high' | 'critical';
  public last_assessment!: string;
  public contact_email!: string;
  public industry!: string;
  public contact_person?: string;
  public contact_phone?: string;
  public address_street?: string;
  public address_city?: string;
  public address_state?: string;
  public address_country?: string;
  public address_postal_code?: string;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Vendor.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'in-review', 'approved', 'rejected'),
      defaultValue: 'pending'
    },
    risk_score: {
      type: DataTypes.INTEGER,
      defaultValue: 50
    },
    risk_level: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      defaultValue: 'medium'
    },
    last_assessment: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    contact_email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    industry: {
      type: DataTypes.STRING,
      allowNull: false
    },
    contact_person: {
      type: DataTypes.STRING
    },
    contact_phone: {
      type: DataTypes.STRING
    },
    address_street: {
      type: DataTypes.STRING
    },
    address_city: {
      type: DataTypes.STRING
    },
    address_state: {
      type: DataTypes.STRING
    },
    address_country: {
      type: DataTypes.STRING
    },
    address_postal_code: {
      type: DataTypes.STRING
    }
  },
  {
    sequelize,
    modelName: 'Vendor',
    tableName: 'vendors',
    timestamps: true,
    underscored: true
  }
);