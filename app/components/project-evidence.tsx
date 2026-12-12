import { ArrowRight } from '@phosphor-icons/react/ArrowRight';
import { copy, type Locale } from '../content/language';
import type { Project } from '../lib/content-types';
import { ExternalArrow } from './site-header';

const workflows = {
  'customer-support-crm': {
    en: {
      label: 'CRM workflow from the ticket and inbox modules',
      steps: ['Receive a request', 'Assign and update the ticket', 'Reply and retain customer history'],
    },
    vi: {
      label: 'Luồng CRM tổng hợp từ mô-đun ticket và hộp thư',
      steps: ['Tiếp nhận yêu cầu', 'Phân công và cập nhật ticket', 'Phản hồi và lưu lịch sử khách hàng'],
    },
  },
  'multi-camera-tracking': {
    en: {
      label: 'Tracking pipeline from the public repository',
      steps: ['Process camera streams', 'Match appearances in Qdrant', 'Show trajectories in React'],
    },
    vi: {
      label: 'Luồng theo dõi theo kiến trúc của repo công khai',
      steps: ['Xử lý luồng camera', 'So khớp đặc trưng trong Qdrant', 'Hiển thị quỹ đạo trong React'],
    },
  },
};

export function ProjectEvidence({ project, locale }: { project: Project; locale: Locale }) {
  const t = copy[locale];
  const workflow = project.slug === 'customer-support-crm' || project.slug === 'multi-camera-tracking'
    ? workflows[project.slug][locale]
    : null;

  return (
    <section className="project-evidence" id="evidence" aria-labelledby="evidence-heading" tabIndex={-1}>
      <h2 id="evidence-heading">{t.evidence}</h2>
      {workflow && (
        <figure className="workflow">
          <figcaption>{workflow.label}</figcaption>
          <ol>
            {workflow.steps.map((step, index) => (
              <li key={step}>
                {index > 0 && <ArrowRight className="workflow-arrow" size={16} aria-hidden="true" />}
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </figure>
      )}
      <div className="evidence-list">
        {project.evidence.map((item) => item.asset ? (
          <figure key={item.label} className="evidence-item">
            <a className="evidence-image-link" href={item.asset} aria-label={`${t.fullImage} · ${item.label}`}>
              <img
                className={item.kind === 'design-artboard' ? 'artboard-preview' : undefined}
                src={item.asset.replace(/\.(jpg|png)$/, '.compact.webp')}
                decoding="async"
                fetchPriority="low"
                alt={item.label}
                loading="lazy"
                width={item.width}
                height={item.height}
              />
            </a>
            <figcaption>
              <strong>{item.label}</strong>
              <span>{t.evidenceTypes[item.kind]}</span>
            </figcaption>
          </figure>
        ) : (
          <div key={item.label} className="evidence-item evidence-reference">
            <span className="secondary">{t.evidenceTypes[item.kind]}</span>
            <a className="text-action" href={item.href}>{item.label}<ExternalArrow /></a>
            {item.kind === 'product-context' && (
              <p className="secondary">{locale === 'vi'
                ? 'Trang này giới thiệu nền tảng Trường Học Số. CRM chăm sóc khách hàng dùng trong nội bộ Edmicro.'
                : 'This page introduces the Digital School platform. Edmicro uses the support CRM internally.'}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
