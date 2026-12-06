import {schedule, selectCards, stats, levelCardIds} from "./scheduler.mjs";
import {setupResponse} from "./response.mjs";
import {indexCurriculum, buildCurriculum} from "./curriculum.mjs";
import {renderDiagram, renderStructure, renderReaction} from "./diagrams.mjs";
import {renderChemicalIllustration} from "./chemical-illustrations.mjs";

const $ = id => document.getElementById(id);
const response = setupResponse(document, window);
let gradingRequest = null, suggestedRating = null;
let curriculumIndex, curriculumView, browseCardId = null;
const DATA = new URL("./decks/chemistry/", import.meta.url);
const KEY = "organic-chemistry-review-v1";
const FORMAT = "organic-chemistry-progress";
const RATINGS = ["again", "hard", "good", "easy"];
const state = {
  cards: [], ids: new Set(), levels: [], coverage: new Map(), manifest: null,
  reviews: {}, unlocked: new Set(), seen: new Set(),
  current: null, flipped: false, completed: 0, loaded: false
};

async function json(path) {
  const response = await fetch(new URL(path, DATA), {cache: "no-cache"});
  if (!response.ok) throw new Error("Could not load " + path + " (HTTP " + response.status + ")");
  return response.json();
}

function announce(message) { $("study-status").textContent = message; }

function math(target, text, format = state.current?.format) {
  target.textContent = String(text ?? "");
  target.classList.toggle("lean-text", format === "lean");
  if (format === "lean") return;
  if (typeof window.renderMathInElement === "function") {
    try {
      window.renderMathInElement(target, {
        delimiters: [
          {left: "$$", right: "$$", display: true},
          {left: "\\[", right: "\\]", display: true},
          {left: "$", right: "$", display: false},
          {left: "\\(", right: "\\)", display: false}
        ],
        throwOnError: false,
        trust: false,
        strict: "ignore"
      });
    } catch (error) { console.warn("Math rendering failed for a card", error); }
  }
}

function normalizedReview(value) {
  if (!value || typeof value !== "object") return null;
  const reviewCount = Number(value.reviewCount);
  const reviewed = Date.parse(value.reviewedAt);
  const due = Date.parse(value.dueAt);
  if (!Number.isSafeInteger(reviewCount) || reviewCount < 1 || reviewCount > 100000 ||
      !Number.isFinite(reviewed) || !Number.isFinite(due) || due < reviewed) return null;
  const intervalMinutes = Math.min(10_000_000, Math.max(1, Number(value.intervalMinutes) || 1));
  return {
    reviewCount,
    repetitions: Math.max(0, Math.min(100000, Math.floor(Number(value.repetitions) || 0))),
    lapses: Math.max(0, Math.min(100000, Math.floor(Number(value.lapses) || 0))),
    ease: Math.max(1.3, Math.min(3.2, Number(value.ease) || 2.5)),
    intervalMinutes,
    lastRating: RATINGS.includes(value.lastRating) ? value.lastRating : "good",
    reviewedAt: new Date(reviewed).toISOString(),
    dueAt: new Date(due).toISOString()
  };
}

function acceptProgress(input, merge = true) {
  if (!input || input.format !== FORMAT || input.version !== 1 ||
      !input.reviews || typeof input.reviews !== "object" || Array.isArray(input.reviews) ||
      !Array.isArray(input.unlocked)) throw new Error("Not a compatible Organic chemistry progress backup.");
  const next = merge ? {...state.reviews} : {};
  let accepted = 0;
  for (const [id, value] of Object.entries(input.reviews)) {
    if (!state.ids.has(id)) continue;
    const record = normalizedReview(value);
    if (!record) continue;
    if (!next[id] || Date.parse(record.reviewedAt) > Date.parse(next[id].reviewedAt)) {
      next[id] = record;
      accepted += 1;
    }
  }
  state.reviews = next;
  // Legacy backups cannot lock cards again.
  state.unlocked = new Set(state.levels.map(level => level.id));
  return accepted;
}

function save() {
  const payload = {format: FORMAT, version: 1, unlocked: [...state.unlocked], reviews: state.reviews};
  try { localStorage.setItem(KEY, JSON.stringify(payload)); }
  catch { announce("Browser storage is unavailable. Export a backup before closing this tab."); }
}

function loadProgress() {
  state.unlocked = new Set(state.levels.map(level => level.id));
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) acceptProgress(JSON.parse(raw), true);
  } catch {
    announce("Stored progress was unreadable; a fresh local study session is available.");
  }
}

function filters() {
  return {
    mode: $("mode").value,
    selection: curriculumIndex?.selections.get($("stage").value),
    type: $("type").value,
    available: levelCardIds(state.levels, state.unlocked),
    seen: state.seen,
    now: Date.now()
  };
}

