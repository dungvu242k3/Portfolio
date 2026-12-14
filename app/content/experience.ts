import type { Experience } from '../lib/content-types.ts';

export const experience = [
  {
    id: 'edmicro',
    company: 'Edmicro Education Company',
    role: 'Full Stack Developer',
    start: '2026-10',
    end: 'Present',
    contributions: [
      'I build CRM tools in React and TypeScript so support staff can assign tickets, track status and reply to emails.',
      'I also built a bot that delivers tasks to staff and a shared inbox that brings Zalo and exam support messages together in real time.',
    ],
    vi: {
      role: 'Lập trình viên Full Stack',
      contributions: [
        'Tôi phát triển CRM bằng React và TypeScript để đội chăm sóc khách hàng phân công ticket, cập nhật trạng thái và trả lời email.',
        'Tôi cũng xây bot giúp nhân viên nhận việc và tích hợp Zalo với chat hỗ trợ kỳ thi vào một hộp thư cập nhật theo thời gian thực.',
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
      'I built a chatbot that used RAG to answer questions from documents and developed AI agents to retrieve relevant information automatically.',
      'I tested prompts and fine-tuned language and vision-language models with PyTorch and Hugging Face.',
      'I measured retrieval precision and latency to propose improvements to Qdrant search.',
    ],
    vi: {
      role: 'Kỹ sư AI',
      contributions: [
        'Tôi xây chatbot dùng RAG để trả lời câu hỏi dựa trên tài liệu và phát triển AI agent tự động tra cứu thông tin liên quan.',
        'Tôi thử nghiệm prompt, tinh chỉnh LLM và VLM bằng PyTorch và Hugging Face.',
        'Từ kết quả đo độ chính xác và độ trễ truy xuất, tôi đề xuất cách tối ưu tìm kiếm trên Qdrant.',
      ],
    },
  },
  {
    id: 'vccorp',
    company: 'Vccorp Corporation',
    role: 'Machine Learning Intern',
    start: '2024-07',
    end: '2025-09',
    contributions: [
      'I built an image processing pipeline to reduce noise and standardize images, then trained and evaluated CNN classifiers in PyTorch.',
      'I also tested OCR for text extraction and explored how language models could help process internal documents.',
    ],
    vi: {
      role: 'Thực tập sinh Machine Learning',
      contributions: [
        'Tôi xây quy trình giảm nhiễu và chuẩn hóa ảnh, sau đó huấn luyện và đánh giá mô hình CNN phân loại ảnh bằng PyTorch.',
        'Tôi cũng thử nghiệm OCR để trích xuất văn bản và đánh giá khả năng xử lý tài liệu nội bộ của các mô hình ngôn ngữ.',
      ],
    },
  },
] as const satisfies readonly Experience[];

export type ExperienceId = (typeof experience)[number]['id'];
