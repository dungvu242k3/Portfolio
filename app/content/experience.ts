import type { Experience } from '../lib/content-types.ts';

export const experience = [
  {
    id: 'edmicro',
    company: 'Edmicro Education Company',
    role: 'Full Stack Developer',
    start: '2026-10',
    end: 'Present',
    contributions: [
      'Developed internal CRM tools for departmental workflows, task management and communication.',
      'Built employee support bots that handle assigned tasks and monitor incoming messages.',
      'Developed multichannel messaging to bring conversations into one workspace.',
    ],
    vi: {
      role: 'Lập trình viên Full Stack',
      contributions: [
        'Phát triển CRM nội bộ để quản lý quy trình, công việc và trao đổi giữa các phòng ban.',
        'Xây bot hỗ trợ nhân viên nhận việc được giao và theo dõi tin nhắn đến.',
        'Phát triển hệ thống nhắn tin đa kênh để tập trung hội thoại vào một không gian làm việc.',
      ],
    },
    projects: ['customer-support-crm', 'cf-chat'],
  },
  {
    id: 'vinsmartfuture',
    company: 'Vinsmartfuture',
    role: 'AI Engineer',
    start: '2026-04',
    end: '2026-10',
    contributions: [
      'Designed and optimized RAG and LLM agent pipelines for automated retrieval, and benchmarked NLU accuracy.',
      'Ran prompt engineering and fine-tuning experiments on LLMs and VLMs with Hugging Face and PyTorch.',
      'Evaluated retrieval and agent metrics, and proposed Qdrant changes to improve precision and latency.',
    ],
    vi: {
      role: 'Kỹ sư AI',
      contributions: [
        'Thiết kế và tối ưu pipeline RAG và LLM agent để truy xuất thông tin tự động, đồng thời đánh giá độ chính xác NLU.',
        'Thử nghiệm prompt và tinh chỉnh LLM, VLM bằng Hugging Face và PyTorch.',
        'Đánh giá chỉ số truy xuất và agent, rồi đề xuất tối ưu Qdrant để cải thiện độ chính xác và độ trễ.',
      ],
    },
  },
  {
    id: 'vccorp',
    company: 'Vccorp Corporation',
    role: 'TTS Machine Learning',
    start: '2024-07',
    end: '2025-09',
    contributions: [
      'Built image preprocessing pipelines for noise reduction, resizing and grayscale conversion.',
      'Trained PyTorch CNNs for image classification and evaluated them on validation data.',
      'Tested OCR for text extraction and evaluated LLM and NLP workflows for internal document processing.',
    ],
    vi: {
      role: 'TTS Machine Learning',
      contributions: [
        'Xây pipeline tiền xử lý ảnh gồm giảm nhiễu, đổi kích thước và chuyển ảnh xám.',
        'Huấn luyện CNN bằng PyTorch để phân loại ảnh và đánh giá trên tập validation.',
        'Thử nghiệm trích xuất văn bản bằng OCR và đánh giá luồng xử lý tài liệu nội bộ với LLM và NLP.',
      ],
    },
  },
] as const satisfies readonly Experience[];

export type ExperienceId = (typeof experience)[number]['id'];
