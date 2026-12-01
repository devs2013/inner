(() => {
  const root = document.getElementById("forumsView");
  const get = (selector) => root.querySelector(selector);
  const question = get("[data-question]");
  const reply = get("[data-reply]");
  const list = get("[data-forum-list]");
  const status = get("[data-forum-status]");
  const profile = get(".forum-profile");
  const profileContent = get("[data-forum-profile]");
  const ask = get("[data-ask]");
  const all = get("[data-discussions]");
  const detail = get("[data-discussion-detail]");
  const threadSlot = get("[data-thread]");
  const replySlot = get("[data-replies]");
  const previous = get("[data-previous]");
  const next = get("[data-next]");
  let thread = null;
  let page = 1;
  let generation = 0;
  let tags = [];
  let reactions = [];
  let busy = false;

  const account = () => state.loggedIn ? state.user?.username + ":" + state.csrfToken : "";
  const forumPath = "/api/forums";
  const discussionPath = (id) => forumPath + "/" + encodeURIComponent(id);
  const date = (value) => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

  function el(tag, value, className) {
    const item = document.createElement(tag);
    if (value) item.textContent = value;
    if (className) item.className = className;
    return item;
  }

  function button(label, click, className = "secondary-button compact-button") {
    const control = el("button", label, className);
    control.type = "button";
    control.addEventListener("click", click);
    return control;
  }

  function setStatus(message = "") {
    status.textContent = message;
  }

  function rememberThread(id) {
    if (location.pathname !== "/forums") return;
    const url = new URL(location.href);
    if (id) url.searchParams.set("thread", id);
    else url.searchParams.delete("thread");
    history.replaceState(history.state, "", url);
  }

  function person(post) {
    if (!post.author) return el("span", post.mine ? "Anonymous (you)" : "Anonymous");
    return button("@" + post.author, () => void openProfile(post.author), "forum-profile-link");
  }

  async function openProfile(username) {
    const user = account();
    if (!user) return;
    profileContent.replaceChildren(el("p", "Loading profile…", "panel-note"));
    if (!profile.open) profile.showModal();
    try {
      const { profile: data } = await api(forumPath + "/profile/" + encodeURIComponent(username));
      if (user !== account() || !profile.open) return;
      const heading = el("h3", data.displayName || data.username);
      const metadata = [ "@" + data.username, data.grade ? "Class " + data.grade : "" ].filter(Boolean).join(" · ");
      const bio = el("p", data.customStatus || "", "forum-body");
      const items = [heading, el("p", metadata, "panel-note"), bio];
      if (data.avatarUrl) {
        const avatar = el("img", "", "forum-profile-photo");
        avatar.alt = "";
        avatar.src = data.avatarUrl;
        items.unshift(avatar);
      }
      if (data.badges?.length) items.push(tagRow(data.badges));
      profileContent.replaceChildren(...items);
    } catch (error) {
      if (user === account() && profile.open) profileContent.replaceChildren(el("p", error.message, "panel-note"));
    }
  }

  function tagRow(values) {
    const row = el("div", "", "forum-tags");
    for (const value of values) row.append(el("span", value, "forum-tag"));
    return row;
  }

  function reactionControls(post, isThread) {
    const group = el("details", "", "forum-reactions");
    group.dataset.post = post.id;
    const active = reactions.filter((reaction) => post.reactions.some((count) => count.id === reaction.id));
    const summary = active.map((reaction) => {
      const count = post.reactions.find((item) => item.id === reaction.id).count;
      return reaction.label + " " + count;
    }).join(", ");
    group.append(el("summary", summary || "React"));
    const controls = el("div", "", "forum-reaction-actions");
    for (const reaction of reactions) {
      const choice = button(reaction.emoji + " " + reaction.label, async () => {
        if (!thread || busy) return;
        const selected = thread.id;
        const path = discussionPath(selected) + "/reaction" + (isThread ? "" : "/" + encodeURIComponent(post.id));
        await modify(async () => {
          const { thread: updated } = await api(path, { method: "POST", json: { kind: reaction.id } });
          if (thread?.id !== selected) return;
          renderThread(updated);
          const replacement = detail.querySelector('[data-post="' + post.id + '"]');
          if (replacement) {
            replacement.open = true;
            replacement.querySelector('[data-reaction="' + reaction.id + '"]')?.focus({ preventScroll: true });
          }
        });
      });
      choice.dataset.reaction = reaction.id;
      choice.setAttribute("aria-label", reaction.label);
      choice.setAttribute("aria-pressed", String(post.myReaction === reaction.id));
      controls.append(choice);
    }
    group.append(controls);
    return group;
  }

  function postCard(post, isThread) {
    const card = el("article", "", "forum-card");
    if (isThread) {
      const title = el("h3", post.title);
      title.tabIndex = -1;
      card.append(title);
    }
    const meta = el("div", "", "forum-meta");
    const timestamp = el("time", date(post.createdAt));
    timestamp.dateTime = post.createdAt;
    meta.append(person(post), timestamp);
    card.append(meta);
    if (isThread && post.tags.length) card.append(tagRow(post.tags));
    const body = el("p", "", "forum-body");
    appendTextWithLinks(body, post.body);
    card.append(body);
    const actions = el("div", "", "forum-post-actions");
    actions.append(reactionControls(post, isThread));
    if (post.canDelete) {
      actions.append(button(isThread ? "Remove discussion" : "Remove reply", async () => {
        if (!thread || busy || !confirm(isThread ? "Remove this discussion and its replies?" : "Remove this reply?")) return;
        const path = discussionPath(thread.id) + (isThread ? "" : "/replies/" + encodeURIComponent(post.id));
        await modify(async () => {
          const data = await api(path, { method: "DELETE" });
          if (isThread) { rememberThread(""); await loadList(page); }
          else renderThread(data.thread);
          setStatus(isThread ? "Discussion removed." : "Reply removed.");
        });
      }, "ghost-light-button compact-button"));
    }
    card.append(actions);
    return card;
  }

  function renderThread(data) {
    if (thread?.id !== data.id) reply.reset();
    thread = data;
    all.hidden = true;
    detail.hidden = false;
    question.hidden = true;
    ask.setAttribute("aria-expanded", "false");
    threadSlot.replaceChildren(postCard(data, true));
    replySlot.replaceChildren(...data.replies.map((entry) => postCard(entry, false)));
    if (!data.replies.length) replySlot.append(el("p", "Be the first to reply.", "panel-note"));
  }

  function renderTags() {
    const target = get("[data-tags]");
    if (target.children.length) return;
    for (const name of tags) {
      const label = el("label", "", "forum-tag-choice");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = "tags";
      input.value = name;
      input.addEventListener("change", () => {
        const checked = target.querySelectorAll(":checked");
        if (checked.length > 3) { input.checked = false; setStatus("Choose up to three tags."); }
        else setStatus();
      });
      label.append(input, el("span", name));
      target.append(label);
    }
  }

  function renderEmojiPickers() {
    for (const form of [question, reply]) {
      const slot = form.querySelector("[data-emoji-picker]");
      if (slot.children.length) continue;
      const menu = el("details", "", "forum-reactions");
      menu.append(el("summary", "Add emoji"));
      const choices = el("div", "", "forum-reaction-actions");
      for (const { emoji, label } of reactions) {
        const option = button(emoji, () => {
          const field = form.elements.body;
          const start = field.selectionStart;
          const end = field.selectionEnd;
          if (field.value.length - (end - start) + emoji.length > field.maxLength) return;
          field.setRangeText(emoji, start, end, "end");
          menu.open = false;
          field.focus();
        });
        option.setAttribute("aria-label", "Insert " + label + " emoji");
        choices.append(option);
      }
      menu.append(choices);
      slot.append(menu);
    }
  }

  function renderList(data) {
    tags = data.tags;
    reactions = data.reactions;
    renderTags();
    renderEmojiPickers();
    page = data.page;
    thread = null;
    detail.hidden = true;
    all.hidden = false;
    list.replaceChildren();
    for (const entry of data.threads) {
      const card = el("article", "", "forum-card");
      const heading = el("h3");
      heading.append(button(entry.title, () => void loadThread(entry.id, true), "forum-thread-title"));
      const meta = el("div", "", "forum-meta");
      meta.append(person(entry), el("span", date(entry.updatedAt)), el("span", entry.replyCount + (entry.replyCount === 1 ? " reply" : " replies")));
      card.append(heading, meta);
      if (entry.tags.length) card.append(tagRow(entry.tags));
      list.append(card);
    }
    if (!data.threads.length) list.append(el("p", "No discussions yet. Ask the first question.", "panel-note"));
    get(".forum-pagination").hidden = data.pages <= 1;
    get("[data-page]").textContent = "Page " + page + " of " + data.pages;
    previous.disabled = page <= 1;
    next.disabled = page >= data.pages;
  }

  async function loadList(number = 1) {
    const user = account();
    if (!user) return;
    const request = ++generation;
    setStatus("Loading discussions…");
    try {
      const data = await api(forumPath + "?page=" + number);
      if (request !== generation || user !== account()) return;
      renderList(data);
      setStatus();
    } catch (error) {
      if (request === generation && user === account()) setStatus(error.message);
    }
  }

  async function loadThread(id, focus = false) {
    const user = account();
    if (!user) return;
    const request = ++generation;
    setStatus("Loading discussion…");
    try {
      const data = await api(discussionPath(id));
      if (request !== generation || user !== account()) return;
      renderThread(data.thread);
      rememberThread(id);
      setStatus();
      if (focus) threadSlot.querySelector("h3").focus();
    } catch (error) {
      if (request === generation && user === account()) {
        rememberThread("");
        setStatus(error.message);
      }
    }
  }

  async function modify(operation, submit) {
    const user = account();
    if (busy || !user) return;
    busy = true;
    if (submit) submit.disabled = true;
    setStatus();
    try {
      await operation(user);
    } catch (error) {
      if (user === account()) setStatus(error.message);
    } finally {
      if (user === account()) busy = false;
      if (submit) submit.disabled = false;
    }
  }

  function toggleQuestion(show) {
    question.hidden = !show;
    ask.setAttribute("aria-expanded", String(show));
    if (show) question.elements.title.focus();
  }

  ask.setAttribute("aria-expanded", "false");
  ask.addEventListener("click", () => toggleQuestion(question.hidden));
  get("[data-cancel-question]").addEventListener("click", () => { toggleQuestion(false); ask.focus(); });
  get("[data-all-discussions]").addEventListener("click", () => { rememberThread(""); void loadList(page); });
  previous.addEventListener("click", () => void loadList(page - 1));
  next.addEventListener("click", () => void loadList(page + 1));

  question.addEventListener("submit", (event) => {
    event.preventDefault();
    void modify(async (user) => {
      const form = new FormData(question);
      const { thread: data } = await api(forumPath, {
        method: "POST",
        json: { title: form.get("title"), body: form.get("body"), tags: form.getAll("tags"), anonymous: form.has("anonymous"), emailReplies: form.has("emailReplies") },
      });
      if (user !== account()) return;
      question.reset();
      renderThread(data);
      rememberThread(data.id);
      threadSlot.querySelector("h3").focus();
      setStatus("Question posted.");
    }, event.submitter);
  });

  reply.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!thread) return;
    const selected = thread.id;
    void modify(async (user) => {
      const form = new FormData(reply);
      const { thread: data } = await api(discussionPath(selected) + "/replies", {
        method: "POST",
        json: { body: form.get("body"), anonymous: form.has("anonymous") },
      });
      if (user !== account() || thread?.id !== selected) return;
      reply.reset();
      renderThread(data);
      setStatus("Reply posted.");
    }, event.submitter);
  });

  window.ConnectifiForums = {
    async open() {
      const user = account();
      const selected = location.pathname === "/forums" ? new URLSearchParams(location.search).get("thread") : "";
      await loadList();
      if (selected && user === account() && state.activeView === "forums") await loadThread(selected);
    },
    signOut() {
      generation += 1;
      busy = false;
      thread = null;
      question.reset();
      reply.reset();
      toggleQuestion(false);
      detail.hidden = true;
      list.replaceChildren();
      threadSlot.replaceChildren();
      replySlot.replaceChildren();
      if (profile.open) profile.close();
      profileContent.replaceChildren();
      setStatus();
    },
  };
})();
