import { auth, db } from "./firebase-config.js";
import {
  onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, collection, query, where,
  onSnapshot, getDocs, serverTimestamp, writeBatch, Timestamp, arrayUnion
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export {
  auth, db, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, collection, query, where, onSnapshot, getDocs, serverTimestamp,
  writeBatch, Timestamp, arrayUnion
};

export const COMPLAINT_CATS = ["Hostel", "Infrastructure", "Academic", "Library", "Canteen", "IT / Wi-Fi", "Transport", "Other"];
export const ITEM_CATS = ["Electronics", "ID / Cards", "Books", "Bags", "Clothing", "Keys", "Other"];
export const STATUSES = ["Pending", "Assigned", "In Progress", "Resolved", "Rejected"];
export const PRIORITIES = ["Low", "Medium", "High"];
export const MODES = ["Online", "In-Person", "Hybrid"];

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export const tms = d => (d && d.createdAt && d.createdAt.toMillis) ? d.createdAt.toMillis() : Date.now();
const dfmt = ms => new Date(ms).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const fmt = d => dfmt(d && d.createdAt && d.createdAt.toMillis ? d.createdAt.toMillis() : Date.now());
export const fmtMs = dfmt;
export const badge = (text, cls) => `<span class="badge b-${esc(cls || text).replace(/[\s-]/g, "")}">${esc(text)}</span>`;
export const options = (arr, withAll) =>
  (withAll ? `<option value="">${withAll}</option>` : "") + arr.map(a => `<option>${esc(a)}</option>`).join("");
export const ticketCode = () => "CMS-" + String(Date.now()).slice(-6);

const ICONS = {
  dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  ticket: '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z"/><path d="M13 5v14" stroke-dasharray="2 3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5A6.5 6.5 0 0 1 21.5 20"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
  logout: '<path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4"/><path d="M16 8l4 4-4 4M20 12H9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  pct: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  down: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3"/>',
  hand: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v5m0-1V4.5a1.5 1.5 0 0 1 3 0V10m0-.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7-6 7-2.5 0-4-1.5-5.5-4l-2-3.5a1.5 1.5 0 0 1 2.5-1.5L7 14"/>'
};
export const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;

export function kpi(label, value, ic, tone = "") {
  return `<div class="kpi ${tone}"><div class="bub">${icon(ic)}</div><div><div class="n">${value}</div><div class="l">${esc(label)}</div></div></div>`;
}

export function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

// Resize + compress an image to a small JPEG data-URL so it fits inside a Firestore document.
export function compressImage(file, maxW = 480, quality = 0.6) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Status progress bar for a complaint.
export function stepper(status) {
  if (status === "Rejected") return `<div class="steps"><div class="step cur" style="color:var(--bad)">Rejected</div></div>`;
  const s = ["Pending", "Assigned", "In Progress", "Resolved"];
  const i = Math.max(0, s.indexOf(status));
  return `<div class="steps">${s.map((x, k) => `<div class="step ${k < i ? "done" : k === i ? "cur" : ""}">${x}</div>`).join("")}</div>`;
}

// Timeline of notes on a complaint (supports old single-reply records too).
export function timeline(c, limit = 0) {
  let notes = (c.notes || []).slice();
  if (!notes.length && c.reply) notes = [{ text: c.reply, by: "Admin", role: "admin", status: c.status, at: 0 }];
  notes.sort((a, b) => b.at - a.at);
  if (limit) notes = notes.slice(0, limit);
  if (!notes.length) return "";
  return `<div class="tl">${notes.map(n => `<div class="ev">${esc(n.text)}<div class="who">${esc(n.by)}${n.role ? " (" + esc(n.role) + ")" : ""}${n.status ? ", marked " + esc(n.status) : ""}${n.at ? ", " + dfmt(n.at) : ""}</div></div>`).join("")}</div>`;
}

export function downloadCSV(rows, filename) {
  const q = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const csv = rows.map(r => r.map(q).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function renderNav(profile, active) {
  const role = profile.role;
  const links = [["dashboard", "Dashboard", "dashboard.html", "dash"]];
  if (role === "admin") links.push(["admin", "Admin panel", "admin.html", "shield"]);
  if (role === "faculty") links.push(["faculty", "Assigned queue", "faculty.html", "inbox"]);
  if (role !== "admin") links.push(["complaints", "My complaints", "complaints.html", "ticket"]);
  links.push(["lostfound", "Lost & Found", "lostfound.html", "search"], ["mentorship", "Mentorship", "mentorship.html", "users"]);
  if (role === "admin") links.push(["seed", "Demo data", "seed.html", "flask"]);
  const label = role === "admin" ? "Administrator" : role === "faculty" ? "Faculty" : "Student";
  document.getElementById("nav").innerHTML = `
    <div class="logo"><i>${icon("hand")}</i>Campus Services</div>
    ${links.map(l => `<a class="nl ${l[0] === active ? "active" : ""}" href="${l[2]}">${icon(l[3])}<span>${l[1]}</span></a>`).join("")}
    <div class="grow"></div>
    <div class="usr">
      <div class="av">${esc((profile.name || "?").trim().charAt(0).toUpperCase())}</div>
      <div><div class="nm">${esc(profile.name)}</div><div class="rl">${label}</div></div>
      <button class="out" id="logoutBtn" title="Log out" aria-label="Log out">${icon("logout")}</button>
    </div>`;
  document.getElementById("logoutBtn").onclick = async () => { await signOut(auth); location.href = "index.html"; };
}

// Auth guard: resolves { user, profile } or redirects. Old "mentor" accounts are treated as faculty.
export function requireAuth(allowedRoles = null, active = "") {
  return new Promise(resolve => {
    onAuthStateChanged(auth, async user => {
      if (!user) { location.href = "index.html"; return; }
      const snap = await getDoc(doc(db, "users", user.uid));
      if (!snap.exists()) { await signOut(auth); location.href = "index.html"; return; }
      const profile = snap.data();
      if (profile.role === "mentor") profile.role = "faculty";
      if (allowedRoles && !allowedRoles.includes(profile.role)) { location.href = "dashboard.html"; return; }
      renderNav(profile, active);
      resolve({ user, profile });
    });
  });
}
