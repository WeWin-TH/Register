require('dotenv').config();
const express = require('express');
const multer = require('multer');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error('Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
    process.exit(1);
}

app.post('/submit-form', upload.single('line_qr'), async (req, res) => {
    try {
        const { fullName, lineId, capital, stockGroup, tradingStyle } = req.body;
        const file = req.file;

        const messageText = `
*🎉 WE WIN - New Registration! 🎉*
*👤 ชื่อ-นามสกุล:* ${fullName}
*📱 Line ID:* ${lineId || 'ไม่ได้ระบุ'}
*💰 เงินทุนพร้อมเทรด:* ${Number(capital).toLocaleString()} บาท
*📈 กลุ่มหุ้นที่สนใจ:* ${stockGroup}
*📊 สไตล์การเทรด:* ${tradingStyle}
        `;

        const telegramApi = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`;

        if (file) {
            const formData = new FormData();
            formData.append('chat_id', TELEGRAM_CHAT_ID);
            formData.append('photo', fs.createReadStream(file.path));
            formData.append('caption', messageText);
            formData.append('parse_mode', 'Markdown');

            await axios.post(`${telegramApi}/sendPhoto`, formData, { headers: formData.getHeaders() });
            fs.unlinkSync(file.path);
        } else {
            await axios.post(`${telegramApi}/sendMessage`, {
                chat_id: TELEGRAM_CHAT_ID,
                text: messageText,
                parse_mode: 'Markdown'
            });
        }

        res.json({ success: true, message: 'Form submitted!' });
    } catch (err) {
        console.error(err);
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).json({ success: false, message: 'Error sending message' });
    }
});

app.listen(port, () => console.log(`Backend running at http://localhost:${port}`));