function updateStats() {
  const s = stats(state.cards, state.reviews, levelCardIds(state.levels, state.unlocked));
  for (const field of ["total", "unlocked", "new", "due", "studied"]) {
    $("stat-" + field).textContent = String(s[field]);
  }
  $("level-count").textContent = state.unlocked.size + " / " + state.levels.length;
}

function levelList() {
  const parent = $("level-list");
  parent.replaceChildren();
  for (const level of state.levels) {
    const row = document.createElement("div");
    row.className = "level-row";
    const heading = document.createElement("h3");
    heading.textContent = level.title;
    const desc = document.createElement("p");
    desc.textContent = level.card_ids.length + " cards";
    row.append(heading, desc);
    const label = document.createElement("span");
    label.className = "unlocked";
    label.textContent = "Unlocked";
    row.append(label);
    parent.append(row);
  }
}

function sourceInfo(card) {
  const wrap = $("source-content");
  wrap.replaceChildren();
  const src = card.source || {};
  if (src.note) {
    const p = document.createElement("p");
    p.textContent = src.note;
    wrap.append(p);
  }
  if (typeof src.url === "string" && src.url.startsWith("https://")) {
    const p = document.createElement("p");
    const link = document.createElement("a");
    link.href = src.url;
    link.textContent = "Textbook reading reference";
    link.target = "_blank"; link.rel = "noopener noreferrer";
    p.append(link); wrap.append(p);
  }

}

function currentQueue() {
  const queue = selectCards(state.cards, state.reviews, filters());
  if (browseCardId && $("mode").value === "browse") {
    const index=queue.findIndex(c=>c.id===browseCardId);
    if(index>0) queue.unshift(...queue.splice(index,1));
  }
  return queue;
}

async function submitAnswer() {
  if (!state.current || state.flipped || gradingRequest) return;
  const controller = new AbortController();
  gradingRequest = controller;
  $("response-workspace").inert = true;
  $("submit-answer").disabled = true;
  $("assessment").hidden = false;
  $("assessment-title").textContent = "Checking your answer…";
  $("assessment-feedback").textContent = "Reading your response and comparing it with the card.";
  $("assessment-reading").textContent = "";
  $("assessment-missing").textContent = "";
  $("accept-assessment").hidden = true;
  const cardId = state.current.id;
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    const answer = await response.snapshot();
    if (gradingRequest !== controller) return;
    if (!answer.text && !answer.image) throw new Error("Write or say an answer before submitting.");
    const result = await fetch(new URL("./api/grade", import.meta.url), {
      method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({cardId, ...answer}), signal:controller.signal
    });
    if (!(result.headers.get("content-type") || "").includes("application/json")) {
      throw new Error("Automatic grading is not connected on this site yet. Your answer is still here.");
    }
    const data = await result.json();
    if (!result.ok) throw new Error(data.error || "Could not grade this answer. Please try again.");
    if (gradingRequest !== controller) return;
    if (!["correct", "partial", "incorrect", "unclear"].includes(data.verdict) ||
        !RATINGS.includes(data.rating) || ![data.feedback,data.reading,data.missing].every(v => typeof v === "string")) {
      throw new Error("The grader returned an incomplete result. Please try again.");
    }
    gradingRequest = null;
    showAnswer();
    $("assessment-title").textContent = {correct:"Correct",partial:"Partly correct",incorrect:"Needs another try",unclear:"Please clarify your answer"}[data.verdict];
    $("assessment-feedback").textContent = data.feedback;
    $("assessment-reading").textContent = "I read your answer as: " + data.reading;
    $("assessment-missing").textContent = data.missing ? "To improve: " + data.missing : "";
    suggestedRating = data.verdict === "unclear" ? null : data.rating;
    $("accept-assessment").hidden = !suggestedRating || $("mode").value === "browse";
    $("accept-assessment").textContent = "Save “" + data.rating + "” and continue";
    $("assessment-title").focus();
    $("assessment").scrollIntoView?.({behavior:"smooth", block:"nearest"});
  } catch (error) {
    if (gradingRequest !== controller) return;
    $("assessment-title").textContent = "Answer not graded";
    $("assessment-feedback").textContent = controller.signal.aborted ? "Grading timed out. Your answer is still here; please try again." : error.message;
  } finally {
    clearTimeout(timeout);
    if (gradingRequest === controller) gradingRequest = null;
    $("submit-answer").disabled = Boolean(gradingRequest);
    $("response-workspace").inert = Boolean(gradingRequest);
  }
}

