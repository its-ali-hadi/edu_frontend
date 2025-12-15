// Lightweight welcome message utility with email sending via Nodemailer
// Configure SMTP in environment variables before use.
const nodemailer = require('nodemailer');

function buildWelcomeMessage(name) {
	const safeName = (name && String(name).trim()) || 'عزيزنا المتعلم';
	return `مرحبًا ${safeName}!\n\nسعداء بانضمامك إلى منصتنا التعليمية.\nستجد هنا دورات وفيديوهات مميزة تساعدك على التعلم والتطور.\n\nنصائح للبدء:\n- أكمل ملفك الشخصي لاقتراحات أفضل\n- اشترك في الدورات المفضلة لديك\n- فعّل الإشعارات لتصلك أحدث الدروس\n\nنتمنى لك رحلة تعلم ممتعة 💙`;
}

async function sendWelcomeMessage({ name, email }) {
    const message = buildWelcomeMessage(name);

    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const fromName = process.env.FROM_NAME || 'المنصة التعليمية';
    const fromEmail = process.env.FROM_EMAIL || user;

    if (!host || !user || !pass) {
        console.warn('SMTP is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env');
        console.log('Fallback welcome message to console for:', email);
        console.log(message);
        return { email, message, sent: false };
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for 465, false for other ports
        auth: { user, pass }
    });

    const mailOptions = {
        from: `${fromName} <${fromEmail}>`,
        to: email,
        subject: 'أهلًا بك في منصتنا التعليمية',
        text: message,
        html: message
            .split('\n')
            .map(line => `<p style="margin:0 0 8px;line-height:1.6;direction:rtl;text-align:right">${line.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`) 
            .join('')
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Welcome email sent:', info && info.messageId ? info.messageId : info);
        return { email, messageId: info && info.messageId ? info.messageId : null, sent: true };
    } catch (err) {
        console.warn('Failed to send welcome email:', err && err.message ? err.message : err);
        return { email, error: err && err.message ? err.message : String(err), sent: false };
    }
}

module.exports = { buildWelcomeMessage, sendWelcomeMessage };


