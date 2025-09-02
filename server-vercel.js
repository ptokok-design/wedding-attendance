const express = require('express');
const cors = require('cors');

const app = express();

// 中間件
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// 內存數據存儲（Vercel 無服務器環境）
let attendanceData = {
    attending: 0,
    notAttending: 0,
    total: 0,
    responses: []
};

let messagesData = [];

// 獲取參加統計
app.get('/api/attendance', (req, res) => {
    res.json({
        attending: attendanceData.attending,
        notAttending: attendanceData.notAttending,
        total: attendanceData.total
    });
});

// 獲取詳細參加回應數據
app.get('/api/attendance/detailed', (req, res) => {
    res.json(attendanceData);
});

// 提交參加回應
app.post('/api/respond', (req, res) => {
    try {
        const { name, attending, guests, message } = req.body;
        
        if (!name) {
            return res.status(400).json({ error: '姓名是必填的' });
        }
        
        // 檢查是否已經回應過
        const existingResponse = attendanceData.responses.find(r => r.name === name);
        if (existingResponse) {
            return res.status(400).json({ error: '您已經回應過了' });
        }
        
        // 添加新回應
        const response = {
            name,
            attending: attending === 'yes',
            guests: parseInt(guests) || 1,
            message: message || '',
            timestamp: new Date().toISOString()
        };
        
        attendanceData.responses.push(response);
        
        // 更新統計
        if (response.attending) {
            attendanceData.attending += response.guests;
        } else {
            attendanceData.notAttending += response.guests;
        }
        attendanceData.total = attendanceData.attending + attendanceData.notAttending;
        
        res.json({ 
            success: true, 
            message: '回應已成功提交！',
            stats: {
                attending: attendanceData.attending,
                notAttending: attendanceData.notAttending,
                total: attendanceData.total
            }
        });
        
    } catch (error) {
        console.error('提交回應錯誤:', error);
        res.status(500).json({ error: '服務器錯誤' });
    }
});

// 獲取留言列表
app.get('/api/messages', (req, res) => {
    res.json(messagesData);
});

// 提交新留言
app.post('/api/messages', (req, res) => {
    try {
        const { name, message } = req.body;
        
        if (!name || !message) {
            return res.status(400).json({ error: '姓名和留言都是必填的' });
        }
        
        const newMessage = {
            id: Date.now().toString(),
            name,
            message,
            timestamp: new Date().toISOString()
        };
        
        messagesData.push(newMessage);
        
        res.json({ 
            success: true, 
            message: '留言已成功提交！',
            data: newMessage
        });
        
    } catch (error) {
        console.error('提交留言錯誤:', error);
        res.status(500).json({ error: '服務器錯誤' });
    }
});

// 健康檢查
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        data: {
            responses: attendanceData.responses.length,
            messages: messagesData.length
        }
    });
});

// 導出給 Vercel
module.exports = app;
