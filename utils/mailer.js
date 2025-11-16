
const nodemailer = require('nodemailer');
async function sendDonationEmail({ to, subject, text }){
  try{
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.example.com',
      port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || ''
      }
    });
    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM || 'info@santacinemagic.com',
      to,
      subject,
      text
    });
    console.log('Donation email sent:', info.messageId);
    return info;
  }catch(err){
    console.warn('Failed to send donation email', err);
    throw err;
  }
}
module.exports = { sendDonationEmail };
