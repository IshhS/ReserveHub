import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false, // 465 ho toh true
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendNgoApprovalEmail({ ngoUser, offer }) {
  if (!ngoUser?.email) {
    console.warn('No NGO email found, skipping email send.');
    return;
  }

  const fromEmail =
    process.env.RESERVEHUB_ADMIN_EMAIL || process.env.SMTP_USER;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const subject = 'New approved donation request on ReserveHub';

  const customerName = offer.fullName || 'N/A';
  const itemType = offer.itemType || 'N/A';
  const quantity = offer.quantity ?? 'N/A';
  const pickupLocation = offer.pickupLocation || 'N/A';

  const text = `
Dear ${ngoUser.username || ngoUser.fullName || 'NGO'},

A donation request for your NGO has just been approved by the ReserveHub admin.

Details:
- Donor: ${customerName}
- Item: ${itemType}
- Quantity: ${quantity}
- Pickup location: ${pickupLocation}

Please log in to your NGO dashboard to view and manage this request:
${appUrl}/ngohome

Best regards,
ReserveHub Admin
`;

  const html = `
  <p>Dear ${ngoUser.username || ngoUser.fullName || 'NGO'},</p>
  <p>A donation request for your NGO has just been <strong>approved</strong>by the ReserveHub admin.</p>
  <p><strong>Details:</strong></p>
  <ul>
    <li><strong>Donor:</strong> ${customerName}</li>
    <li><strong>Item:</strong> ${itemType}</li>
    <li><strong>Quantity:</strong> ${quantity}</li>
    <li><strong>Pickup location:</strong> ${pickupLocation}</li>
  </ul>
  <p>Please log in to your <a href="${appUrl}/ngohome">NGO dashboard</a> to view and manage this request.</p>
  <p>Best regards,<br/>ReserveHub Admin</p>
  `;

  await transporter.sendMail({
    from: `ReserveHub Admin" <${fromEmail}>`,
    to: ngoUser.email,
    subject,
    text,
    html,
  });
}
export async function sendResaleApprovalEmail({ customerUser, item }) {
  if (!customerUser?.email) {
    console.warn('No customer email found, skipping resale approval email.');
    return;
  }

  const fromEmail =
    process.env.RESERVEHUB_ADMIN_EMAIL || process.env.SMTP_USER;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const subject = 'Your item is now live on ReserveHub';

  const itemName = item.title || item.itemName || 'your item';

  const text = `
Dear ${customerUser.username || customerUser.fullName || 'User'},

Good news! Your resale item "${itemName}" has been approved by the ReserveHub admin.
Your item is now visible to buyers on ReserveHub.

You can manage your item by logging in to your account.

Best regards,
ReserveHub Admin
`;

  const html = `
  <p>Dear ${customerUser.username || customerUser.fullName || 'User'},</p>
  <p>Good news! Your resale item <strong>"${itemName}"</strong> has been <strong>approved</strong> by the ReserveHub admin.</p>
  <p>Your item is now visible to buyers on ReserveHub.</p>
  <p>You can manage your item by logging in to your account.
  </p>
  <p>Best regards,<br/>ReserveHub Admin</p>
  `;

  await transporter.sendMail({
    from: `ReserveHub Admin" <${fromEmail}>`,
    to: customerUser.email,
    subject,
    text,
    html,
  });
}

export async function sendScrapApprovalEmail({ dealerUser, request }) {
  if (!dealerUser?.email) {
    console.warn('No dealer email found, skipping scrap approval email.');
    return;
  }

  const fromEmail =
    process.env.RESERVEHUB_ADMIN_EMAIL || process.env.SMTP_USER;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const subject = 'New approved scrap request on ReserveHub';

  const text = `
Dear ${dealerUser.username || dealerUser.fullName || 'Dealer'},

A scrap pickup request assigned to you has just been approved by the ReserveHub admin.
Please log in to your scrap dealer dashboard to view the details and take action:
${appUrl}/scraphome

Best regards,
ReserveHub Admin
`;

  const html = `
  <p>Dear ${dealerUser.username || dealerUser.fullName || 'Dealer'},</p>
  <p>A scrap pickup request assigned to you has just been <strong>approved</strong> by the ReserveHub admin.</p>
  <p>Please log in to your <a href="${appUrl}/scraphome">scrap dealer dashboard</a> to view the details and take action.</p>
  <p>Best regards,<br/>ReserveHub Admin</p>
  `;

  await transporter.sendMail({
    from: `ReserveHub Admin <${fromEmail}>`,
    to: dealerUser.email,
    subject,
    text,
    html,
  });
}

