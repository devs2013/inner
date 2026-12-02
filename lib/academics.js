const { createHash, randomUUID } = require("node:crypto");
const { gradeYear } = require("../public/grade-utils");

const sections = Array.from({ length: 7 }, (_, i) => ["A", "B", "C"].map(letter => (i + 6) + letter)).flat();
const required = { 6: 2, 7: 2, 8: 1 };
const languageRoomId = (grade, language, batch) => "academic-language-" + grade + "-" +
  createHash("sha256").update(language).digest("hex").slice(0, 20) + "-" + batch;
const sectionId = grade => "academic-class-" + grade.toLowerCase();
const clean = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";
const roomPrefix = "academic-";
const isVirtualRoom = room => String(room.id || "").startsWith(roomPrefix);

function languageRooms(state) {
  return state.languages.flatMap(({ grade, language, batches }) =>
    Array.from({ length: batches }, (_, i) => ({
      id: languageRoomId(grade, language, i + 1), name: "Grade " + grade + " · " + language + " · Batch " + (i + 1),
      grade, language, batch: i + 1, category: "Languages",
    })));
}

function getState(value = {}) {
  return {
    languages: value.languages || [], assignments: value.assignments || [],
    choices: value.choices || [], feedback: value.feedback || [],
    feedbackSubmissions: Object.assign(Object.create(null), value.feedbackSubmissions),
    revision: value.revision,
  };
}

function roomsFor(state, stored, users, isTeacher, isStudent, classRoomGrade) {
  const accounts = new Map(users.map(user => [user.username, user]));
  const sectionMembers = new Map();
  for (const user of users) {
    if (!isStudent(user)) continue;
    if (!sectionMembers.has(user.grade)) sectionMembers.set(user.grade, []);
    sectionMembers.get(user.grade).push(user);
  }
  const classes = sections.map(grade => {
    const legacy = stored.find(room => classRoomGrade(room) === grade);
    return { id: legacy?.id || sectionId(grade), name: "Class " + grade, grade, category: "Classes", legacy };
  });
  const generated = [...classes, ...languageRooms(state)].map(room => {
    const key = room.language ? room.id : sectionId(room.grade);
    const teachers = state.assignments.filter(entry => entry.room === key && isTeacher(accounts.get(entry.teacher)));
    const members = room.language
      ? state.choices.filter(entry => entry.grade === room.grade && entry.rooms.includes(room.id))
        .map(entry => accounts.get(entry.student)).filter(user => isStudent(user) && gradeYear(user.grade) === room.grade)
      : (sectionMembers.get(room.grade) || []);
    return {
      ...room.legacy, id: room.id, name: room.name, category: room.category,
      academicRoom: true, academicGrade: room.grade, private: true, inviteOnly: false,
      classGrade: room.language ? "" : room.grade, passwordHash: "", createdBy: "system",
      allowedUsers: members.map(user => user.username), moderators: [...new Set(teachers.map(entry => entry.teacher))],
    };
  });
  const replace = new Map(generated.map(room => [room.id, room]));
  return stored.map(room => replace.get(room.id) || room)
    .concat(generated.filter(room => !stored.some(entry => entry.id === room.id)));
}

function feedbackForRecipient(entry, canReveal = false) {
  const anonymous = entry.anonymous !== false || !entry.student;
  return {
    teacher: entry.teacher, subject: entry.subject, rating: entry.rating, comment: entry.comment,
    anonymous, archived: Boolean(entry.archived),
    ...(anonymous ? {} : { student: entry.student, date: entry.date }),
    ...(anonymous && canReveal && entry.ownerStudent && entry.id ? { revealId: entry.id } : {}),
  };
}

function clearFeedbackSubmissions(state, assignments) {
  for (const [student, submitted] of Object.entries(state.feedbackSubmissions)) {
    const remaining = submitted.filter(id => !assignments.has(id));
    if (remaining.length) state.feedbackSubmissions[student] = remaining;
    else delete state.feedbackSubmissions[student];
  }
}

