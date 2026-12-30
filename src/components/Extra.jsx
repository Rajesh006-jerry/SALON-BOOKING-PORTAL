import { useState } from "react";

const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const readUser = () => read("salonbookUser");
export const saveUser = v => write("salonbookUser", v);
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };
const hash = async text => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, "0")).join("");

// Demo account kept in this browser only. Real accounts need a backend.
export function CustomerLogin({ onLogin }) {
  const [isNew, setNew] = useState(false);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const bind = k => ({ value: f[k], required: true, onChange: e => setF({ ...f, [k]: e.target.value }) });
  const submit = async e => {
    e.preventDefault();
    const email = f.email.trim().toLowerCase(), accounts = read("salonbookAccounts") || {};
    const pass = await hash(email + f.password);
    if (isNew && accounts[email]) return setError("This email already has an account. Sign in instead.");
    if (!isNew && accounts[email]?.pass !== pass) return setError("Wrong email or password. New here? Create an account.");
    if (isNew) { accounts[email] = { name: f.name.trim(), pass }; write("salonbookAccounts", accounts); }
    const me = { name: accounts[email].name, email };
    onLogin({ role: "Customer", ...me });
  };
  return (
    <form onSubmit={submit}>
      {isNew && <label>Name<input {...bind("name")} autoComplete="name" /></label>}
      <label>Email<input type="email" {...bind("email")} autoComplete="email" /></label>
      <label>Password<input type="password" minLength={6} {...bind("password")} autoComplete={isNew ? "new-password" : "current-password"} /></label>
      {error && <p role="alert">{error}</p>}
      <button className="btn btn-gold full-btn">{isNew ? "Create account" : "Sign in"}</button>
      <button type="button" className="desk-btn" onClick={() => { setNew(!isNew); setError(""); }}>{isNew ? "I already have an account" : "Create a new account"}</button>
    </form>
  );
}

