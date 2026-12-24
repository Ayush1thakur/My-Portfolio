import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

const year = new Date().getFullYear();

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
  return (
    <section id={id} className="section">
      <h2>{title}</h2>
      <div className="section-body">{children}</div>
    </section>
  );
}

function Work({ name, technologies, description, bullets, href }) {
  return (
    <article className="work">
      <div className="row">
        <h4>{name}</h4>
        {href && <ExternalLink href={href}>Source</ExternalLink>}
      </div>
      {description && <p>{description}</p>}
      {bullets?.length > 0 && (
        <ul>
          {bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
      <p className="meta">{techList(technologies)}</p>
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

export default function Portfolio({ data, themeButton }) {
  const person = data.personalInfo ?? {};
  const { metrics = [], experiences = [], projects = [], skills = [], education = [], certifications = [] } = data;
  const hasResume = person.resumeUrl && person.resumeUrl !== '#';

  return (
    <div className="page">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a className="site-name" href="#main">{person.fullName}</a>
        <nav aria-label="Main">
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
        {themeButton}
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero">
          <img src="./profile.jpg" alt="" width="104" height="104" />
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
                View résumé
              </a>
            ) : (
              <button type="button" className="button secondary" onClick={() => window.print()}>
                Print résumé
              </button>
            )}
          </div>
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
        <a href="#admin">Admin</a>
      </footer>
    </div>
  );
}
