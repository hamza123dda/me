import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { TOTP } from "otpauth";
import { db, hash, same, load, schema, commit } from "../../../lib/store";
export const runtime = "nodejs";
const fail = (status) => new Response(null, { status });
export async function POST(req) {
  const origin = req.headers.get("origin"),
    host = req.headers.get("host");
  const local = /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host);
  const expected = local
    ? "http://" + host
    : process.env.APP_ORIGIN ||
      "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (
    !origin ||
    origin !== expected ||
    (!local && !origin.startsWith("https://")) ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail(403);
  const secret = process.env.VAULT_KEY;
  if (!secret || secret.length < 32) return fail(503);
  if (Number(req.headers.get("content-length")) > 3500000) return fail(413);
  const body = await req.json().catch(() => null);
  if (!body || Buffer.byteLength(JSON.stringify(body)) > 3500000)
    return fail(400);
  const { op, key, code, data, version } = body;
  const cookie = req.cookies.get("vault")?.value;
  const tokenId = (token) => hash(secret + ":" + token);
  const reply = (payload, token) => {
    const r = NextResponse.json(payload, {
      headers: { "Cache-Control": "private, no-store" },
    });
    if (token !== undefined)
      r.cookies.set("vault", token, {
        httpOnly: true,
        sameSite: "strict",
        secure: !local,
        path: "/api/vault",
        maxAge: token ? 28800 : 0,
      });
    return r;
  };
  if (op === "check" && !cookie) return fail(401);
  try {
    const sessions = db().collection("devvault_sessions");
    const sid = tokenId(cookie || "");
    if (op === "logout") {
      if (cookie) await sessions.deleteOne({ _id: sid });
      return reply({}, "");
    }
    let token;
    const otp = process.env.TOTP_SECRET;
    if (op === "login") {
      await sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
      const now = Date.now();
      const rate = await sessions.findOneAndUpdate(
        { _id: "attempts-" + Math.floor(now / 300000) },
        { $inc: { n: 1 }, $set: { expires: new Date(now + 600000) } },
        { upsert: true, returnDocument: "after" },
      );
      if (rate.n > 20) return fail(429);
      if (!same(key, secret)) return fail(401);
      if (otp) {
        const delta = new TOTP({ secret: otp }).validate({
          token: String(code || ""),
          window: 1,
          timestamp: now,
        });
        if (delta === null) return fail(401);
        try {
          await sessions.insertOne({
            _id: "otp-" + (Math.floor(now / 30000) + delta),
            expires: new Date(now + 120000),
          });
        } catch (e) {
          if (e.code === 11000) return fail(401);
          throw e;
        }
      }
      token = randomBytes(32).toString("hex");
      await sessions.insertOne({
        _id: tokenId(token),
        expires: new Date(now + 28800000),
      });
    } else if (
      !cookie ||
      !(await sessions.findOne({ _id: sid, expires: { $gt: new Date() } }))
    )
      return fail(401);
    if (op === "save") {
      const result = schema.safeParse(data);
      if (!result.success || !Number.isSafeInteger(version) || version < 0)
        return fail(422);
      if (!(await commit(result.data, version))) return fail(409);
      return reply({ data: result.data, version: version + 1 });
    }
    const { data: projects, version: v } = await load();
    return reply(
      {
        data: projects,
        version: v,
        security: {
          otp: !!otp,
          telegram: !!(
            process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID
          ),
          mail: !!(
            process.env.RESEND_API_KEY &&
            process.env.MAIL_FROM &&
            process.env.MAIL_TO
          ),
          cron: !!process.env.CRON_SECRET,
        },
      },
      token,
    );
  } catch (e) {
    return fail(e.code === 11000 ? 409 : 503);
  }
}
