import Image from 'next/image';
import Link from 'next/link';
import { ApiStatus } from '@/components/api-status';
import { ContactForm } from '@/components/contact-form';
import { Icon } from '@/components/icon';
import { ProductStack } from '@/components/product-stack';
import { ScanReport } from '@/components/scan-report';
import { ai, jobs, otherWork, person, projects, siteUrl, skills, steps } from '@/lib/content';

const products = projects.filter((project) => project.role === 'Creator');
const clientWork = projects.filter((project) => project.role !== 'Creator');

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.name,
  jobTitle: person.title,
  url: siteUrl,
  sameAs: [person.github, person.linkedin],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero band">
        <div className="hero-text">
          <h1>I build web products, from business problem to production.</h1>
          <p className="lead">
            I’m Eleas Kanchon, a product engineer in Dhaka with 7+ years of experience. I work out what is worth
            building, then design, code, test and ship it. Two of my own products are live today.
          </p>
          <p className="actions">
            <a className="button" href="#work">See my work</a>
            <a className="text-link" href={person.cv} download>
              Download CV <Icon name="download" />
            </a>
          </p>
        </div>
        <ProductStack />
      </section>

      <section id="work" aria-labelledby="work-title">
        <div className="band work-intro">
          <h2 id="work-title">Two products I created</h2>
          <p>I took both from an idea to a live platform, and I run them.</p>
        </div>
        {products.map((project) => (
          <article key={project.slug} className={`product band product-${project.slug}`}>
            <div className="product-text">
              <h3>{project.name}</h3>
              <p className="kind">{project.kind}</p>
              <p>{project.summary}</p>
              <ul className="tags" aria-label="Built with">
                {project.stack.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="actions">
                <Link className="button" href={`/work/${project.slug}`}>Read the case study</Link>
                <a className="text-link" href={project.url}>Visit site <Icon name="external" /></a>
              </p>
            </div>
            <div className="product-visual">
              {project.image ? (
                <Image src={project.image} alt={`${project.name} home page`} width={1440} height={900} sizes="(max-width: 900px) 92vw, 640px" />
              ) : (
                <ScanReport />
              )}
            </div>
          </article>
        ))}

        <div className="band clients">
          <h2>Client platforms in Canada</h2>
          <div className="client-grid">
            {clientWork.map((project) => (
              <article key={project.slug}>
                <Link href={`/work/${project.slug}`} className="client-image" tabIndex={-1} aria-hidden="true">
                  <Image src={project.image!} alt="" width={1440} height={900} sizes="(max-width: 760px) 92vw, 600px" />
                </Link>
                <h3><Link href={`/work/${project.slug}`}>{project.name}</Link></h3>
                <p className="kind">{project.role}</p>
                <p>{project.summary}</p>
              </article>
            ))}
          </div>
          <ul className="other-work">
            {otherWork.map((item) => (
              <li key={item.name}>
                <a href={item.url}>{item.name} <Icon name="external" /></a>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="process" className="process band" aria-labelledby="process-title">
        <div className="process-head">
          <h2 id="process-title">How an idea gets to production</h2>
          <p>
            Writing code is the middle of the job. The work before it decides whether the product is needed, and the
            work after it decides whether people can rely on it.
          </p>
        </div>
        <ol>
          {steps.map((step, i) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <p className="proof">
                {step.proof}
                {i === steps.length - 1 && <ApiStatus />}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section id="experience" className="experience band" aria-labelledby="experience-title">
        <h2 id="experience-title">7+ years of shipping for clients and teams</h2>
        <ol>
          {jobs.map((job) => (
            <li key={job.company}>
              <p className="period" title={job.dates}>{job.period}</p>
              <div>
                <h3>{job.role}</h3>
                <p className="kind">{job.company}</p>
              </div>
              <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </li>
          ))}
        </ol>
        <p className="education">
          <strong>BSc in Computer Science and Engineering</strong>, Rajshahi University of Engineering and Technology
          (RUET), 2014 to 2019
        </p>
      </section>

      <section id="skills" className="skills band" aria-labelledby="skills-title">
        <h2 id="skills-title">What I work with</h2>
        <dl>
          {skills.map(({ group, items }) => (
            <div key={group}>
              <dt>{group}</dt>
              <dd>{items.map((item) => <span key={item}>{item}</span>)}</dd>
            </div>
          ))}
        </dl>
        <div className="ai">
          {ai.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="contact band" aria-labelledby="contact-title">
        <div>
          <h2 id="contact-title">Tell me about the problem</h2>
          <p>You don’t need a specification. A few lines about your business and what is in the way is enough.</p>
          <ul>
            <li><a href={`mailto:${person.email}`}>{person.email}</a></li>
            <li><a href={person.phoneHref}>{person.phone}</a></li>
            <li><a href={person.linkedin}>LinkedIn</a></li>
            <li><a href={person.github}>GitHub</a></li>
          </ul>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
