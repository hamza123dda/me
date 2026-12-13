"use client";
import { useState, useEffect } from "react";
import {
  Menu,
  Layers,
  LayoutDashboard,
  FolderKanban,
  AtSign,
  CalendarClock,
  Search,
  Plus,
  Users,
  Globe,
  CalendarDays,
  Wallet,
  Settings,
  Star,
  Monitor,
  Moon,
  Sun,
  Archive,
  Recycle,
  RefreshCw,
  Upload,
  ShoppingBag,
  Leaf,
  Building2,
  Camera,
  Code2,
  LockKeyhole,
  LogOut,
  Copy,
  ExternalLink,
  Trash2,
  X,
  Pencil,
  ChevronLeft,
  Server,
  Download,
} from "lucide-react";
const tabs = [
    "نظرة عامة",
    "المشاريع",
    "الحسابات",
    "التجديدات",
    "الخدمات",
    "العملاء",
    "المصاريف",
    "التقويم",
    "بروفايلات المتصفح",
    "الأرشيف",
    "المحذوفات",
    "الإعدادات",
  ],
  icons = [
    LayoutDashboard,
    FolderKanban,
    AtSign,
    CalendarClock,
    Server,
    Users,
    Wallet,
    CalendarDays,
    Monitor,
    Archive,
    Recycle,
    Settings,
  ],
  logos = [ShoppingBag, Leaf, Building2, Camera, Code2],
  types = [
    "GitHub Frontend",
    "GitHub Backend",
    "Frontend Hosting",
    "Backend Hosting",
    "Domain",
    "DNS",
    "Database",
    "Images",
    "Other",
  ],
  providers = [
    "GitHub",
    "GitHub",
    "Vercel",
    "Render",
    "Namecheap",
    "Cloudflare",
    "MongoDB Atlas",
    "Cloudinary",
    "",
  ];
