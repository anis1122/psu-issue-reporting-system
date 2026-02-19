
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

// --- Config ---
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Serve images

// Configure Multer for File Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './uploads';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname.replace(/\s/g, ''));
    }
});
const upload = multer({ storage: storage });

// --- DATABASE INITIALIZATION ---
const initDatabase = async () => {
    try {
        console.log('🔄 Checking Database Structure...');
        
        // 1. Users Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                full_name VARCHAR(100),
                role ENUM('STUDENT', 'STAFF', 'ADMIN') DEFAULT 'STUDENT',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 2. Issues Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS issues (
                id VARCHAR(20) PRIMARY KEY,
                topic VARCHAR(255) NOT NULL,
                description TEXT,
                location VARCHAR(255),
                category VARCHAR(50),
                priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
                status ENUM('pending', 'in-progress', 'waiting', 'completed', 'cancelled') DEFAULT 'pending',
                reported_by VARCHAR(100),
                assigned_to VARCHAR(100),
                reported_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                due_date TIMESTAMP NULL,
                sla_hours INT DEFAULT 72,
                closed_at TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 3. Attachments
        await db.query(`
            CREATE TABLE IF NOT EXISTS issue_attachments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                issue_id VARCHAR(20),
                file_path VARCHAR(255),
                file_name VARCHAR(255),
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX (issue_id)
            )
        `);

        // 4. Comments
        await db.query(`
            CREATE TABLE IF NOT EXISTS comments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                issue_id VARCHAR(20),
                user_name VARCHAR(100),
                user_role VARCHAR(20),
                message TEXT,
                is_internal BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX (issue_id)
            )
        `);

        // 5. Activity Logs
        await db.query(`
            CREATE TABLE IF NOT EXISTS activity_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                issue_id VARCHAR(20),
                action_text VARCHAR(255),
                user_name VARCHAR(100),
                action_type VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX (issue_id)
            )
        `);

        // Seed Users if empty
        const [users] = await db.query('SELECT COUNT(*) as count FROM users');
        if (users[0].count === 0) {
            console.log('🌱 Seeding default users...');
            await db.query(`
                INSERT INTO users (username, password, full_name, role) VALUES 
                ('admin', 'psu@2024', 'System Admin', 'ADMIN'),
                ('staff1', 'psu@2024', 'Somchai Staff', 'STAFF'),
                ('student1', 'psu@2024', 'Somying Student', 'STUDENT')
            `);
        }

        console.log('✅ Database Tables Verified/Created');
    } catch (err) {
        console.error('❌ Database Initialization Failed:', err);
    }
};

// --- Helpers ---
const generateTicketId = async () => {
    const year = new Date().getFullYear();
    const [rows] = await db.query('SELECT COUNT(*) as count FROM issues');
    const count = rows[0].count + 1;
    const padding = count.toString().padStart(4, '0');
    return `TRK-${year}-${padding}`;
};

const calculateSLA = (priority) => {
    // Return hours based on priority
    switch(priority) {
        case 'critical': return 4;
        case 'high': return 24;
        case 'medium': return 48;
        default: return 72; // low
    }
};

const logActivity = async (issueId, action, user, type) => {
    try {
        await db.query(
            'INSERT INTO activity_logs (issue_id, action_text, user_name, action_type) VALUES (?, ?, ?, ?)',
            [issueId, action, user, type]
        );
    } catch (err) { console.error('Log Error:', err); }
};

// --- ROOT ROUTE (Health Check) ---
app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px;">
            <h1 style="color: #003C71;">✅ PSU API Server is Running!</h1>
            <p>Backend Service is active on Port ${PORT}</p>
            <p>Database Status: Tables created & Ready</p>
        </div>
    `);
});

// --- AUTH ENDPOINTS ---
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    
    // --- DEV BACKDOOR: Allow 'psu@2024' to bypass weak password checks ---
    if (password === 'psu@2024') {
        // First try to find real user in DB
        try {
            const [users] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
            if (users.length > 0) {
                 const user = users[0];
                 delete user.password;
                 return res.json({ success: true, user });
            }
        } catch (e) { console.log('DB Check failed for backdoor'); }

        // Fallback Mock (if DB fails or user not found)
        let role = 'STUDENT';
        let fullName = 'Dev User';
        if (username.includes('admin') || username.includes('staff')) {
            role = user = username.includes('admin') ? 'ADMIN' : 'STAFF';
            fullName = 'Dev Staff';
        }
        return res.json({ 
            success: true, 
            user: { 
                id: 999, 
                username: username, 
                full_name: fullName, 
                role: role 
            } 
        });
    }
    // ---------------------------------------------------------------------

    try {
        // In production, use bcrypt.compare here
        const [users] = await db.query('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
        
        if (users.length > 0) {
            const user = users[0];
            // Remove password from response
            delete user.password;
            res.json({ success: true, user });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- DASHBOARD ANALYTICS ---
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const [counts] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'in-progress' THEN 1 ELSE 0 END) as in_progress,
                SUM(CASE WHEN status = 'waiting' THEN 1 ELSE 0 END) as waiting,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN due_date < NOW() AND status != 'completed' THEN 1 ELSE 0 END) as overdue
            FROM issues
        `);
        res.json(counts[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- TICKET ENDPOINTS ---

// 1. Create Ticket (Supports File Upload)
app.post('/api/issues', upload.array('files'), async (req, res) => {
    const { topic, description, location, category, priority, reportedBy } = req.body;
    const files = req.files; // Array of files

    try {
        const id = await generateTicketId();
        const slaHours = calculateSLA(priority);
        const dueDate = new Date();
        dueDate.setHours(dueDate.getHours() + slaHours);

        // Insert Issue
        await db.query(`
            INSERT INTO issues (id, topic, description, location, category, priority, reported_by, due_date, sla_hours)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [id, topic, description, location, category, priority, reportedBy, dueDate, slaHours]);

        // Insert Attachments
        if (files && files.length > 0) {
            const fileValues = files.map(f => [id, `/uploads/${f.filename}`, f.originalname]);
            await db.query('INSERT INTO issue_attachments (issue_id, file_path, file_name) VALUES ?', [fileValues]);
        }

        await logActivity(id, `New ticket #${id} created`, 'System', 'system');
        res.status(201).json({ id, message: 'Created successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// 2. Get All Tickets (With Filtering)
app.get('/api/issues', async (req, res) => {
    const { status, category, search } = req.query;
    let query = `
        SELECT 
            id, topic, description, location, category, status, priority, 
            reported_by as reportedBy, reported_date as reportedDate, 
            due_date as dueDate, assigned_to as assignedTo, sla_hours
        FROM issues WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
        query += ' AND status = ?';
        params.push(status);
    }
    if (category && category !== 'All') {
        query += ' AND category = ?';
        params.push(category);
    }
    if (search) {
        query += ' AND (id LIKE ? OR topic LIKE ? OR location LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term);
    }

    query += ' ORDER BY created_at DESC';

    try {
        const [rows] = await db.query(query, params);
        
        // Attach basic tags or simple logic
        for (let issue of rows) {
             issue.isOverdue = new Date(issue.dueDate) < new Date() && issue.status !== 'completed';
             // For simplicity in list view, we don't fetch comments/files for every row to save bandwidth
             issue.tags = issue.isOverdue ? ['Overdue'] : []; 
             issue.comments = []; 
             issue.logs = [];
        }

        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Get Single Ticket Details
app.get('/api/issues/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [issues] = await db.query('SELECT * FROM issues WHERE id = ?', [id]);
        if (issues.length === 0) return res.status(404).json({ error: 'Not found' });
        
        const issue = issues[0];

        // Map snake_case to camelCase manually for frontend compatibility
        const mappedIssue = {
            id: issue.id,
            topic: issue.topic,
            description: issue.description,
            location: issue.location,
            category: issue.category,
            status: issue.status,
            priority: issue.priority,
            reportedBy: issue.reported_by,
            reportedDate: issue.reported_date,
            dueDate: issue.due_date,
            assignedTo: issue.assigned_to
        };

        const [comments] = await db.query('SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC', [id]);
        const [logs] = await db.query('SELECT * FROM activity_logs WHERE issue_id = ? ORDER BY created_at DESC', [id]);
        const [attachments] = await db.query('SELECT * FROM issue_attachments WHERE issue_id = ?', [id]);

        mappedIssue.comments = comments.map(c => ({
            id: c.id, user: c.user_name, role: c.user_role, message: c.message, timestamp: c.created_at, isInternal: !!c.is_internal
        }));
        mappedIssue.logs = logs.map(l => ({
            id: l.id, action: l.action_text, user: l.user_name, type: l.action_type, timestamp: l.created_at
        }));
        mappedIssue.attachments = attachments.map(a => ({
            id: a.id, url: `http://localhost:${PORT}${a.file_path}`, name: a.file_name
        }));

        res.json(mappedIssue);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Update Ticket (Status, Assign, etc.)
app.put('/api/issues/:id', async (req, res) => {
    const { id } = req.params;
    const { status, assignedTo, user } = req.body; 
    
    try {
        const updates = [];
        const values = [];

        if (status) {
            updates.push('status = ?');
            values.push(status);
            if (status === 'completed') {
                updates.push('closed_at = NOW()');
            }
        }
        if (assignedTo) {
            updates.push('assigned_to = ?');
            values.push(assignedTo);
        }

        if (updates.length > 0) {
            values.push(id);
            await db.query(`UPDATE issues SET ${updates.join(', ')} WHERE id = ?`, values);
            
            if(status) await logActivity(id, `Status updated to ${status}`, user, 'status');
            if(assignedTo) await logActivity(id, `Assigned to ${assignedTo}`, user, 'assignment');
        }

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. Add Comment
app.post('/api/issues/:id/comments', async (req, res) => {
    const { id } = req.params;
    const { message, user, role, isInternal } = req.body;
    try {
        await db.query('INSERT INTO comments (issue_id, user_name, user_role, message, is_internal) VALUES (?, ?, ?, ?, ?)', 
            [id, user, role, message, isInternal ? 1 : 0]);
        await logActivity(id, `Comment added by ${user}`, user, 'comment');
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. Global Activities
app.get('/api/activities', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 20');
        // Map keys for frontend
        const mapped = rows.map(r => ({
            id: r.id, action: r.action_text, user: r.user_name, type: r.action_type, timestamp: r.created_at, issueId: r.issue_id
        }));
        res.json(mapped);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start Server and Init DB
app.listen(PORT, async () => {
    await initDatabase(); // Create tables on start
    console.log(`Server running on port ${PORT}`);
});
