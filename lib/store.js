import { MongoClient } from "mongodb";
import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
export function db() {
  const client = (globalThis.vaultClient ??= new MongoClient(
    process.env.MONGODB_URI,
    { serverSelectionTimeoutMS: 8000, maxPoolSize: 6 },
  ));
  return client.db();
}
export const hash = (s) => createHash("sha256").update(String(s)).digest("hex");
export const same = (a, b) =>
  !!b &&
  typeof a === "string" &&
  timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
const t = z.string().max(1500),
  date = z.union([z.literal(""), z.iso.date()]);
const url = t.refine((u) => {
  if (!u) return true;
  try {
    const x = new URL(/^https?:\/\//i.test(u) ? u : "https://" + u);
    return (
      !x.password &&
      !x.username &&
      !/[\s\\]/.test(u) &&
      !/^\w+:(?!\/\/)/.test(u)
    );
  } catch {
    return false;
  }
});
const service = z
  .object({
    type: t,
    provider: t,
    email: z.union([z.literal(""), z.email()]),
    account: t,
    method: t,
    url,
    date,
    cost: t,
    profile: t,
    cycle: t,
    currency: t,
    owner: t,
    env: t,
    auto: z.boolean(),
    history: z.array(t).max(500),
  })
  .partial()
  .required({
    type: true,
    provider: true,
    email: true,
    account: true,
    method: true,
    url: true,
    date: true,
    cost: true,
  })
  .strict();
export const schema = z
  .array(
    z
      .object({
        id: t.min(1),
        name: t.trim().min(1),
        site: url,
        status: t,
        services: z.array(service).max(300),
        client: t.optional(),
        notes: z.string().max(30000).optional(),
        phone: t.optional(),
        admin: url.optional(),
        api: url.optional(),
        tags: t.optional(),
        favorite: z.boolean().optional(),
        removed: t.optional(),
        updated: t.optional(),
      })
      .strict(),
  )
  .max(3000)
  .refine((a) => new Set(a.map((p) => p.id)).size === a.length);
export const workspace = () => db().collection("devvault_workspace");
export const id = "personal-v1";
export async function load() {
  return (await workspace().findOne({ _id: id })) || { data: [], version: 0 };
}
export async function commit(data, version) {
  const result = await workspace().updateOne(
    { _id: id, version },
    { $set: { data }, $inc: { version: 1 } },
    { upsert: version === 0 },
  );
  return result.modifiedCount || result.upsertedCount;
}
