import { Resend } from 'resend';
import { ConfigService } from '@nestjs/config';
import { capitalise } from './common';

const sendOtpMain = (
  subject: string,
  otp: string,
  to: string,
  configService: ConfigService,
) => {
  const apiKey = configService.get<string>('RESEND_API_KEY');
  const resend = new Resend(apiKey);

  const primaryColor = '#FFD700';
  const secondaryColor = '#051699';
  const username = capitalise(to.split('@')[0].split('.')[0]) || 'User';

  const html = `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f8; padding: 40px 0;">
    <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
      
      <!-- Header -->
      <div style="background-color: ${secondaryColor}; color: #ffffff; text-align: center; padding: 20px;">
        <h2 style="margin: 0; font-size: 22px; font-weight: 600;">Yas Sénégal</h2>
      </div>

      <!-- Body -->
      <div style="padding: 32px 24px;">
        <h3 style="text-align: center; color: #111827; font-size: 20px; font-weight: 600; margin-bottom: 16px;">
          Bonjour <span style="color: ${primaryColor};">${username}</span>,
        </h3>

        <p style="font-size: 16px; color: #4b5563; text-align: center; line-height: 1.6; margin-bottom: 24px;">
          Voici votre code de vérification pour vous connecter à votre compte :
        </p>

        <div style="font-size: 36px; font-weight: bold; letter-spacing: 10px; color: ${primaryColor}; text-align: center; margin: 24px 0;">
          ${otp}
        </div>

        <p style="font-size: 14px; color: #6b7280; text-align: center; margin-bottom: 8px;">
          Ce code expirera dans <strong color: ${secondaryColor}>10 minutes</strong>.
        </p>

        <p style="font-size: 13px; color: #9ca3af; text-align: center;">
          Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail.
        </p>
      </div>

      <!-- Footer -->
      <div style="background-color: #f9fafb; text-align: center; padding: 16px; font-size: 12px; color: #9ca3af;">
        &copy; ${new Date().getFullYear()} Yas Sénégal. Tous droits réservés.
      </div>
    </div>
  </div>
`;

  return resend.emails.send({
    from: 'onboarding@resend.dev',
    to: 'mohawade23@gmail.com',
    subject,
    html,
  });
};

export default sendOtpMain;
