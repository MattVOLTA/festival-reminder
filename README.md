# Indian Festival Reminder App

A web application that sends email reminders for Indian festivals. Users can subscribe to their favorite festivals and receive notifications 3 days before each celebration.

## Features

- ✅ **50+ Indian Festivals** - Comprehensive list covering all major religions
- 📧 **Email Notifications** - Automatic reminders sent 3 days before festivals
- 🎨 **Beautiful UI** - Clean, modern interface with real-time email validation
- 🔄 **Automated Scheduling** - Cron job runs daily to check and send reminders
- 💾 **SQLite Database** - Lightweight database for storing subscriptions
- 🔐 **Email Validation** - Comprehensive validation with 18 automated tests

## Tech Stack

**Frontend:**
- HTML5
- Tailwind CSS
- Vanilla JavaScript

**Backend:**
- Node.js
- Express.js
- better-sqlite3
- Nodemailer
- node-cron

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Email Service

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Then edit `.env` with your email configuration. Choose one option:

#### Option A: Gmail (Easiest for Testing)

```env
EMAIL_SERVICE=gmail
EMAIL_USER=your.email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
```

**To get Gmail App Password:**
1. Go to your Google Account settings
2. Security → 2-Step Verification (must be enabled)
3. App passwords → Generate new password
4. Copy the 16-character password to `.env`

#### Option B: SendGrid (Recommended for Production)

```env
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=your-sendgrid-api-key
EMAIL_FROM=noreply@yourdomain.com
```

**To get SendGrid API Key:**
1. Sign up at [sendgrid.com](https://sendgrid.com) (free tier: 100 emails/day)
2. Go to Settings → API Keys
3. Create API Key with "Mail Send" permissions
4. Copy to `.env`

#### Option C: AWS SES (For Production at Scale)

```env
EMAIL_SERVICE=ses
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
EMAIL_FROM=noreply@yourdomain.com
```

### 3. Start the Server

**Development mode (auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start at `http://localhost:3000`

## Usage

### Frontend Interface

1. Open `http://localhost:3000` in your browser
2. Enter your email address
3. Select festivals you want reminders for (10 per page)
4. Click "Save Reminders"
5. You'll receive a confirmation email immediately

### API Endpoints

#### Subscribe to Festivals
```bash
POST http://localhost:3000/api/subscribe
Content-Type: application/json

{
  "email": "user@example.com",
  "festivalIds": [1, 4, 22]
}
```

#### Get Subscriptions
```bash
GET http://localhost:3000/api/subscriptions/user@example.com
```

#### Send Test Email
```bash
POST http://localhost:3000/api/test-email
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Trigger Reminders Manually
```bash
POST http://localhost:3000/api/send-reminders
```

## How It Works

### Email Reminders
- A cron job runs every day at 9:00 AM
- Checks for festivals coming up in the next 3 days
- Sends beautiful HTML emails to subscribed users
- Marks reminders as sent to avoid duplicates

### Email Templates
- **Confirmation Email**: Sent immediately upon subscription
- **Reminder Email**: Sent 3 days before each festival
- **Test Email**: For verifying email configuration

### Database Schema

**festivals table:**
- id, name, date, religion, type, description

**subscriptions table:**
- id, email, festival_id, created_at, reminder_sent

## Testing

### Test Email Configuration
```bash
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com"}'
```

### Test Email Validation
Open the browser console when loading `index.html` to see automated validation test results (18 tests).

### Manual Reminder Testing
To test reminders without waiting:
```bash
curl -X POST http://localhost:3000/api/send-reminders
```

## Customization

### Change Reminder Days
Edit `.env`:
```env
REMINDER_DAYS_BEFORE=7  # Send reminders 7 days before
```

### Change Schedule Time
Edit `server.js` (line with `cron.schedule`):
```javascript
// Run at 8:00 AM instead of 9:00 AM
cron.schedule('0 8 * * *', async () => { ... });

// Run every hour
cron.schedule('0 * * * *', async () => { ... });
```

### Add More Festivals
Edit `database.js` and add to the `festivals` array.

## Troubleshooting

### Emails Not Sending

1. **Check email configuration**:
   ```bash
   curl -X POST http://localhost:3000/api/test-email \
     -H "Content-Type: application/json" \
     -d '{"email":"your@email.com"}'
   ```

2. **Check server logs** for error messages

3. **Gmail users**: Make sure you're using an App Password, not your regular password

4. **Check spam folder** - first emails often go to spam

### Database Issues

Delete the database to reset:
```bash
rm festival_reminders.db
# Restart server to recreate
```

### Port Already in Use

Change the port in `.env`:
```env
PORT=3001
```

## Production Deployment

### Recommended Services:
- **Hosting**: Heroku, DigitalOcean, AWS EC2, Railway
- **Email**: SendGrid (100 emails/day free) or AWS SES
- **Database**: Keep SQLite for simplicity or upgrade to PostgreSQL

### Environment Variables for Production:
- Set all `.env` variables in your hosting platform
- Use production email service (SendGrid/SES)
- Enable HTTPS
- Set secure CORS policies

## License

MIT License - feel free to use and modify!

## Support

For issues or questions, check the server logs or API responses for detailed error messages.

