// config/security.js
// Security configuration and validation

const crypto = require('crypto');

// Validate environment variables
function validateEnvironment() {
  const requiredVars = {
    SESSION_SECRET: {
      required: true,
      minLength: 32,
      description: 'Session secret for cookie encryption'
    },
    DB_NAME: {
      required: true,
      description: 'Database name'
    },
    DB_USER: {
      required: true,
      description: 'Database username'
    },
    DB_PASSWORD: {
      required: false,
      description: 'Database password (optional for development)'
    },
    DB_HOST: {
      required: true,
      description: 'Database host'
    }
  };

  const missing = [];
  const invalid = [];

  for (const [varName, config] of Object.entries(requiredVars)) {
    const value = process.env[varName];
    
    if (config.required && !value) {
      missing.push(varName);
    }
    
    if (value && config.minLength && value.length < config.minLength) {
      invalid.push(`${varName} (minimum ${config.minLength} characters)`);
    }
  }

  if (missing.length > 0) {
    console.error('❌ CRITICAL: Missing required environment variables:');
    missing.forEach(varName => {
      const config = requiredVars[varName];
      console.error(`   - ${varName}: ${config.description}`);
    });
    process.exit(1);
  }

  if (invalid.length > 0) {
    console.error('❌ CRITICAL: Invalid environment variables:');
    invalid.forEach(issue => console.error(`   - ${issue}`));
    process.exit(1);
  }

  console.log('✅ Environment variables validated successfully');
}

// Generate a secure session secret
function generateSessionSecret() {
  return crypto.randomBytes(64).toString('hex');
}

// Security headers configuration
const securityHeaders = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net", "https://fonts.googleapis.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.gstatic.com"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
};

module.exports = {
  validateEnvironment,
  generateSessionSecret,
  securityHeaders
};
