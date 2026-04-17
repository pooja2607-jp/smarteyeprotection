const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Middleware
app.use(cors()); // Allow requests from any frontend (especially if running from file://)
app.use(express.json()); // Parse JSON payload in requests

// Simple local JSON files to act as our database for the mini project
const EMAILS_FILE = path.join(__dirname, 'emails.json');
const STATS_FILE = path.join(__dirname, 'stats.json');

// Initialize data files if they don't exist
if (!fs.existsSync(EMAILS_FILE)) fs.writeFileSync(EMAILS_FILE, JSON.stringify([]));
if (!fs.existsSync(STATS_FILE)) fs.writeFileSync(STATS_FILE, JSON.stringify([]));

// --- API Endpoints ---

// 0. Health check (easy to test from browser)
app.get('/api/health', (_req, res) => {
    return res.json({ ok: true, service: 'EyeGuard Backend' });
});

// 1. Notify (Email Subscription)
app.post('/api/notify', (req, res) => {
    const { email } = req.body;

    if (!email || !email.includes('@')) {
        return res.status(400).json({ message: 'Invalid email address' });
    }

    try {
        // Read existing emails
        const emails = JSON.parse(fs.readFileSync(EMAILS_FILE, 'utf8'));
        
        // Check if already subscribed
        if (emails.includes(email)) {
            return res.json({ alreadySubscribed: true });
        }

        // Add new email and save
        emails.push(email);
        fs.writeFileSync(EMAILS_FILE, JSON.stringify(emails, null, 2));
        
        console.log(`[+] New subscriber added: ${email}`);
        return res.json({ success: true, alreadySubscribed: false });
    } catch (error) {
        console.error('Error saving email:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});

// 2. Simulator Event (Analytics for Distance)
app.post('/api/simulator/event', (req, res) => {
    const { distanceCm } = req.body;

    if (distanceCm === undefined) {
        return res.status(400).json({ message: 'Distance is required' });
    }

    try {
        // Read existing stats
        const stats = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'));
        
        // Append new event with timestamp
        stats.push({
            timestamp: new Date().toISOString(),
            distanceCm: distanceCm
        });

        // To prevent file from growing endlessly during testing, keep only the last 500 events
        if (stats.length > 500) {
            stats.shift();
        }

        fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2));
        
        return res.json({ success: true });
    } catch (error) {
        console.error('Error saving stat:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});

// Static site (frontend) — same origin as /api in production
app.use(express.static(path.join(__dirname, 'public')));

// Start the server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n=========================================`);
    console.log(`✅ EyeGuard Backend running on port ${PORT}`);
    console.log(`=========================================`);
    console.log(`Ready to receive requests from frontend!`);
});
