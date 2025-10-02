// config/database.js
const { Sequelize } = require('sequelize');

// Validate required environment variables
const requiredEnvVars = ['DB_NAME', 'DB_USER', 'DB_HOST'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('CRITICAL: Missing required environment variables:', missingVars.join(', '));
  process.exit(1);
}

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'mysql',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,  // Only log in development
  port: process.env.DB_PORT || 3306,
  define: {
    // Add these options for proper foreign key handling
    timestamps: true,
    underscored: true,
    paranoid: true // This enables soft deletes
  }
});

module.exports = { sequelize };