const blank = (i) => ({
  type: types[i],
  provider: providers[i],
  email: "",
  url: "",
  account: "",
  date: "",
  method: "",
  cost: "",
  cycle: "سنوي",
  currency: "USD",
  profile: "",
  owner: "",
  env: "Production",
  auto: false,
  history: [],
});
const link = (u) => (/^https?:\/\//i.test(u) ? u : "https://" + u);
function Badge({ i }) {
  let I = logos[i % 5];
  return (
    <i className={"badge c" + (i % 5)}>
      <I size={21} />
    </i>
  );
}
export default function Page() {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const [list, L] = useState([]),
    [live, A] = useState(false),
    [version, V] = useState(0),
    [tab, T] = useState(0),
    [q, Q] = useState(""),
    [view, D] = useState(null),
    [edit, E] = useState(null),
    [msg, M] = useState(""),
    [busy, B] = useState(false);
  const [dark, H] = useState(false),
    [security, S] = useState({}),
    [month, F] = useState(""),
    [ready, R] = useState(false);
  function theme(d) {
    H(d);
    document.documentElement.classList.toggle("dark", d);
    localStorage.setItem("dv-theme", d ? "dark" : "light");
  }
  async function api(op, key, data, code) {
    B(true);
    M("");
    try {
      let r = await fetch("/api/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ op, key, data, version, code }),
      });
      if (!r.ok) {
        if (r.status === 401) {
          A(false);
          L([]);
          close();
          if (op === "check") return;
        }
        if (r.status === 422)
          throw Error("راجع الروابط والإيميلات والتواريخ وتنسيق الملف");
        if (r.status === 429) throw Error("محاولات كثيرة، حاول بعد خمس دقائق");
        if (r.status === 413) throw Error("الحد الأقصى ٣٫٥ ميجابايت");
        throw Error(
          r.status === 401
            ? "مفتاح غير صحيح أو انتهت الجلسة"
            : r.status === 409
              ? "البيانات اتغيرت، حدّث الصفحة"
              : "تعذر الاتصال بقاعدة البيانات",
        );
      }
      if (op === "logout") {
        location.reload();
        return;
      }
      let a = await r.json();
      if (a.security) S(a.security);
      if (op === "save") M("تم الحفظ في MongoDB");
      L(a.data);
      V(a.version);
      A(true);
      E(null);
      D(null);
      Q("");
      T(0);
    } catch (e) {
      M(e.message);
    } finally {
      B(false);
      R(true);
    }
  }
  useEffect(() => {
    localStorage.removeItem("dv-demo");
    theme(localStorage.getItem("dv-theme") === "dark");
    F(new Date().toLocaleDateString("sv-SE").slice(0, 7));
    api("check");
    function shortcut(e) {
      if (e.ctrlKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.querySelector("#search")?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  function save(data) {
    if (live && !busy) return api("save", null, data);
  }
  function update(p) {
    return save([
      { ...p, updated: new Date().toISOString() },
      ...list.filter((x) => x.id !== p.id),
    ]);
  }
  function renew(p, i) {
    const s = p.services[i],
      d = new Date(s.date + "T12:00:00Z"),
      day = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + (s.cycle === "شهري" ? 1 : 12));
    d.setUTCDate(
      Math.min(
        day,
        new Date(
          Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
        ).getUTCDate(),
      ),
    );
    const next = prompt(
      "تاريخ الاستحقاق الجديد YYYY-MM-DD",
      d.toISOString().slice(0, 10),
    );
    if (next && next > s.date)
      update({
        ...p,
        services: p.services.map((x, j) =>
          j === i
            ? { ...s, date: next, history: [...(s.history || []), s.date] }
            : x,
        ),
      });
  }
  async function restore(file) {
    if (!file) return;
    try {
      const items = JSON.parse(await file.text());
      if (!Array.isArray(items) || !items.length) throw Error();
      if (
        confirm(
          "استيراد " +
            items.length +
            " مشروع؟ سيتم تحديث المشاريع بنفس المعرّف والاحتفاظ بالباقي.",
        )
      )
        save([
          ...items,
          ...list.filter((p) => !items.some((x) => x.id === p.id)),
        ]);
    } catch {
      M("ملف غير صالح");
    }
  }
  const matches = (p) =>
    JSON.stringify(p).toLowerCase().includes(q.trim().toLowerCase());
  const active = list.filter((x) =>
      tab === 10
        ? x.removed
        : !x.removed &&
          (tab === 9 ? x.status === "مؤرشف" : x.status !== "مؤرشف"),
    ),
    projects = active
      .filter(matches)
      .sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite)),
    all = active.flatMap((p) => p.services.map((s) => ({ ...s, p }))),
    services = all.filter((s) =>
      matches({ ...s, p: s.p.name, site: s.p.site }),
    ),
    emails = [...new Set(services.map((s) => s.email).filter(Boolean))],
    due = services
      .filter((s) => s.date)
      .sort((a, b) => a.date.localeCompare(b.date));
  function go(i) {
    setMenu(false);
    T(i);
    Q("");
  }
  function add() {
    E({
      id: crypto.randomUUID(),
      name: "",
      site: "",
      status: "نشط",
      services: providers.slice(0, 8).map((_, i) => blank(i)),
    });
  }
  function patch(i, obj) {
    E({
      ...edit,
      services: edit.services.map((s, j) => (i === j ? { ...s, ...obj } : s)),
    });
  }
  const close = () => {
    E(null);
    D(null);
    M("");
  };
  const head = (name, n) => (
    <div className="row">
      <h3>{name}</h3>
      {!tab && (
        <button onClick={() => go(n)}>
          عرض الكل <ChevronLeft size={15} />
        </button>
      )}
    </div>
  );
  const toast = msg && (
    <button className="toast" onClick={() => M("")}>
      {msg} ×
    </button>
  );
  if (!live)
    return (
      <div className="gate">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            api(
              "login",
              e.target.secret.value.trim(),
              null,
              e.target.code.value.trim(),
            );
          }}
        >
          <strong dir="ltr">
            <Layers />
            DevVault
          </strong>
          <h2>خزانتك الشخصية</h2>
          <p>سجّل الدخول لإدارة مشاريعك وحساباتك</p>
          <input
            dir="ltr"
            name="secret"
            type="password"
            required
            autoComplete="current-password"
            placeholder="مفتاح الدخول"
          />
          <input
            dir="ltr"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="رمز التحقق إن كان مفعّلًا"
          />
          <button className="primary" disabled={busy || !ready}>
            <LockKeyhole />
            {busy ? "جاري التحقق…" : "دخول الخزنة"}
          </button>
        </form>
        {toast}
      </div>
    );
  const groups = (rows, field) => [
    ...new Set(rows.map((x) => x[field]).filter(Boolean)),
  ];
  const bills = services.filter((s) => s.cost);
  return (
    <>
      {menu && (
        <button
          className="scrim mobile"
          aria-label="إغلاق القائمة"
          onClick={() => setMenu(false)}
        />
      )}
      <aside id="nav" className={menu ? "expanded" : ""}>
        <button
          className="mobile dismiss"
          aria-label="إغلاق"
          onClick={() => setMenu(false)}
        >
          <X />
        </button>
        <strong dir="ltr">
          <Layers /> DevVault
        </strong>
        <small>مساحة العمل</small>
        {tabs.map((t, i) => {
          let I = icons[i];
          return (
            <button
              key={t}
              className={tab === i ? "active" : ""}
              onClick={() => go(i)}
            >
              <I />
              {t}
            </button>
          );
        })}
        <button
          onClick={() => {
            let a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify(list, null, 2)]),
            );
            a.download = "vault.json";
            a.click();
            URL.revokeObjectURL(a.href);
          }}
        >
          <Download />
          تصدير البيانات
        </button>
        <button
          className="bottom"
          disabled={busy}
          onClick={() => api("logout")}
        >
          <LogOut />
          تسجيل الخروج
        </button>
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            aria-expanded={menu}
            aria-controls="nav"
            aria-label="القائمة"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
          <label>
            <Search />
            <input
              id="search"
              placeholder="بحث في الخزنة"
              aria-label="بحث بالمشروع أو الدومين أو الإيميل"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <kbd>Ctrl K</kbd>
          </label>
          <button aria-label="المظهر" onClick={() => theme(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
        </header>
        <article>
          <div className="row">
            <div>
              <h1>{tabs[tab]}</h1>
              <small>مساحة العمل الشخصية · MongoDB</small>
            </div>
            <button className="primary" onClick={add} disabled={busy}>
              <Plus />
              مشروع جديد
            </button>
          </div>
          {!tab && (
            <section>
              {[
                projects.length,
                emails.length,
                services.length,
                due.length,
              ].map((n, i) => {
                let j = [1, 2, 4, 3][i],
                  I = icons[j];
                return (
                  <button key={j} onClick={() => go(j)}>
                    <i className={"badge c" + i}>
                      <I />
                    </i>
                    <div>
                      {tabs[j]}
                      <b>{n}</b>
                    </div>
                  </button>
                );
              })}
            </section>
          )}
          <div className={!tab ? "grid" : ""}>
            {(tab < 2 || tab === 9 || tab === 10) && (
              <div className="panel">
                {head("المشاريع", 1)}
                {projects.map((p, i) => (
                  <button className="item" key={p.id} onClick={() => D(p)}>
                    <Badge i={i} />
                    <div>
                      {p.favorite && "★ "}
                      {p.name}
                      <small dir="ltr">{p.site || "—"}</small>
                    </div>
                    <span className="count">{p.services.length} خدمات</span>
                    <span className={p.status === "نشط" ? "pill" : "warn"}>
                      {p.status}
                    </span>
                    <ChevronLeft />
                  </button>
                ))}
                {!projects.length && (
                  <p>
                    {q
                      ? "لا توجد مشاريع مطابقة"
                      : tab < 2
                        ? "ابدأ بإضافة أول مشروع من زر «مشروع جديد»"
                        : "القائمة فارغة"}
                  </p>
                )}
              </div>
            )}
            {(!tab || tab === 3) && (
              <div className="panel">
                {head("التجديدات القادمة", 3)}
                {due.map((s, i) => {
                  let n = Math.round(
                    (new Date(s.date + "T00:00:00") -
                      new Date().setHours(0, 0, 0, 0)) /
                      86400000,
                  );
                  return (
                    <button className="item" key={i} onClick={() => D(s.p)}>
                      <Globe />
                      <div>
                        {s.p.name}
                        <small>
                          {s.provider} · {s.date} {s.cost}{" "}
                          {s.cost && s.currency}
                        </small>
                      </div>
                      <span className={n < 7 ? "warn" : "pill"}>
                        {n < 0 ? "فات الموعد" : n === 0 ? "اليوم" : n + " يوم"}
                      </span>
                    </button>
                  );
                })}
                {!due.length && <p>لا توجد تجديدات</p>}
              </div>
            )}
            {tab === 2 && (
              <div className="panel">
                {emails.map((email) => (
                  <details key={email}>
                    <summary>
                      {email} ·{" "}
                      {services.filter((s) => s.email === email).length} خدمات
                    </summary>
                    {services
                      .filter((s) => s.email === email)
                      .map((s, i) => (
                        <button className="item" key={i} onClick={() => D(s.p)}>
                          {s.p.name} · {s.provider} · {s.type}
                        </button>
                      ))}
                  </details>
                ))}
                {!emails.length && <p>لا توجد حسابات</p>}
              </div>
            )}
            {tab === 4 && (
              <div className="panel">
                {services.map((s, i) => (
                  <button className="item" key={i} onClick={() => D(s.p)}>
                    {s.provider} · {s.type}
                    <small>{s.email}</small>
                    {s.p.name}
                  </button>
                ))}
                {!services.length && <p>لا توجد خدمات</p>}
              </div>
            )}
            {(tab === 5 || tab === 8) && (
              <div className="panel">
                {(tab === 5
                  ? groups(projects, "client")
                  : groups(services, "profile")
                ).map((g) => (
                  <details key={g} open>
                    <summary>{g}</summary>
                    {(tab === 5
                      ? projects
                          .filter((p) => p.client === g)
                          .map((p) => ({ p }))
                      : services.filter((s) => s.profile === g)
                    ).map(({ p, provider, email }, i) => (
                      <button className="item" key={i} onClick={() => D(p)}>
                        {p.name} · {provider || p.phone} {email}
                      </button>
                    ))}
                  </details>
                ))}
                <p>
                  أضف{" "}
                  {tab === 5
                    ? "العميل داخل بيانات المشروع"
                    : "اسم البروفايل داخل بيانات الخدمة"}{" "}
                  ليظهر هنا.
                </p>
              </div>
            )}
            {tab === 6 && (
              <div className="panel">
                <p>تقدير سنوي لكل عملة، حسب تكلفة كل خدمة مسجلة</p>
                {groups(
                  bills.map((s) => ({ ...s, currency: s.currency || "USD" })),
                  "currency",
                ).map((c) => (
                  <h3 className="item" key={c}>
                    {c}{" "}
                    {bills
                      .filter((s) => (s.currency || "USD") === c)
                      .reduce(
                        (sum, s) =>
                          sum +
                          (Number(s.cost) || 0) * (s.cycle === "شهري" ? 12 : 1),
                        0,
                      )
                      .toFixed(2)}
                  </h3>
                ))}
                {bills.map((s, i) => (
                  <button key={i} className="item" onClick={() => D(s.p)}>
                    {s.p.name} · {s.provider} · {s.cost} {s.currency} {s.cycle}
                  </button>
                ))}
              </div>
            )}
            {tab === 7 && (
              <div className="panel">
                <input
                  className="item"
                  type="month"
                  value={month}
                  onChange={(e) => F(e.target.value)}
                />
                <div className="agenda">
                  {due
                    .filter((s) => s.date.startsWith(month))
                    .map((s, i) => (
                      <button className="item" key={i} onClick={() => D(s.p)}>
                        <span className="badge c0">{s.date.slice(-2)}</span>
                        <div>
                          {s.p.name}
                          <small>
                            {s.provider} · {s.type}
                          </small>
                        </div>
                        <ChevronLeft />
                      </button>
                    ))}
                  {!due.some((s) => s.date.startsWith(month)) && (
                    <p>لا توجد تجديدات في هذا الشهر</p>
                  )}
                </div>
                <div className="calendar">
                  {"أحد إثنين ثلاثاء أربعاء خميس جمعة سبت"
                    .split(" ")
                    .map((t) => (
                      <small key={t}>{t}</small>
                    ))}
                  {month &&
                    Array.from(
                      {
                        length: new Date(
                          ...month.split("-").map(Number),
                          0,
                        ).getDate(),
                      },
                      (_, i) => (
                        <div
                          key={i}
                          style={{
                            gridColumnStart: i
                              ? undefined
                              : new Date(month + "-01T12:00").getDay() + 1,
                          }}
                        >
                          {i + 1}
                          {due
                            .filter(
                              (s) =>
                                s.date ===
                                month + "-" + String(i + 1).padStart(2, "0"),
                            )
                            .map((s, j) => (
                              <button key={j} onClick={() => D(s.p)}>
                                {s.p.name} · {s.provider}
                              </button>
                            ))}
                        </div>
                      ),
                    )}
                </div>
              </div>
            )}
            {tab === 11 && (
              <div className="panel">
                {Object.entries({
                  otp: "التحقق بخطوتين",
                  mail: "البريد الإلكتروني",
                  telegram: "Telegram",
                  cron: "مفتاح الجدولة",
                }).map(([k, t]) => (
                  <div key={k} className="item">
                    {t}
                    <span className={security[k] ? "pill" : "warn"}>
                      {security[k] ? "تم الإعداد" : "يتطلب إعداد"}
                    </span>
                  </div>
                ))}
                <p>
                  الاستعادة من ملف JSON تحدّث المشاريع المتطابقة بالمعرّف. احتفظ
                  بنسخة قبل الاستيراد.
                </p>
                <label>
                  <Upload />
                  استيراد
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => restore(e.target.files[0])}
                  />
                </label>
              </div>
            )}
          </div>
        </article>
      </main>
      {(view || edit) && (
        <div className="shade">
          <div className="modal">
            <div className="row">
              <h2>{edit ? "بيانات المشروع" : view.name}</h2>
              <button
                aria-label="إغلاق النافذة"
                onClick={close}
                disabled={busy}
              >
                <X />
              </button>
            </div>
            {edit ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  update({
                    ...edit,
                    services: edit.services.filter(
                      (s) =>
                        s.email ||
                        s.url ||
                        s.account ||
                        s.date ||
                        s.cost ||
                        s.method ||
                        s.profile ||
                        s.owner ||
                        s.provider !== providers[types.indexOf(s.type)],
                    ),
                  });
                }}
              >
                <div className="fields">
                  {[
                    ["name", "اسم المشروع"],
                    ["site", "الدومين"],
                    ["client", "العميل"],
                    ["phone", "رقم العميل"],
                    ["admin", "لوحة التحكم"],
                    ["api", "API URL"],
                    ["tags", "التقنيات والتصنيفات"],
                    ["notes", "ملاحظات"],
                  ].map(([k, t]) => (
                    <input
                      key={k}
                      required={k === "name"}
                      placeholder={t}
                      value={edit[k] || ""}
                      onChange={(e) => E({ ...edit, [k]: e.target.value })}
                    />
                  ))}
                  <select
                    value={edit.status}
                    onChange={(e) => E({ ...edit, status: e.target.value })}
                  >
                    {["نشط", "قيد التطوير", "متوقف", "مؤرشف"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
                <p>
                  املأ الخدمات المستخدمة فقط. لا تدخل كلمات سر أو مفاتيح سرية.
                </p>
                <datalist id="emails">
                  {[...new Set(all.map((s) => s.email))].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </datalist>
                {edit.services.map((s, i) => (
                  <details className="service" key={i}>
                    <summary>
                      {s.type} · {s.provider || "خدمة جديدة"}{" "}
                      {s.email && <small>{s.email}</small>}
                    </summary>
                    <div className="fields">
                      <select
                        value={s.type}
                        onChange={(e) => patch(i, { type: e.target.value })}
                      >
                        {types.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                      {Object.entries({
                        provider: "المنصة",
                        email: "الإيميل",
                        account: "الحساب أو اسم الريبو",
                        method: "طريقة الدخول / Chrome Profile",
                        url: "رابط الخدمة",
                        date: "التجديد",
                        profile: "Chrome Profile",
                        owner: "مسؤول الدفع",
                        env: "البيئة",
                        cost: "التكلفة بالأرقام",
                      }).map(([k, t]) => (
                        <input
                          key={k}
                          dir="auto"
                          title={t}
                          placeholder={t}
                          list={k === "email" ? "emails" : undefined}
                          min={k === "cost" ? 0 : undefined}
                          step={k === "cost" ? "any" : undefined}
                          type={
                            k === "cost"
                              ? "number"
                              : ["email", "date"].includes(k)
                                ? k
                                : "text"
                          }
                          value={s[k]}
                          onChange={(e) => patch(i, { [k]: e.target.value })}
                        />
                      ))}
                      <select
                        value={s.cycle || "سنوي"}
                        onChange={(e) => patch(i, { cycle: e.target.value })}
                      >
                        <option>سنوي</option>
                        <option>شهري</option>
                      </select>
                      <select
                        value={s.currency || "USD"}
                        onChange={(e) => patch(i, { currency: e.target.value })}
                      >
                        {["USD", "EGP", "EUR", "SAR", "AED"].map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                      <label>
                        <input
                          type="checkbox"
                          checked={!!s.auto}
                          onChange={(e) => patch(i, { auto: e.target.checked })}
                        />
                        تلقائي
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        E({
                          ...edit,
                          services: edit.services.filter((_, j) => i !== j),
                        })
                      }
                    >
                      <Trash2 />
                      إزالة
                    </button>
                  </details>
                ))}
                <div className="row sticky">
                  <button
                    type="button"
                    onClick={() =>
                      E({ ...edit, services: [...edit.services, blank(8)] })
                    }
                  >
                    <Plus />
                    إضافة خدمة
                  </button>
                  <button disabled={busy} className="primary">
                    حفظ المشروع
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p>
                  {view.site && (
                    <a href={link(view.site)} target="_blank" rel="noreferrer">
                      {view.site} ↗
                    </a>
                  )}{" "}
                  {view.client} {view.phone} {view.tags} {view.notes}{" "}
                  {view.admin && (
                    <a target="_blank" rel="noreferrer" href={link(view.admin)}>
                      لوحة التحكم ↗{" "}
                    </a>
                  )}{" "}
                  {view.api && (
                    <a target="_blank" rel="noreferrer" href={link(view.api)}>
                      API ↗
                    </a>
                  )}
                </p>
                <div className="row">
                  {view.removed ? (
                    <>
                      <button onClick={() => update({ ...view, removed: "" })}>
                        استرجاع
                      </button>
                      <button
                        onClick={() =>
                          confirm("حذف نهائي؟") &&
                          save(list.filter((p) => p.id !== view.id))
                        }
                      >
                        حذف نهائي
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="primary" onClick={() => E(view)}>
                        <Pencil />
                        تعديل
                      </button>
                      <button
                        onClick={() =>
                          update({ ...view, favorite: !view.favorite })
                        }
                      >
                        <Star fill={view.favorite ? "gold" : "none"} />
                      </button>
                      <button
                        onClick={() =>
                          E({
                            ...view,
                            id: crypto.randomUUID(),
                            name: view.name + " - نسخة",
                          })
                        }
                      >
                        نسخ
                      </button>
                      <button
                        disabled={busy}
                        onClick={() =>
                          confirm("نقل للمحذوفات؟") &&
                          update({ ...view, removed: new Date().toISOString() })
                        }
                      >
                        <Trash2 />
                      </button>
                    </>
                  )}
                </div>
                {view.services.map((s, i) => (
                  <div className="item" key={i}>
                    <div>
                      {s.provider} · {s.type}
                      <small>
                        {s.account} {s.method} {s.profile} {s.env} {s.owner}{" "}
                        {s.date}{" "}
                        {s.cost && s.cost + " " + (s.currency || "USD")}{" "}
                        {s.auto && "تلقائي"}
                      </small>
                      {!!s.history?.length && (
                        <small>سجل التجديدات {s.history.join(" • ")}</small>
                      )}
                      {s.date && !view.removed && (
                        <button onClick={() => renew(view, i)}>
                          <RefreshCw />
                          تم التجديد
                        </button>
                      )}
                    </div>
                    {s.email && (
                      <button
                        onClick={async () => {
                          await navigator.clipboard.writeText(s.email);
                          M("تم نسخ الإيميل");
                        }}
                      >
                        {s.email}
                        <Copy />
                      </button>
                    )}
                    {s.url && (
                      <a href={link(s.url)} target="_blank" rel="noreferrer">
                        <ExternalLink />
                      </a>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
      {msg && (
        <button className="toast" onClick={() => M("")}>
          {msg} ×
        </button>
      )}
    </>
  );
}
