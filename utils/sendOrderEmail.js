const axios = require('axios');

/**
 * Send order confirmation email via Brevo REST API
 * No SDK needed - uses direct HTTP requests
 */
async function sendOrderEmail(orderData) {
  try {
    const {
      customerEmail,
      customerName,
      orderId,
      orderTotal,
      orderItems,
      shippingAddress,
    } = orderData;

    // Validate required environment variables
    if (!process.env.BREVO_API_KEY) {
      console.warn('⚠️  BREVO_API_KEY not set - email not sent');
      return { success: false, error: 'BREVO_API_KEY not configured' };
    }

    if (!customerEmail) {
      console.warn('⚠️  Customer email not provided - email not sent');
      return { success: false, error: 'Customer email required' };
    }

    // Generate HTML email content
    const htmlContent = generateEmailHTML({
      customerName,
      orderId,
      orderTotal,
      orderItems,
      shippingAddress,
    });

    // Prepare email payload for Brevo REST API
    const emailPayload = {
      sender: {
        name: process.env.BREVO_SENDER_NAME || 'NOXR',
        email: process.env.BREVO_SENDER_EMAIL || 'noxrwear@gmail.com',
      },
      to: [
        {
          email: customerEmail,
          name: customerName || 'Valued Customer',
        },
      ],
      subject: `Order Confirmation #${orderId} - NOXR`,
      htmlContent: htmlContent,
    };

    console.log('📧 Sending order confirmation email...');
    console.log('   To:', customerEmail);
    console.log('   Order:', orderId);

    // Send email via Brevo REST API
    const response = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      emailPayload,
      {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'api-key': process.env.BREVO_API_KEY,
        },
      }
    );

    console.log('✅ Order confirmation email sent successfully!');
    console.log('   Message ID:', response.data.messageId);
    
    return { 
      success: true, 
      messageId: response.data.messageId 
    };

  } catch (error) {
    console.error('❌ Error sending order confirmation email:');
    console.error('   Message:', error.message);
    
    if (error.response) {
      console.error('   Brevo API error:', error.response.data);
      console.error('   Status code:', error.response.status);
    }

    // Don't throw error - we don't want order creation to fail if email fails
    return {
      success: false,
      error: error.message || 'Failed to send email',
      details: error.response?.data || error.message,
    };
  }
}

/**
 * Generate HTML email template
 */
