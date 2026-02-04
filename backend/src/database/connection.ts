import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

// Database configuration
const sequelize = new Sequelize(
  isProduction 
    ? process.env.DB_NAME || 'trustguard'
    : 'trustguard_dev',
  isProduction 
    ? process.env.DB_USER || 'trustguard_user'
    : null,
  isProduction 
    ? process.env.DB_PASSWORD || ''
    : null,
  {
    host: isProduction ? process.env.DB_HOST || 'localhost' : 'localhost',
    port: isProduction ? parseInt(process.env.DB_PORT || '5432') : undefined,
    dialect: process.env.DB_DIALECT || 'sqlite',
    storage: isProduction ? undefined : process.env.DB_STORAGE || './database.sqlite',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true
    }
  }
);

export { sequelize };