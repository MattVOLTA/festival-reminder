const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import modules
const db = require('./database');
const emailService = require('./emailService');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

// Initialize database
db.initDatabase();

// ==================== API ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        message: 'Festival Reminder API is running',
        timestamp: new Date().toISOString()
    });
});

// Get all festivals
app.get('/api/festivals', (req, res) => {
    try {
        const festivals = db.getAllFestivals();
        res.json({ success: true, festivals });
    } catch (error) {
        console.error('Error fetching festivals:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch festivals' });
    }
});

// Subscribe to festival reminders
app.post('/api/subscribe', async (req, res) => {
    try {
        const { email, festivalIds } = req.body;

        // Validate input
        if (!email || !festivalIds || !Array.isArray(festivalIds)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Email and festival IDs are required' 
            });
        }

        // Validate email format
        const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid email format' 
            });
        }

        // Save subscriptions
        const result = db.saveSubscriptions(email, festivalIds);

        // Send confirmation email
        const festivals = db.getFestivalsByIds(festivalIds);
        await emailService.sendConfirmationEmail(email, festivals);

        res.json({ 
            success: true, 
            message: `Successfully subscribed to ${festivalIds.length} festivals`,
            subscriptions: result
        });
    } catch (error) {
        console.error('Error subscribing:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to save subscriptions' 
        });
    }
});

// Get subscriptions for an email
app.get('/api/subscriptions/:email', (req, res) => {
    try {
        const { email } = req.params;
        const subscriptions = db.getSubscriptionsByEmail(email);
        res.json({ success: true, subscriptions });
    } catch (error) {
        console.error('Error fetching subscriptions:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch subscriptions' });
    }
});

// Unsubscribe from specific festival
app.delete('/api/unsubscribe/:email/:festivalId', (req, res) => {
    try {
        const { email, festivalId } = req.params;
        db.removeSubscription(email, parseInt(festivalId));
        res.json({ success: true, message: 'Unsubscribed successfully' });
    } catch (error) {
        console.error('Error unsubscribing:', error);
        res.status(500).json({ success: false, error: 'Failed to unsubscribe' });
    }
});

// Unsubscribe from all festivals
app.delete('/api/unsubscribe/:email', (req, res) => {
    try {
        const { email } = req.params;
        db.removeAllSubscriptions(email);
        res.json({ success: true, message: 'Unsubscribed from all festivals' });
    } catch (error) {
        console.error('Error unsubscribing:', error);
        res.status(500).json({ success: false, error: 'Failed to unsubscribe' });
    }
});

// Test email endpoint (for debugging)
app.post('/api/test-email', async (req, res) => {
    try {
        const { email } = req.body;
        await emailService.sendTestEmail(email);
        res.json({ success: true, message: 'Test email sent successfully' });
    } catch (error) {
        console.error('Error sending test email:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to send test email',
            details: error.message 
        });
    }
});

// ==================== SCHEDULED TASKS ====================

// Check and send reminders every day at 9:00 AM
cron.schedule('0 9 * * *', async () => {
    console.log('Running scheduled reminder check...');
    try {
        await sendDueReminders();
    } catch (error) {
        console.error('Error in scheduled task:', error);
    }
});

// Function to send due reminders
async function sendDueReminders() {
    const reminderDays = parseInt(process.env.REMINDER_DAYS_BEFORE) || 3;
    const upcomingReminders = db.getUpcomingReminders(reminderDays);

    console.log(`Found ${upcomingReminders.length} reminders to send`);

    for (const reminder of upcomingReminders) {
        try {
            await emailService.sendReminderEmail(
                reminder.email,
                reminder.festival_name,
                reminder.date,
                reminder.description
            );
            
            // Mark as sent
            db.markReminderSent(reminder.email, reminder.festival_id);
            console.log(`✓ Sent reminder for ${reminder.festival_name} to ${reminder.email}`);
        } catch (error) {
            console.error(`✗ Failed to send reminder to ${reminder.email}:`, error);
        }
    }
}

// Manual trigger endpoint for testing reminders
app.post('/api/send-reminders', async (req, res) => {
    try {
        await sendDueReminders();
        res.json({ success: true, message: 'Reminders processed' });
    } catch (error) {
        console.error('Error sending reminders:', error);
        res.status(500).json({ success: false, error: 'Failed to send reminders' });
    }
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║   🎉 Festival Reminder Server Started       ║
║                                              ║
║   🌐 Server: http://localhost:${PORT}       ║
║   📧 API: http://localhost:${PORT}/api      ║
║   ⏰ Cron job: Running at 9:00 AM daily     ║
╚══════════════════════════════════════════════╝
    `);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down gracefully...');
    db.closeDatabase();
    process.exit(0);
});

