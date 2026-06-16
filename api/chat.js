module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
    }

    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    const https = require('https');
    const token = process.env.COZE_PAT_TOKEN;
    if (!token) {
        res.status(500).json({ error: '服务端未配置 COZE_PAT_TOKEN 环境变量' });
        return;
    }

    try {
        const body = JSON.stringify(req.body);
        const options = {
            hostname: '3z53666jm6.coze.site',
            port: 443,
            path: '/stream_run',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Content-Length': Buffer.byteLength(body)
            }
        };

        const proxyReq = https.request(options, (proxyRes) => {
            res.setHeader('Content-Type', proxyRes.headers['content-type'] || 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            proxyRes.pipe(res);
        });

        proxyReq.on('error', (err) => {
            res.status(502).json({ error: '代理请求失败: ' + err.message });
        });

        proxyReq.write(body);
        proxyReq.end();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
