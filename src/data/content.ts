import { getCollection, type CollectionEntry } from 'astro:content';

export type Testimonial = CollectionEntry<'testimonials'>;
export type CaseStudy = CollectionEntry<'caseStudies'>;

const time = (d: Date | null | undefined) => (d ? d.getTime() : 0);

/** Published testimonials, newest first. */
export async function getTestimonials(): Promise<Testimonial[]> {
  const all = await getCollection('testimonials', ({ data }) => data.published);
  return all.sort((a, b) => time(b.data.date) - time(a.data.date));
}

/** Published case studies, newest first. */
export async function getCaseStudies(): Promise<CaseStudy[]> {
  const all = await getCollection('caseStudies', ({ data }) => data.published);
  return all.sort((a, b) => time(b.data.publishedDate) - time(a.data.publishedDate));
}

export const caseStudyUrl = (entry: CaseStudy) => `/case-studies/${entry.id}`;

export const formatDate = (d: Date | null | undefined) =>
  d
    ? d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : '';
