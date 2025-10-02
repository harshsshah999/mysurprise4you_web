#!/usr/bin/env node

// Database Setup Script for MySurprise4You
// This script helps you set up the database and run migrations

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 MySurprise4You - Database Setup');
console.log('==================================');
console.log('');

// Load environment variables
require('dotenv').config();

// Check if .env file exists
if (!fs.existsSync('.env')) {
    console.log('❌ .env file not found!');
    console.log('Please run ./setup.sh first to create the environment file.');
    process.exit(1);
}

// Check required environment variables
const requiredVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missingVars = requiredVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
    console.log('❌ Missing required environment variables:', missingVars.join(', '));
    console.log('Please update your .env file with the required values.');
    process.exit(1);
}

console.log('✅ Environment variables loaded');
console.log('');

// Test database connection
console.log('🔍 Testing database connection...');
try {
    const { sequelize } = require('./config/database');
    
    sequelize.authenticate()
        .then(() => {
            console.log('✅ Database connection successful');
            console.log('');
            
            // Run migrations
            console.log('🔄 Running database migrations...');
            try {
                execSync('npx sequelize-cli db:migrate', { stdio: 'inherit' });
                console.log('✅ Database migrations completed');
                console.log('');
                
                // Check if we need to seed the database
                console.log('🌱 Checking for database seeding...');
                if (fs.existsSync('./seeders')) {
                    try {
                        execSync('npx sequelize-cli db:seed:all', { stdio: 'inherit' });
                        console.log('✅ Database seeding completed');
                    } catch (err) {
                        console.log('⚠️  Database seeding failed (this is optional)');
                    }
                }
                
                console.log('');
                console.log('🎉 Database setup completed successfully!');
                console.log('');
                console.log('📱 You can now start the application with:');
                console.log('   npm start');
                console.log('');
                console.log('🌐 Application URLs:');
                console.log('   Main App: http://localhost:3000');
                console.log('   Auth Page: http://localhost:3000/auth.html');
                console.log('   Dashboard: http://localhost:3000/dashboard.html');
                
            } catch (migrateError) {
                console.log('❌ Migration failed:', migrateError.message);
                console.log('');
                console.log('🛠️  Manual setup required:');
                console.log('1. Make sure MySQL is running');
                console.log('2. Create database manually:');
                console.log(`   mysql -u ${process.env.DB_USER} -p -e "CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME};"`);
                console.log('3. Run migrations manually:');
                console.log('   npx sequelize-cli db:migrate');
            }
        })
        .catch(err => {
            console.log('❌ Database connection failed:', err.message);
            console.log('');
            console.log('🛠️  Troubleshooting steps:');
            console.log('1. Make sure MySQL is running');
            console.log('2. Check your database credentials in .env');
            console.log('3. Verify the database exists:');
            console.log(`   mysql -u ${process.env.DB_USER} -p -e "SHOW DATABASES;"`);
            console.log('4. Create the database if it doesn\'t exist:');
            console.log(`   mysql -u ${process.env.DB_USER} -p -e "CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME};"`);
        });
        
} catch (error) {
    console.log('❌ Error loading database configuration:', error.message);
    console.log('Make sure all dependencies are installed: npm install');
}
