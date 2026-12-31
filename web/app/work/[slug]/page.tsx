import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icon';
import { ScanReport } from '@/components/scan-report';
import { projects } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.summary,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title: project.name, description: project.summary },
  };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <article>
      <header className="case-hero band">
        <div>
          <h1>{project.name}</h1>
          <p className="lead">{project.summary}</p>
          <p className="kind">{project.kind}. {project.role}.</p>
          <p className="actions">
            <a className="button" href={project.url}>Visit the live site</a>
            <Link className="text-link" href="/#work">All work</Link>
          </p>
        </div>
        <div className="product-visual">
          {project.image ? (
            <Image src={project.image} alt={`${project.name} home page`} width={1440} height={900} preload sizes="(max-width: 900px) 92vw, 640px" />
          ) : (
            <ScanReport />
          )}
        </div>
      </header>

      <section className="case-problem band">
        <h2>The problem</h2>
        <p>{project.problem}</p>
      </section>

      <section className="case-flow band">
        <h2>{project.flowNote}</h2>
        <ol style={{ '--steps': project.flow.length } as React.CSSProperties}>
          {project.flow.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <section className="case-parts band">
        <h2>What I built</h2>
        <div>
          {project.parts.map((part) => (
            <div key={part.title}>
              <h3>{part.title}</h3>
              <p>{part.text}</p>
            </div>
          ))}
        </div>
        <ul className="tags" aria-label="Built with">
          {project.stack.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <Link className="case-next band" href={`/work/${next.slug}`}>
        <span>Next project</span>
        <strong>{next.name} <Icon name="arrow" /></strong>
      </Link>
    </article>
  );
}
