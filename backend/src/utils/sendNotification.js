const nodemailer = require('nodemailer');
const twilio = require('twilio');
const axios = require('axios');

// Initialize Twilio client (only if credentials are available)
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  } catch (error) {
    console.warn('Twilio client initialization failed:', error.message);
  }
}

// Email transporter configuration
const createEmailTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email notification
const sendEmail = async (to, subject, htmlContent, textContent = null) => {
  try {
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: to,
      subject: subject,
      html: htmlContent,
      text: textContent || htmlContent.replace(/<[^>]*>/g, '') // Strip HTML for text version
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Send SMS notification
const sendSMS = async (to, message) => {
  if (!twilioClient) {
    console.warn('SMS sending skipped: Twilio client not initialized');
    return { success: false, error: 'Twilio client not configured' };
  }

  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });

    console.log('SMS sent successfully:', result.sid);
    return { success: true, messageId: result.sid };
  } catch (error) {
    console.error('SMS sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Send WhatsApp message (if Twilio WhatsApp is configured)
const sendWhatsApp = async (to, message) => {
  if (!twilioClient) {
    console.warn('WhatsApp sending skipped: Twilio client not initialized');
    return { success: false, error: 'Twilio client not configured' };
  }

  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`,
      to: `whatsapp:${to}`
    });

    console.log('WhatsApp message sent successfully:', result.sid);
    return { success: true, messageId: result.sid };
  } catch (error) {
    console.error('WhatsApp sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Send push notification (for mobile app)
const sendPushNotification = async (deviceTokens, title, body, data = {}) => {
  try {
    // This would integrate with Firebase Cloud Messaging or similar service
    // For now, we'll simulate the API call
    const payload = {
      registration_ids: deviceTokens,
      notification: {
        title: title,
        body: body,
        icon: 'ic_notification',
        sound: 'default'
      },
      data: data
    };

    // In a real implementation, you would call FCM API here
    console.log('Push notification payload:', payload);
    return { success: true, messageId: 'simulated_push_id' };
  } catch (error) {
    console.error('Push notification failed:', error);
    return { success: false, error: error.message };
  }
};

// Send voice call notification
const sendVoiceCall = async (to, message) => {
  if (!twilioClient) {
    console.warn('Voice call skipped: Twilio client not initialized');
    return { success: false, error: 'Twilio client not configured' };
  }

  try {
    const result = await twilioClient.calls.create({
      twiml: `<Response><Say>${message}</Say></Response>`,
      to: to,
      from: process.env.TWILIO_PHONE_NUMBER
    });

    console.log('Voice call initiated successfully:', result.sid);
    return { success: true, callId: result.sid };
  } catch (error) {
    console.error('Voice call failed:', error);
    return { success: false, error: error.message };
  }
};

// Send broadcast notification to multiple users
const sendBroadcast = async (users, channels, content) => {
  const results = {
    email: { sent: 0, failed: 0, errors: [] },
    sms: { sent: 0, failed: 0, errors: [] },
    whatsapp: { sent: 0, failed: 0, errors: [] },
    push: { sent: 0, failed: 0, errors: [] }
  };

  for (const user of users) {
    for (const channel of channels) {
      try {
        let result;
        
        switch (channel) {
          case 'email':
            if (user.email) {
              result = await sendEmail(
                user.email,
                content.email.subject,
                content.email.html,
                content.email.text
              );
            }
            break;
            
          case 'sms':
            if (user.phone) {
              result = await sendSMS(user.phone, content.sms);
            }
            break;
            
          case 'whatsapp':
            if (user.phone) {
              result = await sendWhatsApp(user.phone, content.whatsapp);
            }
            break;
            
          case 'push':
            if (user.deviceTokens && user.deviceTokens.length > 0) {
              result = await sendPushNotification(
                user.deviceTokens,
                content.push.title,
                content.push.body,
                content.push.data
              );
            }
            break;
        }

        if (result && result.success) {
          results[channel].sent++;
        } else {
          results[channel].failed++;
          if (result && result.error) {
            results[channel].errors.push(result.error);
          }
        }
      } catch (error) {
        results[channel].failed++;
        results[channel].errors.push(error.message);
      }
    }
  }

  return results;
};

// Generate notification content based on alert type
const generateNotificationContent = (alert, user) => {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  
  const content = {
    email: {
      subject: `🚨 Health Alert: ${alert.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
            <h2 style="color: #dc3545; margin-bottom: 20px;">${alert.title}</h2>
            <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">${alert.description}</p>
            
            ${alert.content.detailedMessage ? `
              <div style="background-color: #e9ecef; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
                <h3 style="margin-top: 0;">Details:</h3>
                <p>${alert.content.detailedMessage}</p>
              </div>
            ` : ''}
            
            ${alert.content.actions && alert.content.actions.length > 0 ? `
              <div style="background-color: #fff3cd; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
                <h3 style="margin-top: 0; color: #856404;">Required Actions:</h3>
                <ul>
                  ${alert.content.actions.map(action => `
                    <li><strong>${action.title}:</strong> ${action.description}</li>
                  `).join('')}
                </ul>
              </div>
            ` : ''}
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${baseUrl}/alerts/${alert._id}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
                View Full Alert
              </a>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; font-size: 12px; color: #6c757d;">
              <p>This is an automated message from Smart Health Surveillance System.</p>
              <p>Alert ID: ${alert._id} | Severity: ${alert.severity.toUpperCase()}</p>
            </div>
          </div>
        </div>
      `,
      text: `${alert.title}\n\n${alert.description}\n\nView full alert: ${baseUrl}/alerts/${alert._id}`
    },
    sms: `🚨 Health Alert: ${alert.title}\n\n${alert.description}\n\nView: ${baseUrl}/alerts/${alert._id}`,
    whatsapp: `🚨 *Health Alert: ${alert.title}*\n\n${alert.description}\n\nView full details: ${baseUrl}/alerts/${alert._id}`,
    push: {
      title: alert.title,
      body: alert.description,
      data: {
        alertId: alert._id.toString(),
        type: alert.type,
        severity: alert.severity
      }
    }
  };

  return content;
};

// Send alert notification to users
const sendAlertNotification = async (alert, users, channels = ['email', 'sms']) => {
  const content = generateNotificationContent(alert);
  const results = await sendBroadcast(users, channels, content);
  
  // Update alert statistics
  alert.statistics.totalSent = users.length;
  alert.statistics.totalDelivered = Object.values(results).reduce((sum, result) => sum + result.sent, 0);
  
  // Update communication channels status
  alert.communicationChannels = channels.map(channel => ({
    type: channel,
    sent: true,
    sentAt: new Date(),
    deliveryStatus: 'sent',
    recipientCount: users.length,
    successCount: results[channel].sent,
    failureCount: results[channel].failed
  }));
  
  await alert.save();
  
  return results;
};

// Send emergency notification
const sendEmergencyNotification = async (message, users, priority = 'high') => {
  const channels = priority === 'critical' ? ['sms', 'voice_call', 'push'] : ['sms', 'push'];
  
  const content = {
    email: {
      subject: `🚨 EMERGENCY: ${message}`,
      html: `<h1 style="color: red;">EMERGENCY ALERT</h1><p>${message}</p>`,
      text: `EMERGENCY: ${message}`
    },
    sms: `🚨 EMERGENCY: ${message}`,
    whatsapp: `🚨 *EMERGENCY*: ${message}`,
    push: {
      title: 'Emergency Alert',
      body: message,
      data: { priority: 'emergency' }
    }
  };

  return await sendBroadcast(users, channels, content);
};

module.exports = {
  sendEmail,
  sendSMS,
  sendWhatsApp,
  sendPushNotification,
  sendVoiceCall,
  sendBroadcast,
  generateNotificationContent,
  sendAlertNotification,
  sendEmergencyNotification
};
