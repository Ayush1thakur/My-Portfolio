import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const year = new Date().getFullYear();

const SECTIONS = [
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['contact', 'Contact'],
];

// Served from a domain root the admin page is /admin. From disk or a subfolder it is #admin.
const adminHref = () =>
  window.location.protocol !== 'file:' && /^\/(index\.html)?$/.test(window.location.pathname)
    ? '/admin'
    : '#admin';

function openAdmin(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  window.history.pushState({}, '', adminHref());
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
}

const techList = (technologies) =>
  (technologies || '').split(',').map((t) => t.trim()).filter(Boolean).join(', ');

function ExternalLink({ href, children }) {
  return (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}

function Section({ id, title, children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  // Reveal once, the first time the section scrolls into view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id={id} ref={ref} className={visible ? 'section visible' : 'section'}>
      <h2>{title}</h2>
      <div className="section-body">{children}</div>
    </section>
  );
}

function Work({ name, technologies, description, bullets, href }) {
  return (
    <article className="work">
      <div>
        <div className="row">
          <h4>{name}</h4>
          {href && <ExternalLink href={href}>Source</ExternalLink>}
        </div>
        {description && <p>{description}</p>}
        <p className="meta">{techList(technologies)}</p>
      </div>
      {bullets?.length > 0 && (
        <ul>
          {bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

function ContactRow({ label, value, href }) {
  const [status, setStatus] = useState('');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('Copied');
    } catch {
      setStatus('Copy failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 1600);
  };

  return (
    <div className="contact-row">
      <dt>{label}</dt>
      <dd>
        <a className="link" href={href}>{value}</a>
        <button type="button" className="text-button" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>
          <span aria-live="polite">{status || 'Copy'}</span>
        </button>
      </dd>
    </div>
  );
}

function Header({ name, themeButton }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('');

  // Mark the section crossing the upper part of the screen as current.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) =>
          setCurrent((previous) => {
            if (isIntersecting) return target.id;
            return previous === target.id ? '' : previous;
          }),
        ),
      { rootMargin: '-30% 0px -69% 0px' },
    );
    SECTIONS.forEach(([id]) => observer.observe(document.getElementById(id)));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="site-header" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <a className="site-name" href="#main">{name}</a>
      <nav id="site-nav" aria-label="Main" className={open ? 'open' : undefined}>
        {SECTIONS.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={current === id ? 'true' : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <a className="button secondary small" href={adminHref()} onClick={openAdmin}>Admin</a>
      {themeButton}
      <button
        type="button"
        className="icon-button menu-button"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  );
}

export default function Portfolio({ data, themeButton }) {
  const person = data.personalInfo ?? {};
  const { metrics = [], experiences = [], projects = [], skills = [], education = [], certifications = [] } = data;
  const hasResume = person.resumeUrl && person.resumeUrl !== '#';

  return (
    <div className="page">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header name={person.fullName} themeButton={themeButton} />

      <main id="main" tabIndex={-1}>
        <div className="intro">
          <section className="hero">
            <div className="hero-text">
              <h1>{person.fullName}</h1>
              <p className="hero-role">
                {[person.title, person.currentCompany].filter(Boolean).join(' at ')}
                {person.location && <span>{person.location}</span>}
              </p>
              <p className="hero-summary">{person.summary}</p>
              <div className="actions">
                {person.email && <a className="button" href={`mailto:${person.email}`}>Email me</a>}
                {hasResume ? (
                  <a className="button secondary" href={person.resumeUrl} target="_blank" rel="noopener noreferrer">
                    View resume
                  </a>
                ) : (
                  <button type="button" className="button secondary" onClick={() => window.print()}>
                    Print resume
                  </button>
                )}
              </div>
            </div>
            <img src="./profile.jpg" alt="" width="400" height="400" />
          </section>

          {metrics.length > 0 && (
            <section className="metrics" aria-label="Highlights">
              {metrics.map((metric) => (
                <div key={metric.metricValue}>
                  <strong>{metric.metricValue}</strong>
                  <p>{metric.description}</p>
                </div>
              ))}
            </section>
          )}
        </div>

        <Section id="experience" title="Experience">
          {experiences.map((job) => (
            <div key={job.id ?? job.company} className="job">
              <div className="row">
                <h3>{job.company}</h3>
                <span className="meta">{job.period}</span>
              </div>
              <p className="meta">{[job.role, job.location].filter(Boolean).join(', ')}</p>
              {job.subProjects?.map((work) => <Work key={work.id ?? work.name} {...work} />)}
            </div>
          ))}
        </Section>

        <Section id="projects" title="Projects">
          {projects.map(({ id, title, liveUrl, githubUrl, technologies, description, bullets }) => (
            <Work
              key={id ?? title}
              name={title}
              href={githubUrl || liveUrl}
              {...{ technologies, description, bullets }}
            />
          ))}
        </Section>

        <Section id="skills" title="Skills">
          <dl className="skills">
            {skills.map((group) => (
              <div key={group.categoryName}>
                <dt>{group.categoryName}</dt>
                <dd>{group.skills.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="education" title="Education">
          {education.map((school) => (
            <div key={school.id ?? school.institution} className="school">
              <div className="row">
                <h3>{school.institution}</h3>
                <span className="meta">{school.period}</span>
              </div>
              <p className="meta">{[school.degree, school.grade].filter(Boolean).join(', ')}</p>
            </div>
          ))}
          {certifications.length > 0 && (
            <div className="certifications">
              <h3>Certifications</h3>
              <ul>
                {certifications.map((name) => <li key={name}>{name}</li>)}
              </ul>
              <ExternalLink href="https://www.linkedin.com/in/ayush-thakur1/details/certifications/">
                Verify on LinkedIn
              </ExternalLink>
            </div>
          )}
        </Section>

        <Section id="contact" title="Contact">
          <dl className="contact">
            {person.email && <ContactRow label="Email" value={person.email} href={`mailto:${person.email}`} />}
            {person.phone && (
              <ContactRow label="Phone" value={person.phone} href={`tel:${person.phone.replace(/[^0-9+]/g, '')}`} />
            )}
          </dl>
          <div className="profiles">
            {person.linkedInUrl && <ExternalLink href={person.linkedInUrl}>LinkedIn</ExternalLink>}
            {person.githubUrl && <ExternalLink href={person.githubUrl}>GitHub</ExternalLink>}
          </div>
        </Section>
      </main>

      <footer className="site-footer">
        <span>© {year} {person.fullName}</span>
      </footer>
    </div>
  );
}
