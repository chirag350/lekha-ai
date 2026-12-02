import { makeToken, shortCode, findLoginByCode } from "@/lib/tokens";
import { env } from "@/lib/env";

export async function POST() {
  let code = shortCode();
  for (let i = 0; i < 5 && (await findLoginByCode(code)); i++) code = shortCode();
  const token = await makeToken("web_login", { minutes: 10, code });
  const msg = `LOGIN ${code}`;
  return Response.json({
    token, code,
    whatsapp: env.WHATSAPP_DISPLAY_NUMBER ? `https://wa.me/${env.WHATSAPP_DISPLAY_NUMBER}?text=${encodeURIComponent(msg)}` : null,
    telegram: env.TELEGRAM_BOT_USERNAME ? `https://t.me/${env.TELEGRAM_BOT_USERNAME}?start=login_${code}` : null,
  });
}
