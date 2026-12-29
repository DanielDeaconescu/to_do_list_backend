const LOGO_LINK = "https://res.cloudinary.com/h8cj5ptm/image/upload/v1797708409/logo_no_text.png";

function passwordResetLink(user, pwResetLink, currentDate) {
    return `
    <!DOCTYPE html>
        <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Password reset link confirmation</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f6f8; padding: 32px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; background-color: #ffffff; border-radius: 10px; overflow: hidden; border: 1px solid #e5e7eb;">
                <!-- Header -->
                <tr>
                  <td style="padding: 24px 32px; background-color: #fff; color: #111827; border-bottom: 1px solid #111827;">
                    <div style="font-size: 16px; font-weight: 700; letter-spacing: 0.2px;">
                      <div>
                        <img src=${LOGO_LINK} width="30" />
                      </div>
                      <div>
                        Password Reset Link Request | TOD | Productivity App
                      </div>
                    </div>
                  </td>
                </tr>
    
                <!-- Body -->
                <tr>
                  <td style="padding: 32px;">
                    <h1 style="margin: 0 0 16px; font-size: 20px; line-height: 1.3; color: #111827;">
                      Hi ${user?.name},
                    </h1>
    
                    <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                      You just requested a password reset link for your <strong>TOD</strong> account
                      (<span style="color: #111827; font-weight: 600;">${user?.email}</span>)
                      at <strong>${currentDate}</strong>.
                    </p>
    
                    <!-- Security Callout -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 20px 0; background-color: #fef2f2; border-left: 4px solid #dc2626; border-radius: 4px;">
                      <tr>
                        <td style="padding: 14px 16px; font-size: 14px; line-height: 1.5; color: #7f1d1d;">
                          <strong>Wasn&apos;t you?</strong><br />
                          If you didn&apos;t request this, reset your password immediately or contact
                          <a href="mailto:support@tod.com" style="color: #991b1b; font-weight: 600; text-decoration: underline;">
                            support@tod.com
                          </a>
                          so we can help secure your account.
                        </td>
                      </tr>
                    </table>
    
                    <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #6b7280;">
                      The link to reset your password is <a href=${pwResetLink} style="color: #991b1b; font-weight: 600; text-decoration: underline;">
                            this
                          </a>.
                    </p>
    
                    <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #374151;">
                      &mdash; The TOD Team
                    </p>
                  </td>
                </tr>
    
                <!-- Footer -->
                <tr>
                  <td style="padding: 18px 32px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; font-size: 12px; line-height: 1.5; color: #6b7280;">
                    Automated security notification from TOD. Please do not reply directly to this message.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
    `;
}

module.exports = { passwordResetLink };