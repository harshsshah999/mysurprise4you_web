require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { sequelize, User, Booking, Slide } = require('./models');
const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/bookings');
const slideRoutes = require('./routes/slides');
const { sequelize: configSequelize } = require('./config/database');
const { validateEnvironment, securityHeaders } = require('./config/security');

const app = express();

// Database Connection
async function initializeDatabase() {
  try {
    // Sync database with alter option to automatically update schema
    await configSequelize.sync({ alter: true });
    console.log('Database synchronized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
}

// Validate environment variables
validateEnvironment();

// Initialize database
initializeDatabase();

// Security Middleware
app.use(helmet(securityHeaders));

// Rate limiting - More lenient for development
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs (increased for development)
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Auth rate limiting - More lenient for development
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 auth requests per windowMs (increased for development)
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true,
});
app.use('/api/auth', authLimiter);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
if (!process.env.SESSION_SECRET) {
  console.error('CRITICAL: SESSION_SECRET environment variable is required');
  process.exit(1);
}

const sessionConfig = {
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // Only use secure cookies in production
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: 'strict' // Strict CSRF protection
  }
};

// Use secure cookies in production
if (app.get('env') === 'production') {
  app.set('trust proxy', 1); // trust first proxy
  sessionConfig.cookie.secure = true; // serve secure cookies
}

app.use(session(sessionConfig));

// Passport Configuration
passport.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
}, async (email, password, done) => {
  try {
    const user = await User.findOne({ 
      where: { 
        email,
        deleted_at: null // Only check for non-deleted users
      }
    });
    if (!user) {
      return done(null, false, { message: 'Invalid credentials' });
    }
    if (!user.validPassword(password)) {
      return done(null, false, { message: 'Invalid credentials' });
    }
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

// User cache to prevent repeated database queries
const userCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Export userCache for use in other modules
module.exports.userCache = userCache;

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    // Check cache first
    const cached = userCache.get(id);
    if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
      return done(null, cached.user);
    }
    
    const user = await User.findByPk(id);
    if (!user) {
      return done(null, false);
    }
    
    // Cache the user
    userCache.set(id, {
      user: user,
      timestamp: Date.now()
    });
    
    done(null, user);
  } catch (err) {
    done(err);
  }
});

app.use(passport.initialize());
app.use(passport.session());

// Set view engine and views directory
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'html');
app.engine('html', require('ejs').renderFile);

// Serve static files from public directory only
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/slides', slideRoutes);

// Page Routes
app.get('/', (req, res) => {
  res.render('index');
});

app.get('/auth', (req, res) => {
  // Redirect to dashboard if already authenticated
  if (req.isAuthenticated()) {
    return res.redirect('/dashboard.html');
  }
  res.sendFile(path.join(__dirname, 'public', 'auth.html'));
});

app.get('/auth.html', (req, res) => {
  // Redirect to dashboard if already authenticated
  if (req.isAuthenticated()) {
    return res.redirect('/dashboard.html');
  }
  res.sendFile(path.join(__dirname, 'public', 'auth.html'));
});

app.get('/dashboard', (req, res) => {
  // Redirect to auth if not authenticated
  if (!req.isAuthenticated()) {
    return res.redirect('/auth.html');
  }
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/dashboard.html', (req, res) => {
  // Redirect to auth if not authenticated
  if (!req.isAuthenticated()) {
    return res.redirect('/auth.html');
  }
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Error handling middleware
app.use((req, res, next) => {
  res.status(404).render('404');
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('500');
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${app.get('env')} mode`);
});