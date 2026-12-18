const token = localStorage.getItem("Token") || localStorage.getItem("token");
const rawUser = localStorage.getItem("user");

let me = null;
if (rawUser && rawUser !== "undefined") {
  try {
    me = JSON.parse(rawUser);
  } catch {
    localStorage.removeItem("user");
  }
}

if (!token || !me) {
  localStorage.removeItem("Token");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  location.href = "./index.html";
  throw new Error("Redirecting to login");
}

const myId = String(me?._id || me?.id || "");

// ---------- State ----------
const state = {
  friends: [],
  groups: [],
  active: null, // { type: 'private' | 'group', id, name }
  unread: {}, // key -> count
};
const keyOf = (type, id) => `${type}:${id}`;

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const friendsList = $("friendsList");
const groupsList = $("groupsList");
const messagesEl = $("messages");
const form = $("messageForm");
const input = $("messageInput");
const typingEl = $("typing");
$("meName").textContent = me.userName || "User";

function logout() {
  localStorage.clear();
  location.href = "./index.html";
}

$("logoutBtn").addEventListener("click", logout);

// ---------- HTTP helper ----------
async function api(path) {
  const res = await fetch("http://localhost:3000" + path, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    logout();
    return null;
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    console.warn(
      `API error ${res.status} on ${path}:`,
      data?.message || res.statusText,
    );
    return null;
  }
  return data;
}

// ---------- Render ----------
function renderLists() {
  friendsList.innerHTML = "";
  state.friends.forEach((f) => {
    const friendId = String(
      f.friend?._id || f.friend?.id || f._id || f.id || "",
    );
    const friendName = f.friend?.userName || f.userName || "User";
    const isOnline = Boolean(f.friend?.online ?? f.online);

    const li = document.createElement("li");
    li.className =
      state.active?.type === "private" && String(state.active.id) === friendId
        ? "active"
        : "";
    li.innerHTML = `<span class="dot ${isOnline ? "on" : ""}"></span><span class="name"></span><span class="badge"></span>`;
    li.querySelector(".name").textContent = friendName;
    li.querySelector(".badge").textContent =
      state.unread[keyOf("private", friendId)] || "";
    li.onclick = () => openChat("private", friendId, friendName);
    friendsList.appendChild(li);
  });

  groupsList.innerHTML = "";
  state.groups.forEach((g) => {
    const groupId = String(g._id || g.id || "");
    const usersCount = Array.isArray(g.users) ? g.users.length : 0;

    const li = document.createElement("li");
    li.className =
      state.active?.type === "group" && String(state.active.id) === groupId
        ? "active"
        : "";
    li.innerHTML = `<span class="group-icon">#</span><span class="name"></span><span class="badge"></span>`;
    li.querySelector(".name").textContent = `${g.name} (${usersCount})`;
    li.querySelector(".badge").textContent =
      state.unread[keyOf("group", groupId)] || "";
    li.onclick = () => openChat("group", groupId, g.name);
    groupsList.appendChild(li);
  });
}

function appendMessage(msg) {
  const div = document.createElement("div");
  const senderId = String(msg.from?._id || msg.from || "");
  const mine = senderId === myId;
  div.className = `msg ${mine ? "mine" : ""}`;

  const meta = document.createElement("div");
  meta.className = "meta";
  const time = new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const senderName = msg.from?.userName || "User";
  meta.textContent = mine ? time : `${senderName} · ${time}`;

  const text = document.createElement("div");
  text.textContent = msg.text; // textContent => safe from XSS

  div.append(meta, text);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

async function openChat(type, id, name) {
  const normalizedId = String(id);
  state.active = { type, id: normalizedId, name };
  state.unread[keyOf(type, normalizedId)] = 0;
  $("chatTitle").textContent = type === "group" ? `# ${name}` : name;
  typingEl.textContent = "";
  form.hidden = false;
  renderLists();

  messagesEl.innerHTML = "";
  const res = await api(`/api/user/messages/${type}/${normalizedId}`);
  const messages = res?.data?.messages || [];
  messages.forEach(appendMessage);
  input.focus();
}

// ---------- Socket ----------
const socket = io("http://localhost:3000", { auth: { token } });

socket.on("connect", () => setStatus(true));
socket.on("disconnect", () => setStatus(false));
socket.on("connect_error", (err) => {
  if (err.message === "UNAUTHORIZED") logout();
});

function setStatus(online) {
  const el = $("connStatus");
  el.textContent = online ? "online" : "offline";
  el.className = `status ${online ? "online" : "offline"}`;
}

function handleIncoming(type, msg) {
  const senderId = String(msg.from?._id || msg.from || "");
  const toId = String(msg.to?._id || msg.to || "");
  const activeId = String(state.active?.id || "");

  const chatId = type === "group" ? toId : senderId === myId ? toId : senderId;

  if (state.active?.type === type && activeId === chatId) {
    appendMessage(msg);
    typingEl.textContent = "";
  } else {
    const k = keyOf(type, chatId);
    state.unread[k] = (state.unread[k] || 0) + 1;
    renderLists();
  }
}

socket.on("new_message", (msg) => handleIncoming("private", msg));
socket.on("group:message", (msg) => handleIncoming("group", msg));

socket.on("user_online", ({ userId }) =>
  setFriendOnline(String(userId), true),
);
socket.on("user_offline", ({ userId }) =>
  setFriendOnline(String(userId), false),
);

function setFriendOnline(userId, online) {
  const f = state.friends.find(
    (x) =>
      String(x.friend?._id || x.friend?.id || x._id || x.id || "") === userId,
  );
  if (f) {
    if (f.friend) f.friend.online = online;
    else f.online = online;
    renderLists();
  }
}

let typingTimer;
socket.on("user_typing", ({ from, groupId }) => {
const fromId = String(from?._id || from || "");
  if (!fromId || fromId === myId) return;
 const gId = String(groupId || "");
  const a = state.active;
  const relevant = gId
    ? a?.type === "group" && String(a.id) === gId
    : a?.type === "private" && String(a.id) === fromId;
  if (!relevant) return;
  typingEl.textContent = `${from?.userName || "Someone"} is typing...`;
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => (typingEl.textContent = ""), 1500);
});

// ---------- Send ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || !state.active) return;

  const { type, id } = state.active;
  const event = type === "group" ? "group:send" : "send_message";
  const payload = type === "group" ? { groupId: id, text } : { receiverId: id, text };

  socket.emit(event, payload, (res) => {
    if (res && !res.ok) {
      alert(res.error || "Failed to send message");
      return;
    }
    if (type === "private" && res?.data) {
      handleIncoming("private", res.data);
    }
  });
  input.value = "";
});

let lastTyping = 0;
input.addEventListener("input", () => {
  if (!state.active || Date.now() - lastTyping < 800) return;
  lastTyping = Date.now();
  const { type, id } = state.active;
  socket.emit("typing", type === "group" ? { groupId: id } : { receiverId: id });
});

// ---------- Init ----------
(async function init() {
  const [res1, res2] = await Promise.all([
    api("/api/user/friends"),
    api("/api/user/groups"),
  ]);
  state.friends = Array.isArray(res1?.data)
    ? res1.data
    : res1?.data?.friends || [];
  state.groups = Array.isArray(res2?.data)
    ? res2.data
    : res2?.data?.groups || [];
  renderLists();
})();
