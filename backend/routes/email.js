const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

// Email service configurations
const createTransporter = () => {
  const service = process.env.EMAIL_SERVICE?.toLowerCase();

  switch (service) {
    case 'gmail':
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

    case 'sendgrid':
      return nodemailer.createTransport({
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: 'apikey',
          pass: process.env.SENDGRID_API_KEY
        }
      });

    case 'resend':
      return nodemailer.createTransport({
        host: 'smtp.resend.com',
        port: 587,
        secure: false,
        auth: {
          user: 'resend',
          pass: process.env.RESEND_API_KEY
        }
      });

    case 'custom':
      return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });

    default:
      throw new Error('Email service not configured. Please set EMAIL_SERVICE in environment variables.');
  }
};

// Validate email address
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Send summary via email
router.post('/send-summary', async (req, res) => {
  try {
    const { summary, recipients, subject } = req.body;

    // Validation
    if (!summary || typeof summary !== 'string' || summary.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Summary is required and must be a non-empty string' 
      });
    }

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ 
        error: 'At least one recipient email is required' 
      });
    }

    if (recipients.length > 10) {
      return res.status(400).json({ 
        error: 'Maximum 10 recipients allowed' 
      });
    }

    // Validate email addresses
    const validEmails = recipients.filter(email => 
      email && typeof email === 'string' && isValidEmail(email.trim())
    );

    if (validEmails.length === 0) {
      return res.status(400).json({ 
        error: 'No valid email addresses provided' 
      });
    }

    // Create transporter
    let transporter;
    try {
      transporter = createTransporter();
    } catch (error) {
      console.error('Email service configuration error:', error);
      return res.status(500).json({ 
        error: 'Email service not properly configured' 
      });
    }

    // Prepare email content
    const emailSubject = subject || 'AI Generated Summary';
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${emailSubject}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .summary { background: white; padding: 25px; border-radius: 8px; border-left: 4px solid #667eea; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }
          h1 { margin: 0; font-size: 28px; }
          h2 { color: #667eea; margin-top: 0; }
          .timestamp { font-size: 14px; opacity: 0.8; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📄 AI Summary Report</h1>
          <p class="timestamp">Generated on ${new Date().toLocaleString()}</p>
        </div>
        <div class="content">
          <div class="summary">
            <h2>📋 Summary</h2>
            <div style="white-space: pre-wrap; line-height: 1.8;">${summary}</div>
          </div>
        </div>
        <div class="footer">
          <p>This summary was generated using AI technology.<br>
          Please review the content for accuracy before making any decisions.</p>
        </div>
      </body>
      </html>
    `;

    // Send emails
    const emailPromises = validEmails.map(email => 
      transporter.sendMail({
        from: process.env.EMAIL_USER || 'noreply@aisummarizer.com',
        to: email.trim(),
        subject: emailSubject,
        html: emailHtml,
        text: `AI Generated Summary\n\nGenerated on: ${new Date().toLocaleString()}\n\nSummary:\n${summary}\n\nThis summary was generated using AI technology. Please review the content for accuracy.`
      })
    );

    await Promise.all(emailPromises);

    console.log(`Summary sent successfully to ${validEmails.length} recipients`);

    res.json({ 
      success: true,
      message: `Summary sent successfully to ${validEmails.length} recipient(s)`,
      recipients: validEmails,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error sending email:', error);

    // Handle specific email errors
    if (error.code === 'EAUTH') {
      return res.status(401).json({ 
        error: 'Email authentication failed. Please check your email credentials.' 
      });
    }

    if (error.code === 'ENOTFOUND') {
      return res.status(500).json({ 
        error: 'Email server not found. Please check your SMTP configuration.' 
      });
    }

    res.status(500).json({ 
      error: 'Failed to send email',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Test email configuration
router.post('/test', async (req, res) => {
  try {
    const transporter = createTransporter();
    
    // Verify connection
    await transporter.verify();
    
    res.json({ 
      success: true, 
      message: 'Email configuration is valid',
      service: process.env.EMAIL_SERVICE
    });
  } catch (error) {
    console.error('Email configuration test failed:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Email configuration test failed',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
