// ===== SECURITY MIDDLEWARE =====
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const xss = require('xss-clean');
const hpp = require('hpp');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// ===== 1. RATE LIMITING =====
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests, please try again later.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: function(req) {
        // Skip rate limiting for certain IPs (whitelist)
        const whitelist = ['127.0.0.1', '::1'];
        return whitelist.includes(req.ip);
    }
});

// ===== 2. STRICTER RATE LIMIT FOR CONTACT FORM =====
const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // 5 contact form submissions per hour
    message: {
        error: 'Too many contact requests. Please try again in 1 hour.'
    }
});

// ===== 3. HELMET (Security Headers) =====
const securityHeaders = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:"],
            connectSrc: ["'self'"]
        }
    },
    xssFilter: true,
    noSniff: true,
    frameguard: {
        action: 'deny'
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    }
});

// ===== 4. CORS =====
const corsOptions = {
    origin: ['https://mddilkash.com', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200
};

// ===== 5. JWT Authentication =====
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';
const TOKEN_EXPIRY = '7d';

// Generate JWT Token
function generateToken(userId, email) {
    return jwt.sign(
        { userId, email },
        JWT_SECRET,
        { expiresIn: TOKEN_EXPIRY }
    );
}

// Verify JWT Token
function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
}

// ===== 6. CSRF Protection =====
function generateCSRFToken() {
    return crypto.randomBytes(32).toString('hex');
}

// CSRF Middleware
function csrfProtection(req, res, next) {
    const csrfToken = req.cookies['csrf-token'] || generateCSRFToken();
    res.cookie('csrf-token', csrfToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict'
    });
    req.csrfToken = csrfToken;
    next();
}

// ===== 7. Request Validation Middleware =====
function validateContactRequest(req, res, next) {
    const { name, email, message } = req.body;
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email address' });
    }
    
    // Validate name (no special characters)
    const nameRegex = /^[a-zA-Z\s\-']{2,50}$/;
    if (!name || !nameRegex.test(name.trim())) {
        return res.status(400).json({ error: 'Invalid name' });
    }
    
    // Validate message (no HTML/script injection)
    const cleanMessage = message.replace(/[<>]/g, '');
    if (cleanMessage.length < 5 || cleanMessage.length > 1000) {
        return res.status(400).json({ error: 'Message must be between 5 and 1000 characters' });
    }
    
    req.body.message = cleanMessage;
    req.body.name = name.trim();
    next();
}

// ===== 8. XSS Protection =====
function xssProtection(req, res, next) {
    // Sanitize input to prevent XSS
    for (let key in req.body) {
        if (typeof req.body[key] === 'string') {
            req.body[key] = req.body[key]
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }
    }
    next();
}

// ===== 9. Sanitize Middleware =====
const sanitize = require('express-validator').sanitize;

// ===== 10. User-Agent Filtering =====
function blockMaliciousUserAgents(req, res, next) {
    const userAgent = req.headers['user-agent'] || '';
    const maliciousAgents = [
        'bot', 'spider', 'crawler', 'scanner',
        'curl', 'wget', 'python', 'java',
        'perl', 'ruby', 'php', 'nikto',
        'sqlmap', 'nmap', 'nessus'
    ];
    
    if (maliciousAgents.some(agent => userAgent.toLowerCase().includes(agent))) {
        return res.status(403).json({ error: 'Access denied' });
    }
    next();
}

// ===== 11. IP Blacklisting =====
const blacklistedIPs = new Set();

function blockBlacklistedIPs(req, res, next) {
    const ip = req.ip || req.connection.remoteAddress;
    if (blacklistedIPs.has(ip)) {
        return res.status(403).json({ error: 'Access denied' });
    }
    next();
}

// ===== EXPORT MIDDLEWARES =====
module.exports = {
    limiter,
    contactLimiter,
    securityHeaders,
    corsOptions,
    generateToken,
    verifyToken,
    csrfProtection,
    validateContactRequest,
    xssProtection,
    blockMaliciousUserAgents,
    blockBlacklistedIPs,
    generateCSRFToken
};