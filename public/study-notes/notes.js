(() => {
  const core = window.ConnectifiStudyCore;
  let active = null;

  function open(record = null, mode = "notes") {
    if (!state.loggedIn) return;
    active?.close();
    const dialog = document.createElement("dialog");
    dialog.className = "school-dialog study-notes-dialog";
    dialog.setAttribute("aria-labelledby", "studyNotesHeading");
    dialog.innerHTML = `
      <header class="school-dialog-heading">
        <h2 id="studyNotesHeading">Study notes</h2>
        <button type="button" class="secondary-button" data-close>Close</button>
      </header>
      <p class="study-notes-intro">Choose a PPTX, text-based PDF, DOCX, TXT, Markdown or CSV. Connectifi reads the text on your device.</p>
      <div class="study-notes-controls">
        <label>Choose a document<input type="file" accept=".pptx,.pdf,.docx,.txt,.md,.csv" data-file></label>
        <label data-note-detail>Detail
          <select data-detail><option value="brief">Brief</option><option value="standard" selected>Standard</option><option value="detailed">Detailed</option></select>
        </label>
      </div>
      <p class="panel-note">Up to 25 MB and 100 pages, slides or sections. Use documents with selectable text.</p>
      <div class="button-row study-notes-actions">
        <button type="button" class="primary-button" data-make>Create notes</button>
        <button type="button" class="secondary-button" data-play>Play Recall Run</button>
        <button type="button" class="secondary-button" data-stop hidden>Stop</button>
      </div>
      <div class="study-notes-progress">
        <progress max="1" value="0" aria-label="Document progress"></progress>
        <p role="status" data-status>Choose a document to begin.</p>
      </div>
      <div class="study-notes-results-heading">
        <h3 data-source>No document selected</h3>
        <div class="button-row" data-note-actions>
          <button type="button" class="secondary-button" data-copy>Copy notes</button>
          <button type="button" class="primary-button" data-use>Use in Notes</button>
          <button type="button" class="secondary-button" data-save>Download notes</button>
        </div>
      </div>
      <div class="study-notes-results" data-results></div>
      <section class="study-notes-card recall-game" aria-label="Recall Run" data-game hidden></section>`;

    const get = selector => dialog.querySelector(selector);
    const picker = get("[data-file]"), detail = get("[data-detail]");
    const make = get("[data-make]"), play = get("[data-play]"), stop = get("[data-stop]");
    const copy = get("[data-copy]"), use = get("[data-use]"), save = get("[data-save]");
    const status = get("[data-status]"), progress = get("progress"), results = get("[data-results]");
    const game = get("[data-game]");
    let generation = 0, closed = false, busy = false;
    let extractWorker = null, download = null, timer = null;
    let chosen = null, units = [], notes = [], name = "";

    if (mode === "game") get("#studyNotesHeading").textContent = "Recall Run";

    function setStatus(message, done = null, total = 1) {
      status.textContent = message;
      if (done === null) progress.removeAttribute("value");
      else { progress.max = total; progress.value = done; }
    }
    function buttons() {
      make.disabled = play.disabled = busy || (!chosen && !units.length);
      picker.disabled = detail.disabled = busy;
      copy.disabled = use.disabled = save.disabled = busy || !notes.length;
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
    function showMode(next) {
      mode = next;
      game.hidden = next !== "game";
      results.hidden = get("[data-note-actions]").hidden = get("[data-note-detail]").hidden = next === "game";
      get("#studyNotesHeading").textContent = next === "game" ? "Recall Run" : "Study notes";
    }
    function createNotes() {
      showMode("notes");
      notes = core.makeSourceNotes(units, detail.value);
      results.replaceChildren();
      for (const note of notes) {
        const card = document.createElement("article");
        card.className = "study-notes-card";
        const heading = element("h4", note.ref + ": " + note.title);
        const points = document.createElement("ul");
        for (const point of note.bullets) points.append(element("li", point));
        card.append(heading, points);
        if (note.terms.length) card.append(element("p", "Key terms: " + note.terms.join(", "), "panel-note"));
        card.append(sourceDetails(note.text));
        results.append(card);
      }
      finish(notes.length + (notes.length === 1 ? " source section ready." : " source sections ready."));
    }
    function startGame(focus = true) {
      showMode("game");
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
      chosen = file;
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
      watchdog(token, "Download stopped after 45 seconds. You can choose a local copy instead.");
      try {
        core.validateFile(file.originalName, Number(file.size));
        const response = await fetch("/api/files/" + encodeURIComponent(file.id) + "/download", {
          credentials: "same-origin", redirect: "error", signal: download.signal,
        });
        if (!response.ok) throw new Error(response.status === 403 ? "You no longer have access to this file." : "This file could not be downloaded.");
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
    function selectMode(next) {
      showMode(next);
      if (units.length) {
        if (next === "game") startGame(); else createNotes();
      } else if (chosen) void extract(chosen);
    }

    const close = () => dialog.close();
    active = { close };
    get("[data-close]").onclick = close;
    stop.onclick = () => stopWork();
    picker.onchange = () => {
      if (picker.files[0]) void extract(picker.files[0]);
    };
    make.onclick = () => selectMode("notes");
    play.onclick = () => selectMode("game");
    detail.onchange = () => { if (units.length) createNotes(); };
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(core.exportNotes(name, notes)); setStatus("Notes copied.", 1); }
      catch { setStatus("Clipboard access is unavailable. Use Download notes instead.", 1); }
    };
    use.onclick = async () => {
      const saved = await window.ConnectifiPersonalNotes?.useGenerated(name, core.exportNotes(name, notes));
      if (saved) { close(); document.querySelector("#notesView [name=noteTitle]")?.focus(); }
      else setStatus("Your notes are still available to copy or download.", 1);
    };
    save.onclick = () => {
      const url = URL.createObjectURL(new Blob([core.exportNotes(name, notes)], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = (name.replace(/\.[^.]+$/, "") || "document") + "-notes.txt";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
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
    showMode(mode);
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

  window.ConnectifiStudyNotes = { open, supports: name => core.SUPPORTED.test(name) };
  document.getElementById("openStudyNotesButton").onclick = () => open();
  document.getElementById("openRecallRunButton").onclick = () => open(null, "game");
})();
