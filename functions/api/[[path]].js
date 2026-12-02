const SESSION_COOKIE = "profid_session";
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const PASSWORD_ITERATIONS = 100000;

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
});
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
const randomToken = (n = 32) => {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return b64(bytes);
};
const digest = async value => b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
const decodeB64url = value => { const normalized = value.replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(normalized + "=".repeat((4 - normalized.length % 4) % 4)), c => c.charCodeAt(0)); };
const passwordHash = async (password, salt) => {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: decodeB64url(salt), iterations: PASSWORD_ITERATIONS, hash: "SHA-256" }, key, 256);
  return b64(bits);
};
const cookieToken = request => {
  const raw = request.headers.get("Cookie") || "";
  const match = raw.split(";").map(x => x.trim()).find(x => x.startsWith(SESSION_COOKIE + "="));
  return match ? decodeURIComponent(match.slice(SESSION_COOKIE.length + 1)) : "";
};
const setCookie = token => `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_SECONDS}`;
const clearCookie = () => `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
const safeUser = u => ({ id: u.id, name: u.name, email: u.email, role: u.role, profession: u.profession || "Маман", workplace: u.workplace || "", qualification: u.qualification || "", photoData: u.photo_data || "", createdAt: u.created_at });
const sameOrigin = request => {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
};
async function currentUser(request, env) {
  const token = cookieToken(request);
  if (!token) return null;
  const tokenHash = await digest(token);
  const row = await env.PROF_DB.prepare(
    "SELECT u.id,u.name,u.email,u.role,u.profession,u.workplace,u.qualification,u.photo_data,u.created_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?"
  ).bind(tokenHash, new Date().toISOString()).first();
  return row || null;
}
async function startSession(userId, env) {
  const token = randomToken(32);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_SECONDS * 1000);
  await env.PROF_DB.prepare("INSERT INTO sessions (id,user_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)")
    .bind(crypto.randomUUID(), userId, await digest(token), expires.toISOString(), now.toISOString()).run();
  return token;
}
export async function onRequest({ request, env }) {
  let debugStage = "request";
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method.toUpperCase();
  try {
    if (path.startsWith("/api/") && ["POST", "PATCH", "DELETE", "PUT"].includes(method) && !sameOrigin(request)) {
      return json({ error: "Сұрау көзі рұқсат етілмеді." }, 403);
    }

    if (path === "/api/auth/register" && method === "POST") {
      debugStage = "register: read input";
      const body = await request.json();
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (name.length < 2 || name.length > 100) return json({ error: "Аты-жөніңізді дұрыс енгізіңіз." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) return json({ error: "Email мекенжайын дұрыс енгізіңіз." }, 400);
      if (password.length < 10 || password.length > 128) return json({ error: "Құпиясөз кемінде 10 таңбадан тұруы керек." }, 400);
      debugStage = "register: check email";
      const exists = await env.PROF_DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();
      if (exists) return json({ error: "Бұл email бұрын тіркелген. Кіру бөлімін пайдаланыңыз." }, 409);
      const salt = randomToken(16);
      debugStage = "register: hash password";
      const hash = await passwordHash(password, salt);
      const userId = crypto.randomUUID();
      const now = new Date().toISOString();
      debugStage = "register: save user";
      await env.PROF_DB.prepare("INSERT INTO users (id,email,name,password_hash,password_salt,role,created_at) VALUES (?,?,?,?,?,'user',?)")
        .bind(userId, email, name, hash, salt, now).run();
      debugStage = "register: read saved user";
      const user = await env.PROF_DB.prepare("SELECT id,name,email,role,profession,workplace,qualification,photo_data,created_at FROM users WHERE id=?").bind(userId).first();
      debugStage = "register: create session";
      const token = await startSession(userId, env);
      return json({ user: safeUser(user), emailVerified: false }, 201, { "Set-Cookie": setCookie(token) });
    }

    if (path === "/api/auth/login" && method === "POST") {
      const body = await request.json();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      await env.PROF_DB.prepare("DELETE FROM login_attempts WHERE attempted_at<?").bind(cutoff).run();
      const attempts = await env.PROF_DB.prepare("SELECT COUNT(*) AS total FROM login_attempts WHERE email=? AND ip=? AND attempted_at>?").bind(email, ip, cutoff).first();
      if ((attempts?.total || 0) >= 10) return json({ error: "Кіру әрекеті тым көп. 15 минуттан кейін қайталап көріңіз." }, 429);
      const user = await env.PROF_DB.prepare("SELECT * FROM users WHERE email=?").bind(email).first();
      const candidate = user ? await passwordHash(password, user.password_salt) : "";
      if (!user || candidate !== user.password_hash) {
        await env.PROF_DB.prepare("INSERT INTO login_attempts (id,email,ip,attempted_at) VALUES (?,?,?,?)").bind(crypto.randomUUID(), email, ip, new Date().toISOString()).run();
        return json({ error: "Email немесе құпиясөз қате." }, 401);
      }
      await env.PROF_DB.prepare("DELETE FROM login_attempts WHERE email=? AND ip=?").bind(email, ip).run();
      const token = await startSession(user.id, env);
      return json({ user: safeUser(user), emailVerified: false }, 200, { "Set-Cookie": setCookie(token) });
    }

    if (path === "/api/auth/me" && method === "GET") {
      const user = await currentUser(request, env);
      return user ? json({ user: safeUser(user) }) : json({ user: null }, 401);
    }

    if (path === "/api/auth/logout" && method === "POST") {
      const token = cookieToken(request);
      if (token) await env.PROF_DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(token)).run();
      return json({ ok: true }, 200, { "Set-Cookie": clearCookie() });
    }

    const user = await currentUser(request, env);
    if (!user) return json({ error: "Алдымен жеке кабинетке кіріңіз." }, 401);

    if (path === "/api/profile" && method === "PATCH") {
      const body = await request.json();
      const name = String(body.name || "").trim();
      const profession = String(body.profession || "Маман").trim().slice(0,100);
      const workplace = String(body.workplace || "").trim().slice(0,160);
      const qualification = String(body.qualification || "").trim().slice(0,160);
      const photoData = String(body.photoData || "");
      if (photoData && (!photoData.startsWith("data:image/") || photoData.length > 2800000)) return json({ error: "Фото көлемі немесе форматы дұрыс емес (2 МБ дейін)." }, 400);
      if (name.length < 2 || name.length > 100) return json({ error: "Аты-жөніңізді дұрыс енгізіңіз." }, 400);
      await env.PROF_DB.prepare("UPDATE users SET name=?,profession=?,workplace=?,qualification=?,photo_data=? WHERE id=?").bind(name, profession, workplace, qualification, photoData, user.id).run();
      const updated = await env.PROF_DB.prepare("SELECT id,name,email,role,profession,workplace,qualification,photo_data,created_at FROM users WHERE id=?").bind(user.id).first();
      return json({ user: safeUser(updated) });
    }

    if (path === "/api/documents" && method === "GET") {
      const result = await env.PROF_DB.prepare("SELECT id,title,type,issuer,issued_on AS date,document_number AS number,status,file_name AS fileName,mime_type AS mimeType,file_size AS fileSize,created_at AS createdAt FROM documents WHERE user_id=? ORDER BY created_at DESC")
        .bind(user.id).all();
      return json({ documents: result.results || [] });
    }

    if (path === "/api/documents" && method === "POST") {
      const form = await request.formData();
      const title = String(form.get("title") || "").trim();
      const type = String(form.get("type") || "Сертификат").trim();
      const issuer = String(form.get("issuer") || "").trim();
      const date = String(form.get("date") || "");
      const number = String(form.get("number") || "").trim();
      if (!title || title.length > 200) return json({ error: "Құжат атауын енгізіңіз (200 таңбаға дейін)." }, 400);
      let fileKey = null, fileName = null, mimeType = null, fileSize = null;
      const file = form.get("file");
      if (file && typeof file === "object" && file.size > 0) {
        if (file.size > 5 * 1024 * 1024) return json({ error: "Файл көлемі 5 МБ-тан аспауы керек." }, 400);
        const allowed = ["application/pdf", "image/jpeg", "image/png"];
        if (!allowed.includes(file.type)) return json({ error: "Тек PDF, JPG немесе PNG файлын тіркеуге болады." }, 400);
        const id = crypto.randomUUID();
        fileKey = `users/${user.id}/${id}`;
        fileName = String(file.name || "document").slice(0, 180);
        mimeType = file.type;
        fileSize = file.size;
        await env.FILES.put(fileKey, file.stream(), { httpMetadata: { contentType: mimeType } });
        await env.PROF_DB.prepare("INSERT INTO documents (id,user_id,title,type,issuer,issued_on,document_number,status,file_key,file_name,mime_type,file_size,created_at) VALUES (?,?,?,?,?,?,?,'Жеке құжат',?,?,?,?,?)")
          .bind(id, user.id, title, type, issuer, date, number, fileKey, fileName, mimeType, fileSize, new Date().toISOString()).run();
      } else {
        const id = crypto.randomUUID();
        await env.PROF_DB.prepare("INSERT INTO documents (id,user_id,title,type,issuer,issued_on,document_number,status,created_at) VALUES (?,?,?,?,?,?,?,'Жеке құжат',?)")
          .bind(id, user.id, title, type, issuer, date, number, new Date().toISOString()).run();
      }
      const result = await env.PROF_DB.prepare("SELECT id,title,type,issuer,issued_on AS date,document_number AS number,status,file_name AS fileName,mime_type AS mimeType,file_size AS fileSize,created_at AS createdAt FROM documents WHERE user_id=? ORDER BY created_at DESC")
        .bind(user.id).all();
      return json({ documents: result.results || [] }, 201);
    }

    const fileMatch = path.match(/^\/api\/documents\/([\w-]+)\/file$/);
    if (fileMatch && method === "GET") {
      const doc = await env.PROF_DB.prepare("SELECT file_key,file_name,mime_type FROM documents WHERE id=? AND user_id=?")
        .bind(fileMatch[1], user.id).first();
      if (!doc?.file_key) return json({ error: "Файл табылмады." }, 404);
      const object = await env.FILES.get(doc.file_key);
      if (!object) return json({ error: "Файл сақтауда табылмады." }, 404);
      const filename = (doc.file_name || "document").replace(/[\r\n"]/g, "");
      return new Response(object.body, { headers: {
        "Content-Type": doc.mime_type || "application/octet-stream",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff"
      }});
    }

    const deleteMatch = path.match(/^\/api\/documents\/([\w-]+)$/);
    if (deleteMatch && method === "DELETE") {
      const doc = await env.PROF_DB.prepare("SELECT file_key FROM documents WHERE id=? AND user_id=?").bind(deleteMatch[1], user.id).first();
      if (!doc) return json({ error: "Құжат табылмады." }, 404);
      if (doc.file_key) await env.FILES.delete(doc.file_key);
      await env.PROF_DB.prepare("DELETE FROM documents WHERE id=? AND user_id=?").bind(deleteMatch[1], user.id).run();
      return json({ ok: true });
    }

    return json({ error: "API жолы табылмады." }, 404);
  } catch (error) {
    console.error("PROF ID API failure", debugStage, error?.name || "Error", error?.message || "");
    return json({ error: "Сервер қатесі. Тексеру кезеңі: " + debugStage + " (" + (error?.name || "Error") + "). Қайта байқап көріңіз." }, 500);
  }
}