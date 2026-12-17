const $ = (id) => document.getElementById(id);
const toast = $("toast");
let toastTimer;
let images = [];
let activeCategory = "All";
let currentImage = null;
let tileOrder = [];
let dragIndex = null;
let hintTimer = null;
let hintActive = false;
let pieceCount = 25;
let currentLevel = Number(localStorage.getItem("stillroom-jigsaw-level") || 1);

const savedMute = localStorage.getItem("stillroom-muted") === "true";
setSoundState(!savedMute);
$("homeLevel").textContent = `LEVEL ${String(currentLevel).padStart(2,"0")}`;

function setSoundState(isOn) {
  $("soundToggle").setAttribute("aria-pressed", String(!isOn));
  $("soundLabel").textContent = isOn ? "Sound on" : "Muted";
  $("soundIcon").textContent = isOn ? "♫" : "♪";
  localStorage.setItem("stillroom-muted", String(!isOn));
}
$("soundToggle").addEventListener("click", () => {
  const muted = $("soundToggle").getAttribute("aria-pressed") === "true";
  setSoundState(muted);
});
function showToast(message) {
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}
function showView(view) {
  ["homeView","galleryView","gameView","arrowView","hiddenView"].forEach(id => $(id).classList.toggle("hidden", id !== view));
  window.scrollTo({top:0,behavior:"smooth"});
}
$("homeLink").addEventListener("click", e => { e.preventDefault(); showView("homeView"); });
$("galleryBack").addEventListener("click", () => showView("homeView"));
$("gameBack").addEventListener("click", () => showView("galleryView"));
$("homeAfterWin").addEventListener("click", () => { $("winOverlay").classList.add("hidden"); showView("homeView"); });
$("nextPuzzleButton").addEventListener("click", () => { $("winOverlay").classList.add("hidden"); showView("galleryView"); });

document.querySelectorAll('[data-game]').forEach(card => card.addEventListener("click", () => {
  if (card.dataset.game === "jigsaw") openGallery();
  else if (card.dataset.game === "arrows") openArrowGame();
  else if (card.dataset.game === "hidden") openHiddenGame();
}));

