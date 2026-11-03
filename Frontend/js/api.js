/* =====================================================================
   CampusPlus - API helper (shared by every page)
   - talks to the FastAPI backend  - keeps the login token
   - protects the student/admin pages  - small toast messages
   ===================================================================== */
 
const CP = (function () {

    const remote = location.protocol === "file:" || location.port === "5500";
    const API = remote ? "http://127.0.0.1:8000/api" : "/api";
    const FILES = remote ? "http://127.0.0.1:8000" : "";


    /* Paths: .../pages/  ,  .../index.html */
    const idx = location.pathname.lastIndexOf("/pages/");
    const PAGES = idx >= 0 ? location.pathname.slice(0, idx + 7) : "/pages/";
    const ROOT = PAGES.replace(/pages\/$/, "");

    const session = {
        get token() { return localStorage.getItem("cp_token"); },
        get role() { return localStorage.getItem("cp_role"); },
        get name() { return localStorage.getItem("cp_name") || ""; },
        save(d) {
            localStorage.setItem("cp_token", d.access_token);
            localStorage.setItem("cp_role", d.role);
            localStorage.setItem("cp_name", d.name || "");
        },
        clear() {
            ["cp_token", "cp_role", "cp_name"].forEach(k => localStorage.removeItem(k));
        }
    };

    function goLogin() {
        sessionStorage.setItem("cp_notice", "Please log in to continue.");
        location.href = PAGES + "login.html";
    }

    async function request(method, path, body, opts) {
        opts = opts || {};
        const headers = {};
        if (session.token) headers["Authorization"] = "Bearer " + session.token;
        let payload;
        if (body instanceof FormData) {
            payload = body;
        } else if (body !== undefined) {
            headers["Content-Type"] = "application/json";
            payload = JSON.stringify(body);
        }
        let res;
        try {
            res = await fetch(API + path, { method, headers, body: payload });
        } catch (e) {
            throw new Error("Cannot reach the CampusPlus server. Make sure the backend is running.");
        }
        let data = {};
        try { data = await res.json(); } catch (e) { /* empty */ }
        if (!res.ok) {
            if (res.status === 401 && !opts.noRedirect) { session.clear(); goLogin(); }
            let msg = data.detail || "Something went wrong.";
            if (Array.isArray(msg)) msg = "Please check the details you entered.";
            const err = new Error(msg);
            err.status = res.status;
            throw err;
        }
        return data;
    }

    /* ---------- small helpers ---------- */
    function esc(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, c => (
            { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }

    const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
        "August", "September", "October", "November", "December"];

    function formatDate(iso) {
        if (!iso) return "";
        const p = iso.split("-");
        return p.length === 3 ? `${p[2]} ${MONTHS[+p[1] - 1]} ${p[0]}` : iso;
    }

    function toast(message, type) {
        let box = document.getElementById("cpToastBox");
        if (!box) {
            box = document.createElement("div");
            box.id = "cpToastBox";
            document.body.appendChild(box);
        }
        const t = document.createElement("div");
        t.className = "cp-toast " + (type || "info");
        t.textContent = message;
        box.appendChild(t);
        setTimeout(() => t.remove(), 4200);
    }

    const style = document.createElement("style");
    style.textContent = `
      #cpToastBox{position:fixed;top:18px;right:18px;z-index:99999;display:flex;flex-direction:column;gap:10px}
      .cp-toast{max-width:340px;padding:12px 16px;border-radius:8px;background:#123b63;color:#fff;
        font:500 13px/1.4 Roboto,Arial,sans-serif;box-shadow:0 8px 24px rgba(18,59,99,.25)}
      .cp-toast.error{background:#b42318}.cp-toast.success{background:#176b2c}`;
    document.head.appendChild(style);

    /* ---------- page protection ---------- */
    function requiredRole() {
        if (location.pathname.includes("/pages/student/")) return "student";
        if (location.pathname.includes("/pages/admin/")) return "admin";
        return null;
    }
    const need = requiredRole();
    if (need && (!session.token || session.role !== need)) {
        session.clear();
        goLogin();
    }

    document.addEventListener("DOMContentLoaded", function () {
        /* show the logged-in person's name in the top bar */
        if (need && session.name) {
            const strong = document.querySelector(".student-profile .profile-info strong");
            const avatar = document.querySelector(".student-profile .profile-avatar");
            if (strong) strong.textContent = session.name;
            if (avatar) avatar.textContent = session.name.trim().charAt(0).toUpperCase();
        }
        /* logout: forget the token (main.js asks for confirmation first) */
        document.querySelectorAll(".logout-btn").forEach(function (btn) {
            btn.addEventListener("click", function (event) {
                setTimeout(function () { if (!event.defaultPrevented) session.clear(); }, 0);
            });
        });
    });

    return {
        API, FILES, PAGES, ROOT, session, esc, formatDate, toast,
        get: (p) => request("GET", p),
        post: (p, b, o) => request("POST", p, b === undefined ? {} : b, o),
        put: (p, b) => request("PUT", p, b),
        del: (p) => request("DELETE", p),
        postForm: (p, fd) => request("POST", p, fd),
        login: (email, password, role) =>
            request("POST", "/auth/login", { email, password, role }, { noRedirect: true })
                .then(d => { session.save(d); return d; })
    };
})();
