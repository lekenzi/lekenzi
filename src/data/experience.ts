export interface Job {
  period: string;
  location: string;
  role: string;
  company: string;
  /** May contain inline HTML (<b>). */
  bullets: string[];
}

export const experience: Job[] = [
  {
    period: 'Apr 2026 — Now',
    location: 'Bengaluru',
    role: 'AI Engineer I',
    company: 'Bayer',
    bullets: [
      'Build AI agents with <b>Pydantic AI</b> and RAG for procurement approvals on SAP S/4HANA, cutting approvals <b>from days to minutes</b> for 200–300 users.',
      'Built the backend around them: REST APIs for agent orchestration and enterprise data integration, deployed to AWS ECS Fargate through CI/CD.',
      'Added deterministic guardrails and validation so every agent output can be checked and audited, across <b>5,000+</b> contract updates.',
      'Led API testing and QA for the production agent workflows.',
    ],
  },
  {
    period: 'Jun 2024 — Mar 2026',
    location: 'Bengaluru',
    role: 'AI Engineer',
    company: 'Tardid Technologies',
    bullets: [
      'Built an automated LiDAR–camera extrinsic calibration tool, improving alignment accuracy and cutting manual effort.',
      'Shipped real-time and zero-shot action recognition (X3D, Swin3D, X-CLIP) at <b>30 FPS on live RTSP</b> streams.',
      'Integrated CLIP / X-CLIP pipelines for cross-modal retrieval, zero-shot classification and scene understanding.',
      'Deployed instruction-tuned LLMs with llama.cpp and SGLang for low-latency inference on edge GPUs.',
      'Designed FastAPI backends for inference and data pipelines; ran CI on a private Gitea instance.',
    ],
  },
  {
    period: 'Mar — Jun 2024',
    location: 'Bengaluru',
    role: 'SRE / Platform Engineer Intern',
    company: 'Practo',
    bullets: [
      'Resolved production issues via SSH troubleshooting and JIRA triage across Dockerized microservices.',
      'Managed production Postgres backups and built a CloudWatch log-analysis pipeline for early error detection.',
    ],
  },
];
