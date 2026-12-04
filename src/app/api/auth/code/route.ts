import { makeToken, shortCode, findLoginByCode } from "@/lib/tokens";
import { tgStart, waStart } from "@/lib/links";

export async function POST() {
  let code = shortCode();
  for (let i = 0; i < 5 && (await findLoginByCode(code)); i++) code = shortCode();
  const token = await makeToken("web_login", { minutes: 10, code });
  const msg = `LOGIN ${code}`;
  return Response.json({
    token, code,
    whatsapp: waStart(msg),
    telegram: tgStart(`login_${code}`),
  });
}
