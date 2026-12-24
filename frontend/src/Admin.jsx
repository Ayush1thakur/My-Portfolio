import { useEffect, useState } from 'react';
import * as api from './services/api.js';

const TOKEN_KEY = 'ayush_admin_token';
const TABS = ['Profile', 'Projects', 'Company work', 'Certifications'];

const PROFILE_FIELDS = [
  ['fullName', 'Full name'],
  ['title', 'Title'],
  ['currentCompany', 'Company'],
  ['college', 'College'],
  ['email', 'Email', 'email'],
  ['phone', 'Phone', 'tel'],
  ['location', 'Location'],
  ['resumeUrl', 'Résumé URL'],
  ['linkedInUrl', 'LinkedIn URL'],
  ['githubUrl', 'GitHub URL'],
];

const lines = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);
const formValues = (form) => Object.fromEntries(new FormData(form));

function goHome(event) {
  event.preventDefault();
  window.history.pushState({}, '', window.location.pathname.replace(/admin$/, ''));
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
}

function Field({ label, multiline, ...props }) {
  return (
    <label className={multiline ? 'field wide' : 'field'}>
      <span>{label}</span>
      {multiline ? <textarea rows="4" {...props} /> : <input type="text" maxLength={255} {...props} />}
    </label>
  );
}

function ItemList({ items, busy, onDelete }) {
  if (items.length === 0) return <p className="meta">Nothing here yet.</p>;
  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.key}>
          <div>
            {item.name}
            {item.detail && <p className="meta">{item.detail}</p>}
          </div>
          <button
            type="button"
            className="text-button danger"
            disabled={busy}
            aria-label={`Delete ${item.name}`}
            onClick={() => window.confirm(`Delete "${item.name}"?`) && onDelete(item)}
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}

function Login({ onLogin, notice }) {
  const [error, setError] = useState(notice);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const { username, password } = formValues(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      onLogin((await api.login(username.trim(), password)).token);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <form className="login" onSubmit={submit}>
      <h1>Sign in</h1>
      <Field label="Username" name="username" autoComplete="username" required autoFocus />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}

function Dashboard({ token, data, refresh, onExpired }) {
  const [tab, setTab] = useState(TABS[0]);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  // Runs a write, reloads the data, and reports the outcome. Resolves to true on success.
  const run = async (action, success) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      await refresh();
      setMessage({ text: success });
      return true;
    } catch (e) {
      if (e.status === 401) onExpired();
      else setMessage({ text: e.message, error: true });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const submit = (save, success, { reset = true } = {}) => async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if ((await run(() => save(formValues(form)), success)) && reset) form.reset();
  };

  if (!data) {
    return (
      <div className="loading">
        <p>{message ? message.text : 'Loading portfolio data. The server can take a minute to wake up.'}</p>
        <button type="button" className="button secondary" disabled={busy} onClick={() => run(async () => {}, '')}>
          Retry
        </button>
      </div>
    );
  }

  const certifications = data.certifications ?? [];
  const job = data.experiences?.[0];

  return (
    <>
      <h1>Manage portfolio</h1>
      <div className="tabs">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            onClick={() => {
              setTab(name);
              setMessage(null);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <p className={message?.error ? 'status error' : 'status'} role="status">{message?.text}</p>

      <div className="panel" key={tab}>
        {tab === 'Profile' && (
          <form
            className="form"
            onSubmit={submit((values) => api.updateProfile(token, values), 'Profile saved.', { reset: false })}
          >
            {PROFILE_FIELDS.map(([name, label, type = 'text']) => (
              <Field
                key={name}
                name={name}
                label={label}
                type={type}
                required={name === 'fullName' || name === 'title'}
                defaultValue={data.personalInfo?.[name] ?? ''}
              />
            ))}
            <Field
              multiline
              name="summary"
              label="Summary"
              maxLength={2000}
              defaultValue={data.personalInfo?.summary ?? ''}
            />
            <button className="button" disabled={busy}>Save profile</button>
          </form>
        )}

        {tab === 'Projects' && (
          <>
            <ItemList
              busy={busy}
              items={(data.projects ?? []).map((p) => ({ key: p.id, name: p.title, detail: p.technologies }))}
              onDelete={(item) => run(() => api.deleteProject(token, item.key), 'Project deleted.')}
            />
            <h2>Add a project</h2>
            <form
              className="form"
              onSubmit={submit(
                (values) => api.createProject(token, { ...values, featured: true, bullets: lines(values.bullets) }),
                'Project added.',
              )}
            >
              <Field name="title" label="Title" required />
              <Field name="category" label="Category" defaultValue="Personal Project" />
              <Field name="technologies" label="Technologies, separated by commas" required />
              <Field name="githubUrl" label="GitHub URL" type="url" />
              <Field multiline name="description" label="Description" maxLength={1000} required />
              <Field multiline name="bullets" label="Highlights, one per line" />
              <button className="button" disabled={busy}>Add project</button>
            </form>
          </>
        )}

        {tab === 'Company work' && (
          <>
            <ItemList
              busy={busy}
              items={(job?.subProjects ?? []).map((p) => ({ key: p.id, name: p.name, detail: p.technologies }))}
              onDelete={(item) => run(() => api.deleteSubProject(token, item.key), 'Company project deleted.')}
            />
            <h2>Add work at {job?.company ?? 'your company'}</h2>
            <form
              className="form"
              onSubmit={submit(
                (values) => api.createSubProject(token, { ...values, bullets: lines(values.bullets) }),
                'Company project added.',
              )}
            >
              <Field name="name" label="Name" required />
              <Field name="technologies" label="Technologies, separated by commas" required />
              <Field multiline name="bullets" label="Highlights, one per line" />
              <button className="button" disabled={busy}>Add company project</button>
            </form>
          </>
        )}

        {tab === 'Certifications' && (
          <>
            <ItemList
              busy={busy}
              items={certifications.map((name, index) => ({ key: index, name }))}
              onDelete={(item) =>
                run(
                  () => api.updateCertifications(token, certifications.filter((_, i) => i !== item.key)),
                  'Certification deleted.',
                )
              }
            />
            <h2>Add a certification</h2>
            <form
              className="form"
              onSubmit={submit(
                (values) => api.updateCertifications(token, [...certifications, values.name]),
                'Certification added.',
              )}
            >
              <Field name="name" label="Name" maxLength={500} required />
              <button className="button" disabled={busy}>Add certification</button>
            </form>
          </>
        )}
      </div>
    </>
  );
}

export default function Admin({ data, refresh, themeButton }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [notice, setNotice] = useState('');

  const signIn = (newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setNotice('');
    setToken(newToken);
  };

  const signOut = (reason = '') => {
    localStorage.removeItem(TOKEN_KEY);
    setNotice(reason);
    setToken('');
  };

  const expire = () => signOut('Your session expired. Sign in again.');

  useEffect(() => {
    if (!token) return;
    api.verifySession(token).catch((e) => {
      if (e.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setNotice('Your session expired. Sign in again.');
        setToken('');
      }
    });
  }, [token]);

  return (
    <div className="page admin">
      <header className="site-header">
        <a className="site-name" href="/" onClick={goHome}>Back to portfolio</a>
        {token && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              api.logout(token).catch(() => {});
              signOut();
            }}
          >
            Sign out
          </button>
        )}
        {themeButton}
      </header>
      <main>
        {token ? (
          <Dashboard token={token} data={data} refresh={refresh} onExpired={expire} />
        ) : (
          <Login onLogin={signIn} notice={notice} />
        )}
      </main>
    </div>
  );
}
