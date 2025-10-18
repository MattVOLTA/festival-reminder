const nodemailer = require('nodemailer');
require('dotenv').config();

let transporter;

// Initialize email transporter based on configuration
function initTransporter() {
    const service = process.env.EMAIL_SERVICE || 'gmail';

    if (service === 'gmail') {
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    } else if (service === 'sendgrid') {
        transporter = nodemailer.createTransport({
            host: 'smtp.sendgrid.net',
            port: 587,
            auth: {
                user: 'apikey',
                pass: process.env.SENDGRID_API_KEY
            }
        });
    } else if (service === 'ses') {
        const aws = require('@aws-sdk/client-ses');
        const { defaultProvider } = require('@aws-sdk/credential-provider-node');
        
        const ses = new aws.SES({
            apiVersion: '2010-12-01',
            region: process.env.AWS_REGION,
            defaultProvider
        });

        transporter = nodemailer.createTransport({
            SES: { ses, aws }
        });
    } else {
        console.warn('⚠️  No valid email service configured. Emails will not be sent.');
        transporter = null;
    }

    return transporter;
}

// Send confirmation email after subscription
async function sendConfirmationEmail(email, festivals) {
    if (!transporter) initTransporter();
    if (!transporter) {
        console.log('Email service not configured - skipping confirmation email');
        return;
    }

    const festivalList = festivals.map(f => 
        `• ${f.name} - ${formatDate(f.date)}`
    ).join('\n');

    const mailOptions = {
        from: process.env.EMAIL_USER || process.env.EMAIL_FROM,
        to: email,
        subject: '🎉 Festival Reminder Subscription Confirmed',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
                <div style="background: linear-gradient(135deg, #ff9933 0%, #ff6b9d 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Festival Reminder</h1>
                </div>
                
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <h2 style="color: #1f2937; margin-top: 0;">Subscription Confirmed!</h2>
                    
                    <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
                        Thank you for subscribing to Indian Festival Reminders! You will receive email notifications 
                        <strong>3 days before</strong> each of your selected festivals.
                    </p>

                    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #1f2937; margin-top: 0;">Your Selected Festivals:</h3>
                        <div style="color: #374151; font-size: 15px; line-height: 1.8; white-space: pre-line;">
${festivalList}
                        </div>
                    </div>

                    <p style="color: #6b7280; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                        Never miss a celebration! We'll remind you before each festival so you can prepare and participate.
                    </p>

                    <p style="color: #9ca3af; font-size: 12px; margin-top: 20px; text-align: center;">
                        To unsubscribe, please contact us or update your preferences.
                    </p>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✓ Confirmation email sent to ${email}`);
    } catch (error) {
        console.error(`✗ Failed to send confirmation email to ${email}:`, error.message);
        throw error;
    }
}

// Send reminder email before festival
async function sendReminderEmail(email, festivalName, festivalDate, description) {
    if (!transporter) initTransporter();
    if (!transporter) {
        console.log('Email service not configured - skipping reminder email');
        return;
    }

    const daysUntil = getDaysUntil(festivalDate);
    const formattedDate = formatDate(festivalDate);

    const mailOptions = {
        from: process.env.EMAIL_USER || process.env.EMAIL_FROM,
        to: email,
        subject: `🔔 Reminder: ${festivalName} is coming up!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
                <div style="background: linear-gradient(135deg, #ff9933 0%, #ff6b9d 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🔔 Festival Reminder</h1>
                </div>
                
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <h2 style="color: #1f2937; margin-top: 0;">${festivalName}</h2>
                    
                    <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
                        <p style="font-size: 18px; font-weight: bold; color: #92400e; margin: 0;">
                            📅 ${formattedDate}
                        </p>
                        <p style="font-size: 24px; font-weight: bold; color: #b45309; margin: 10px 0 0 0;">
                            ${daysUntil === 0 ? 'Today!' : daysUntil === 1 ? 'Tomorrow!' : `In ${daysUntil} days`}
                        </p>
                    </div>

                    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                        ${description}
                    </p>

                    <div style="background: #f3f4f6; padding: 15px; border-left: 4px solid #ff9933; border-radius: 4px; margin: 20px 0;">
                        <p style="color: #374151; margin: 0; font-size: 14px;">
                            💡 <strong>Tip:</strong> Start preparing for the celebrations and gather with your loved ones!
                        </p>
                    </div>

                    <p style="color: #6b7280; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
                        Happy celebrating! 🎊
                    </p>

                    <p style="color: #9ca3af; font-size: 12px; margin-top: 20px; text-align: center;">
                        You're receiving this because you subscribed to Indian Festival Reminders.<br>
                        To unsubscribe, please contact us.
                    </p>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✓ Reminder email sent to ${email} for ${festivalName}`);
    } catch (error) {
        console.error(`✗ Failed to send reminder email to ${email}:`, error.message);
        throw error;
    }
}

// Send test email
async function sendTestEmail(email) {
    if (!transporter) initTransporter();
    if (!transporter) {
        throw new Error('Email service not configured. Please check your .env file.');
    }

    const mailOptions = {
        from: process.env.EMAIL_USER || process.env.EMAIL_FROM,
        to: email,
        subject: '✅ Test Email - Festival Reminder App',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #ff9933;">✅ Email Configuration Test</h1>
                <p>Congratulations! Your email service is configured correctly.</p>
                <p>You should now be able to send festival reminders.</p>
                <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                    Test sent at: ${new Date().toLocaleString()}
                </p>
            </div>
        `
    };

    await transporter.sendMail(mailOptions);
    console.log(`✓ Test email sent to ${email}`);
}

// Helper functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function getDaysUntil(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const festivalDate = new Date(dateString);
    festivalDate.setHours(0, 0, 0, 0);
    const diffTime = festivalDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

module.exports = {
    sendConfirmationEmail,
    sendReminderEmail,
    sendTestEmail
};

