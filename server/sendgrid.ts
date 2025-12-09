// SendGrid integration for MeetMuse BLR outreach campaigns
// Uses Replit connector for secure API key management

import sgMail from '@sendgrid/mail';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=sendgrid',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key || !connectionSettings.settings.from_email)) {
    throw new Error('SendGrid not connected');
  }
  return { apiKey: connectionSettings.settings.api_key, email: connectionSettings.settings.from_email };
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
export async function getUncachableSendGridClient() {
  const { apiKey, email } = await getCredentials();
  sgMail.setApiKey(apiKey);
  return {
    client: sgMail,
    fromEmail: email
  };
}

// Personalize template with lead data
export function personalizeTemplate(template: string, lead: {
  name: string;
  niche?: string | null;
  followerCount?: number | null;
  instagramHandle?: string | null;
}): string {
  return template
    .replace(/\{\{name\}\}/g, lead.name || 'there')
    .replace(/\{\{niche\}\}/g, lead.niche || 'content creation')
    .replace(/\{\{follower_count\}\}/g, lead.followerCount ? lead.followerCount.toLocaleString() : '')
    .replace(/\{\{instagram\}\}/g, lead.instagramHandle || '');
}

// Send outreach email
export async function sendOutreachEmail(options: {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const { client, fromEmail } = await getUncachableSendGridClient();
    
    const msg = {
      to: options.to,
      from: {
        email: fromEmail,
        name: 'MeetMuse BLR'
      },
      subject: options.subject,
      text: options.textContent || options.htmlContent.replace(/<[^>]*>/g, ''),
      html: options.htmlContent,
    };

    const [response] = await client.send(msg);
    
    return {
      success: response.statusCode >= 200 && response.statusCode < 300,
      messageId: response.headers['x-message-id'] as string
    };
  } catch (error: any) {
    console.error('SendGrid email error:', error);
    return {
      success: false,
      error: error.message || 'Failed to send email'
    };
  }
}

// Default email template for companion recruitment
export const defaultOutreachTemplate = `
<div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a1a 0%, #2d1f1f 100%); color: #f5f5f5; padding: 40px; border-radius: 12px;">
  <div style="text-align: center; margin-bottom: 30px;">
    <h1 style="font-size: 28px; margin: 0; background: linear-gradient(90deg, #f43f5e, #f59e0b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">MeetMuse BLR</h1>
    <p style="color: #a3a3a3; margin-top: 8px;">Exclusive Companion Platform</p>
  </div>
  
  <p style="font-size: 16px; line-height: 1.6;">Hi {{name}},</p>
  
  <p style="font-size: 16px; line-height: 1.6;">We've been impressed by your {{niche}} content and believe you'd be a perfect fit for MeetMuse BLR - Bangalore's premier platform connecting verified companions with discerning clients.</p>
  
  <div style="background: rgba(244, 63, 94, 0.1); border-left: 4px solid #f43f5e; padding: 20px; margin: 24px 0; border-radius: 0 8px 8px 0;">
    <h3 style="margin: 0 0 12px 0; color: #f43f5e;">Why Join MeetMuse?</h3>
    <ul style="margin: 0; padding-left: 20px; line-height: 1.8;">
      <li>Set your own rates (companions earn ₹2,499 - ₹24,999+ per meet)</li>
      <li>Full control over your schedule and availability</li>
      <li>Verified, respectful clientele</li>
      <li>Direct payments - you keep what you earn</li>
      <li>Complete discretion and privacy</li>
    </ul>
  </div>
  
  <p style="font-size: 16px; line-height: 1.6;">Our platform handles the screening, booking, and client management so you can focus on providing exceptional experiences.</p>
  
  <div style="text-align: center; margin: 32px 0;">
    <a href="https://meetmuse-blr.replit.app/become-provider" style="display: inline-block; background: linear-gradient(90deg, #f43f5e, #f59e0b); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">Apply to Join</a>
  </div>
  
  <p style="font-size: 16px; line-height: 1.6;">Interested? Simply reply to this email or apply directly on our platform. We'd love to have you as part of our exclusive community.</p>
  
  <p style="font-size: 16px; line-height: 1.6;">Warm regards,<br>The MeetMuse BLR Team</p>
  
  <hr style="border: none; border-top: 1px solid #333; margin: 32px 0;">
  
  <p style="font-size: 12px; color: #666; text-align: center;">
    This email was sent to you because we believe you'd be a great fit for our platform.<br>
    <a href="#" style="color: #f43f5e;">Unsubscribe</a> | <a href="https://meetmuse-blr.replit.app/privacy" style="color: #f43f5e;">Privacy Policy</a>
  </p>
</div>
`;

// Default follow-up template 1 (3 days later)
export const followUpTemplate1 = `
<div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a1a 0%, #2d1f1f 100%); color: #f5f5f5; padding: 40px; border-radius: 12px;">
  <div style="text-align: center; margin-bottom: 30px;">
    <h1 style="font-size: 28px; margin: 0; background: linear-gradient(90deg, #f43f5e, #f59e0b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">MeetMuse BLR</h1>
  </div>
  
  <p style="font-size: 16px; line-height: 1.6;">Hi {{name}},</p>
  
  <p style="font-size: 16px; line-height: 1.6;">Just following up on my previous message. We're currently onboarding select companions in Bangalore and would love to have you join our growing community.</p>
  
  <p style="font-size: 16px; line-height: 1.6;">Our top companions are earning ₹50,000+ monthly with just 8-10 meets. The platform handles all the logistics - you just show up and provide your exceptional company.</p>
  
  <div style="text-align: center; margin: 32px 0;">
    <a href="https://meetmuse-blr.replit.app/become-provider" style="display: inline-block; background: linear-gradient(90deg, #f43f5e, #f59e0b); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">Learn More</a>
  </div>
  
  <p style="font-size: 16px; line-height: 1.6;">Would you like to schedule a quick call to discuss how MeetMuse could work for you?</p>
  
  <p style="font-size: 16px; line-height: 1.6;">Best,<br>The MeetMuse BLR Team</p>
</div>
`;

// Default follow-up template 2 (7 days later)
export const followUpTemplate2 = `
<div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a1a 0%, #2d1f1f 100%); color: #f5f5f5; padding: 40px; border-radius: 12px;">
  <div style="text-align: center; margin-bottom: 30px;">
    <h1 style="font-size: 28px; margin: 0; background: linear-gradient(90deg, #f43f5e, #f59e0b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">MeetMuse BLR</h1>
  </div>
  
  <p style="font-size: 16px; line-height: 1.6;">Hi {{name}},</p>
  
  <p style="font-size: 16px; line-height: 1.6;">Last reach out from us - we wanted to give you one final opportunity to join MeetMuse BLR before we close applications for this quarter.</p>
  
  <p style="font-size: 16px; line-height: 1.6;">If the timing isn't right or this isn't for you, no worries at all. We wish you the best with your {{niche}} journey!</p>
  
  <p style="font-size: 16px; line-height: 1.6;">But if you're curious about earning on your own terms while meeting interesting people in Bangalore, our door is still open.</p>
  
  <div style="text-align: center; margin: 32px 0;">
    <a href="https://meetmuse-blr.replit.app/become-provider" style="display: inline-block; background: linear-gradient(90deg, #f43f5e, #f59e0b); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">Apply Now</a>
  </div>
  
  <p style="font-size: 16px; line-height: 1.6;">Take care,<br>The MeetMuse BLR Team</p>
</div>
`;
