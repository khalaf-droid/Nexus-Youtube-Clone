const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());

// Proxy API requests
app.use('/api', createProxyMiddleware({
    target: 'http://localhost:8000',
    changeOrigin: true
}));

// Serve static files
const staticPath = path.join(__dirname, 'dist/nexus/browser');
app.use(express.static(staticPath));

// Fallback for SPA
app.use((req, res) => {
    res.sendFile(path.join(staticPath, 'index.html'));
});

const PORT = 4200;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