async function openGallery() {
  showView("galleryView");
  if (!images.length) {
    $("galleryGrid").innerHTML = '<p class="intro">Loading the collection…</p>';
    try {
      const response = await fetch("assets/images/puzzles/catalog.json");
      if (!response.ok) throw new Error("Catalog unavailable");
      const catalog = await response.json();
      images = catalog.images || [];
      $("collectionCount").textContent = `${String(images.length).padStart(2,"0")} IMAGES`;
      renderFilters(); renderGallery();
    } catch (error) {
      $("galleryGrid").innerHTML = '<p class="intro">The image collection could not load. Check that the catalog file is uploaded in assets/images/puzzles/.</p>';
    }
  } else renderGallery();
}
function renderFilters() {
  const categories = ["All", ...new Set(images.map(item => item.category))];
  $("categoryFilters").innerHTML = categories.map(category =>
    `<button class="filter-chip ${category === activeCategory ? "active" : ""}" type="button" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`
  ).join("");
  $("categoryFilters").querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    activeCategory = button.dataset.category; renderFilters(); renderGallery();
  }));
}
function renderGallery() {
  const filtered = activeCategory === "All" ? images : images.filter(item => item.category === activeCategory);
  $("galleryGrid").innerHTML = filtered.map(item => `
    <button class="gallery-item" type="button" data-image="${escapeHtml(item.id)}">
      <img src="${escapeHtml(item.thumbnail || item.src)}" alt="${escapeHtml(item.alt || item.title)}" loading="lazy">
      <span class="gallery-item-copy"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.category.toUpperCase())}</span></span>
    </button>`).join("");
  $("galleryGrid").querySelectorAll("[data-image]").forEach(button => button.addEventListener("click", () => {
    currentImage = images.find(item => item.id === button.dataset.image);
    startPuzzle(25);
  }));
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function startPuzzle(count) {
  pieceCount = count;
  const saved = JSON.parse(localStorage.getItem(`stillroom-jigsaw-${currentImage.id}`) || "null");
  $("gameTitle").textContent = currentImage.title;
  $("gameLevel").textContent = `LEVEL ${String(currentLevel).padStart(2,"0")}`;
  $("referenceImage").src = currentImage.src;
  $("pieceSelect").value = String(count);
  if (saved && saved.count === count && Array.isArray(saved.order) && saved.order.length === count) tileOrder = saved.order;
  else tileOrder = shuffledOrder(count);
  showView("gameView");
  renderBoard();
}
function shuffledOrder(count) {
  const order = Array.from({length:count},(_,i)=>i);
  for (let i=count-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [order[i],order[j]]=[order[j],order[i]]; }
  if (order.every((value,index)=>value===index)) [order[0],order[1]]=[order[1],order[0]];
  return order;
}
function saveProgress() {
  if (!currentImage) return;
  localStorage.setItem(`stillroom-jigsaw-${currentImage.id}`, JSON.stringify({count:pieceCount,order:tileOrder}));
}
function renderBoard() {
  const cols = Math.sqrt(pieceCount), rows = cols;
  const board = $("puzzleBoard");
  board.style.setProperty("--cols", cols);
  board.innerHTML = "";
  tileOrder.forEach((pieceIndex, slotIndex) => {
    const tile = document.createElement("button");
    tile.type = "button"; tile.className = "puzzle-tile";
    tile.setAttribute("aria-label", `Piece ${pieceIndex+1}, position ${slotIndex+1}`);
    const x = pieceIndex % cols, y = Math.floor(pieceIndex / cols);
    tile.style.backgroundImage = `url("${currentImage.src}")`;
    tile.style.backgroundSize = `${cols*100}% ${rows*100}%`;
    tile.style.backgroundPosition = `${cols === 1 ? 0 : x/(cols-1)*100}% ${rows === 1 ? 0 : y/(rows-1)*100}%`;
    tile.draggable = true;
    tile.addEventListener("dragstart", () => { dragIndex = slotIndex; tile.classList.add("dragging"); });
    tile.addEventListener("dragend", () => { tile.classList.remove("dragging"); board.querySelectorAll(".drop-target").forEach(el=>el.classList.remove("drop-target")); });
    tile.addEventListener("dragover", e => { e.preventDefault(); tile.classList.add("drop-target"); });
    tile.addEventListener("dragleave", () => tile.classList.remove("drop-target"));
    tile.addEventListener("drop", e => { e.preventDefault(); swapTiles(dragIndex,slotIndex); });
    tile.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") { dragIndex = slotIndex; tile.dataset.touchDrag = "1"; } });
    tile.addEventListener("pointerup", e => {
      if (e.pointerType !== "mouse" && dragIndex !== null) {
        const target = document.elementFromPoint(e.clientX,e.clientY)?.closest(".puzzle-tile");
        if (target && target !== tile) swapTiles(dragIndex, Number(target.dataset.slot));
        dragIndex = null;
      }
    });
    tile.dataset.slot = slotIndex;
    board.appendChild(tile);
  });
  const placed = tileOrder.filter((value,index)=>value===index).length;
  $("progressLabel").textContent = `${placed} / ${pieceCount} PLACED`;
  $("boardStatus").textContent = placed === pieceCount ? "Complete" : "Take your time";
  saveProgress();
  if (placed === pieceCount) completePuzzle();
}
function swapTiles(a,b) {
  if (a === null || a === b || a < 0 || b < 0) return;
  [tileOrder[a],tileOrder[b]] = [tileOrder[b],tileOrder[a]];
  renderBoard();
}
function completePuzzle() {
  $("winImage").src = currentImage.src;
  $("winImage").alt = currentImage.alt || currentImage.title || "Completed puzzle";
  localStorage.removeItem(`stillroom-jigsaw-${currentImage.id}`);
  currentLevel += 1;
  localStorage.setItem("stillroom-jigsaw-level", String(currentLevel));
  $("homeLevel").textContent = `LEVEL ${String(currentLevel).padStart(2,"0")}`;
  $("winOverlay").classList.remove("hidden");
}
$("pieceSelect").addEventListener("change", () => startPuzzle(Number($("pieceSelect").value)));
$("resetButton").addEventListener("click", () => { tileOrder = shuffledOrder(pieceCount); renderBoard(); showToast("Puzzle reset."); });
$("hintButton").addEventListener("click", () => {
  clearTimeout(hintTimer); hintActive = true;
  const tiles = [...$("puzzleBoard").children];
  tiles.forEach((tile,index) => { if (tileOrder[index] !== index) tile.classList.add("hint-tile"); });
  $("hintNote").textContent = "Original positions highlighted. Take a moment to look.";
  hintTimer = setTimeout(() => {
    tiles.forEach(tile => tile.classList.remove("hint-tile"));
    hintActive = false; $("hintNote").textContent = "Hint shows the original arrangement briefly.";
  }, 2200);
});
