import type { ProjectSlug } from '../lib/content-types.ts';
import type { ExperienceId } from './experience.ts';

type SkillEvidence = { technologies: string } & (
  | { project: ProjectSlug; experience?: never }
  | { experience: ExperienceId; project?: never }
);

type SkillGroup = {
  label: { en: string; vi: string };
  skills: readonly (string | { en: string; vi: string })[];
  evidence: readonly SkillEvidence[];
};

export const skillGroups: readonly SkillGroup[] = [
  {
    label: { en: 'Languages', vi: 'Ngôn ngữ' },
    skills: ['Python', 'JavaScript', 'TypeScript', 'C#', 'Go', 'C', 'C++', 'HTML', 'CSS'],
    evidence: [
      { project: 'customer-support-crm', technologies: 'TypeScript · C#' },
      { project: 'cognitive-atelier', technologies: 'Python' },
    ],
  },
  {
    label: { en: 'Full Stack', vi: 'Full Stack' },
    skills: ['React', 'Next.js', '.NET', 'FastAPI', 'Flask', 'Mantine', 'Zustand', 'REST APIs', 'SSE', 'Webhooks'],
    evidence: [
      { project: 'customer-support-crm', technologies: 'React · .NET · Mantine · Zustand · REST APIs' },
      { project: 'cf-chat', technologies: 'Next.js · SSE · Webhooks' },
      { project: 'cognitive-atelier', technologies: 'React · FastAPI' },
    ],
  },
  {
    label: { en: 'AI Frameworks', vi: 'Framework AI' },
    skills: ['PyTorch', 'TensorFlow', 'Keras', 'OpenVINO', 'Hugging Face'],
    evidence: [
      { experience: 'vinsmartfuture', technologies: 'Hugging Face · PyTorch' },
      { experience: 'vccorp', technologies: 'PyTorch' },
    ],
  },
  {
    label: { en: 'Computer Vision', vi: 'Thị giác máy tính' },
    skills: ['YOLOv8', { en: 'Object Detection', vi: 'Phát hiện đối tượng' },
      { en: 'Object Tracking', vi: 'Theo dõi đối tượng' }, 'CNN', 'OCR', 'TensorRT', 'Triton', 'NVIDIA DeepStream SDK'],
    evidence: [
      { project: 'multi-camera-tracking', technologies: 'YOLOv8 · TensorRT · Triton · DeepStream' },
      { experience: 'vccorp', technologies: 'CNN · OCR' },
    ],
  },
  {
    label: { en: 'LLM & Agentic AI', vi: 'LLM và tác nhân AI' },
    skills: ['LLM', 'VLM', 'RAG', 'GraphRAG', 'LangGraph', 'LangChain',
      { en: 'Fine-tuning', vi: 'Tinh chỉnh mô hình' }],
    evidence: [
      { project: 'cognitive-atelier', technologies: 'RAG' },
      { experience: 'vinsmartfuture', technologies: 'LLM · VLM · RAG' },
    ],
  },
  {
    label: { en: 'Databases & Tools', vi: 'Cơ sở dữ liệu và công cụ' },
    skills: ['PostgreSQL', 'MongoDB', 'Redis', 'Qdrant', 'Cloudflare D1', 'R2', 'Docker', 'Git', 'GitHub', 'Linux'],
    evidence: [
      { project: 'cf-chat', technologies: 'Cloudflare D1 · R2' },
      { project: 'cognitive-atelier', technologies: 'MongoDB · Qdrant · Docker' },
      { project: 'multi-camera-tracking', technologies: 'PostgreSQL · Qdrant' },
    ],
  },
];
