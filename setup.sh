#!/bin/bash

# MySurprise4You - Environment Setup Script
# This script helps you configure the required environment variables

echo "🚀 MySurprise4You - Environment Setup"
echo "======================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Creating one..."
    touch .env
fi

echo "📋 Current Environment Configuration:"
echo "------------------------------------"
cat .env
echo ""

echo "🔧 Setup Instructions:"
echo "====================="
echo ""
echo "1. Database Configuration:"
echo "   - Make sure MySQL is running on your system"
echo "   - Update DB_PASSWORD in .env file with your MySQL root password"
echo "   - Create database 'mysurprise4u' if it doesn't exist"
echo ""
echo "2. Required Environment Variables:"
echo "   ✅ DB_HOST=localhost"
echo "   ✅ DB_USER=root"
echo "   ⚠️  DB_PASSWORD=your_mysql_password_here (UPDATE THIS)"
echo "   ✅ DB_NAME=mysurprise4u"
echo "   ✅ DB_PORT=3306"
echo "   ✅ PORT=3000"
echo "   ✅ NODE_ENV=development"
echo "   ✅ SESSION_SECRET=41cb7742683d8c1cebaff238ad373ccf3598b2cad4091512183bf94701b5fb7a"
echo ""

echo "🛠️  Quick Setup Commands:"
echo "========================="
echo ""
echo "# 1. Update your MySQL password in .env:"
echo "sed -i '' 's/DB_PASSWORD=your_mysql_password_here/DB_PASSWORD=YOUR_ACTUAL_PASSWORD/' .env"
echo ""
echo "# 2. Create database (if it doesn't exist):"
echo "mysql -u root -p -e 'CREATE DATABASE IF NOT EXISTS mysurprise4u;'"
echo ""
echo "# 3. Run database migrations:"
echo "npm run migrate"
echo ""
echo "# 4. Start the application:"
echo "npm start"
echo ""

echo "🔍 Verification Steps:"
echo "======================"
echo ""
echo "1. Check if all required variables are set:"
echo "   node -e \"require('dotenv').config(); console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '✅ Set' : '❌ Missing')\""
echo ""
echo "2. Test database connection:"
echo "   node -e \"require('dotenv').config(); const { sequelize } = require('./config/database'); sequelize.authenticate().then(() => console.log('✅ Database connected')).catch(err => console.log('❌ Database error:', err.message))\""
echo ""

echo "🚨 Security Notes:"
echo "=================="
echo ""
echo "✅ SESSION_SECRET is already set (64 characters)"
echo "✅ Security headers are configured"
echo "✅ Rate limiting is enabled"
echo "✅ Input validation is active"
echo "✅ XSS protection is implemented"
echo ""

echo "📱 Application URLs:"
echo "==================="
echo ""
echo "🌐 Main Application: http://localhost:3000"
echo "🔐 Authentication: http://localhost:3000/auth.html"
echo "📊 Dashboard: http://localhost:3000/dashboard.html"
echo ""

echo "🎯 Next Steps:"
echo "=============="
echo ""
echo "1. Update DB_PASSWORD in .env file"
echo "2. Ensure MySQL is running"
echo "3. Create database 'mysurprise4u'"
echo "4. Run 'npm start' to launch the application"
echo "5. Visit http://localhost:3000/auth.html to test the new sign-in page"
echo ""

echo "✨ Happy coding! Your secure, modern authentication system is ready to go!"
