# Setup Instructions - Indian Festival Reminder App

Follow these steps to get the app running and sending real emails!

## 📋 Prerequisites

- Node.js installed (version 14 or higher)
- A valid email account (Gmail, SendGrid, or AWS SES)

## 🚀 Quick Start

### Step 1: Install Dependencies

Open terminal in the project folder and run:

```bash
npm install
```

This will install all required packages:
- express (web server)
- nodemailer (email sending)
- better-sqlite3 (database)
- node-cron (scheduled tasks)
- cors, dotenv (utilities)

### Step 2: Configure Email Service

**Choose your email provider and follow the instructions:**

#### Option A: Gmail (Easiest - Recommended for Testing)

1. **Create `.env` file** in the project root with this content:

```env
PORT=3000
EMAIL_SERVICE=gmail
EMAIL_USER=your.email@gmail.com
EMAIL_PASSWORD=your-app-password-here
REMINDER_DAYS_BEFORE=3
DATABASE_PATH=./festival_reminders.db
```

2. **Get Gmail App Password:**
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Enable "2-Step Verification" (required)
   - Go to "App passwords"
   - Select app: "Mail" and device: "Other (Custom name)"
   - Copy the 16-character password
   - Paste it as `EMAIL_PASSWORD` in your `.env` file

3. **Important:** Use the app password, NOT your regular Gmail password!

#### Option B: SendGrid (Best for Production)

1. **Sign up** at [sendgrid.com](https://sendgrid.com) (Free: 100 emails/day)

2. **Get API Key:**
   - Go to Settings → API Keys
   - Create new API Key with "Mail Send" permissions
   - Copy the key

3. **Create `.env` file:**

```env
PORT=3000
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=your-api-key-here
EMAIL_FROM=noreply@yourdomain.com
REMINDER_DAYS_BEFORE=3
DATABASE_PATH=./festival_reminders.db
```

#### Option C: AWS SES (For Large Scale)

```env
PORT=3000
EMAIL_SERVICE=ses
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
EMAIL_FROM=noreply@yourdomain.com
REMINDER_DAYS_BEFORE=3
DATABASE_PATH=./festival_reminders.db
```

### Step 3: Start the Server

Run the server:

```bash
npm start
```

You should see:

```
╔══════════════════════════════════════════════╗
║   🎉 Festival Reminder Server Started       ║
║                                              ║
║   🌐 Server: http://localhost:3000          ║
║   📧 API: http://localhost:3000/api         ║
║   ⏰ Cron job: Running at 9:00 AM daily     ║
╚══════════════════════════════════════════════╝
```

### Step 4: Open the App

Open your browser and go to:
```
http://localhost:3000
```

### Step 5: Test Email Functionality

Before subscribing, test that emails work:

**Option 1: Use the browser console**

Open browser console (F12) and run:

```javascript
fetch('http://localhost:3000/api/test-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'your@email.com' })
})
.then(r => r.json())
.then(d => console.log(d));
```

**Option 2: Use curl in terminal**

```bash
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com"}'
```

Check your inbox (and spam folder) for the test email!

### Step 6: Subscribe to Festivals

1. Enter your email address on the website
2. Select festivals you want reminders for
3. Click "Save Reminders"
4. Check your email for a confirmation

## 📧 How Email Reminders Work

1. **Immediate Confirmation**: When you subscribe, you get a confirmation email listing your selected festivals

2. **Automated Reminders**: A background job runs every day at 9:00 AM and:
   - Checks for festivals coming up in the next 3 days
   - Sends reminder emails to subscribed users
   - Marks reminders as sent to avoid duplicates

3. **Beautiful HTML Emails**: All emails use responsive HTML templates with:
   - Colorful headers
   - Festival details
   - Countdown to the date

## 🧪 Testing Reminders

Want to test reminders without waiting? Here's how:

### Method 1: Manually Trigger Reminders

```bash
curl -X POST http://localhost:3000/api/send-reminders
```

This will check for upcoming festivals and send any due reminders.

### Method 2: Subscribe to Past Festivals

Temporarily edit `database.js` and change a festival date to 3 days from today, then:
1. Subscribe to that festival
2. Run manual trigger above
3. Check your email!

## 🔧 Troubleshooting

### "Unable to connect to server" error

**Problem**: Frontend can't reach backend  
**Solution**: Make sure you ran `npm start` and the server is running at port 3000

### "Failed to send email" error

**Problem**: Email configuration is wrong  
**Solutions**:
1. Check `.env` file exists and has correct credentials
2. For Gmail: Use app password, not regular password
3. For Gmail: Make sure 2-Step Verification is enabled
4. Check server terminal for detailed error messages

### Emails going to spam

**Problem**: First emails often go to spam  
**Solutions**:
1. Check spam folder and mark as "Not Spam"
2. Add sender to your contacts
3. For production, use SendGrid or AWS SES with verified domain

### Database errors

**Problem**: Database corruption  
**Solution**: Delete `festival_reminders.db` and restart server (it will recreate)

```bash
rm festival_reminders.db
npm start
```

## 📊 API Endpoints Reference

### Subscribe to Festivals
```
POST /api/subscribe
Body: { "email": "user@example.com", "festivalIds": [1, 4, 22] }
```

### Get User's Subscriptions
```
GET /api/subscriptions/:email
```

### Test Email
```
POST /api/test-email
Body: { "email": "user@example.com" }
```

### Send Reminders Manually
```
POST /api/send-reminders
```

### Health Check
```
GET /api/health
```

## 🎯 Next Steps

Once everything is working:

1. **Customize reminder timing**: Edit `REMINDER_DAYS_BEFORE` in `.env`
2. **Change schedule**: Edit cron expression in `server.js`
3. **Add more festivals**: Edit `database.js`
4. **Deploy to production**: See README.md for deployment guide

## 🆘 Still Having Issues?

1. Check the server terminal for error messages
2. Check browser console (F12) for frontend errors
3. Verify `.env` file is in the correct location (project root)
4. Make sure email credentials are correct
5. Try the test email endpoint first before subscribing

## 🎉 Success!

Once you see "✓ Test email sent" in the terminal and receive the email, you're all set! Users can now subscribe and will automatically receive reminders 3 days before each festival.

Happy coding! 🚀

