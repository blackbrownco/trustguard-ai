import { Vendor } from '../models/Vendor';
import { Assessment } from '../models/Assessment';
import { Question } from '../models/Question';
import { User } from '../models/User';
import { Role } from '../models/Role';
import { EmailConfig } from '../models/EmailConfig';

// Define associations
Vendor.hasMany(Assessment, {
  foreignKey: 'vendor_id',
  as: 'assessments'
});

Assessment.belongsTo(Vendor, {
  foreignKey: 'vendor_id',
  as: 'vendor'
});

User.belongsTo(Role, {
  foreignKey: 'role_id',
  as: 'role'
});

Role.hasMany(User, {
  foreignKey: 'role_id',
  as: 'users'
});

export { Vendor, Assessment, Question, User, Role, EmailConfig };