function showAnswer() {
  if (!state.current || state.flipped) return;
  if (gradingRequest) $("assessment").hidden = true;
  gradingRequest?.abort(); gradingRequest = null;
  $("response-workspace").inert = false;
  $("submit-answer").hidden = true;
  response.stop();
  state.flipped = true;
  $("answer-section").hidden = false;
  math($("card-back"), state.current.back);
  renderChemicalIllustration($("answer-illustration"), state.current.backIllustration);
  if (state.current.reaction) {
    renderReaction($("answer-diagram"), state.current, "answer", math);
  } else if (state.current.structures?.answer) {
    renderStructure($("answer-diagram"), state.current.structures.answer);
  } else {
    renderDiagram($("answer-diagram"), state.current.answerDiagram ? {diagram: state.current.answerDiagram} : null);
  }
  const explanation = state.current.explanation || state.current.reference;
  $("explanation-wrap").hidden = !explanation;
  $("explanation-wrap").open = false;
  if (explanation) math($("card-explanation"), explanation);
  $("source-details").hidden = false;
  sourceInfo(state.current);
  $("reveal").hidden = true;
  if ($("mode").value === "browse") {
    $("browse-actions").hidden = false;
  } else {
    $("grade-panel").hidden = false;
  }
  announce($("mode").value === "browse" ? "Answer shown. Choose next card." : "Answer shown. Rate your recall.");
}

function nextCard() {
  state.current = null;
  state.flipped = false;
  render();
}

function finishCurrent(rating) {
  if (!state.current) return;
  const mode = $("mode").value;
  if (rating && (!state.flipped || mode === "browse")) return;
  if (rating) {
    state.reviews[state.current.id] = schedule(state.reviews[state.current.id], rating);
    state.completed += 1;
    save();
  }
  state.seen.add(state.current.id);
  browseCardId = null;
  nextCard();
}

function render() {
  if (!state.loaded) return;
  gradingRequest?.abort(); gradingRequest = null; suggestedRating = null;
  $("response-workspace").inert = false;
  $("submit-answer").hidden = false;
  $("submit-answer").disabled = false;
  $("assessment").hidden = true;
  $("accept-assessment").hidden = true;
  response.reset();
  updateStats();
  const queue = currentQueue();
  state.current = queue[0] || null;
  curriculumView?.refresh(levelCardIds(state.levels,state.unlocked),state.current?.id);
  state.flipped = false;
  $("answer-section").hidden = true;
  $("grade-panel").hidden = true;
  $("browse-actions").hidden = true;
  $("reveal").hidden = false;
  $("source-details").hidden = true;
  $("study-actions").hidden = !state.current;
  $("response-workspace").hidden = $("mode").value === "browse";
  $("submit-answer").hidden = $("mode").value === "browse";
  const title = state.current ? state.current.front : "No cards in this selection.";
  renderChemicalIllustration($("question-illustration"), state.current?.frontIllustration);
  renderChemicalIllustration($("answer-illustration"), null);
  math($("card-front"), state.current?.reaction?.prompt || title);
  if (state.current?.reaction?.answerOnly) {
    renderDiagram($("card-diagram"), null);
  } else if (state.current?.reaction) {
    renderReaction($("card-diagram"), state.current, "question", math);
  } else if (state.current?.structures?.question) {
    renderStructure($("card-diagram"), state.current.structures.question);
  } else {
    renderDiagram($("card-diagram"), state.current);
  }
  if (!state.current) {
    if (curriculumIndex.selections.get($("stage").value)?.size === 0) {
      $("card-front").textContent = "No cards yet";
      $("card-position").textContent = "Future topic";
      $("card-category").textContent = "";
      announce("This topic is reserved for future material. Choose another topic to study.");
      return;
    }
    $("card-position").textContent = "Session finished";
    $("card-category").textContent = "";
    const mode = $("mode").value;
    const advice = mode === "due" ? "No reviews are due now." :
      mode === "new" ? "No new cards remain in this selection." :
      "Choose another topic or restart the session.";
    announce(advice + (state.completed ? " Reviewed this session: " + state.completed + "." : ""));
    const button = document.createElement("button");
    button.type = "button"; button.textContent = "Restart session";
    button.className = "restart";
    button.addEventListener("click", resetSession);
    $("card-front").append(document.createElement("p"), button);
    return;
  }
  const remaining = queue.length;
  $("card-position").textContent = remaining + " remaining in selection";
  $("card-category").textContent = curriculumIndex.cardTopics.get(state.current.id).topic.title + " · " + state.current.type;
  $("study-status").textContent = state.completed ? state.completed + " reviewed this session" : "";
}

function resetSession() {
  browseCardId = null;
  state.seen.clear(); state.completed = 0; state.current = null;
  render();
}

