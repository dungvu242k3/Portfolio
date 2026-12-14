import {
  siCloudflare, siCss, siDocker, siDotnet, siFastapi, siFlask,
  siGit, siGithub, siGo, siHtml5, siHuggingface, siJavascript, siKeras, siLangchain,
  siLanggraph, siMantine, siMongodb, siNextdotjs, siNvidia, siPostgresql, siPython,
  siPytorch, siQdrant, siReact, siRedis, siTensorflow, siTypescript, siYolo,
} from 'simple-icons';
import { tau } from './scene/illustration';

type Mark = readonly [{ path: string }, string];
const marks: Record<string, Mark> = {
  React: [siReact, '#62e4ff'], Python: [siPython, '#ffdb68'],
  Go: [siGo, '#50e0ff'], TypeScript: [siTypescript, '#74bcff'],
  JavaScript: [siJavascript, '#ffe474'], HTML: [siHtml5, '#ff9368'], CSS: [siCss, '#bcabff'],
  'Next.js': [siNextdotjs, '#f0f5ff'], '.NET': [siDotnet, '#c6acff'], Flask: [siFlask, '#e8f0ff'],
  FastAPI: [siFastapi, '#61efc9'], Mantine: [siMantine, '#89caff'], Git: [siGit, '#ff977b'],
  PyTorch: [siPytorch, '#ff866d'], TensorFlow: [siTensorflow, '#ffc466'], Keras: [siKeras, '#ff9d9c'],
  'Hugging Face': [siHuggingface, '#ffdb6c'], YOLOv8: [siYolo, '#83e7ff'],
  TensorRT: [siNvidia, '#bce972'], 'NVIDIA DeepStream SDK': [siNvidia, '#bce972'],
  LangChain: [siLangchain, '#9bead3'], LangGraph: [siLanggraph, '#a4e9f4'],
  PostgreSQL: [siPostgresql, '#add7ff'], MongoDB: [siMongodb, '#7ee39c'],
  Redis: [siRedis, '#ff9088'], Qdrant: [siQdrant, '#ff9ab9'], Docker: [siDocker, '#70caff'],
  GitHub: [siGithub, '#eef3ff'], 'Cloudflare D1': [siCloudflare, '#ffbe73'],
};

// Stagger neighbouring latitudes so the front of the sphere shows a mix of groups.
const bands = [
  ['Docker', 'Go', 'Git'],
  ['Python', 'TypeScript', 'TensorFlow', 'Qdrant', 'LangChain', 'FastAPI'],
  ['React', 'PyTorch', 'MongoDB', 'Flask', 'CSS', 'Keras', 'GitHub', 'YOLOv8'],
  ['.NET', 'JavaScript', 'Redis', 'HTML', 'Hugging Face', 'PostgreSQL'],
  ['TensorRT', 'Next.js', 'LangGraph'],
];
export const globeSkills = bands.flatMap((names, row) => names.map((name, column) => ({
  name,
  longitude: (column + (row % 2 ? .5 : 0)) * tau / names.length,
  latitude: (2 - row) * .555,
})));

export function SkillMark({ name }: { name: string }) {
  const mark = marks[name];
  if (!mark) return <span className="skill-spark" aria-hidden="true">✦</span>;
  const [icon, color] = mark;
  return (
    <svg viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}
