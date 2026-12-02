(() => {
  const core = window.ConnectifiStudyCore;
  let active = null;

  function open(record = null, mode = "notes") {
    const feature = mode === "game" ? "recall" : "notes";
    if (!state.loggedIn || releasePending(feature)) return;
    active?.close();
    const dialog = document.createElement("dialog");
    dialog.className = "school-dialog study-notes-dialog";
    dialog.setAttribute("aria-labelledby", "studyNotesHeading");
    dialog.innerHTML = `
      <header class="school-dialog-heading">
        <h2 id="studyNotesHeading">Study notes</h2>
        <button type="button" class="secondary-button" data-close>Close</button>
      </header>
      <div class="study-notes-controls">
        <label>Choose a document<input type="file" accept=".pptx,.pdf,.docx,.txt,.md,.csv" data-file></label>
      </div>
      <p class="panel-note">PPTX, text-based PDF, DOCX, TXT, Markdown or CSV, up to 25 MB.</p>
      <button type="button" class="secondary-button" data-stop hidden>Stop</button>
      <div class="study-notes-progress">
        <progress max="1" value="0" aria-label="Document progress"></progress>
        <p role="status" data-status>Choose a document to begin.</p>
      </div>
      <div class="study-notes-results-heading">
        <h3 data-source>No document selected</h3>
        <div class="button-row" data-note-actions>
          <button type="button" class="primary-button" data-save>Save to Notes</button>
        </div>
      </div>
      <div class="study-notes-results" data-results></div>
      <section class="study-notes-card recall-game" aria-label="Recall Run" data-game hidden></section>`;

    const get = selector => dialog.querySelector(selector);
    const picker = get("[data-file]"), stop = get("[data-stop]"), save = get("[data-save]");
    const status = get("[data-status]"), progress = get("progress"), results = get("[data-results]");
    const game = get("[data-game]");
    let generation = 0, closed = false, busy = false, saving = false;
    let extractWorker = null, download = null, timer = null;
    let units = [], notes = [], name = "";

    if (mode === "game") get("#studyNotesHeading").textContent = "Recall Run";

    function setStatus(message, done = null, total = 1) {
      status.textContent = message;
      if (done === null) progress.removeAttribute("value");
      else { progress.max = total; progress.value = done; }
    }
    function buttons() {
      picker.disabled = busy || saving;
      save.disabled = busy || saving || !notes.length;
      stop.hidden = !busy;
    }
    const valid = token => !closed && token === generation && state.loggedIn;
    function stopWork(message = "Stopped. You can try again.") {
      ++generation;
      clearTimeout(timer);
      extractWorker?.terminate();
      extractWorker = null;
      download?.abort();
      download = null;
      busy = false;
      buttons();
      if (!closed) setStatus(message, 0);
    }
    function finish(message) {
      clearTimeout(timer);
      busy = false;
      buttons();
      setStatus(message, 1);
    }
    function watchdog(token, message) {
      clearTimeout(timer);
      timer = setTimeout(() => { if (valid(token)) stopWork(message); }, 45000);
    }
    function createNotes() {
      notes = core.makeSourceNotes(units);
      results.replaceChildren();
      for (const note of notes) {
        const card = document.createElement("article");
        card.className = "study-notes-card";
        const heading = element("h4", note.ref + ": " + note.title);
        const points = document.createElement("ul");
        for (const point of note.bullets) points.append(element("li", point));
        card.append(heading, points);
        if (note.terms.length) card.append(element("p", "Key terms: " + note.terms.join(", "), "panel-note"));
        results.append(card);
      }
      finish(notes.length + (notes.length === 1 ? " source section ready." : " source sections ready."));
    }
    function startGame(focus = true) {
      const rounds = core.makeRecallRounds(units);
      game.replaceChildren();
      if (!rounds.length) {
        finish("Choose a document with more study terms to play.");
        return;
      }
      finish("Study file ready. Score more for terms used less often in the section.");
      let index = 0, total = 0;
      function renderRound(moveFocus) {
        game.replaceChildren();
        const round = rounds[index];
        if (!round) {
          const heading = element("h3", "Run complete");
          heading.tabIndex = -1;
          const replay = action("Play again");
          replay.onclick = () => startGame();
          game.append(heading, element("p", "You scored " + total + " points across " + rounds.length + (rounds.length === 1 ? " round." : " rounds.")), replay);
          heading.focus();
          return;
        }
        game.append(element("p", "Round " + (index + 1) + " of " + rounds.length + " / " + total + " points", "panel-note"),
          element("h3", round.title ? round.ref + ": " + round.title : round.ref),
          element("p", "Recall one study term from this section. Use a single word of four or more characters."));
        const form = document.createElement("form");
        const label = element("label", "Your term");
        const input = document.createElement("input");
        input.maxLength = 100;
        input.autocomplete = "off";
        input.required = true;
        label.append(input);
        const actions = document.createElement("div");
        actions.className = "button-row";
        const submit = action("Check term", true);
        submit.type = "submit";
        const skip = action("Skip");
        const hint = action("Hint (5 points)");
        const clue = element("p", "", "panel-note");
        clue.setAttribute("role", "status");
        let usedHint = false;
        hint.onclick = () => {
          usedHint = true;
          const letters = Array.from(round.hint);
          clue.textContent = "One possible term starts with “" + letters.slice(0, 2).join("") + "” and has " + letters.length + " characters.";
          hint.disabled = true;
          input.focus({ preventScroll: true });
        };
        actions.append(submit, hint, skip);
        form.append(label, actions, clue);
        game.append(form);
        function showResult(guess) {
          const score = guess ? core.scoreRecall(round, guess) : { points: 0 };
          const earned = Math.max(0, score.points - (usedHint ? 5 : 0));
          total += earned;
          const feedback = score.points
            ? score.word + " appeared " + score.count + (score.count === 1 ? " time" : " times") + " in this section. +" + earned + " points."
            : guess ? "That term didn’t match this section." : "Round skipped.";
          const result = element("p", feedback, "recall-result");
          result.setAttribute("role", "status");
          const examples = [...round.terms].sort((a, b) => a[1] - b[1]).slice(0, 4).map(([term]) => term);
          const next = action(index + 1 === rounds.length ? "See score" : "Next round", true);
          next.onclick = () => { index++; renderRound(true); };
          form.replaceWith(result, element("p", "Terms you could use: " + examples.join(", ")), sourceDetails(round.source), next);
          next.focus({ preventScroll: true });
        }
        form.onsubmit = event => { event.preventDefault(); showResult(input.value); };
        skip.onclick = () => showResult("");
        if (moveFocus) input.focus({ preventScroll: true });
      }
      renderRound(focus);
    }
    async function extract(file) {
      stopWork("Reading document text…");
      units = [];
      notes = [];
      game.replaceChildren();
      results.replaceChildren();
      name = file.name;
      get("[data-source]").textContent = name;
      const token = generation;
      busy = true;
      buttons();
      watchdog(token, "Reading stopped after 45 seconds. Try a smaller file.");
      try {
        core.validateFile(file.name, file.size);
        const buffer = await file.arrayBuffer();
        if (!valid(token)) return;
        extractWorker = new Worker("/study-notes/extract-worker.js?v=283", { type: "module" });
        extractWorker.onerror = () => {
          if (valid(token)) stopWork("Could not read this document. Try a text-based PDF or TXT file.");
        };
        extractWorker.onmessage = ({ data }) => {
          if (!valid(token)) return;
          if (data.type === "progress") setStatus("Reading page " + data.done + " of " + data.total, data.done, data.total);
          else if (data.type === "error") stopWork(data.message);
          else if (data.type === "result") {
            extractWorker.terminate();
            extractWorker = null;
            units = data.units.filter(unit => core.cleanText(unit.text));
            if (mode === "game") startGame(); else createNotes();
          }
        };
        extractWorker.postMessage({ name: file.name, buffer }, [buffer]);
      } catch (error) { if (valid(token)) stopWork(error.message || "Could not open this file."); }
    }
    async function readStoredFile(file) {
      stopWork("Fetching your document through Connectifi…");
      const token = generation;
      busy = true;
      buttons();
      download = new AbortController();
      watchdog(token, "Opening the document took too long. Try again or choose another file.");
      try {
        core.validateFile(file.originalName, Number(file.size));
        const response = await fetch("/api/files/" + encodeURIComponent(file.id) + "/download", {
          credentials: "same-origin", redirect: "error", signal: download.signal,
        });
        if (!response.ok) throw new Error(response.status === 403 ? "You no longer have access to this file." : "This document could not be opened.");
        const reader = response.body.getReader(), chunks = [];
        let size = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > core.MAX_FILE_BYTES) { await reader.cancel(); throw new Error("This file is larger than 25 MB."); }
          chunks.push(value);
        }
        if (valid(token)) await extract(new File(chunks, file.originalName));
      } catch (error) { if (valid(token)) stopWork(error.message || "Could not open this file."); }
    }
    const close = () => dialog.close();
    active = { close, feature };
    get("[data-close]").onclick = close;
    stop.onclick = () => stopWork();
    picker.onchange = () => {
      if (picker.files[0]) void extract(picker.files[0]);
    };
    save.onclick = async () => {
      if (busy || saving || !notes.length) return;
      const token = generation;
      saving = true;
      buttons();
      setStatus("Saving notes…", 1);
      try {
        const saved = await window.ConnectifiPersonalNotes.saveGenerated(name, core.exportNotes(name, notes));
        if (!saved || !valid(token)) return;
        close();
        showView("notes");
      } catch (error) {
        if (valid(token)) setStatus(error.message || "Could not save notes. Try again.", 1);
      } finally {
        saving = false;
        if (valid(token)) buttons();
      }
    };
    const observer = new MutationObserver(() => {
      if (!state.loggedIn || document.getElementById("appView").classList.contains("hidden")) close();
    });
    observer.observe(document.getElementById("appView"), { attributes: true, attributeFilter: ["class"] });
    dialog.addEventListener("close", () => {
      closed = true;
      stopWork();
      observer.disconnect();
      dialog.remove();
      if (active?.close === close) active = null;
    }, { once: true });
    document.body.append(dialog);
    game.hidden = mode !== "game";
    results.hidden = get("[data-note-actions]").hidden = mode === "game";
    dialog.showModal();
    buttons();
    if (record) void readStoredFile(record);
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function action(label, primary = false) {
    const button = element("button", label, primary ? "primary-button" : "secondary-button");
    button.type = "button";
    return button;
  }
  function sourceDetails(text) {
    const source = document.createElement("details");
    source.append(element("summary", "Source text"), element("p", text, "study-notes-source"));
    return source;
  }

  window.ConnectifiStudyNotes = {
    open,
    supports: name => core.SUPPORTED.test(name),
    closeIfUnavailable() {
      if (active && releasePending(active.feature)) active.close();
    },
  };
  document.getElementById("openStudyNotesButton").onclick = () => open();
  document.getElementById("openRecallRunButton").onclick = () => open(null, "game");
})();
