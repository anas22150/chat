const express = require('express');
const multer = require('multer');
const { OpenAI } = require('openai');
const path = require('path');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

// المفتاح المدمج (تم وضعه مباشرة)
const OPENAI_API_KEY = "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";

app.use(express.json({ limit: '50mb' }));
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/api/chat', async (req, res) => {
    const { messages } = req.body;
    if (!OPENAI_API_KEY) return res.status(400).json({ error: 'API key not configured' });
    try {
        const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
        const completion = await openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: messages,
            temperature: 0.7,
        });
        res.json({ reply: completion.choices[0].message.content });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/generate-image', async (req, res) => {
    const { prompt } = req.body;
    if (!OPENAI_API_KEY) return res.status(400).json({ error: 'API key not configured' });
    try {
        const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
        const response = await openai.images.generate({
            model: 'dall-e-3',
            prompt: prompt,
            n: 1,
            size: '1024x1024',
        });
        res.json({ url: response.data[0].url });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/edit-image', upload.single('image'), async (req, res) => {
    const { prompt } = req.body;
    if (!OPENAI_API_KEY) return res.status(400).json({ error: 'API key not configured' });
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    try {
        const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
        const response = await openai.images.edit({
            image: fs.createReadStream(req.file.path),
            prompt: prompt,
            n: 1,
            size: '1024x1024',
        });
        fs.unlink(req.file.path, () => {});
        res.json({ url: response.data[0].url });
    } catch (err) {
        if (req.file) fs.unlink(req.file.path, () => {});
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ خادم ChatGPT المتطور يعمل على http://localhost:${PORT}`));