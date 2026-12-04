const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
contentSecurityPolicy: false
}));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
res.json({
status: 'OK',
timestamp: new Date().toISOString(),
uptime: process.uptime()
});
});

app.get('/sitemap.xml', (req, res) => {
res.sendFile(path.join(__dirname, 'public', 'sitemap.xml'));
});

app.get('/robots.txt', (req, res) => {
res.sendFile(path.join(__dirname, 'public', 'robots.txt'));
});

app.use((req, res) => {
res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((err, req, res, next) => {
console.error('Error:', err);
res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
console.log(`🚀 Portfolio running on http://localhost:${PORT}`);
console.log(`📁 Serving files from: ${path.join(__dirname, 'public')}`);
console.log(`✅ Health check: http://localhost:${PORT}/api/health`);
});