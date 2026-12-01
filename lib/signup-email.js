const { createHash, randomBytes } = require("node:crypto");

function normalizeSignupEmail(value) {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (!email || email.length > 120 || !/^[a-z0-9.!#$%&'*+/=?^_{}|~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(email)) return "";
  const local = email.split("@")[0];
  return local.length <= 64 && !local.startsWith(".") && !local.endsWith(".") && !local.includes("..") ? email : "";
}

const day = 24 * 60 * 60 * 1000;
const claimWindow = 20 * 60000;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const token = () => randomBytes(32).toString("base64url");
const hash = (value) => createHash("sha256").update(value).digest("hex");

function createSignupEmail({ read, write, now = Date.now }) {
  let queue = Promise.resolve();

  function change(operation) {
    const result = queue.then(async () => {
      for (let attempt = 0; attempt < 5; attempt++) {
        const time = now();
        const data = await read();
        const records = (data.records || []).filter((entry) => entry.expires > time);
        const notices = (data.notices || []).filter((entry) => entry.at > time - day);
        const completions = (data.completions || []).filter((entry) => entry.at > time - claimWindow);
        const state = { records, notices, completions, adminPausedUntil: Number(data.adminPausedUntil) || 0 };
        const outcome = operation(state, time);
        if (!outcome.save || await write(state, data.revision) !== false) return outcome.value;
      }
      throw Object.assign(new Error("Account registration is busy. Try again."), { statusCode: 503 });
    });
    queue = result.catch(() => {});
    return result;
  }

  return {
    issue(email) {
      return change((state, time) => {
        if (state.records.length >= 1500) return { value: "" };
        const value = token();
        state.records = state.records.filter((entry) => entry.email !== email || entry.kind !== "link");
        state.records.push({ id: hash(value), kind: "link", email, expires: time + 20 * 60000 });
        return { value, save: true };
      });
    },
    revoke(value) {
      return change((state) => {
        state.records = state.records.filter((entry) => entry.id !== hash(value));
        return { save: true };
      });
    },
    confirm(value) {
      if (typeof value !== "string" || !tokenPattern.test(value)) return Promise.resolve(null);
      return change((state, time) => {
        const record = state.records.find((entry) => entry.kind === "link" && entry.id === hash(value));
        if (!record) return { value: null };
        const proof = token();
        state.records = state.records.filter((entry) => entry.email !== record.email);
        state.records.push({ id: hash(proof), kind: "proof", email: record.email, expires: time + 30 * 60000 });
        return { value: { email: record.email, proof }, save: true };
      });
    },
    async verifiedEmail(value) {
      if (typeof value !== "string" || !tokenPattern.test(value)) return "";
      const data = await read();
      return (data.records || []).find((entry) => entry.kind === "proof" && entry.id === hash(value) && entry.expires > now())?.email || "";
    },
    claim(value, email, { ip, username, phone, registeredNames }) {
      if (typeof value !== "string" || !tokenPattern.test(value)) return Promise.resolve("unverified");
      return change((state, time) => {
        const index = state.records.findIndex((entry) => entry.kind === "proof" && entry.id === hash(value) && entry.email === email);
        if (index < 0) return { value: "unverified" };
        const ipKey = hash(ip || "unknown");
        const accountKey = hash(username.toLowerCase());
        const active = new Set(registeredNames.map((name) => hash(name.toLowerCase())));
        for (const previous of state.completions) if (previous.ip === ipKey) active.add(previous.account);
        if (active.size >= 2) return { value: "limited" };
        const emailKey = hash(email);
        const phoneKey = phone ? hash(phone) : "";
        if (state.completions.some((entry) => entry.email === emailKey || (phoneKey && entry.phone === phoneKey))) {
          return { value: "duplicate" };
        }
        state.records.splice(index, 1);
        state.completions.push({ ip: ipKey, account: accountKey, email: emailKey, phone: phoneKey, at: time });
        return { value: "ok", save: true };
      });
    },
    reserveAdminNotice(kind) {
      return change((state, time) => {
        if (state.adminPausedUntil > time) return { value: false };
        const count = state.notices.filter((entry) => entry.kind === kind).length;
        if (count >= 5) return { value: false };
        state.notices.push({ kind, at: time });
        if (kind === "created" && count === 4) state.adminPausedUntil = time + day;
        return { value: true, save: true };
      });
    },
  };
}

module.exports = { createSignupEmail, normalizeSignupEmail };
