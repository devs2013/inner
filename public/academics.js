(() => {
  const root = document.getElementById("academicPanel");
  const notice = root.querySelector("[role=status]");
  const body = root.querySelector("[data-academic-content]");
  let generation = 0;
  const make = (tag, text) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    return element;
  };
  const label = (title, field) => {
    const element = make("label", title);
    element.append(field);
    return element;
  };
  function select(name, options, prompt) {
    const field = make("select");
    field.name = name;
    field.required = Boolean(prompt);
    if (prompt) field.add(new Option(prompt, ""));
    options.forEach(([value, text]) => field.add(new Option(text, value)));
    return field;
  }
  function input(name, maxLength) {
    const field = make("input");
    field.name = name;
    field.required = true;
    field.maxLength = maxLength;
    return field;
  }
  function form(action, title, fields, buttonText, values = data => Object.fromEntries(data)) {
    const element = make("form");
    element.className = "panel-form";
    const submit = make("button", buttonText);
    submit.type = "submit";
    submit.className = "primary-button";
    element.append(make("h3", title), ...fields, submit);
    element.addEventListener("submit", async event => {
      event.preventDefault();
      const username = state.user?.username;
      submit.disabled = true;
      notice.textContent = "";
      try {
        await api("/api/academics/" + action, { method: "POST", json: values(new FormData(element)) });
        if (state.loggedIn && state.user?.username === username) await refresh("Saved.");
      } catch (error) {
        if (state.loggedIn && state.user?.username === username) notice.textContent = error.message;
      } finally { submit.disabled = false; }
    });
    return element;
  }

  function renderStudent(view) {
    if (view.required) {
      const title = view.required === 2 ? "Choose two different languages" : "Choose one language";
      const options = view.languageRooms.map(room => [room.id, room.name]);
      if (view.choices.length) {
        body.append(make("h3", "Your language batches"), make("p", view.choices.map(id => options.find(([key]) => key === id)?.[1]).filter(Boolean).join(" · ")),
          make("p", "Ask an admin if you need to change a batch."));
      } else if (new Set(view.languageRooms.map(room => room.language)).size >= view.required) {
        const fields = Array.from({ length: view.required }, (_, index) =>
          label("Language and batch " + (index + 1), select("rooms", options, "Select a language and batch")));
        body.append(form("choices", title, fields, "Save language choices", data => ({ rooms: data.getAll("rooms") })));
      } else body.append(make("p", "Your school has not set up language choices for your grade yet."));
    }
    if (view.teachers.length) {
      body.append(make("h3", "Your teachers"));
      const list = make("ul");
      view.teachers.forEach(entry => list.append(make("li", entry.subject + " · " + entry.teacher)));
      body.append(list);
    }
    const pending = view.teachers.filter(entry => !view.submitted.includes(entry.id));
    if (pending.length) {
      const comment = make("textarea");
      comment.name = "comment";
      comment.maxLength = 2000;
      const anonymous = make("input");
      anonymous.type = "checkbox";
      anonymous.name = "anonymous";
      anonymous.defaultChecked = true;
      const privacy = make("label");
      privacy.className = "switch-row";
      privacy.append(anonymous, make("span", "Submit anonymously"));
      body.append(form("feedback", "Teacher feedback", [
        make("p", "Your teacher and school admins can read your feedback. With anonymity on, only an owner admin can reveal your username. Turn it off to show your username to everyone who can read the feedback."),
        label("Teacher and subject", select("assignment", pending.map(entry => [entry.id, entry.subject + " · " + entry.teacher]), "Choose a teacher")),
        label("Rating", select("rating", [1, 2, 3, 4, 5].map(value => [value, value + " out of 5"]), "Choose a rating")),
        label("Comment (optional)", comment), privacy,
      ], "Send feedback", data => ({ ...Object.fromEntries(data), anonymous: data.has("anonymous"), ownerRevealNotice: true })));
    }
  }

  function renderAdmin(view) {
    const gradeOptions = [6, 7, 8].map(grade => [grade, "Grade " + grade]);
    const grades = () => select("grade", gradeOptions);
    const count = input("batches", 2);
    count.type = "number";
    count.min = 0;
    count.max = 20;
    const rooms = view.sections.map(section => ["academic-class-" + section.toLowerCase(), "Class " + section])
      .concat(view.languageRooms.map(room => [room.id, room.name]));
    const teacher = select("teacher", [["", "Remove assignment"], ...view.teachers.map(username => [username, username])], "Choose a teacher");
    teacher.options[1].value = "remove";
    body.append(form("language", "Language batches", [
      label("Grade", grades()), label("Language", input("language", 40)), label("Number of batches", count),
      make("p", "Enter zero to close a language with no active students or teacher assignments."),
    ], "Save batches"));
    const languages = make("ul");
    view.languages.forEach(entry => languages.append(make("li", "Grade " + entry.grade + " · " + entry.language + " · " + entry.batches + " batches")));
    if (languages.children.length) body.append(languages);
    body.append(form("assignment", "Assign a teacher", [
      label("Class or batch", select("room", rooms, "Choose a class or batch")),
      label("Subject", input("subject", 60)), label("Teacher", teacher),
    ], "Save assignment", data => ({ ...Object.fromEntries(data), teacher: data.get("teacher") === "remove" ? "" : data.get("teacher") })));
    if (view.assignments.length) {
      const list = make("ul");
      view.assignments.forEach(entry => list.append(make("li", (rooms.find(([id]) => id === entry.room)?.[1] || "Class") + " · " + entry.subject + " · " + entry.teacher)));
      body.append(list);
    }
    body.append(form("reset", "Reset a student’s language choices", [
      label("Grade", grades()), label("Student username", input("student", 32)),
    ], "Reset choices"));
    renderFeedback(view.feedback, true);
  }

  function renderFeedback(feedback, admin = false) {
    if (!feedback.length) return;
    const panel = make("details");
    panel.open = !admin;
    const title = admin ? "Teacher feedback" : "Feedback for you";
    panel.append(make("summary", title + " (" + feedback.length + ")"));
    for (const entry of [...feedback].reverse()) {
      const author = entry.anonymous ? "Anonymous" : entry.student;
      const heading = (admin ? entry.teacher + " · " : "") + entry.subject + " · " + entry.rating + "/5";
      const authorLabel = make("p", author);
      panel.append(make("h4", heading), authorLabel);
      if (entry.archived) panel.append(make("p", "Past assignment"));
      panel.append(make("p", entry.comment || "No written comment"));
      if (admin && entry.revealId) addAuthorToggle(panel, authorLabel, entry.revealId);
    }
    body.append(panel);
  }

  function addAuthorToggle(panel, author, id) {
    const toggle = make("button", "Reveal student");
    toggle.type = "button";
    toggle.className = "secondary-button compact-button";
    author.id = "feedback-author-" + id;
    author.setAttribute("aria-live", "polite");
    toggle.setAttribute("aria-controls", author.id);
    const hide = () => {
      author.textContent = "Anonymous";
      toggle.textContent = "Reveal student";
      toggle.setAttribute("aria-expanded", "false");
    };
    hide();
    const error = make("p");
    error.setAttribute("role", "status");
    panel.append(toggle, error);
    let request = 0;
    panel.addEventListener("toggle", () => {
      if (panel.open) return;
      request++;
      hide();
      toggle.disabled = false;
      error.textContent = "";
    });
    toggle.onclick = async () => {
      if (toggle.getAttribute("aria-expanded") === "true") return hide();
      const attempt = ++request;
      toggle.disabled = true;
      error.textContent = "";
      try {
        const result = await api("/api/academics/reveal-feedback-author", { method: "POST", json: { id } });
        if (attempt !== request || !toggle.isConnected || !panel.open) return;
        author.textContent = result.student;
        toggle.textContent = "Hide student";
        toggle.setAttribute("aria-expanded", "true");
      } catch (failure) {
        if (attempt === request) error.textContent = failure.message;
      } finally {
        if (attempt === request) toggle.disabled = false;
      }
    };
  }

  async function refresh(message = "") {
    const request = ++generation;
    const username = state.user?.username;
    if (!state.loggedIn || !username) return;
    root.hidden = false;
    try {
      const data = await api("/api/academics");
      if (request !== generation || !state.loggedIn || state.user?.username !== username) return;
      body.replaceChildren();
      if (data.admin) renderAdmin(data.admin);
      else if (data.student) renderStudent(data.student);
      else if (data.staff) {
        const list = make("ul");
        data.staff.forEach(entry => list.append(make("li", entry.roomName + " · " + entry.subject)));
        if (list.children.length) body.append(list);
        renderFeedback(data.feedback || []);
      }
      root.hidden = !body.children.length;
      notice.textContent = message;
    } catch (error) {
      if (request === generation && state.loggedIn && state.user?.username === username) notice.textContent = error.message;
    }
  }
  window.ConnectifiAcademics = { refresh, clear() {
    ++generation;
    body.replaceChildren();
    notice.textContent = "";
    root.hidden = true;
  } };
})();