function handleKeyboard(event) {
  if (event.altKey || event.ctrlKey || event.metaKey ||
      ["INPUT","SELECT","TEXTAREA","BUTTON","SUMMARY"].includes(event.target?.tagName)) return;
  if (event.code === "Space") {
    if (state.current && !state.flipped) {event.preventDefault();showAnswer();}
  } else if (event.key.toLowerCase() === "n") {
    if (state.current) {event.preventDefault(); finishCurrent(null);}
  } else if (["1","2","3","4"].includes(event.key)) {
    const rating = RATINGS[Number(event.key)-1];
    if (state.current && state.flipped && $("mode").value !== "browse") {
      event.preventDefault();finishCurrent(rating);
    }
  }
}

async function exportProgress() {
  const blob = new Blob([JSON.stringify({
    format: FORMAT, version: 1,
    exportedAt: new Date().toISOString(),
    unlocked: [...state.unlocked], reviews: state.reviews
  }, null, 2)], {type: "application/json"});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = "organic-chemistry-progress.json";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  announce("Downloaded a copy of your local review progress.");
}

async function importProgress(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (file.size > 2_000_000) {announce("Backup file is too large."); return;}
  try {
    const payload = JSON.parse(await file.text());
    const count = acceptProgress(payload, true);
    save();
    levelList();
    resetSession();
    announce("Imported progress. Merged " + count + " newer card records.");
  } catch (error) {
    announce("Import failed: " + error.message);
  }
}

async function init() {
  try {
    const [manifest, unlocks, curriculum] = await Promise.all([json("manifest.json"), json("unlock-levels.json"), json("../curriculum.json")]);
    const arrays = await Promise.all(manifest.stages.map(stage => json(stage.file)));
    const cards = arrays.flat();
    const ids = new Set(cards.map(c => c.id));
    if (ids.size !== cards.length) throw new Error("The deck contains duplicate card IDs.");
    if (cards.length !== manifest.cards.length) throw new Error("The deck manifest disagrees with the card files.");
    for (let i=0;i<arrays.length;i++) {
      if (arrays[i].some((c,j) => c.id !== manifest.stages[i].card_ids[j])) {
        throw new Error("Stage " + i + " does not match the manifest order.");
      }
    }
    const assigned = new Set(unlocks.levels.flatMap(x => x.card_ids));
    if (assigned.size !== cards.length || cards.some(c => !assigned.has(c.id)))
      throw new Error("The curriculum unlock map is incomplete.");
    state.cards = cards; state.ids = ids; state.levels = unlocks.levels;
    state.levelDefaults = state.levels.map(level => level.id);
    state.manifest = manifest;
    curriculumIndex=indexCurriculum(curriculum,cards);
    curriculumView=buildCurriculum($("curriculum-tree"),$("stage"),curriculum,curriculumIndex,{
      math,
      onSelect(value) {$("stage").value=value;resetSession();},
      onCard(card,value) {
        $("stage").value=value;$("mode").value="browse";$("type").value="all";
        state.seen.clear();state.completed=0;browseCardId=card.id;render();
        $("flashcard").focus({preventScroll:true});
        $("flashcard").scrollIntoView?.({behavior:"smooth",block:"start"});
      }
    });
    for (const type of [...new Set(cards.map(c => c.type))].sort()) {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = type[0].toUpperCase() + type.slice(1);
      $("type").append(option);
    }
    loadProgress();
    state.loaded = true;
    levelList();
    render();
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  } catch (error) {
    $("load-error").hidden = false;
    $("load-error").textContent = "Could not load the deck: " + error.message + ". Try reloading the page.";
    $("card-front").textContent = "The study deck is temporarily unavailable.";
    console.error(error);
  }
}

$("reveal").addEventListener("click", showAnswer);
$("submit-answer").addEventListener("click", submitAnswer);
$("accept-assessment").addEventListener("click", () => { if (suggestedRating) finishCurrent(suggestedRating); });
$("skip").addEventListener("click", () => finishCurrent(null));
$("browse-next").addEventListener("click", () => finishCurrent(null));
for (const button of document.querySelectorAll("[data-grade]")) {
  button.addEventListener("click", () => finishCurrent(button.dataset.grade));
}
for (const id of ["mode","stage","type"]) {
  $(id).addEventListener("change", resetSession);
}
$("export-progress").addEventListener("click", exportProgress);
$("import-progress").addEventListener("change", importProgress);
$("reset-progress").addEventListener("click", () => {
  if (!window.confirm("Delete all progress stored in this browser for this deck? Export a backup first if you need it.")) return;
  state.reviews = {};
  state.unlocked = new Set(state.levelDefaults);
  save(); levelList(); resetSession();
  announce("Local progress reset.");
});
document.addEventListener("keydown", handleKeyboard);
const desktopLayout=window.matchMedia?.("(min-width: 1000px)");
if(desktopLayout) {
  $("study-menu").open=desktopLayout.matches;
  desktopLayout.addEventListener?.("change",e=>{$("study-menu").open=e.matches;});
}
init();
