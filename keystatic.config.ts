import { collection, config, fields } from '@keystatic/core';
import { KEYSTATIC_CLOUD_PROJECT } from './keystatic.project.mjs';

// Local dev edits files on disk; the live site saves through Keystatic Cloud into the GitHub repo,
// which triggers a Vercel redeploy (~1 minute until changes are live).
const useCloud = import.meta.env.PROD && KEYSTATIC_CLOUD_PROJECT !== '';

const caseStudyImages = {
  directory: 'public/images/case-studies',
  publicPath: '/images/case-studies/',
};

export default config({
  storage: useCloud ? { kind: 'cloud' } : { kind: 'local' },
  ...(useCloud ? { cloud: { project: KEYSTATIC_CLOUD_PROJECT } } : {}),
  ui: {
    brand: { name: 'India Saathi' },
  },
  collections: {
    testimonials: collection({
      label: 'Testimonials',
      slugField: 'name',
      path: 'src/content/testimonials/*',
      format: { data: 'json' },
      columns: ['location', 'date', 'published'],
      schema: {
        name: fields.slug({
          name: {
            label: 'Client name',
            description: 'As it should appear on the website, e.g. "R. Mehta" or "Anita S."',
            validation: { length: { min: 1, max: 80 } },
          },
        }),
        location: fields.text({
          label: 'Location',
          description: 'e.g. "Dubai, UAE"',
          validation: { length: { max: 80 } },
        }),
        service: fields.text({
          label: 'Service used (optional)',
          description: 'e.g. "Property Sale" or "PF Closure"',
          validation: { length: { max: 60 } },
        }),
        quote: fields.text({
          label: 'Testimonial',
          multiline: true,
          validation: { length: { min: 1, max: 1000 } },
        }),
        date: fields.date({ label: 'Date', defaultValue: { kind: 'today' } }),
        published: fields.checkbox({
          label: 'Show on website',
          defaultValue: true,
        }),
      },
    }),
    caseStudies: collection({
      label: 'Case Studies',
      slugField: 'title',
      path: 'src/content/case-studies/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['publishedDate', 'published'],
      schema: {
        title: fields.slug({
          name: { label: 'Title', validation: { length: { min: 1, max: 140 } } },
        }),
        summary: fields.text({
          label: 'Summary',
          description:
            'One or two sentences — shown on the case study cards and in Google results.',
          multiline: true,
          validation: { length: { min: 1, max: 300 } },
        }),
        publishedDate: fields.date({ label: 'Date', defaultValue: { kind: 'today' } }),
        coverImage: fields.image({ label: 'Cover photo (optional)', ...caseStudyImages }),
        published: fields.checkbox({
          label: 'Show on website',
          description: 'Leave unticked while drafting. Tick and save to publish.',
          defaultValue: false,
        }),
        content: fields.markdoc({
          label: 'Content',
          options: { image: caseStudyImages },
        }),
      },
    }),
  },
});
