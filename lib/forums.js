const { randomUUID } = require("node:crypto");

const tags = ["Question", "Homework", "Study tips", "Helpful", "Kind", "Solved"];
const reactions = [
  { id: "helpful", label: "Helpful", emoji: "👍" },
  { id: "kind", label: "Kind", emoji: "💚" },
  { id: "laugh", label: "Funny", emoji: "😂" },
  { id: "wow", label: "Wow", emoji: "😮" },
  { id: "thanks", label: "Thanks", emoji: "🙌" },
];
const pageSize = 20;
const storeLimit = 6 * 1024 * 1024;
const noticeDelay = 60000;
const noticeLife = 24 * 60 * 60000;

function createForums({ read, write, readBody, json, rate, canModerate, getProfile, sendReplyEmail, log }) {
  let writes = Promise.resolve();
  let sending = false;
  const serial = (operation) => {
    const result = writes.then(operation);
    writes = result.catch(() => {});
    return result;
  };

  function safePost(post, user, moderator) {
    const votes = post.votes || [];
    return {
      id: post.id, author: post.anonymous ? null : post.author, anonymous: post.anonymous,
      mine: post.author === user.username, canDelete: post.author === user.username || moderator,
      body: post.body, createdAt: post.createdAt,
      myReaction: votes.find((vote) => vote.by === user.username)?.kind || "",
      reactions: reactions.map(({ id }) => ({
        id, count: votes.filter((vote) => vote.kind === id).length,
      })).filter((reaction) => reaction.count),
    };
  }

  function safeThread(thread, user, moderator, detail = false) {
    const { body, ...post } = safePost(thread, user, moderator);
    const summary = {
      ...post, title: thread.title, tags: thread.tags, updatedAt: thread.updatedAt,
      replyCount: thread.replies.length,
    };
    if (detail) {
      summary.body = body;
      summary.replies = thread.replies.map((reply) => safePost(reply, user, moderator));
    }
    return summary;
  }

  function validText(value, max) {
    return typeof value === "string" && value.trim().length <= max ? value.trim() : "";
  }

  function newPost(user, body, content, now) {
    return {
      id: randomUUID(), author: user.username, anonymous: body.anonymous === true,
      body: content, createdAt: now, votes: [],
    };
  }

  async function save(threads, res, result, status = 200) {
    if (Buffer.byteLength(JSON.stringify(threads)) > storeLimit) {
      return json(res, 507, { error: "The forum is at its storage limit. Ask a moderator to archive old discussions." });
    }
    await write(threads);
    return json(res, status, result);
  }

  async function handle(req, res, url, user, settings) {
    const [, , , key, action, replyId] = url.pathname.split("/");
    const moderator = canModerate(user, settings);
    if (req.method === "GET") {
      const threads = await read();
      if (key === "profile" && action) {
        const name = decodeURIComponent(action);
        const named = (post) => post.author === name && !post.anonymous;
        if (!threads.some((thread) => named(thread) || thread.replies.some(named))) {
          return json(res, 404, { error: "Profile unavailable" });
        }
        const profile = await getProfile(name);
        return profile ? json(res, 200, { profile }) : json(res, 404, { error: "Profile unavailable" });
      }
      if (key && !action) {
        const thread = threads.find((entry) => entry.id === key);
        return thread ? json(res, 200, { thread: safeThread(thread, user, moderator, true) })
          : json(res, 404, { error: "Discussion not found" });
      }
      if (key) return json(res, 404, { error: "Forum page not found" });
      const page = Math.min(Math.max(1, Math.trunc(Number(url.searchParams.get("page")) || 1)),
        Math.max(1, Math.ceil(threads.length / pageSize)));
      const list = [...threads].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
      return json(res, 200, {
        tags, reactions, page, pages: Math.max(1, Math.ceil(list.length / pageSize)),
        threads: list.slice((page - 1) * pageSize, page * pageSize).map((thread) => safeThread(thread, user, moderator)),
      });
    }

    if (!["POST", "DELETE"].includes(req.method)) return json(res, 405, { error: "Method not allowed" });
    const windowMs = 5 * 60000;
    const limit = action === "reaction" ? 35 : 12;
    if (!rate("forums:" + (action === "reaction" ? "reaction" : "write") + ":" + user.username.toLowerCase(), limit, windowMs)) {
      return json(res, 429, { error: "Too many forum actions. Try again in a few minutes." });
    }
    const body = req.method === "POST" ? await readBody(req) : {};
    return serial(async () => {
      const threads = await read();
      const now = new Date().toISOString();
      if (!key && req.method === "POST") {
        const title = validText(body.title, 140);
        const content = validText(body.body, 4000);
        if (!title || !content) return json(res, 400, { error: "Add a title and a question of up to 4,000 characters." });
        if (threads.length >= 400) return json(res, 507, { error: "The forum is full. Ask a moderator to archive old discussions." });
        const thread = {
          ...newPost(user, body, content, now), title,
          tags: Array.isArray(body.tags) ? tags.filter((tag) => body.tags.includes(tag)).slice(0, 3) : [],
          updatedAt: now, replies: [], emailReplies: body.emailReplies !== false,
        };
        threads.push(thread);
        return save(threads, res, { thread: safeThread(thread, user, moderator, true) }, 201);
      }
      const thread = threads.find((entry) => entry.id === key);
      if (!thread) return json(res, 404, { error: "Discussion not found" });
      if (req.method === "POST" && action === "replies" && !replyId) {
        const content = validText(body.body, 3000);
        if (!content) return json(res, 400, { error: "Enter a reply of up to 3,000 characters." });
        if (thread.replies.length >= 100) return json(res, 409, { error: "This discussion has reached 100 replies." });
        const reply = newPost(user, body, content, now);
        thread.replies.push(reply);
        thread.updatedAt = now;
        if (thread.emailReplies && thread.author && thread.author !== user.username && !thread.notice) {
          thread.notice = {
            id: reply.id, created: Date.now(), next: Math.max(Date.now(), (thread.lastNotice || 0) + noticeDelay), attempts: 0,
          };
        }
        await save(threads, res, { thread: safeThread(thread, user, moderator, true) }, 201);
        wake();
        return;
      }
      if (req.method === "POST" && action === "reaction") {
        const post = replyId ? thread.replies.find((entry) => entry.id === replyId) : thread;
        if (!post) return json(res, 404, { error: "Post not found" });
        const kind = body.kind;
        if (!reactions.some((entry) => entry.id === kind)) return json(res, 400, { error: "Choose an available reaction." });
        const previous = post.votes.find((vote) => vote.by === user.username);
        if (!previous && post.votes.length >= 500) return json(res, 409, { error: "This post has reached its reaction limit." });
        post.votes = post.votes.filter((vote) => vote.by !== user.username);
        if (previous?.kind !== kind) post.votes.push({ by: user.username, kind });
        return save(threads, res, { thread: safeThread(thread, user, moderator, true) });
      }
      if (req.method === "DELETE" && (!action || (action === "replies" && replyId))) {
        const post = replyId ? thread.replies.find((entry) => entry.id === replyId) : thread;
        if (!post) return json(res, 404, { error: "Post not found" });
        if (post.author !== user.username && !moderator) return json(res, 403, { error: "Only the author or a moderator can remove this post." });
        if (!replyId) return save(threads.filter((entry) => entry.id !== thread.id), res, { ok: true });
        thread.replies = thread.replies.filter((entry) => entry.id !== replyId);
        if (thread.notice?.id === replyId) delete thread.notice;
        return save(threads, res, { thread: safeThread(thread, user, moderator, true) });
      }
      return json(res, 404, { error: "Forum action not found" });
    });
  }

  function wake() {
    void deliver().catch(() => log("Forum reply email processing failed."));
  }

  async function deliver() {
    if (sending) return;
    sending = true;
    try {
      // Throttle delivery bursts and keep retries beyond process restarts.
      const due = (await read()).filter((thread) => thread.notice?.next <= Date.now()).slice(0, 8);
      for (const thread of due) {
        const expired = Date.now() - thread.notice.created >= noticeLife;
        let result = "skip";
        if (!expired) {
          try { result = await sendReplyEmail(thread.author, thread.id); }
          catch { result = "retry"; }
        }
        await serial(async () => {
          const threads = await read();
          const current = threads.find((item) => item.id === thread.id);
          if (!current || current.notice?.id !== thread.notice.id) return;
          if (result === "retry" && current.notice.attempts < 5) {
            current.notice.attempts += 1;
            current.notice.next = Date.now() + noticeDelay * 2 ** current.notice.attempts;
          } else {
            delete current.notice;
            current.lastNotice = Date.now();
          }
          await write(threads);
        });
      }
    } finally {
      sending = false;
    }
  }

  function removeAccount(username) {
    return serial(async () => {
      const threads = await read();
      let changed = false;
      for (const thread of threads) {
        if (thread.author === username && thread.notice) { delete thread.notice; changed = true; }
        for (const post of [thread, ...thread.replies]) {
          if (post.author === username) { post.author = null; post.anonymous = true; changed = true; }
          const votes = post.votes.filter((vote) => vote.by !== username);
          if (votes.length !== post.votes.length) { post.votes = votes; changed = true; }
        }
      }
      if (changed) await write(threads);
    });
  }

  function start() {
    const timer = setInterval(wake, noticeDelay);
    timer.unref();
  }

  return { handle, removeAccount, start };
}

module.exports = createForums;
