const nodemailer = require('nodemailer');
const ejs = require('ejs');
const path = require('path');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: parseInt(process.env.MAIL_PORT || '587', 10),
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

async function sendMail({ to, subject, template, context }){
  const tplPath = path.join(__dirname, '..', 'views', 'email', template + '.ejs');
  const html = await ejs.renderFile(tplPath, context || {});
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to, subject, html
  });
  return info;
}

module.exports = { sendMail };
