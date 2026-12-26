/* =========================================================
   Second Brain · Glass Villa — Interactive Corkboard Vision Board
   Local-First: all images & layout stored strictly in IndexedDB.
   Max 12 stickers, auto-compressed, Polaroid frames, pushpin/tape,
   z-index layers, JSON backup, and 1080x1920 wallpaper export.
   ========================================================= */

const DB_NAME = "virtual_villa_vision_board";
const DB_VERSION = 1;
const STORE_NAME = "state";
const BOARD_KEY = "board";
const MAX_ITEMS = 12;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (_) {
    return null;
  }
}

async function idbSet(key, val) {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (_) {
    return false;
  }
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxEdge = 500;
        let w = img.width;
        let h = img.height;
        if (w > maxEdge || h > maxEdge) {
          if (w >= h) {
            h = Math.round((h * maxEdge) / w);
            w = maxEdge;
          } else {
            w = Math.round((w * maxEdge) / h);
            h = maxEdge;
          }
        }
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = "";
        try {
          dataUrl = c.toDataURL("image/webp", 0.85);
          if (!dataUrl.startsWith("data:image/webp")) {
            dataUrl = c.toDataURL("image/png");
          }
        } catch (_) {
          dataUrl = c.toDataURL("image/png");
        }
        resolve({ dataUrl, width: w, height: h });
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function showLocalToast(msg) {
  if (typeof window.showVillaToast === "function") {
    window.showVillaToast(msg);
  }
}

export function initVisionBoard() {
  const openBtn = document.getElementById("toggleVisionBtn");
  const modal = document.getElementById("visionBoardModal");
  const backdrop = document.getElementById("visionBoardBackdrop");
  const closeBtn = document.getElementById("closeVisionBtn");
  const boardEl = document.getElementById("vbCorkboard");
  const trayEl = document.getElementById("vbTrayList");
  const countEl = document.getElementById("vbCountLabel");
  const limitHintEl = document.getElementById("vbLimitHint");
  const uploadInput = document.getElementById("vbUploadInput");
  const uploadBtn = document.getElementById("vbUploadBtn");
  const toolbarEl = document.getElementById("vbItemToolbar");
  const exportWallBtn = document.getElementById("vbExportWallpaperBtn");
  const exportJsonBtn = document.getElementById("vbExportJsonBtn");
  const importJsonBtn = document.getElementById("vbImportJsonBtn");
  const importJsonInput = document.getElementById("vbImportJsonInput");

  if (!openBtn || !modal || !boardEl || !trayEl) return;

  let boardState = {
    orientation: "portrait", // 'landscape' | 'portrait'
    items: []
  };
  let selectedId = null;
  let loaded = false;

  async function ensureLoaded() {
    if (loaded) return;
    const saved = await idbGet(BOARD_KEY);
    if (saved && Array.isArray(saved.items)) {
      boardState = {
        orientation: saved.orientation === "landscape" ? "landscape" : "portrait",
        items: saved.items
      };
    }
    loaded = true;
  }

  async function persist() {
    await idbSet(BOARD_KEY, boardState);
  }

  function nextZ() {
    return boardState.items.reduce((m, it) => Math.max(m, it.z || 1), 0) + 1;
  }

  function getSelectedItem() {
    return boardState.items.find((it) => it.id === selectedId) || null;
  }

  function updateOrientationUI() {
    boardEl.classList.toggle("is-landscape", boardState.orientation === "landscape");
    boardEl.classList.toggle("is-portrait", boardState.orientation !== "landscape");
    document.querySelectorAll(".vb-orient-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.orient === boardState.orientation);
    });
  }

  function updateToolbarUI() {
    if (!toolbarEl) return;
    const item = getSelectedItem();
    if (!item || !item.placed) {
      toolbarEl.hidden = true;
      return;
    }
    toolbarEl.hidden = false;
    const frameBtn = document.getElementById("vbToggleFrameBtn");
    if (frameBtn) {
      frameBtn.title = item.type === "text"
        ? "切換：闊 / 長"
        : item.frame === "polaroid" ? "切換：白邊貼紙" : "切換：拍立得";
    }
    const decorBtn = document.getElementById("vbToggleDecorBtn");
    if (decorBtn) {
      const labelMap = { pin: "去圖釘", none: "加膠紙", tape: "加圖釘" };
      decorBtn.title = labelMap[item.decor || "pin"];
    }
  }

  function render() {
    updateOrientationUI();
    const count = boardState.items.length;
    if (countEl) countEl.textContent = `${count} / ${MAX_ITEMS}`;
    const isFull = count >= MAX_ITEMS;
    if (uploadBtn) uploadBtn.disabled = isFull;
    if (uploadInput) uploadInput.disabled = isFull;
    if (limitHintEl) limitHintEl.hidden = !isFull;

    // Render placed stickers on corkboard
    boardEl.innerHTML = "";
    const placed = boardState.items
      .filter((it) => it.placed)
      .sort((a, b) => (a.z || 1) - (b.z || 1));

    placed.forEach((item) => {
      const el = document.createElement("div");
      el.className =
        "vb-sticker" +
        (item.frame === "polaroid" ? " is-polaroid" : " is-white-edge") +
        (item.id === selectedId ? " is-selected" : "");
      el.dataset.itemId = item.id;
      el.style.left = `${item.x}%`;
      el.style.top = `${item.y}%`;
      el.style.zIndex = String(item.z || 1);
      el.style.transform = `translate(-50%, -50%) rotate(${item.rot || 0}deg) scale(${item.scale || 1})`;

      if (item.decor === "pin") {
        const pin = document.createElement("span");
        pin.className = "vb-pushpin";
        pin.setAttribute("aria-hidden", "true");
        el.appendChild(pin);
      } else if (item.decor === "tape") {
        const tape = document.createElement("span");
        tape.className = "vb-washi-tape";
        tape.setAttribute("aria-hidden", "true");
        el.appendChild(tape);
      }

      if (item.type === "text") {
        el.classList.add("is-text-note");
        const ta = document.createElement("textarea");
        ta.className = "vb-text-sticker";
        ta.value = item.caption || "";
        ta.placeholder = "輸入你的文字...";
        ta.rows = 2;
        if (item.boxW) ta.style.width = `${item.boxW}px`;
        if (item.boxH) ta.style.minHeight = `${item.boxH}px`;
        const autoGrow = () => {
          ta.style.height = "auto";
          ta.style.height = `${ta.scrollHeight}px`;
        };
        ta.addEventListener("pointerdown", (e) => e.stopPropagation());
        ta.addEventListener("click", (e) => e.stopPropagation());
        ta.addEventListener("input", () => {
          autoGrow();
          item.caption = ta.value;
          persist();
        });
        el.appendChild(ta);
        setTimeout(autoGrow, 0);

        // Independent Right Handle (width)
        const rHandle = document.createElement("span");
        rHandle.className = "vb-handle-right";
        rHandle.title = "拖曳拉闊";
        rHandle.addEventListener("pointerdown", (e) => {
          e.stopPropagation(); e.preventDefault();
          selectedId = item.id;
          const startX = e.clientX;
          const origW = item.boxW || ta.offsetWidth || 130;
          rHandle.setPointerCapture(e.pointerId);
          const onM = (ev) => {
            item.boxW = Math.max(88, Math.min(280, Math.round(origW + (ev.clientX - startX))));
            ta.style.width = `${item.boxW}px`;
            autoGrow();
          };
          const onU = () => {
            rHandle.removeEventListener("pointermove", onM);
            rHandle.removeEventListener("pointerup", onU);
            persist();
          };
          rHandle.addEventListener("pointermove", onM);
          rHandle.addEventListener("pointerup", onU);
        });
        el.appendChild(rHandle);

        // Independent Bottom Handle (min-height)
        const bHandle = document.createElement("span");
        bHandle.className = "vb-handle-bottom";
        bHandle.title = "拖曳拉長";
        bHandle.addEventListener("pointerdown", (e) => {
          e.stopPropagation(); e.preventDefault();
          selectedId = item.id;
          const startY = e.clientY;
          const origH = item.boxH || ta.offsetHeight || 54;
          bHandle.setPointerCapture(e.pointerId);
          const onM = (ev) => {
            item.boxH = Math.max(40, Math.min(260, Math.round(origH + (ev.clientY - startY))));
            ta.style.minHeight = `${item.boxH}px`;
            autoGrow();
          };
          const onU = () => {
            bHandle.removeEventListener("pointermove", onM);
            bHandle.removeEventListener("pointerup", onU);
            persist();
          };
          bHandle.addEventListener("pointermove", onM);
          bHandle.addEventListener("pointerup", onU);
        });
        el.appendChild(bHandle);
      } else {
        const img = document.createElement("img");
        img.src = item.dataUrl;
        img.alt = item.caption || "願景貼紙";
        img.draggable = false;
        el.appendChild(img);

        if (item.frame === "polaroid") {
          const cap = document.createElement("input");
          cap.type = "text";
          cap.className = "vb-polaroid-caption";
          cap.value = item.caption || "";
          cap.placeholder = "輸入文字 / 日期...";
          cap.addEventListener("pointerdown", (e) => e.stopPropagation());
          cap.addEventListener("click", (e) => e.stopPropagation());
          cap.addEventListener("change", () => {
            item.caption = cap.value.trim();
            persist();
          });
          el.appendChild(cap);
        }
      }

      // Pointer drag to move sticker on corkboard
      el.addEventListener("pointerdown", (e) => {
        if (e.target.tagName === "INPUT") return;
        e.preventDefault();
        selectedId = item.id;
        updateToolbarUI();
        boardEl.querySelectorAll(".vb-sticker").forEach((s) => {
          s.classList.toggle("is-selected", s.dataset.itemId === selectedId);
        });

        const rect = boardEl.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = item.x;
        const origY = item.y;
        el.setPointerCapture(e.pointerId);

        const onMove = (ev) => {
          const dxPct = ((ev.clientX - startX) / Math.max(rect.width, 1)) * 100;
          const dyPct = ((ev.clientY - startY) / Math.max(rect.height, 1)) * 100;
          item.x = Math.max(4, Math.min(96, origX + dxPct));
          item.y = Math.max(4, Math.min(96, origY + dyPct));
          el.style.left = `${item.x}%`;
          el.style.top = `${item.y}%`;
        };
        const onUp = () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerup", onUp);
          el.removeEventListener("pointercancel", onUp);
          persist();
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerup", onUp);
        el.addEventListener("pointercancel", onUp);
      });

      // Bottom-right corner resize handle (drag to smoothly resize)
      const handle = document.createElement("span");
      handle.className = "vb-resize-handle";
      handle.title = "拖曳放大縮小";
      handle.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        e.preventDefault();
        selectedId = item.id;
        const startX = e.clientX;
        const startY = e.clientY;
        const origScale = item.scale || 1;
        handle.setPointerCapture(e.pointerId);
        const onRMove = (ev) => {
          const delta = (ev.clientX - startX + ev.clientY - startY) / 140;
          item.scale = Math.max(0.4, Math.min(2.4, Math.round((origScale + delta) * 100) / 100));
          el.style.transform = `translate(-50%, -50%) rotate(${item.rot || 0}deg) scale(${item.scale})`;
        };
        const onRUp = () => {
          handle.removeEventListener("pointermove", onRMove);
          handle.removeEventListener("pointerup", onRUp);
          handle.removeEventListener("pointercancel", onRUp);
          persist();
        };
        handle.addEventListener("pointermove", onRMove);
        handle.addEventListener("pointerup", onRUp);
        handle.addEventListener("pointercancel", onRUp);
      });
      el.appendChild(handle);

      boardEl.appendChild(el);
    });

    // Render tray stickers (unplaced)
    trayEl.innerHTML = "";
    const unplaced = boardState.items.filter((it) => !it.placed);
    if (unplaced.length === 0) {
      trayEl.innerHTML = `<div class="vb-tray-empty">${count === 0 ? "尚未上傳貼紙，點擊上方上傳圖片" : "所有貼紙均已貼上木板"}</div>`;
    } else {
      unplaced.forEach((item) => {
        const card = document.createElement("div");
        card.className = "vb-tray-item";
        const img = document.createElement("img");
        img.src = item.dataUrl;
        img.alt = "貼紙縮圖";
        const actions = document.createElement("div");
        actions.className = "vb-tray-actions";

        const placeBtn = document.createElement("button");
        placeBtn.type = "button";
        placeBtn.className = "vb-mini-btn";
        placeBtn.textContent = "貼上";
        placeBtn.addEventListener("click", () => {
          item.placed = true;
          item.x = 25 + Math.random() * 50;
          item.y = 25 + Math.random() * 50;
          item.z = nextZ();
          selectedId = item.id;
          // Auto-switch back to board tab on mobile when placing a sticker
          const ws = modal.querySelector(".vb-workspace");
          if (ws) ws.setAttribute("data-active-tab", "board");
          document.querySelectorAll(".vb-tab-btn").forEach((b) => {
            const active = b.dataset.vbTab === "board";
            b.classList.toggle("active", active);
            b.setAttribute("aria-selected", String(active));
          });
          persist();
          render();
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "vb-mini-btn danger";
        delBtn.textContent = "刪";
        delBtn.addEventListener("click", () => {
          boardState.items = boardState.items.filter((it) => it.id !== item.id);
          if (selectedId === item.id) selectedId = null;
          persist();
          render();
        });

        actions.append(placeBtn, delBtn);
        card.append(img, actions);
        trayEl.appendChild(card);
      });
    }

    updateToolbarUI();
  }

  async function handleFiles(fileList) {
    const remaining = MAX_ITEMS - boardState.items.length;
    if (remaining <= 0) {
      showLocalToast("已達 12 張上限，請先刪除舊貼紙");
      return;
    }
    const files = Array.from(fileList || []).slice(0, remaining);
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const { dataUrl, width, height } = await compressImage(file);
        boardState.items.push({
          id: `vb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          dataUrl,
          width,
          height,
          placed: false,
          x: 50,
          y: 50,
          z: nextZ(),
          scale: 1,
          rot: Math.round((Math.random() * 8 - 4) * 10) / 10,
          frame: "white", // 'white' | 'polaroid'
          decor: "pin",   // 'none' | 'pin' | 'tape'
          caption: ""
        });
      } catch (_) {
        // Ignore invalid image files
      }
    }
    await persist();
    render();
    showLocalToast(`已新增 ${files.length} 張貼紙至本機 IndexedDB`);
  }

  function loadImageEl(src) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
  }

  async function exportWallpaper() {
    if (boardState.orientation === "landscape") {
      showLocalToast("已自動切換至直向 9:16 排版，請再按一次下載手機壁紙");
      boardState.orientation = "portrait";
      await persist();
      render();
      return;
    }

    const W = 1080;
    const H = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Walnut outer border
    ctx.fillStyle = "#3b281c";
    ctx.fillRect(0, 0, W, H);

    // Warm corkboard inner surface
    const pad = 28;
    const corkGrad = ctx.createLinearGradient(0, 0, W, H);
    corkGrad.addColorStop(0, "#b88c60");
    corkGrad.addColorStop(0.5, "#a6794d");
    corkGrad.addColorStop(1, "#94683f");
    ctx.fillStyle = corkGrad;
    ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);

    // Subtle procedural cork grain
    for (let i = 0; i < 6500; i++) {
      const gx = pad + Math.random() * (W - pad * 2);
      const gy = pad + Math.random() * (H - pad * 2);
      ctx.fillStyle = Math.random() < 0.5 ? "rgba(70,42,18,0.14)" : "rgba(255,235,205,0.12)";
      ctx.fillRect(gx, gy, 2 + Math.random() * 3, 2 + Math.random() * 2);
    }

    // Draw all placed stickers in exact z-index order
    const placed = boardState.items
      .filter((it) => it.placed)
      .sort((a, b) => (a.z || 1) - (b.z || 1));

    for (const item of placed) {
      try {
        const im = await loadImageEl(item.dataUrl);
        const cx = pad + ((item.x || 50) / 100) * (W - pad * 2);
        const cy = pad + ((item.y || 50) / 100) * (H - pad * 2);
        const baseW = 320 * (item.scale || 1);
        const aspect = im.height / Math.max(im.width, 1);
        const imgW = baseW;
        const imgH = baseW * aspect;
        const bSide = 16;
        const bTop = 16;
        const bBot = item.frame === "polaroid" ? 78 : 16;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(((item.rot || 0) * Math.PI) / 180);

        ctx.shadowColor = "rgba(0,0,0,0.38)";
        ctx.shadowBlur = 22;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = "#faf8f4";
        ctx.fillRect(-imgW / 2 - bSide, -imgH / 2 - bTop, imgW + bSide * 2, imgH + bTop + bBot);

        ctx.shadowColor = "transparent";
        ctx.drawImage(im, -imgW / 2, -imgH / 2, imgW, imgH);

        if (item.frame === "polaroid" && item.caption) {
          ctx.fillStyle = "#2b2420";
          ctx.font = "500 28px 'Noto Sans TC', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(item.caption, 0, imgH / 2 + bBot * 0.52);
        }

        if (item.decor === "pin") {
          ctx.fillStyle = "#c94c4c";
          ctx.beginPath();
          ctx.arc(0, -imgH / 2 - bTop + 12, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.arc(-4, -imgH / 2 - bTop + 8, 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (item.decor === "tape") {
          ctx.fillStyle = "rgba(245, 232, 198, 0.72)";
          ctx.fillRect(-46, -imgH / 2 - bTop - 12, 92, 26);
        }

        ctx.restore();
      } catch (_) {
        // skip unloaded item
      }
    }

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "vision-board-wallpaper.png";
    a.click();
    showLocalToast("已下載高清手機壁紙 vision-board-wallpaper.png");
  }

  function exportJsonBackup() {
    const blob = new Blob([JSON.stringify(boardState, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vision-board-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showLocalToast("已匯出願景版備份 JSON");
  }

  function importJsonBackup(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed && Array.isArray(parsed.items)) {
          boardState = {
            orientation: parsed.orientation === "landscape" ? "landscape" : "portrait",
            items: parsed.items.slice(0, MAX_ITEMS)
          };
          selectedId = null;
          await persist();
          render();
          showLocalToast("已還出願景版備份");
        }
      } catch (_) {
        showLocalToast("無法解析備份檔案");
      }
    };
    reader.readAsText(file);
  }

  // Open / Close modal
  async function openModal() {
    await ensureLoaded();
    render();
    if (backdrop) backdrop.hidden = false;
    modal.hidden = false;
  }
  function closeModal() {
    if (backdrop) backdrop.hidden = true;
    modal.hidden = true;
  }

  openBtn.addEventListener("click", (e) => { e.stopPropagation(); openModal(); });
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) backdrop.addEventListener("click", closeModal);

  boardEl.addEventListener("pointerdown", (e) => {
    if (e.target === boardEl) {
      selectedId = null;
      boardEl.querySelectorAll(".vb-sticker").forEach((s) => s.classList.remove("is-selected"));
      updateToolbarUI();
    }
  });

  document.querySelectorAll(".vb-orient-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      boardState.orientation = btn.dataset.orient === "landscape" ? "landscape" : "portrait";
      persist();
      render();
    });
  });

  if (uploadBtn && uploadInput) {
    uploadBtn.addEventListener("click", () => uploadInput.click());
    uploadInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length) handleFiles(e.target.files);
      e.target.value = "";
    });
  }

  // Floating sticker toolbar actions
  const bindTool = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", () => {
      const item = getSelectedItem();
      if (!item) return;
      fn(item);
      persist();
      render();
    });
  };
  bindTool("vbFrontBtn", (it) => { it.z = nextZ(); });
  bindTool("vbBackBtn", (it) => {
    const minZ = boardState.items.reduce((m, x) => Math.min(m, x.z || 1), 1);
    it.z = Math.max(1, minZ - 1);
    if (minZ <= 1) {
      boardState.items.forEach((x) => { x.z = (x.z || 1) + 1; });
      it.z = 1;
    }
  });
  bindTool("vbToggleFrameBtn", (it) => {
    it.frame = it.frame === "polaroid" ? "white" : "polaroid";
  });
  bindTool("vbToggleDecorBtn", (it) => {
    const order = ["pin", "none", "tape"];
    const next = order[(order.indexOf(it.decor || "pin") + 1) % order.length];
    it.decor = next;
  });

  // Add pure text sticker directly onto the corkboard
  const addTextBtn = document.getElementById("vbAddTextBtn");
  if (addTextBtn) {
    addTextBtn.addEventListener("click", () => {
      if (boardState.items.length >= MAX_ITEMS) {
        showLocalToast("已達 12 張上限，請先刪除舊貼紙");
        return;
      }
      const newItem = {
        id: `vb-txt-${Date.now()}`,
        type: "text",
        dataUrl: "",
        placed: true,
        x: 50,
        y: 45,
        z: nextZ(),
        scale: 1,
        rot: Math.round((Math.random() * 6 - 3) * 10) / 10,
        frame: "white",
        decor: "none",
        caption: "2027 目標"
      };
      boardState.items.push(newItem);
      selectedId = newItem.id;
      const ws = modal.querySelector(".vb-workspace");
      if (ws) ws.setAttribute("data-active-tab", "board");
      document.querySelectorAll(".vb-tab-btn").forEach((b) => {
        const active = b.dataset.vbTab === "board";
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      persist();
      render();
      showLocalToast("已新增純文字貼紙");
    });
  }
  bindTool("vbRotQuickBtn", (it) => { it.rot = ((it.rot || 0) + 6) % 360; });
  bindTool("vbScaleUpBtn", (it) => { it.scale = Math.min(2.0, Math.round(((it.scale || 1) + 0.12) * 100) / 100); });
  bindTool("vbScaleDownBtn", (it) => { it.scale = Math.max(0.55, Math.round(((it.scale || 1) - 0.12) * 100) / 100); });
  bindTool("vbRotLeftBtn", (it) => { it.rot = (it.rot || 0) - 4; });
  bindTool("vbRotRightBtn", (it) => { it.rot = (it.rot || 0) + 4; });
  bindTool("vbReturnTrayBtn", (it) => { it.placed = false; selectedId = null; });
  bindTool("vbDeleteBtn", (it) => {
    boardState.items = boardState.items.filter((x) => x.id !== it.id);
    selectedId = null;
  });

  if (exportWallBtn) exportWallBtn.addEventListener("click", exportWallpaper);
  if (exportJsonBtn) exportJsonBtn.addEventListener("click", exportJsonBackup);
  if (importJsonBtn && importJsonInput) {
    importJsonBtn.addEventListener("click", () => importJsonInput.click());
    importJsonInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) importJsonBackup(e.target.files[0]);
      e.target.value = "";
    });
  }

  // Clipboard Paste Support (iOS Photos long-press cutout stickers, Ctrl+V / Cmd+V)
  const pasteBtn = document.getElementById("vbPasteBtn");
  if (pasteBtn) {
    pasteBtn.addEventListener("click", async () => {
      if (boardState.items.length >= MAX_ITEMS) {
        showLocalToast("已達 12 張上限，請先刪除舊貼紙");
        return;
      }
      if (!navigator.clipboard || typeof navigator.clipboard.read !== "function") {
        showLocalToast("請直接使用 Ctrl+V / Cmd+V 貼上圖片");
        return;
      }
      try {
        const clipItems = await navigator.clipboard.read();
        const found = [];
        for (const ci of clipItems) {
          const imgType = ci.types.find((t) => t.startsWith("image/"));
          if (imgType) {
            const blob = await ci.getType(imgType);
            found.push(new File([blob], "sticker.png", { type: imgType }));
          }
        }
        if (found.length > 0) {
          await handleFiles(found);
        } else {
          showLocalToast("剪貼簿內未找到圖片，請先於相簿長按複製主體");
        }
      } catch (_) {
        showLocalToast("無法讀取剪貼簿，請直接長按空白處貼上或使用上傳");
      }
    });
  }

  document.addEventListener("paste", async (e) => {
    if (modal.hidden) return;
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    const found = [];
    for (const ci of items) {
      if (ci.type && ci.type.startsWith("image/")) {
        const file = ci.getAsFile();
        if (file) found.push(file);
      }
    }
    if (found.length > 0) {
      e.preventDefault();
      await handleFiles(found);
    }
  });

  // Offline Canvas Background Removal (4-corner BFS flood-fill, zero server)
  async function removeStickerBackground(item) {
    if (!item || item.type === "text" || !item.dataUrl) {
      showLocalToast("純文字貼紙無需去背");
      return;
    }
    try {
      const im = await loadImageEl(item.dataUrl);
      const c = document.createElement("canvas");
      c.width = im.width;
      c.height = im.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(im, 0, 0);
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      const d = imgData.data;
      const w = c.width;
      const h = c.height;

      const idx = (x, y) => (y * w + x) * 4;
      const corners = [idx(0, 0), idx(w - 1, 0), idx(0, h - 1), idx(w - 1, h - 1)];
      const opaqueCorners = corners.filter((ci) => d[ci + 3] > 20);
      if (opaqueCorners.length === 0) {
        showLocalToast("呢張貼紙本身已經係透明背景");
        return;
      }
      const bg = [
        Math.round(opaqueCorners.reduce((s, ci) => s + d[ci], 0) / opaqueCorners.length),
        Math.round(opaqueCorners.reduce((s, ci) => s + d[ci + 1], 0) / opaqueCorners.length),
        Math.round(opaqueCorners.reduce((s, ci) => s + d[ci + 2], 0) / opaqueCorners.length)
      ];
      const dist = (i) => Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]);

      const visited = new Uint8Array(w * h);
      const q = [];
      for (let x = 0; x < w; x++) { q.push([x, 0], [x, h - 1]); }
      for (let y = 0; y < h; y++) { q.push([0, y], [w - 1, y]); }

      let head = 0;
      let removed = 0;
      while (head < q.length) {
        const [x, y] = q[head++];
        if (x < 0 || x >= w || y < 0 || y >= h) continue;
        const p = y * w + x;
        if (visited[p]) continue;
        visited[p] = 1;
        const i = idx(x, y);
        const dd = dist(i);
        if (dd < 46) {
          if (d[i + 3] !== 0) removed++;
          d[i + 3] = 0;
          q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
        } else if (dd < 78) {
          d[i + 3] = Math.min(d[i + 3], Math.round(255 * ((dd - 46) / 32)));
        }
      }
      ctx.putImageData(imgData, 0, 0);
      let out = c.toDataURL("image/webp", 0.9);
      if (!out.startsWith("data:image/webp")) out = c.toDataURL("image/png");
      item.dataUrl = out;
      await persist();
      render();
      showLocalToast(removed > 0 ? "已移除背景（僅存於本機 IndexedDB）" : "未偵測到純色背景可移除");
    } catch (_) {
      showLocalToast("此圖片未能自動去背");
    }
  }

  const removeBgBtn = document.getElementById("vbRemoveBgBtn");
  if (removeBgBtn) {
    removeBgBtn.addEventListener("click", () => {
      const item = getSelectedItem();
      if (item) removeStickerBackground(item);
    });
  }

  // Two-finger touch pinch-to-zoom & rotate on selected sticker
  let pinchInit = null;
  boardEl.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      const item = getSelectedItem();
      if (!item || !item.placed) return;
      const dx = e.touches[1].clientX - e.touches[0].clientX;
      const dy = e.touches[1].clientY - e.touches[0].clientY;
      pinchInit = {
        dist: Math.hypot(dx, dy),
        angle: Math.atan2(dy, dx),
        scale: item.scale || 1,
        rot: item.rot || 0
      };
    }
  }, { passive: true });
  boardEl.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2 && pinchInit) {
      const item = getSelectedItem();
      if (!item || !item.placed) return;
      e.preventDefault();
      const dx = e.touches[1].clientX - e.touches[0].clientX;
      const dy = e.touches[1].clientY - e.touches[0].clientY;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      item.scale = Math.max(0.4, Math.min(2.4, Math.round(pinchInit.scale * (dist / Math.max(pinchInit.dist, 1)) * 100) / 100));
      item.rot = Math.round((pinchInit.rot + ((angle - pinchInit.angle) * 180) / Math.PI) * 10) / 10;
      const el = boardEl.querySelector(`.vb-sticker[data-item-id="${item.id}"]`);
      if (el) el.style.transform = `translate(-50%, -50%) rotate(${item.rot}deg) scale(${item.scale})`;
    }
  }, { passive: false });
  boardEl.addEventListener("touchend", () => {
    if (pinchInit) {
      pinchInit = null;
      persist();
    }
  }, { passive: true });

  // Mobile tab switch: 木板畫布 | 貼紙托盤
  const workspaceEl = modal.querySelector(".vb-workspace");
  if (workspaceEl) workspaceEl.setAttribute("data-active-tab", "board");
  document.querySelectorAll(".vb-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.vbTab || "board";
      if (workspaceEl) workspaceEl.setAttribute("data-active-tab", tab);
      document.querySelectorAll(".vb-tab-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
}
