const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const mysql = require('mysql2');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Middleware
app.use(express.static('public'));
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '7995437205@025Th', // Replace with your MySQL password
    database: 'chat_app'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to database as id ' + db.threadId);
});

// Create messages table if not exists (add id column)
const createTableQuery = `
    CREATE TABLE IF NOT EXISTS messages (
        id VARCHAR(255) PRIMARY KEY,
        user_name VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        message_time VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
`;

db.execute(createTableQuery, (err) => {
    if (err) {
        console.error('Error creating table:', err);
    } else {
        console.log('Messages table ready');
    }
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('New user connected:', socket.id);

    // Load previous messages
    db.execute('SELECT id, user_name, message, message_time FROM messages ORDER BY created_at DESC LIMIT 50', (err, results) => {
        if (!err) {
            socket.emit('loadMessages', results.reverse());
        }
    });

    // Handle new message
    socket.on('message', (data) => {
        console.log('Message received:', data);
        
        // Check if message already exists (prevent duplicates)
        const checkQuery = 'SELECT id FROM messages WHERE id = ?';
        db.execute(checkQuery, [data.id], (err, results) => {
            if (err) {
                console.error('Error checking message:', err);
                return;
            }
            
            if (results.length === 0) {
                // Save to database only if it doesn't exist
                const query = 'INSERT INTO messages (id, user_name, message, message_time) VALUES (?, ?, ?, ?)';
                db.execute(query, [data.id, data.user, data.message, data.time], (err) => {
                    if (err) {
                        console.error('Error saving message:', err);
                    }
                });
            }
            
            // Always broadcast to other clients (excluding sender)
            socket.broadcast.emit('message', data);
        });
    });

    // Handle typing indicators
    socket.on('typing', (data) => {
        socket.broadcast.emit('userTyping', data);
    });

    socket.on('stopTyping', () => {
        socket.broadcast.emit('userStopTyping');
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// API route to get messages
app.get('/api/messages', (req, res) => {
    db.execute('SELECT id, user_name, message, message_time FROM messages ORDER BY created_at DESC LIMIT 50', (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Database error' });
        } else {
            res.json(results.reverse());
        }
    });
});

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});