function createAcademics({ read, write, users, json, readBody, manage, canRevealFeedback, logFeedbackReveal, isStudent, isTeacher, changed, notifyFeedback }) {
  let writes = Promise.resolve();
  function serial(operation) {
    const result = writes.then(operation);
    writes = result.catch(() => {});
    return result;
  }

  function studentView(state, user, accounts) {
    const year = gradeYear(user.grade);
    const choices = state.choices.find(entry => entry.student === user.username && entry.grade === year)?.rooms || [];
    const targets = new Set([sectionId(user.grade), ...choices]);
    const teachers = state.assignments.filter(entry => targets.has(entry.room) &&
      isTeacher(accounts.find(account => account.username === entry.teacher)));
    return {
      grade: year, required: required[year] || 0,
      languageRooms: languageRooms(state).filter(room => room.grade === year),
      choices, teachers,
      submitted: [...new Set([
        ...(state.feedbackSubmissions[user.username] || []),
        ...state.feedback.filter(entry => entry.student === user.username && !entry.archived).map(entry => entry.assignment),
      ])],
    };
  }

  async function handle(req, res, pathname, session) {
    const accounts = await users();
    const user = accounts.find(entry => entry.username === session.username);
    if (!user) return json(res, 403, { error: "Account unavailable" });
    const admin = manage(user);
    const canReveal = canRevealFeedback(user);
    if (req.method === "GET" && pathname === "/api/academics") {
      const state = getState(await read());
      if (!admin) {
        if (isStudent(user)) return json(res, 200, { student: studentView(state, user, accounts) });
        const staff = state.assignments.filter(entry => entry.teacher === user.username).map(entry => ({
          subject: entry.subject,
          roomName: languageRooms(state).find(room => room.id === entry.room)?.name ||
            "Class " + entry.room.split("-").pop().toUpperCase(),
        }));
        const feedback = isTeacher(user)
          ? state.feedback.filter(entry => entry.teacher === user.username && typeof entry.anonymous === "boolean").map(entry => feedbackForRecipient(entry))
          : [];
        return json(res, 200, { staff, feedback });
      }
      return json(res, 200, {
        admin: { sections, languages: state.languages, assignments: state.assignments,
          languageRooms: languageRooms(state), teachers: accounts.filter(isTeacher).map(entry => entry.username),
          feedback: state.feedback.map(entry => feedbackForRecipient(entry, canReveal)) },
      });
    }
    if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
    if (pathname === "/api/academics/reveal-feedback-author") {
      if (!canReveal) return json(res, 403, { error: "Owner admin access required" });
      const body = await readBody(req);
      if (typeof body.id !== "string" || body.id.length !== 36) {
        return json(res, 404, { error: "Feedback author unavailable" });
      }
      return serial(async () => {
        const state = getState(await read());
        const entry = state.feedback.find(item => item.id === body.id && item.anonymous === true && item.ownerStudent);
        if (!entry) return json(res, 404, { error: "Feedback author unavailable" });
        await logFeedbackReveal(user, entry.id, req);
        return json(res, 200, { student: entry.ownerStudent });
      });
    }
    const body = await readBody(req);
    return serial(async () => {
      const state = getState(await read());
      const invalid = message => json(res, 400, { error: message });
      const conflict = message => json(res, 409, { error: message });
      const action = pathname.split("/").pop();
      if (["language", "assignment", "reset"].includes(action) && !admin) return json(res, 403, { error: "Admin access required" });
      if (action === "language") {
        const grade = String(body.grade);
        const language = clean(body.language, 40).toLowerCase();
        const batches = Number(body.batches);
        if (!Object.hasOwn(required, grade) || !language || !Number.isInteger(batches) || batches < 0 || batches > 20) {
          return invalid("Choose Grade 6, 7 or 8, a language, and zero to twenty batches.");
        }
        const next = state.languages.filter(entry => entry.grade !== grade || entry.language !== language);
        if (batches) next.push({ grade, language, batches });
        if (next.filter(entry => entry.grade === grade).length > 20) return invalid("Use at most twenty languages per grade.");
        const valid = new Set(languageRooms({ languages: next }).map(room => room.id));
        if (state.choices.some(entry => gradeYear(accounts.find(account => account.username === entry.student)?.grade) === entry.grade &&
            entry.rooms.some(room => !valid.has(room))) ||
            state.assignments.some(entry => entry.room.startsWith("academic-language-") && !valid.has(entry.room))) {
          return conflict("Reset affected student choices and remove teacher assignments before closing these batches.");
        }
        state.languages = next;
      } else if (action === "assignment") {
        const room = clean(body.room, 100);
        const subject = clean(body.subject, 60);
        const teacher = clean(body.teacher, 32);
        if (!subject || ![...sections.map(sectionId), ...languageRooms(state).map(entry => entry.id)].includes(room)) return invalid("Choose a class or language batch and enter a subject.");
        if (teacher && !isTeacher(accounts.find(entry => entry.username === teacher))) return invalid("Choose a teacher account.");
        const id = createHash("sha256").update(room + "|" + subject.toLowerCase()).digest("hex");
        const existing = state.assignments.find(entry => entry.id === id);
        state.assignments = state.assignments.filter(entry => entry.id !== id);
        if (teacher) state.assignments.push({ id, room, subject, teacher });
        if (existing && existing.teacher !== teacher) {
          state.feedback.forEach(entry => { if (entry.assignment === id && entry.teacher === existing.teacher) entry.archived = true; });
          clearFeedbackSubmissions(state, new Set([id]));
        }
      } else if (action === "reset") {
        state.choices = state.choices.filter(entry => entry.student !== body.student || entry.grade !== String(body.grade));
      } else if (action === "choices" || action === "feedback") {
        if (!isStudent(user)) return json(res, 403, { error: "Student access required" });
        const view = studentView(state, user, accounts);
        if (action === "choices") {
          if (view.choices.length) return conflict("Ask an admin to reset your language choices.");
          const selected = Array.isArray(body.rooms) ? body.rooms : [];
          const matching = selected.map(id => view.languageRooms.find(room => room.id === id));
          if (!view.required || selected.length !== view.required || matching.some(room => !room) ||
              new Set(matching.map(room => room.language)).size !== view.required) {
            return invalid("Choose the required number of different languages and one batch for each.");
          }
          state.choices.push({ student: user.username, grade: view.grade, rooms: selected });
        } else {
          const target = view.teachers.find(entry => entry.id === body.assignment);
          const rating = Number(body.rating);
          if (!target || !Number.isInteger(rating) || rating < 1 || rating > 5) return invalid("Choose one of your teachers and a rating from one to five.");
          if (view.submitted.includes(target.id)) return conflict("You already sent feedback for this assignment.");
          if (state.feedback.length >= 10000) return json(res, 503, { error: "Feedback storage is full. Contact an admin." });
          const anonymous = body.anonymous !== false;
          if (anonymous) {
            // Track duplicate submissions separately from the feedback recipients can read.
            const submitted = state.feedbackSubmissions[user.username] || [];
            state.feedbackSubmissions[user.username] = [...submitted, target.id];
            state.feedbackSubmissions = Object.fromEntries(
              Object.entries(state.feedbackSubmissions).sort(([left], [right]) => left.localeCompare(right))
            );
          }
          const author = anonymous
            // Older forms never told students that an owner could see their username.
            ? (body.ownerRevealNotice === true ? { id: randomUUID(), ownerStudent: user.username } : {})
            : { student: user.username, date: new Date().toISOString() };
          state.feedback.push({ assignment: target.id, teacher: target.teacher, subject: target.subject,
            rating, comment: clean(body.comment, 2000), anonymous, ...author });
        }
      } else return json(res, 404, { error: "Academic action unavailable" });
      if (Buffer.byteLength(JSON.stringify(state)) > 5 * 1024 * 1024) return json(res, 503, { error: "Academic storage is full. Contact an admin." });
      if (await write(state) === false) return conflict("Settings changed. Refresh Academics and try again.");
      if (action === "feedback") {
        const teacher = state.feedback.at(-1).teacher;
        if (notifyFeedback) void notifyFeedback(accounts.find(account => account.username === teacher));
      } else await changed();
      return json(res, 200, { ok: true });
    });
  }

  async function removeAccount(username) {
    return serial(async () => {
      const state = getState(await read());
      state.choices = state.choices.filter(entry => entry.student !== username);
      const removedAssignments = new Set(state.assignments.filter(entry => entry.teacher === username).map(entry => entry.id));
      state.assignments = state.assignments.filter(entry => entry.teacher !== username);
      delete state.feedbackSubmissions[username];
      if (removedAssignments.size) clearFeedbackSubmissions(state, removedAssignments);
      state.feedback = state.feedback.filter(entry => entry.teacher !== username).map(entry => {
        if (entry.ownerStudent === username) {
          const { ownerStudent, id, ...anonymous } = entry;
          return anonymous;
        }
        return entry.student === username ? { ...entry, student: "" } : entry;
      });
      if (await write(state) === false) throw Object.assign(new Error("Academic settings changed during account cleanup."), { statusCode: 503 });
    });
  }
  return { handle, removeAccount };
}

module.exports = { createAcademics, getState, roomsFor, isVirtualRoom, roomPrefix };
