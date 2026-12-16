"use strict";
const el = (id) => document.getElementById(id);
const local = location.hostname === "127.0.0.1" && location.protocol === "http:" && ["/", "/overlay"].includes(location.pathname);
const api = local ? "/api/todo" : "/api/obs/todo";
const keyName = "obs-editor-key";
const overlay = Boolean(el("overlay-card"));
const validOverlayKey = (key) => /^[a-f0-9]{64}$/.test(key || "");
const validEditorKey = (key) => key.length >= 3 && key.length <= 128 && key === key.trim() && !/[\p{C}\u2028\u2029]/u.test(key);
const encodeEditorKey = (key) => btoa(String.fromCharCode(...new TextEncoder().encode(key)))
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
let accessKey = local ? "" : overlay ? location.hash.slice(1) : sessionStorage.getItem(keyName) || "";
const authHeaders = () => local ? {} : { Authorization: overlay ? "Bearer " + accessKey : "OBS-Editor " + encodeEditorKey(accessKey) };
const online = !local;
const requestTimeout = online ? 6500 : 3500;
const read = async () => {
  const response = await fetch(api, { headers: authHeaders(), cache: "no-store", signal: AbortSignal.timeout(requestTimeout) });
  if (!response.ok) throw Error(String(response.status));
  return response.json();
};

if (overlay && (local || validOverlayKey(accessKey))) {
  const card = el("overlay-card"), list = el("overlay-tasks"), summary = el("overlay-summary");
  let state, lastGood = 0, next;
  function render() {
    if (!state) return;
    const count = state.tasks.filter((task) => task.done).length;
    card.hidden = state.tasks.length === 0;
    if (card.hidden) return;
    card.dataset.theme = state.theme;
    el("overlay-title").textContent = state.title;
    el("overlay-count").textContent = count + " / " + state.tasks.length;
    el("overlay-progress").max = state.tasks.length;
    el("overlay-progress").value = count;
    const tasks = state.hideDone ? state.tasks.filter((task) => !task.done) : [
      ...state.tasks.filter((task) => !task.done), ...state.tasks.filter((task) => task.done),
    ];
    const show = tasks.slice(0, 7);
    list.replaceChildren(...show.map((task) => {
      const row = document.createElement("li"), tick = document.createElement("span"), text = document.createElement("span");
      row.classList.toggle("done", task.done);
      tick.className = "tick";
      tick.setAttribute("aria-label", task.done ? "Đã xong" : "Chưa xong");
      tick.textContent = task.done ? "✓" : "○";
      text.className = "task-copy";
      text.textContent = task.text;
      row.append(tick, text);
      return row;
    }));
    const label = () => {
      const left = tasks.length - list.children.length;
      summary.hidden = !(left || count === state.tasks.length);
      summary.textContent = left ? "+" + left + " việc khác" : "✓ Hoàn thành tất cả";
    };
    label();
    while (list.lastElementChild && card.getBoundingClientRect().bottom > innerHeight - 10) {
      list.lastElementChild.remove();
      label();
    }
  }
  let polling = false;
  async function poll() {
    if (polling) return;
    clearTimeout(next);
    polling = true;
    try {
      const value = await read();
      const oldTime = lastGood;
      lastGood = Date.now();
      if (!state || value.revision !== state.revision || (card.hidden && value.tasks.length) || !oldTime) {
        state = value;
        render();
      }
    } catch {
      if (Date.now() - lastGood > (online ? 30000 : 10000)) card.hidden = true;
    } finally {
      polling = false;
      next = setTimeout(poll, online ? 5000 : 900);
    }
  }
  addEventListener("resize", () => { if (Date.now() - lastGood < (online ? 30000 : 10000)) render(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) void poll(); });
  void poll();
}

