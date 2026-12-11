/**
 * Projects, in the order they appear on /projects.html.
 * The home page shows them as cards in `featuredOrder`.
 *
 * To add a project: add an entry here, add its diagram component in
 * src/components/diagrams/ and register it in `diagrams` in CaseStudy.astro.
 *
 * Strings in `built`, `problem`, `how`, `learned` and `next` may contain inline HTML (<b>, <code>).
 */
export interface Project {
  /** Anchor id on /projects.html, e.g. /projects.html#quiznexus */
  slug: string;
  title: string;
  /** Small mono line above the title */
  kicker: string;
  lede: string;
  meta: { label: string; value: string }[];
  stats?: { value: string; label: string }[];
  problem?: string;
  /** "How it works" paragraphs. When present, the diagram comes right after them, before "What I built". */
  how?: string[];
  built: string[];
  learned?: string;
  next?: string;
  diagramCaption: string;
  /** First link is the primary button and the home card's target. */
  links: { label: string; href: string }[];
  /** Home card text */
  summary: string;
  /** Home card tags */
  tags: string[];
}

export const projects: Project[] = [
  {
    slug: 'quiznexus',
    title: 'QuizNexus',
    kicker: 'AI advisor · Full stack · 2025',
    lede: "A quiz platform with admin and student portals, background jobs, and a LangGraph agent that reads each student's results and tells them what to study next.",
    meta: [
      { label: 'Role', value: 'Solo, end to end' },
      { label: 'When', value: 'May – Jul 2025, agent added Nov 2025' },
      { label: 'Context', value: 'IIT Madras, Modern App Dev II' },
      { label: 'Stack', value: 'Flask, Vue 3, Celery, Redis, LangGraph' },
    ],
    problem:
      'Quiz apps show students a score and stop there. A student who keeps failing one chapter gets no nudge, and admins have no easy way to see who is falling behind.',
    built: [
      'A <b>Flask REST API</b> with JWT auth and separate admin and student roles, on 8 SQLAlchemy models: users, subjects, chapters, quizzes, questions, responses, scores and preferences.',
      'A <b>Vue 3 single-page app</b> with Vue Router, Vuex and Chart.js dashboards for scores and progress, plus admin screens to manage subjects, chapters and timed quizzes.',
      '<b>Celery and Redis background jobs</b> on a beat schedule: scoring quizzes once they close, daily reminders, a monthly report on the 1st at 09:00, and CSV exports on demand.',
      'An <b>AI student advisor</b> built as a five-step LangGraph pipeline on Groq (Llama 3.1 70B): analyse performance → find weak topics → write study suggestions → add a motivational note → compile the report that goes into reminders and monthly emails.',
      'CI on GitHub Actions that formats the backend with Black and isort on every push.',
    ],
    diagramCaption:
      'How the pieces talk to each other. The advisor runs inside the background jobs, so students get advice in their reminders without waiting on an LLM call.',
    learned:
      "Putting the agent inside scheduled jobs instead of the request path kept the app fast and made the LLM's slowness and occasional failures invisible to students. That's the same pattern I now use for agents in production.",
    next: "Add an evaluation set for the advisor's suggestions, so a prompt or model change can be checked before it ships.",
    links: [{ label: 'Code on GitHub ↗', href: 'https://github.com/lekenzi/QuizNexus' }],
    summary:
      "Quiz platform with admin and student portals. A LangGraph advisor reads each student's results, finds weak topics and writes study suggestions into daily reminders and monthly reports.",
    tags: ['Flask', 'Vue', 'LangGraph', 'Celery'],
  },
  {
    slug: 'syncem',
    title: "Sync'em",
    kicker: 'Team project · AI agents · 2025',
    lede: "A workforce and project management platform built by a team for IIT Madras. I owned the project manager's side of it: the module, its six LangGraph agents, and the background jobs behind them.",
    meta: [
      { label: 'Role', value: 'Project management module owner' },
      { label: 'When', value: 'Sep – Dec 2025' },
      { label: 'Context', value: 'IIT Madras, Software Engineering, Agile team' },
      { label: 'Stack', value: 'FastAPI, Vue, PostgreSQL, LangGraph, Celery' },
    ],
    problem:
      "Project managers spend hours on work that's mostly reading and summarising: turning client requirements into a plan, picking who should work on what, and writing daily reports and client updates.",
    built: [
      'The <b>project management module</b> end to end: Vue views and the FastAPI endpoints for clients, projects, requirements, roadmaps, team allocation, daily reports, employee reports and client emails.',
      '<b>Six LangGraph agents</b> on Groq (Llama 3.3 70B), each a small graph that pulls the data it needs from the database first, then asks the model: requirements analysis, roadmap and milestones, team allocation, a daily progress report, a client progress email, and an employee performance report.',
      '<b>Background jobs</b> with Celery and Redis for scheduled reports and emails, monitored in Flower, with MailHog catching every email in development.',
      'Shared the platform with teammates who built the Admin, HR and Employee portals.',
    ],
    diagramCaption:
      'The dashed box is the part I owned. Every agent reads the facts from the database before it calls the model, so its output is grounded in real project data.',
    learned:
      'Working in a team with sprints and code review, and keeping six agents consistent: same shape of graph, data fetched before generation, and outputs a person can check.',
    links: [
      { label: 'Team repo on GitHub ↗', href: 'https://github.com/21f3002473/soft-engg-project-sep-2025-se-SEP-25' },
    ],
    summary:
      'IIT Madras team project: a workforce and project management platform. I owned the project management module, wired in the LangGraph agents, and set up the Celery and Redis background jobs.',
    tags: ['FastAPI', 'Vue', 'LangGraph', 'Celery'],
  },
  {
    slug: 'colorization',
    title: 'Image Colorization',
    kicker: 'Deep learning · Final-year project · 2024',
    lede: 'A GAN that adds colour to black-and-white photos, aimed at historical images. My final-year project at REVA University, later rebuilt as an installable Python tool.',
    meta: [
      { label: 'Role', value: 'Model and code' },
      { label: 'When', value: 'Apr – May 2024' },
      { label: 'Context', value: 'REVA University, B.Tech final year' },
      { label: 'Stack', value: 'PyTorch, U-Net, PatchGAN, scikit-image' },
    ],
    stats: [
      { value: '54.4M', label: 'generator parameters' },
      { value: '70×70', label: 'patch the discriminator judges' },
      { value: '10k', label: 'COCO images, 8k train / 2k val' },
      { value: 'v0.1.0', label: 'released weights' },
    ],
    how: [
      'The photo is converted to Lab colour space. The lightness channel L is already the grayscale image, so the network only has to predict the two colour channels, a and b. A U-Net generator paints them in, and a PatchGAN discriminator judges each 70×70 patch of the result for whether its colours look real for that grayscale image.',
      'Training mixes two signals: an L1 loss keeps colours close to the original, and the adversarial loss pushes them away from a safe, washed-out brown. The L1 term is weighted 100×, following pix2pix.',
    ],
    built: [
      "Started from a <b>TensorFlow version</b> of Zhang et al.'s colorization CNN trained with plain MSE, which gave flat, brownish colours. Rebuilt it in <b>PyTorch as a pix2pix-style conditional GAN</b>.",
      'Packaged it as an <b>installable tool</b> with two commands, <code>colorize-train</code> and <code>colorize</code>, that runs on Apple Silicon, CUDA or CPU.',
      'Full-resolution output, shape and smoke tests, CI with linting, and pretrained weights on a GitHub release.',
      'A design write-up that compares the code with the pix2pix paper and lists its limits honestly.',
    ],
    diagramCaption:
      "Training setup. At inference only the top row runs: the 256×256 colour prediction is upsampled onto the full-size lightness channel, so the output keeps the original's size and sharpness.",
    next: 'Measure it. Add PSNR, SSIM and a colourfulness score on the validation set, then try a pretrained encoder, which should fix the muted colours on rare objects.',
    links: [
      { label: 'Code on GitHub ↗', href: 'https://github.com/lekenzi/ImageColorization' },
      { label: 'Model write-up ↗', href: 'https://github.com/lekenzi/ImageColorization/blob/main/docs/MODEL.md' },
    ],
    summary:
      'Final-year project: colorizes black-and-white photos with a pix2pix-style GAN (U-Net generator, PatchGAN discriminator). Packaged as a pip-installable tool with tests, CI and released weights.',
    tags: ['PyTorch', 'U-Net', 'GAN'],
  },
  {
    slug: 'spotfinder',
    title: 'SpotFinder',
    kicker: 'Full stack · 2025',
    lede: 'A parking booking app: drivers find a lot, book a spot and see their history; admins run the lots and watch revenue and occupancy.',
    meta: [
      { label: 'Role', value: 'Solo, end to end' },
      { label: 'When', value: 'May – Jul 2025' },
      { label: 'Context', value: 'IIT Madras, Modern App Dev I' },
      { label: 'Stack', value: 'Flask, Jinja, SQLAlchemy, Chart.js' },
    ],
    built: [
      '<b>Drivers</b> search lots by location, book a spot with their vehicle details, release it when they leave, and see active and past reservations with costs.',
      '<b>Admins</b> add and edit lots and spots, manage users, track every reservation, and see revenue and occupancy charts.',
      'A server-rendered <b>Flask</b> app with 21 routes split into auth, user and admin, <b>SQLite</b> through SQLAlchemy with migrations, and Flask-Login sessions with hashed passwords.',
    ],
    diagramCaption: 'Three route groups share one app and four tables.',
    links: [{ label: 'Code on GitHub ↗', href: 'https://github.com/lekenzi/Vehicle_Parking' }],
    summary:
      'Parking booking app with user and admin roles: search lots, book spots, track reservations, and revenue and occupancy charts for admins.',
    tags: ['Flask', 'SQLAlchemy', 'Jinja'],
  },
];

/** Card order on the home page. */
export const featuredOrder = ['syncem', 'quiznexus', 'colorization', 'spotfinder'];

export const featured: Project[] = featuredOrder.map(slug => {
  const p = projects.find(p => p.slug === slug);
  if (!p) throw new Error(`featuredOrder: unknown project "${slug}"`);
  return p;
});
