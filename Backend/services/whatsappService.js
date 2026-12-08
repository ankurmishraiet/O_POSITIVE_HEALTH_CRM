const API_VERSION = process.env.WHATSAPP_API_VERSION || "v21.0";
const COUNTRY_CODE = process.env.WHATSAPP_COUNTRY_CODE || "91";

const isWhatsAppEnabled = () => Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID);

// Meta only allows business-started chats through an approved template.
// The template should have one variable ({{1}}) that receives our reminder text.
const buildMessage = (text) => {
  const template = process.env.WHATSAPP_TEMPLATE;
  if (!template) return { type: "text", text: { body: text } };

  return {
    type: "template",
    template: {
      name: template,
      language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
      components: [{ type: "body", parameters: [{ type: "text", text: text.replace(/\s+/g, " ") }] }],
    },
  };
};

// Never throws, so one failed message does not stop the other reminders
async function sendWhatsApp(phone, text) {
  if (!isWhatsAppEnabled()) return { sent: false, error: "WhatsApp API is not set up" };

  try {
    const response = await fetch(`https://graph.facebook.com/${API_VERSION}/${process.env.WHATSAPP_PHONE_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to: COUNTRY_CODE + phone, ...buildMessage(text) }),
    });

    if (response.ok) return { sent: true, error: "" };

    const data = await response.json().catch(() => ({}));
    return { sent: false, error: data.error?.message || `WhatsApp error ${response.status}` };
  } catch (error) {
    return { sent: false, error: error.message };
  }
}

module.exports = { isWhatsAppEnabled, sendWhatsApp };