if (el("studio")) {
  const studio = el("studio"), offline = el("offline"), input = el("task-text"), list = el("editor-tasks"), status = el("save-status");
  let state, previous = null, busy = false, editing = null;
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  function button(label, action, disabled = false) {
    const btn = make("button", label);
    btn.type = "button";
    btn.disabled = disabled;
    btn.onclick = action;
    return btn;
  }
  function render() {
    el("board-title").value = state.title;
    el("theme").value = state.theme;
    el("hide-done").checked = state.hideDone;
    el("clear-done").disabled = !state.tasks.some((task) => task.done);
    el("undo").disabled = !previous;
    el("editor-empty").hidden = !!state.tasks.length;
    const focused = document.activeElement?.dataset?.keepFocus;
    list.replaceChildren(...state.tasks.map((task, index) => {
      const row = make("li");
      const label = make("label", "", task.done ? "check done" : "check");
      const box = make("input");
      box.type = "checkbox";
      box.checked = task.done;
      box.dataset.keepFocus = task.id + "-check";
      box.onchange = async () => {
        const done = box.checked;
        if (busy || !await change((draft) => { draft.tasks[index].done = done; })) box.checked = task.done;
      };
      label.append(box, make("span", task.text));
      if (editing === task.id) {
        const form = make("form", "", "line"), field = make("input");
        field.value = task.text;
        field.maxLength = 120;
        field.required = true;
        field.dataset.edit = task.id;
        field.setAttribute("aria-label", "Sửa tên việc");
        const save = make("button", "Lưu", "primary");
        save.type = "submit";
        const cancel = () => { editing = null; render(); list.querySelector('[data-keep-focus="' + task.id + '-edit"]')?.focus(); };
        form.append(field, save, button("Hủy", cancel));
        form.onkeydown = (event) => { if (event.key === "Escape") { event.preventDefault(); cancel(); } };
        form.onsubmit = async (event) => {
          event.preventDefault();
          if (!field.value.trim()) return;
          if (await change((draft) => { draft.tasks[index].text = field.value.trim(); })) cancel();
        };
        row.append(form);
      } else {
        const startEdit = () => {
          editing = task.id; render();
          const field = list.querySelector('[data-edit="' + task.id + '"]');
          field?.focus(); field?.select();
        };
        const edit = button("Sửa", startEdit);
        edit.dataset.keepFocus = task.id + "-edit";
        const move = (delta) => change((draft) => {
          const target = index + delta;
          if (target >= 0 && target < draft.tasks.length) {
            [draft.tasks[index], draft.tasks[target]] = [draft.tasks[target], draft.tasks[index]];
          }
        });
        const up = button("Lên", () => move(-1), index === 0);
        const down = button("Xuống", () => move(1), index === state.tasks.length - 1);
        up.dataset.keepFocus = task.id + "-up";
        down.dataset.keepFocus = task.id + "-down";
        row.append(label);
        const actions = make("div", "", "actions");
        actions.append(edit, up, down, button("Xóa", async () => {
          if (await change((draft) => { draft.tasks.splice(index,1); })) input.focus();
        }));
        row.append(actions);
      }
      return row;
    }));
    if (focused) {
      const target = list.querySelector('[data-keep-focus="' + focused + '"]');
      if (target && !target.disabled) target.focus();
      else if (target) target.closest("li").querySelector("input")?.focus();
    }
  }
  async function change(revise, undo = false) {
    if (busy || !state) return false;
    const draft = copy(state);
    revise(draft);
    busy = true;
    status.textContent = "Đang lưu…";
    try {
      const response = await fetch(api, { method:"PUT", headers:{"Content-Type":"application/json", ...authHeaders()}, body:JSON.stringify(draft), signal: AbortSignal.timeout(online ? 7500 : 5000) });
      if (response.status === 409) {
        state = await read(); previous = null; editing = null; render();
        status.textContent = "Danh sách vừa thay đổi ở cửa sổ khác. Đã tải bản mới; bạn hãy thử lại.";
        return false;
      }
      if (!response.ok) throw Error("save");
      const saved = await response.json();
      previous = undo ? null : state;
      state = saved;
      render();
      status.textContent = online ? "Đã lưu online" : "Đã lưu trên máy";
      return true;
    } catch {
      status.textContent = online ? "Chưa lưu được. Tải lại trang rồi thử lại." : "Chưa lưu được. Kiểm tra máy chủ OBS rồi thử lại.";
      return false;
    } finally { busy = false; }
  }
  el("task-form").onsubmit = async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    if (state.tasks.length >= 12) {
      status.textContent = "Tối đa 12 việc. Hãy dọn bớt việc trước khi thêm.";
      return;
    }
    if (await change((draft) => { draft.tasks.push({ id: crypto.randomUUID(), text, done: false }); })) {
      if (input.value.trim() === text) input.value = "";
      if (!online || !matchMedia("(pointer: coarse)").matches) input.focus();
    }
  };
  el("settings").onsubmit = (event) => {
    event.preventDefault();
    const title = el("board-title").value.trim();
    if (title) void change((draft) => { draft.title = title; });
  };
  el("theme").onchange = async (event) => {
    const choice = event.target.value;
    if (!await change((draft) => { draft.theme = choice; })) event.target.value = state.theme;
  };
  el("hide-done").onchange = async (event) => {
    const value = event.target.checked;
    if (!await change((draft) => { draft.hideDone = value; })) event.target.checked = state.hideDone;
  };
  el("clear-done").onclick = () => change((draft) => { draft.tasks = draft.tasks.filter((task) => !task.done); });
  el("undo").onclick = () => {
    if (previous) void change((draft) => Object.assign(draft, previous, { revision: state.revision }), true);
  };
  el("copy-url").onclick = async () => {
    const source = el("source-url");
    try {
      await navigator.clipboard.writeText(source.value);
      el("copy-status").textContent = "Đã sao chép URL";
    } catch {
      source.focus(); source.select();
      el("copy-status").textContent = "Nhấn Ctrl+C để sao chép URL đang chọn.";
    }
  };
  const login = el("online-login"), loginStatus = el("login-status"), loginInput = el("editor-key");
  offline.hidden = online;
  login.hidden = !online;
  document.querySelectorAll("[data-online]").forEach((node) => { node.hidden = !online; });
  document.querySelectorAll("[data-local]").forEach((node) => { node.hidden = online; });
  let initializing = false;
  async function init() {
    if (initializing || (online && !validEditorKey(accessKey))) return;
    initializing = true;
    if (online) loginStatus.textContent = "Đang kết nối…";
    try {
      const { overlayKey, ...saved } = await read();
      if (online && !validOverlayKey(overlayKey)) throw Error("401");
      state = saved;
      const link = new URL(local ? "/overlay" : "/obs/overlay.html", location.origin);
      if (online) {
        sessionStorage.setItem(keyName, accessKey);
        link.hash = overlayKey;
        loginInput.value = "";
        login.hidden = true;
      }
      const url = link.href;
      el("source-url").value = url;
      el("preview").src = url;
      render();
      offline.hidden = true;
      studio.hidden = false;
      status.textContent = "Sẵn sàng";
    } catch (error) {
      if (online) {
        if (error.message === "401") sessionStorage.removeItem(keyName);
        loginStatus.textContent = error.message === "401" ? "Khóa chỉnh sửa không đúng." :
          error.message === "503" ? "OBS online chưa được cấu hình hoặc kho lưu trữ đang gián đoạn." : "Không kết nối được. Thử lại nhé.";
      } else el("retry").hidden = false;
    } finally { initializing = false; }
  }
  el("login-form").onsubmit = (event) => {
    event.preventDefault();
    accessKey = loginInput.value.trim();
    if (!validEditorKey(accessKey)) { loginStatus.textContent = "Nhập khóa chỉnh sửa từ 3 đến 128 ký tự."; return; }
    void init();
  };
  el("sign-out").onclick = () => { sessionStorage.removeItem(keyName); location.reload(); };
  el("retry").onclick = init;
  void init();
}
