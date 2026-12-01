import nodemailer from 'nodemailer';

const host = process.env.SMTP_HOST || 'smtppro.zoho.com';
const port = Number(process.env.SMTP_PORT) || 465;
const user = process.env.SMTP_USER || '';
const pass = process.env.SMTP_PASS || '';
const fromName = process.env.EMAIL_FROM_NAME || 'منصة شُغل للتوظيف';
const fromAddress = process.env.EMAIL_FROM_ADDRESS || user || 'jobs@ebnywep.com';

function getTransporter() {
  if (!user || !pass || pass === 'PUT_ZOHO_APP_PASSWORD_HERE') {
    console.warn('⚠️ SMTP_USER or SMTP_PASS not configured in .env. Falling back to test logger.');
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
  });
}

// 1. Send OTP Verification Email
export async function sendOtpEmail(toEmail: string, userName: string, otpCode: string) {
  const subject = `رمز التحقق الخاص بك: ${otpCode} - ${fromName}`;

  const htmlContent = `
    <div dir="rtl" style="font-family: Arial, Tahoma, sans-serif; max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,0.06);">
      <div style="background-color: #1e3a8a; padding: 28px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: bold;">${fromName}</h1>
      </div>
      
      <div style="padding: 36px 28px; text-align: right; color: #1e293b;">
        <h2 style="font-size: 20px; color: #0f172a; margin-top: 0;">مرحباً ${userName} 👋</h2>
        <p style="font-size: 15px; color: #475569; line-height: 1.7; margin-bottom: 24px;">
          تلقينا طلباً لإعادة تعيين كلمة المرور لحسابك في <strong>${fromName}</strong>. استخدم رمز التحقق التالي لإكمال العملية:
        </p>

        <div style="text-align: center; margin: 28px 0;">
          <div style="display: inline-block; background-color: #f8fafc; border: 2px dashed #2563eb; border-radius: 14px; padding: 16px 36px;">
            <span style="font-size: 34px; font-weight: 900; letter-spacing: 8px; color: #1d4ed8; font-family: monospace;">${otpCode}</span>
          </div>
        </div>

        <p style="font-size: 13px; color: #64748b; line-height: 1.6; background-color: #f1f5f9; padding: 12px 16px; rounded: 10px;">
          ⏱️ هذا الرمز صالح للاستخدام لمدة <strong>10 دقائق</strong> فقط. إذا لم تكن أنت من طلب هذا الرمز، يمكنك تجاهل هذه الرسالة بأمان.
        </p>
      </div>

      <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px; text-align: center; color: #94a3b8; font-size: 12px;">
        جميع الحقوق محفوظة © ${new Date().getFullYear()} ${fromName}.
      </div>
    </div>
  `;

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[TEST EMAIL LOG] To: ${toEmail} | OTP Code: ${otpCode}`);
    return { success: true, testMode: true, code: otpCode };
  }

  try {
    await transporter.sendMail({
      from: `"${fromName}" <${fromAddress}>`,
      to: toEmail,
      subject,
      html: htmlContent,
    });
    return { success: true };
  } catch (error: any) {
    console.error('Email send failed:', error);
    return { success: false, error: error.message };
  }
}

// 2. Send Welcome Email
export async function sendWelcomeEmail(toEmail: string, userName: string) {
  const subject = `أهلاً بك في ${fromName}! 🎉`;

  const htmlContent = `
    <div dir="rtl" style="font-family: Arial, Tahoma, sans-serif; max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden;">
      <div style="background-color: #1e3a8a; padding: 28px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: bold;">${fromName}</h1>
      </div>
      <div style="padding: 32px 28px; text-align: right; color: #1e293b;">
        <h2 style="font-size: 20px; color: #0f172a; margin-top: 0;">أهلاً بك يا ${userName}! 🎉</h2>
        <p style="font-size: 15px; color: #475569; line-height: 1.7;">
          سعداء جداً بانضمامك إلى منصتنا. تم إنشاء حسابك وتفعيله بنجاح، ويمكنك الآن الاستمتاع بكافة مميزات المنصة.
        </p>
      </div>
    </div>
  `;

  const transporter = getTransporter();
  if (!transporter) return { success: true, testMode: true };

  try {
    await transporter.sendMail({
      from: `"${fromName}" <${fromAddress}>`,
      to: toEmail,
      subject,
      html: htmlContent,
    });
    return { success: true };
  } catch (error: any) {
    console.error('Welcome email failed:', error);
    return { success: false, error: error.message };
  }
}

// 3. Send B2B Free Job Posting Outreach Email to Companies & Schools
export async function sendCompanyOutreachEmail(toEmail: string, companyName: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const employersUrl = `${appUrl}/employers`;
  const brandName = 'منصة شُغل للتوظيف';
  const subject = `خدمة مجانية 100%: انشر وظائف ${companyName} فوراً عبر ${brandName}`;

  const htmlContent = `
    <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Arial, sans-serif; max-width: 620px; margin: 0 auto; background-color: #FAF8F5; border-radius: 20px; border: 1px solid #E5E2DC; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.06);">
      <div style="background: linear-gradient(135deg, #2E5E44 0%, #3A604D 100%); padding: 32px 28px; text-align: center;">
        <span style="display: inline-block; background-color: rgba(255,255,255,0.16); color: #ffffff; font-size: 12px; font-weight: bold; padding: 5px 14px; border-radius: 999px; margin-bottom: 12px;">
          خدمة توظيف مجانية 100% للشركات والمدارس والمصانع
        </span>
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 900;">${brandName}</h1>
        <p style="color: #DDF0E5; margin: 8px 0 0; font-size: 13px;">شريككم السريع لاستقطاب الكفاءات المصرية</p>
      </div>

      <div style="padding: 32px 28px; background-color: #ffffff; color: #222B26; text-align: right; line-height: 1.8;">
        <h2 style="font-size: 18px; color: #1C2C23; margin-top: 0;">
          السادة / إدارة الموارد البشرية (HR) في <span style="color: #2E5E44;">${companyName}</span> المحترمين،
        </h2>
        <p style="font-size: 14px; color: #4A5550; margin-bottom: 18px;">
          تحية طيبة وبعد،،<br />
          يسعدنا في <strong>${brandName}</strong> أن نضع بين أيديكم بوابتنا المتخصصة لدعم الشركات والمصانع والمدارس في الوصول إلى الكوادر المؤهلة في السويس وجميع محافظات مصر بأسرع وقت ممكن و<strong>بشكل مجاني بالكامل دون أي رسوم</strong>.
        </p>

        <div style="background-color: #EEF5F1; border: 1px solid #CCE0D5; border-radius: 14px; padding: 18px 20px; margin-bottom: 22px;">
          <h3 style="font-size: 14px; color: #2E5E44; margin: 0 0 10px; font-weight: 800;">
            ✨ ماذا نقدم لشركتكم مجاناً بالكامل؟
          </h3>
          <ul style="margin: 0; padding-right: 18px; font-size: 13px; color: #2B4738; line-height: 1.9;">
            <li><strong>نشر مجاني 100%:</strong> أعلن عن جميع شواغركم الحالية دون أي رسوم أو عمولات أو اشتراكات.</li>
            <li><strong>الظهور في Google Jobs:</strong> أرشفة إعلاناتكم فوراً ضمن محرك وظائف جوجل للوصول لأفضل المتقدمين.</li>
            <li><strong>بث مباشر عبر القنوات:</strong> نشر الوظائف تلقائياً عبر صفحتنا على فيسبوك وقناة تليجرام المتخصصة.</li>
            <li><strong>استلام مباشر للـ CV:</strong> تصل طلبات التقديم والسير الذاتية مباشرة إلى بريدكم الرسمي أو رقمكم بدون وسطاء.</li>
          </ul>
        </div>

        <div style="text-align: center; margin: 28px 0 22px;">
          <a href="${employersUrl}" target="_blank" style="display: inline-block; background-color: #2E5E44; color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 800; padding: 14px 32px; border-radius: 14px; box-shadow: 0 4px 12px rgba(46,94,68,0.25);">
            أضف وظيفتك مجاناً الآن ⬅
          </a>
        </div>

        <p style="font-size: 13px; color: #64748B; background-color: #FAF8F5; padding: 14px 16px; border-radius: 12px; border: 1px solid #E5E2DC;">
          💡 <strong>طريقة أخرى سريعة:</strong> يمكنك أيضاً الرد مباشرة على هذا البريد بتفاصيل الوظيفة الشاغرة (المسمى، الشروط، وإيميل استلام الـ CV)، وسيتولى فريقنا صياغتها ونشرها لكم فوراً وبالمجان.
        </p>

        <p style="font-size: 13px; color: #4A5550; margin-top: 22px; margin-bottom: 0;">
          تفضلوا بقبول فائق الاحترام والتقدير،<br />
          <strong>فريق العلاقات مع الشركات – ${brandName}</strong><br />
          <a href="${appUrl}" style="color: #2E5E44; text-decoration: none;">${appUrl}</a>
        </p>
      </div>

      <div style="background-color: #F4F1EA; border-top: 1px solid #E5E2DC; padding: 16px; text-align: center; color: #78716C; font-size: 11px;">
        تم إرسال هذه الدعوة للتعاون المهني والمجاني لدعم التوظيف في السوق المصري • ${brandName} © ${new Date().getFullYear()}
      </div>
    </div>
  `;

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[TEST OUTREACH EMAIL LOG] To: ${toEmail} | Company: ${companyName} | Link: ${employersUrl}`);
    return { success: true, testMode: true, subject, previewUrl: employersUrl };
  }

  try {
    await transporter.sendMail({
      from: `"${brandName}" <${fromAddress}>`,
      to: toEmail,
      subject,
      html: htmlContent,
    });
    return { success: true };
  } catch (error: any) {
    console.error('Company outreach email failed:', error);
    return { success: false, error: error.message };
  }
}
