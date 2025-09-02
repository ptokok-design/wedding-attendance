const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 中間件
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// 數據文件路徑
const attendanceFile = 'attendance.json';
const messagesFile = 'messages.json';

// 初始化數據文件
async function initializeDataFiles() {
    try {
        // 檢查並創建參加數據文件
        try {
            await fs.access(attendanceFile);
        } catch {
            await fs.writeFile(attendanceFile, JSON.stringify({
                attending: 0,
                notAttending: 0,
                total: 0,
                responses: []
            }));
        }
        
        // 檢查並創建留言數據文件
        try {
            await fs.access(messagesFile);
        } catch {
            await fs.writeFile(messagesFile, JSON.stringify([]));
        }
    } catch (error) {
        console.error('初始化數據文件失敗:', error);
    }
}

// 讀取參加數據
async function readAttendanceData() {
    try {
        const data = await fs.readFile(attendanceFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('讀取參加數據失敗:', error);
        return {
            attending: 0,
            notAttending: 0,
            total: 0,
            responses: []
        };
    }
}

// 寫入參加數據
async function writeAttendanceData(data) {
    try {
        await fs.writeFile(attendanceFile, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('寫入參加數據失敗:', error);
        throw error;
    }
}

// 讀取留言數據
async function readMessagesData() {
    try {
        const data = await fs.readFile(messagesFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('讀取留言數據失敗:', error);
        return [];
    }
}

// 寫入留言數據
async function writeMessagesData(data) {
    try {
        await fs.writeFile(messagesFile, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('寫入留言數據失敗:', error);
        throw error;
    }
}

// API路由

// 獲取參加統計
app.get('/api/attendance', async (req, res) => {
    try {
        const data = await readAttendanceData();
        res.json({
            attending: data.attending,
            notAttending: data.notAttending,
            total: data.total
        });
    } catch (error) {
        console.error('獲取參加統計失敗:', error);
        res.status(500).json({ error: '獲取統計失敗' });
    }
});

// 獲取詳細參加回應數據
app.get('/api/attendance/detailed', async (req, res) => {
    try {
        const data = await readAttendanceData();
        res.json({
            attending: data.attending,
            notAttending: data.notAttending,
            total: data.total,
            responses: data.responses || []
        });
    } catch (error) {
        console.error('獲取詳細參加數據失敗:', error);
        res.status(500).json({ error: '獲取詳細數據失敗' });
    }
});

// 提交參加回應
app.post('/api/respond', async (req, res) => {
    try {
        const { name, attending, phone, familyQuantity = 0, petQuantity = 0, message } = req.body;
        
        if (!name) {
            return res.status(400).json({ error: '姓名是必填項' });
        }
        
        const data = await readAttendanceData();
        
        // 添加新回應
        const newResponse = {
            name,
            attending,
            phone: phone || '',
            familyQuantity: familyQuantity || 0,
            petQuantity: petQuantity || 0,
            message: message || '',
            timestamp: new Date().toISOString()
        };
        
        data.responses.push(newResponse);
        
        // 更新統計
        if (attending) {
            data.attending += 1 + parseInt(familyQuantity || 0);
        } else {
            data.notAttending += 1;
        }
        data.total += 1;
        
        await writeAttendanceData(data);
        
        res.json({
            success: true,
            message: '回應提交成功',
            data: newResponse
        });
        
    } catch (error) {
        console.error('提交參加回應失敗:', error);
        res.status(500).json({ error: '提交失敗' });
    }
});

// 獲取留言列表
app.get('/api/messages', async (req, res) => {
    try {
        const messages = await readMessagesData();
        res.json(messages);
    } catch (error) {
        console.error('獲取留言失敗:', error);
        res.status(500).json({ error: '獲取留言失敗' });
    }
});

// 提交新留言
app.post('/api/messages', async (req, res) => {
    try {
        const { name, message } = req.body;
        
        if (!name || !message) {
            return res.status(400).json({ error: '姓名和留言內容都是必填項' });
        }
        
        const messages = await readMessagesData();
        
        const newMessage = {
            id: Date.now(),
            name,
            message,
            timestamp: new Date().toISOString()
        };
        
        messages.push(newMessage);
        await writeMessagesData(messages);
        
        res.json({
            success: true,
            message: '留言提交成功',
            data: newMessage
        });
        
    } catch (error) {
        console.error('提交留言失敗:', error);
        res.status(500).json({ error: '提交留言失敗' });
    }
});

// 主頁路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 重定向 /admin 到主頁
app.get('/admin', (req, res) => {
    res.redirect('/');
});

// 啟動服務器
async function startServer() {
    await initializeDataFiles();
    
    app.listen(PORT, () => {
        console.log(`服務器運行在 http://localhost:${PORT}`);
        console.log('API端點:');
        console.log('  GET  /api/attendance - 獲取參加統計');
        console.log('  GET  /api/attendance/detailed - 獲取詳細參加回應數據');
        console.log('  POST /api/respond - 提交參加回應');
        console.log('  GET  /api/messages - 獲取留言列表');
        console.log('  POST /api/messages - 提交新留言');
    });
}

startServer().catch(console.error);