export async function sendBusinessApprovalEmail({ businessUser, offer }) {
  if (!businessUser?.email) {
    console.warn('No business email found, skipping business approval email.');
    return;
  }

  const fromEmail =
    process.env.RESERVEHUB_ADMIN_EMAIL || process.env.SMTP_USER;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const subject = 'New approved business request on ReserveHub';

  const text = `
Dear ${businessUser.username || businessUser.fullName || 'Business User'},

A business offer related to your account has just been approved by the ReserveHub admin.
Please log in to your business dashboard to view and respond:
${appUrl}/businhome

Best regards,
ReserveHub Admin
`;

  const html = `
  <p>Dear ${businessUser.username || businessUser.fullName || 'Business User'},</p>
  <p>A business offer related to your account has just been <strong>approved</strong> by the ReserveHub admin.</p>
  <p>Please log in to your <a href="${appUrl}/businhome">business dashboard</a> to view and respond.</p>
  <p>Best regards,<br/>ReserveHub Admin</p>
  `;

  await transporter.sendMail({
    from: `ReserveHub Admin <${fromEmail}>`,
    to: businessUser.email,
    subject,
    text,
    html,
  });
}

export async function sendResaleSellerPaymentEmail({
  sellerUser,
  buyerUser,
  item,
  amount,
  transactionId,
}) {
  if (!sellerUser?.email) {
    console.warn("No seller email found, skipping seller payment email.");
    return;
  }

  const fromEmail =
    process.env.RESERVEHUB_ADMIN_EMAIL || process.env.SMTP_USER;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const subject = "Your item has been sold on ReserveHub";

  const itemName = item.itemName || "your item";

  const text = `
Dear ${sellerUser.username || sellerUser.fullName || "Seller"},

Good news! Your resale item "${itemName}" has been purchased on ReserveHub.

Payment details:
- Buyer: ${buyerUser?.username || "N/A"}
- Amount: ₹${amount ?? "N/A"}

We hope you have received your payment successfully and that the exchange experience went smoothly.
You can view this item and your other listings in your ReserveHub dashboard.

Best regards,
ReserveHub Admin
`;

  const html = `
  <p>Dear ${sellerUser.username || sellerUser.fullName || "Seller"},</p>
  <p>Good news! Your resale item <strong>"${itemName}"</strong> has been purchased on <strong>ReserveHub</strong>.</p>
  <p><strong>Payment details:</strong></p>
  <ul>
    <li><strong>Buyer:</strong> ${buyerUser?.username || "N/A"}</li>
    <li><strong>Amount:</strong> ₹${amount ?? "N/A"}</li>
  </ul>
  <p>We hope you have received your payment successfully and that the exchange experience went smoothly.</p>
  <p>You can view this item and your other listings in your ReserveHub dashboard.</p>
  <p>Best regards,<br/>ReserveHub Admin</p>
  `;

  await transporter.sendMail({
    from: `ReserveHub Admin <${fromEmail}>`,
    to: sellerUser.email,
    subject,
    text,
    html,
  });
}

export async function sendResaleBuyerPaymentEmail({
  sellerUser,
  buyerUser,
  item,
  amount,
  transactionId,
}) {
  if (!buyerUser?.email) {
    console.warn("No buyer email found, skipping buyer payment email.");
    return;
  }

  const fromEmail =
    process.env.RESERVEHUB_ADMIN_EMAIL || process.env.SMTP_USER;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const subject = "Your purchase on ReserveHub is confirmed";

  const itemName = item.itemName || "your item";

  const text = `
Dear ${buyerUser.username || buyerUser.fullName || "Buyer"},

Thank you for your purchase on ReserveHub!

Purchase details:
- Item: ${itemName}
- Seller: ${sellerUser?.username || "N/A"}
- Amount: ₹${amount ?? "N/A"}

We hope your experience with the seller is smooth and satisfying.
You can review your purchases in your ReserveHub dashboard.

Best regards,
ReserveHub Admin
`;

  const html = `
  <p>Dear ${buyerUser.username || buyerUser.fullName || "Buyer"},</p>
  <p>Thank you for your purchase on <strong>ReserveHub</strong>!</p>
  <p><strong>Purchase details:</strong></p>
  <ul>
    <li><strong>Item:</strong> ${itemName}</li>
    <li><strong>Seller:</strong> ${sellerUser?.username || "N/A"}</li>
    <li><strong>Amount:</strong> ₹${amount ?? "N/A"}</li>
  </ul>
  <p>We hope your experience with the seller is smooth and satisfying.</p>
  <p>You can review your purchases in your ReserveHub dashboard.</p>
  <p>Best regards,<br/>ReserveHub Admin</p>
  `;

  await transporter.sendMail({
    from: `ReserveHub Admin <${fromEmail}>`,
    to: buyerUser.email,
    subject,
    text,
    html,
  });
}