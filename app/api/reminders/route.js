import { db, load, same, hash } from "../../../lib/store";
export async function GET(req) {
  const {
    CRON_SECRET,
    TELEGRAM_BOT_TOKEN,
    TELEGRAM_CHAT_ID,
    RESEND_API_KEY,
    MAIL_FROM,
    MAIL_TO,
  } = process.env;
  if (
    !CRON_SECRET ||
    !same(req.headers.get("authorization"), "Bearer " + CRON_SECRET)
  )
    return new Response(null, { status: 401 });
  const targets = [];
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID)
    targets.push([
      "telegram",
      "https://api.telegram.org/bot" + TELEGRAM_BOT_TOKEN + "/sendMessage",
      (text) => ({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        link_preview_options: { is_disabled: true },
      }),
    ]);
  if (RESEND_API_KEY && MAIL_FROM && MAIL_TO)
    targets.push([
      "email",
      "https://api.resend.com/emails",
      (text) => ({
        from: MAIL_FROM,
        to: [MAIL_TO],
        subject: "DevVault • مواعيد التجديد",
        text,
      }),
    ]);
  if (!targets.length) return new Response(null, { status: 503 });
  try {
    const { data } = await load();
    const day = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Africa/Cairo",
    }).format(new Date());
    const lines = [];
    for (const p of data)
      if (!p.removed && p.status !== "مؤرشف")
        for (const s of p.services)
          if (s.date) {
            const n = Math.round(
              (Date.parse(s.date) - Date.parse(day)) / 86400000,
            );
            if ([60, 30, 14, 7, 3, 1, 0, -1, -7].includes(n))
              lines.push(
                [
                  p.name.slice(0, 80),
                  s.provider.slice(0, 60),
                  s.type.slice(0, 40),
                  s.date,
                  n === 0 ? "اليوم" : n < 0 ? "متأخر" : "بعد " + n + " يوم",
                ].join(" • "),
              );
          }
    const logs = db().collection("devvault_notifications");
    let sent = 0;
    for (const [name, url, payload] of targets)
      for (let i = 0; i < lines.length; i += 12) {
        const text = lines.slice(i, i + 12).join("\n");
        const _id = hash(name + day + text);
        try {
          await logs.insertOne({ _id, day, name });
        } catch (e) {
          if (e.code === 11000) continue;
          throw e;
        }
        try {
          const r = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(name === "email"
                ? {
                    Authorization: "Bearer " + RESEND_API_KEY,
                    "Idempotency-Key": _id,
                  }
                : {}),
            },
            body: JSON.stringify(payload(text)),
            signal: AbortSignal.timeout(8000),
          });
          if (!r.ok) throw Error();
          sent++;
        } catch {
          await logs.deleteOne({ _id });
          return new Response(null, { status: 502 });
        }
      }
    return Response.json({ sent });
  } catch {
    return new Response(null, { status: 503 });
  }
}