function generateEmailHTML({ customerName, orderId, orderTotal, orderItems, shippingAddress }) {
  // Generate items HTML
  const itemsHTML = orderItems && orderItems.length > 0 
    ? orderItems.map(item => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #EDE7DC;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="width: 70px; vertical-align: top;">
                ${item.image ? `<img src="${item.image}" alt="${item.name}" style="width: 60px; height: 80px; object-fit: cover; border-radius: 4px; background: #EDE7DC; display: block;" />` : ''}
              </td>
              <td style="vertical-align: top;">
                <p style="margin: 0; font-size: 14px; font-weight: 500; color: #1A1208;">${item.name || 'Product'}</p>
                <p style="margin: 4px 0 0; font-size: 12px; color: rgba(26,18,8,0.5);">
                  ${item.color || ''} ${item.color && item.size ? '·' : ''} ${item.size || ''} ${(item.color || item.size) ? '·' : ''} Qty: ${item.quantity || 1}
                </p>
              </td>
            </tr>
          </table>
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #EDE7DC; text-align: right; font-size: 14px; color: #1A1208; white-space: nowrap;">
          PKR ${((item.price || 0) * (item.quantity || 1)).toLocaleString()}
        </td>
      </tr>
    `).join('')
    : '<tr><td colspan="2" style="padding: 12px; text-align: center; color: rgba(26,18,8,0.5);">Order items loading...</td></tr>';

  const siteUrl = process.env.SITE_URL || 'http://localhost:3000';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation - NOXR</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #F7F3ED;">
  
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #F7F3ED;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        
        <table role="presentation" style="max-width: 600px; width: 100%; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(26,18,8,0.08);">
          
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 30px; text-align: center; border-bottom: 1px solid #EDE7DC;">
              <h1 style="margin: 0; font-size: 48px; font-weight: 300; color: #1A1208; letter-spacing: 0.1em;">NOXR</h1>
              <p style="margin: 8px 0 0; font-size: 11px; letter-spacing: 0.3em; text-transform: uppercase; color: rgba(26,18,8,0.4);">Elevated Essentials</p>
            </td>
          </tr>
          
          <!-- Greeting -->
          <tr>
            <td style="padding: 40px 40px 20px;">
              <h2 style="margin: 0; font-size: 32px; font-weight: 300; color: #1A1208;">Thank you, ${customerName || 'Valued Customer'}</h2>
              <p style="margin: 12px 0 0; font-size: 14px; line-height: 1.6; color: rgba(26,18,8,0.6);">
                Your order has been confirmed and will be shipped within 3-4 business days.
              </p>
            </td>
          </tr>
          
          <!-- Order Number -->
          <tr>
            <td style="padding: 0 40px 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background: #F7F3ED; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px; text-align: center;">
                    <p style="margin: 0; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(26,18,8,0.4);">Order Number</p>
                    <p style="margin: 6px 0 0; font-size: 24px; font-weight: 500; color: #1A1208; letter-spacing: 0.05em;">#${orderId}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Order Items -->
          <tr>
            <td style="padding: 0 40px 30px;">
              <h3 style="margin: 0 0 16px; font-size: 13px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(26,18,8,0.5);">Order Summary</h3>
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                ${itemsHTML}
                <tr>
                  <td style="padding: 20px 12px 0; font-size: 16px; font-weight: 500; color: #1A1208;">Total</td>
                  <td style="padding: 20px 12px 0; text-align: right; font-size: 18px; font-weight: 600; color: #1A1208;">PKR ${(orderTotal || 0).toLocaleString()}</td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Shipping Address -->
          ${shippingAddress ? `
          <tr>
            <td style="padding: 0 40px 30px;">
              <h3 style="margin: 0 0 12px; font-size: 13px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(26,18,8,0.5);">Shipping Address</h3>
              <table role="presentation" style="width: 100%; border-collapse: collapse; background: #F7F3ED; border-radius: 8px;">
                <tr>
                  <td style="padding: 16px;">
                    <p style="margin: 0; font-size: 14px; line-height: 1.6; color: rgba(26,18,8,0.7);">
                      ${shippingAddress.address || ''}<br/>
                      ${shippingAddress.city || ''}${shippingAddress.postalCode ? ', ' + shippingAddress.postalCode : ''}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          ` : ''}
          
          <!-- Action Buttons -->
          <tr>
            <td style="padding: 0 40px 40px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding-right: 8px; width: 50%;">
                    <a href="${siteUrl}/track-order?orderId=${orderId}" 
                       style="display: block; background: #1A1208; color: #F7F3ED; text-align: center; padding: 14px 20px; text-decoration: none; border-radius: 6px; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase;">
                      Track Order
                    </a>
                  </td>
                  <td style="padding-left: 8px; width: 50%;">
                    <a href="${siteUrl}/account" 
                       style="display: block; background: transparent; color: #1A1208; border: 1px solid #1A1208; text-align: center; padding: 14px 20px; text-decoration: none; border-radius: 6px; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase;">
                      View Account
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Delivery Info -->
          <tr>
            <td style="padding: 30px 40px; background: #F7F3ED; border-top: 1px solid #EDE7DC;">
              <p style="margin: 0; font-size: 12px; line-height: 1.6; color: rgba(26,18,8,0.6); text-align: center;">
                <strong>Estimated Delivery:</strong> 3-4 business days<br/>
                You'll receive a tracking number once your order ships.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 30px 40px; text-align: center; border-top: 1px solid #EDE7DC;">
              <p style="margin: 0 0 12px; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(26,18,8,0.4);">Need Help?</p>
              <p style="margin: 0; font-size: 13px; color: rgba(26,18,8,0.6);">
                Email: <a href="mailto:support@noxrwear.com" style="color: #1A1208; text-decoration: none;">support@noxrwear.com</a><br/>
                Visit: <a href="${siteUrl}" style="color: #1A1208; text-decoration: none;">noxrwear.com</a>
              </p>
            </td>
          </tr>
          
        </table>
        
        <!-- Copyright -->
        <p style="margin: 30px 0 0; font-size: 11px; color: rgba(26,18,8,0.35); text-align: center;">
          © ${new Date().getFullYear()} NOXR. All rights reserved.
        </p>
        
      </td>
    </tr>
  </table>
  
</body>
</html>
  `;
}

module.exports = { sendOrderEmail };