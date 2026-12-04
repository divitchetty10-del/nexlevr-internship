"use client";
import { useEffect, useState } from "react";
import {
  Layers,
  LayoutDashboard,
  ClipboardCheck,
  Users,
  LogOut,
  Plus,
  Check,
  Clock,
  ExternalLink,
  X,
  RefreshCw,
  ShieldCheck,
  Activity,
} from "lucide-react";
let authClient;
function getAuthClient() {
  // Download the authentication client when an auth action is requested,
  // instead of putting it on the initial login-page rendering path.
  return (authClient ??= import("better-auth/react").then(({ createAuthClient }) => createAuthClient()));
}
const labels = {
  pending: "In review",
  approved: "Approved",
  changes_requested: "Changes requested",
};
const stamp = (value) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
async function api(path, data) {
  const r = await fetch(
    path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  const j = await r.json();
  if (!r.ok) throw Error(j.error || "Unable to complete request.");
  return j;
}
function Badge({ status }) {
  return <span className={`badge ${status}`}>{labels[status] || status}</span>;
}
function Progress({ value }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label="Quest progress"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
export default function Hub({ hasSessionCookie = false }) {
  const [data, setData] = useState(null),
    [loading, setLoading] = useState(hasSessionCookie),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("overview"),
    [modal, setModal] = useState(null),
    [notice, setNotice] = useState(""),
    [filter, setFilter] = useState("all"),
    [search, setSearch] = useState(""),
    [created, setCreated] = useState(null);
  async function load() {
    const r = await fetch("/api/dashboard", { cache: "no-store" });
    if (r.status === 401) {
      setData(null);
      return;
    }
    const j = await r.json();
    if (!r.ok) throw Error(j.error);
    setData(j);
  }
  useEffect(() => {
    if (!hasSessionCookie) return;
    load()
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [hasSessionCookie]);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement,
      dialog = document.querySelector('[role="dialog"]');
    const background = document.querySelector(".main-area"),
      sidebar = document.querySelector(".sidebar");
    background.inert = true;
    sidebar.inert = true;
    const focusable = () =>
      Array.from(
        dialog.querySelectorAll(
          "button:not(:disabled),input,textarea,select,a[href]",
        ),
      );
    focusable()[0]?.focus();
    function trap(e) {
      if (e.key !== "Tab") return;
      const nodes = focusable(),
        first = nodes[0],
        last = nodes.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
    dialog.addEventListener("keydown", trap);
    return () => {
      background.inert = false;
      sidebar.inert = false;
      dialog.removeEventListener("keydown", trap);
      previous?.focus();
    };
  }, [!!modal]);
  useEffect(() => {
    if (data) document.getElementById("main-content")?.focus();
  }, [tab, data?.user.id]);
  async function run(fn) {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function login(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await run(async () => {
      const auth = await getAuthClient();
      const r = await auth.signIn.email({
        email: f.get("email"),
        password: f.get("password"),
      });
      if (r.error) throw Error(r.error.message || "Sign-in failed.");
      await load();
    });
  }
  async function logout() {
    await run(async () => {
      const auth = await getAuthClient();
      const r = await auth.signOut();
      if (r.error) throw Error("Sign-out failed. Try again.");
      setData(null);
      setModal(null);
      setCreated(null);
      setTab("overview");
    });
  }
  const admin = data?.user.role === "admin";
  const pending = data?.submissions.filter((s) => s.status === "pending") || [];
  const mine = data?.interns.find((i) => i.id === data.user.id);
  function open(value) {
    setModal(value);
    setError("");
    setCreated(null);
  }
  if (loading)
    return (
      <main className="loading" aria-busy="true">
        <Layers />
        <p role="status">Opening your workspace…</p>
      </main>
    );
  if (!data)
    return (
      <main className="login-shell">
        <a className="skip-link" href="#sign-in">Skip to sign in</a>
        <section className="login-story">
          <a className="brand" href="/">
            <Layers />
            NEXLEVR<span> / INTERN HUB</span>
          </a>
          <div>
            <p className="eyebrow">BUILD. SUBMIT. LEVEL UP.</p>
            <h1>
              Good work
              <br />
              deserves
              <br />
              <em>great feedback.</em>
            </h1>
            <p className="lede">
              One place for your quests, reviews, and everything you’re working
              toward.
            </p>
            <div className="login-features">
              <span>
                <ClipboardCheck /> Submit your work
              </span>
              <span>
                <Activity /> Track your progress
              </span>
              <span>
                <ShieldCheck /> Get a human review
              </span>
            </div>
          </div>
          <p className="muted">
            An internship project by Divit Chetty · Demo workspace
          </p>
        </section>
        <section className="login-panel">
          <div className="panel">
            <span className="icon-box">
              <Layers />
            </span>
            <p className="eyebrow">YOUR NEXT MOVE STARTS HERE</p>
            <h2 id="sign-in" tabIndex={-1}>Welcome back.</h2>
            <p className="muted">
              Sign in with the account your administrator gave you.
            </p>
            <form onSubmit={login}>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  maxLength={254}
                />
              </label>
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  minLength={12}
                  maxLength={128}
                />
              </label>
              {error && (
                <p role="alert" className="error">
                  {error}
                </p>
              )}
              <button className="primary wide" disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
            <p className="small muted">
              Need access or help signing in? Contact your workspace
              administrator. Registration is by invitation.
            </p>
          </div>
        </section>
      </main>
    );
  const filtered = data.submissions.filter(
    (s) =>
      (filter === "all" || s.status === filter) &&
      `${s.intern_name} ${s.quest_title}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <a className="brand" href="/">
          <Layers />
          NEXLEVR<span className="brand-dot">.</span>
        </a>
        <div className="workspace-label">
          INTERN HUB <span>{admin ? "ADMIN" : "INTERN"}</span>
        </div>
        <nav aria-label="Workspace">
          <button
            className={tab === "overview" ? "active" : ""}
            aria-current={tab === "overview" ? "page" : undefined}
            onClick={() => setTab("overview")}
          >
            <LayoutDashboard />
            Overview
          </button>
          <button
            className={tab === "work" ? "active" : ""}
            aria-current={tab === "work" ? "page" : undefined}
            onClick={() => setTab("work")}
          >
            <ClipboardCheck />
            {admin ? "Review queue" : "My quests"}
            {admin && <span className="nav-count">{pending.length}</span>}
          </button>
          {admin && (
            <button
              className={tab === "interns" ? "active" : ""}
            aria-current={tab === "interns" ? "page" : undefined}
              onClick={() => setTab("interns")}
            >
              <Users />
              Interns
            </button>
          )}
          <button
            className={tab === "activity" ? "active" : ""}
            aria-current={tab === "activity" ? "page" : undefined}
            onClick={() => setTab("activity")}
          >
            <Activity />
            Activity
          </button>
        </nav>
        <div className="sidebar-bottom">
          <p>
            Small steps.
            <br />
            <strong>Real progress.</strong>
          </p>
          <span className="small muted">Level 3 · Quest 1 project</span>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <span>
            Workspace{" "}
            <span className="muted">
              / {admin ? "Team dashboard" : "My dashboard"}
            </span>
          </span>
          <div className="identity">
            <span className="avatar">{data.user.name.slice(0, 1)}</span>
            <span>
              {data.user.name}
              <small>{admin ? "Administrator" : data.user.domain}</small>
            </span>
            <button
              className="icon-button"
              aria-label="Sign out"
              title="Sign out"
              onClick={logout}
              disabled={busy}
            >
              <LogOut />
            </button>
          </div>
        </header>
        <main className="dashboard" id="main-content" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                {admin
                  ? "KEEP THE MOMENTUM GOING"
                  : "YOUR WORK, MOVING FORWARD"}
              </p>
              <h1>
                {tab === "interns"
                  ? "Your people."
                  : tab === "activity"
                    ? "Every step counts."
                    : tab === "work"
                      ? admin
                        ? "Ready for a review."
                        : "Make your next move."
                      : admin
                        ? "The bigger picture."
                        : `Let’s build, ${data.user.name.split(" ")[0]}.`}
              </h1>
              <p className="muted">
                {admin
                  ? "A clear view of submissions, feedback, and intern progress."
                  : "Submit your projects, act on feedback, and earn your next milestone."}
              </p>
            </div>
            <div className="actions">
              <button
                className="secondary"
                onClick={() => run(load)}
                disabled={busy}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
              {admin && (
                <button
                  className="primary"
                  onClick={() => open({ type: "intern" })}
                >
                  <Plus size={17} />
                  Add intern
                </button>
              )}
            </div>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="success">
              {notice}
            </p>
          )}
          {(tab === "overview" || tab === "work") && (
            <>
              <section className="stats" aria-label="Workspace statistics">
                <article>
                  <span>{admin ? "Active interns" : "Quests completed"}</span>
                  <strong>
                    {admin ? data.interns.length : mine?.progress.completed}
                    <small>{!admin && ` / ${data.quests.length}`}</small>
                  </strong>
                  <Users />
                </article>
                <article>
                  <span>Awaiting review</span>
                  <strong>{pending.length}</strong>
                  <Clock />
                </article>
                <article>
                  <span>{admin ? "Approved submissions" : "XP earned"}</span>
                  <strong>
                    {admin
                      ? data.submissions.filter((s) => s.status === "approved")
                          .length
                      : mine?.progress.xp}
                  </strong>
                  <Check />
                </article>
                <article>
                  <span>Changes requested</span>
                  <strong>
                    {
                      data.submissions.filter(
                        (s) => s.status === "changes_requested",
                      ).length
                    }
                  </strong>
                  <ClipboardCheck />
                </article>
              </section>
              {!admin && (
                <section className="progress-banner">
                  <div>
                    <p className="eyebrow">YOUR JOURNEY</p>
                    <h2>
                      {mine?.progress.percent}% of published quests complete
                    </h2>
                    <p>XP is earned when a reviewer approves your work.</p>
                  </div>
                  <div>
                    <strong>
                      {mine?.progress.xp} <span>XP earned</span>
                    </strong>
                    <Progress value={mine?.progress.percent || 0} />
                    <small>
                      7 published quests · Final quest added when revealed
                    </small>
                  </div>
                </section>
              )}
              {admin ? (
                <section className="panel">
                  <div className="section-heading">
                    <div>
                      <h2>Submissions</h2>
                      <p className="muted">
                        Review the work. Leave useful feedback.
                      </p>
                    </div>
                    <span className="count" role="status" aria-live="polite">{filtered.length} results</span>
                  </div>
                  <div className="filters">
                    <label className="search-label">
                      Search submissions
                      <input
                        placeholder="Intern or quest name…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </label>
                    <label>
                      Status
                      <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      >
                        <option value="all">All statuses</option>
                        <option value="pending">In review</option>
                        <option value="changes_requested">
                          Changes requested
                        </option>
                        <option value="approved">Approved</option>
                      </select>
                    </label>
                  </div>
                  <div className="table-scroll" role="region" aria-label="Submissions table" tabIndex={0}>
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">Intern / quest</th>
                          <th scope="col">Level</th>
                          <th scope="col">Submitted</th>
                          <th scope="col">Status</th>
                          <th scope="col">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((s) => (
                          <tr key={s.id}>
                            <td>
                              <strong>{s.intern_name}</strong>
                              <span>{s.quest_title}</span>
                            </td>
                            <td>L{s.level}</td>
                            <td>
                              {stamp(s.updated_at)}
                              <small>Version {s.version}</small>
                            </td>
                            <td>
                              <Badge status={s.status} />
                            </td>
                            <td>
                              <button
                                className="secondary"
                                aria-label={`${s.status === "pending" ? "Review" : "View"} ${s.quest_title} by ${s.intern_name}`}
                                onClick={() =>
                                  open({ type: "review", submission: s })
                                }
                              >
                                {s.status === "pending" ? "Review" : "View"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!filtered.length && (
                    <div className="empty">
                      <ClipboardCheck />
                      <h3>No submissions here yet</h3>
                      <p>
                        {search || filter !== "all"
                          ? "Try another search or status."
                          : "When an intern submits a quest, it will appear here for review."}
                      </p>
                    </div>
                  )}
                </section>
              ) : (
                <section>
                  <div className="section-heading">
                    <h2>Your quests</h2>
                    <span className="muted">
                      Pick a quest and share your work
                    </span>
                  </div>
                  <div className="quest-grid">
                    {data.quests.map((q) => {
                      const s = data.submissions.find(
                        (s) => s.quest_id === q.id,
                      );
                      return (
                        <article className="quest-card" key={q.id}>
                          <div className="quest-top">
                            <span className="eyebrow">LEVEL {q.level}</span>
                            <span className="xp">+{q.xp} XP</span>
                          </div>
                          <h3>{q.title}</h3>
                          <p>{q.description}</p>
                          {s && <Badge status={s.status} />}
                          <button
                            className={s ? "secondary wide" : "primary wide"}
                            aria-label={`${!s ? "Submit work for" : s.status === "changes_requested" ? "View feedback and resubmit" : "View submission for"} ${q.title}`}
                            onClick={() =>
                              open({ type: "submit", quest: q, submission: s })
                            }
                          >
                            {!s
                              ? "Submit work"
                              : s.status === "changes_requested"
                                ? "View feedback & resubmit"
                                : "View submission"}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
          {(tab === "interns" || (admin && tab === "overview")) && (
            <section className="panel people">
              <div className="section-heading">
                <div>
                  <h2>Intern progress</h2>
                  <p className="muted">Approval turns effort into progress.</p>
                </div>
                <span className="count">{data.interns.length} interns</span>
              </div>
              <div className="people-grid">
                {data.interns.map((i) => (
                  <article key={i.id}>
                    <div className="person">
                      <span className="avatar">{i.name[0]}</span>
                      <div>
                        <h3>{i.name}</h3>
                        <p>{i.domain}</p>
                        <small>{i.email}</small>
                      </div>
                    </div>
                    <div className="progress-meta">
                      <span>
                        {i.progress.completed} / {i.progress.total} quests
                      </span>
                      <strong>{i.progress.xp} XP</strong>
                    </div>
                    <Progress value={i.progress.percent} />
                  </article>
                ))}
              </div>
            </section>
          )}
          {tab === "activity" && (
            <section className="panel">
              <h2>Activity trail</h2>
              <p className="muted">
                Submissions and review decisions, kept in order.
              </p>
              {!data.events.length && (
                <div className="empty">
                  <Activity />
                  <p>Your first submission will start the story.</p>
                </div>
              )}
              <ol className="activity-list">
                {data.events.map((e) => (
                  <li key={e.id}>
                    <span className="activity-icon">
                      {e.kind === "approved" ? <Check /> : <ClipboardCheck />}
                    </span>
                    <div>
                      <h3>{e.detail.quest}</h3>
                      <p>
                        <strong>{e.actor_name}</strong> ·{" "}
                        {labels[e.kind] || e.kind} · Version {e.detail.version}
                      </p>
                      {e.detail.feedback && (
                        <blockquote>{e.detail.feedback}</blockquote>
                      )}
                      {e.detail.notes && <p>{e.detail.notes}</p>}
                      <small>{stamp(e.created_at)}</small>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <footer>
            Built for learning. Demo workspace, not Nexlevr’s official internal
            system.
          </footer>
        </main>
      </div>
      {modal && (
        <div
          className="modal-backdrop"
          onKeyDown={(e) => {
            if (e.key === "Escape" && !busy) setModal(null);
          }}
        >
          <section
            className="modal panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
          >
            <button
              className="close icon-button"
              aria-label="Close dialog"
              disabled={busy}
              onClick={() => {
                setModal(null);
                setCreated(null);
              }}
            >
              <X />
            </button>
            <p className="eyebrow">
              {modal.type === "intern"
                ? "GROW YOUR TEAM"
                : modal.type === "review"
                  ? "HUMAN REVIEW"
                  : "SHARE YOUR PROGRESS"}
            </p>
            <h2 id="dialog-title">
              {modal.type === "intern"
                ? "Add an intern"
                : modal.quest?.title || modal.submission.quest_title}
            </h2>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            {modal.type === "intern" ? (
              created ? (
                <div>
                  <p className="success">
                    Account created. Copy these details now and share them
                    privately.
                  </p>
                  <label>
                    Email
                    <input readOnly value={created.email} />
                  </label>
                  <label>
                    Initial password
                    <input readOnly value={created.password} />
                  </label>
                  <p className="muted">
                    The password will not be displayed again. No email has been
                    sent.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = Object.fromEntries(new FormData(e.currentTarget));
                    run(async () => {
                      setCreated(await api("/api/interns", f));
                      await load();
                    });
                  }}
                >
                  <label>
                    Name
                    <input name="name" required minLength={2} maxLength={80} />
                  </label>
                  <label>
                    Email
                    <input name="email" type="email" required maxLength={254} />
                  </label>
                  <label>
                    Domain
                    <select name="domain">
                      <option>Web development</option>
                      <option>Design</option>
                      <option>AI & automation</option>
                      <option>Marketing</option>
                    </select>
                  </label>
                  <p className="small muted">
                    Creates an intern account with a generated password.
                    Administrator access cannot be selected here.
                  </p>
                  <button className="primary wide" disabled={busy}>
                    {busy ? "Creating…" : "Create intern account"}
                  </button>
                </form>
              )
            ) : modal.type === "submit" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = Object.fromEntries(new FormData(e.currentTarget));
                  run(async () => {
                    await api("/api/submissions", {
                      ...f,
                      questId: modal.quest.id,
                    });
                    await load();
                    setModal(null);
                    setNotice("Work submitted. Your reviewer can now see it.");
                  });
                }}
              >
                {modal.submission?.feedback && (
                  <div className="feedback">
                    <strong>Reviewer feedback</strong>
                    <p>{modal.submission.feedback}</p>
                  </div>
                )}
                <label>
                  Live page or document link
                  <input
                    name="workUrl"
                    type="url"
                    required
                    defaultValue={modal.submission?.work_url || ""}
                    maxLength={1000}
                    readOnly={
                      modal.submission &&
                      modal.submission.status !== "changes_requested"
                    }
                  />
                </label>
                <label>
                  GitHub repository link (optional)
                  <input
                    name="repoUrl"
                    type="url"
                    defaultValue={modal.submission?.repo_url || ""}
                    maxLength={1000}
                    readOnly={
                      modal.submission &&
                      modal.submission.status !== "changes_requested"
                    }
                  />
                </label>
                <label>
                  What did you build or change?
                  <textarea
                    name="notes"
                    required
                    minLength={10}
                    maxLength={3000}
                    rows={4}
                    defaultValue={modal.submission?.notes || ""}
                    readOnly={
                      modal.submission &&
                      modal.submission.status !== "changes_requested"
                    }
                  />
                </label>
                {!modal.submission ||
                modal.submission.status === "changes_requested" ? (
                  <button className="primary wide" disabled={busy}>
                    {busy
                      ? "Submitting…"
                      : modal.submission
                        ? "Resubmit for review"
                        : "Submit for review"}
                  </button>
                ) : (
                  <Badge status={modal.submission.status} />
                )}
              </form>
            ) : (
              <div>
                <p className="muted">
                  {modal.submission.intern_name} · Version{" "}
                  {modal.submission.version}
                </p>
                <div className="work-links">
                  <a
                    href={modal.submission.work_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open submitted work <ExternalLink size={16} />
                  </a>
                  {modal.submission.repo_url && (
                    <a
                      href={modal.submission.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open repository <ExternalLink size={16} />
                    </a>
                  )}
                </div>
                <div className="feedback">
                  <strong>Intern’s notes</strong>
                  <p>{modal.submission.notes}</p>
                </div>
                {modal.submission.status === "pending" ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = Object.fromEntries(
                        new FormData(e.currentTarget),
                      );
                      run(async () => {
                        await api(`/api/reviews/${modal.submission.id}`, {
                          ...f,
                          version: modal.submission.version,
                        });
                        await load();
                        setModal(null);
                        setNotice(
                          "Review saved. Intern progress is up to date.",
                        );
                      });
                    }}
                  >
                    <label>
                      Decision
                      <select name="decision">
                        <option value="approved">Approve work</option>
                        <option value="changes_requested">
                          Request changes
                        </option>
                      </select>
                    </label>
                    <label>
                      Feedback
                      <textarea
                        name="feedback"
                        required
                        minLength={5}
                        maxLength={3000}
                        rows={4}
                        placeholder="What worked well? What should change?"
                      />
                    </label>
                    <button className="primary wide" disabled={busy}>
                      {busy ? "Saving…" : "Save review"}
                    </button>
                  </form>
                ) : (
                  <div className="feedback">
                    <Badge status={modal.submission.status} />
                    <p>{modal.submission.feedback}</p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
