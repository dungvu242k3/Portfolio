import { profile } from './profile';
import type { ProjectSlug } from '../lib/content-types';

export type Locale = 'en' | 'vi';

export function languageOf(path: string): Locale {
  return path === '/vi' || path.startsWith('/vi/') ? 'vi' : 'en';
}

export function localizedPath(locale: Locale, path = '/') {
  const base = path.replace(/^\/vi(?=\/|$)/, '').replace(/\/+$/, '') || '/';
  return locale === 'vi' ? (base === '/' ? '/vi' : `/vi${base}`) : base;
}

export const copy = {
  en: {
    name: profile.name, role: profile.role, location: profile.location, intro: profile.summary,
    introLead: 'I build tools for operations teams and develop AI systems that find and process information.',
    introDetails: [
      'At Edmicro, I build a customer support CRM with React and TypeScript, integrating APIs for ticket assignment, status updates, and email replies. I also work on bots that help staff receive tasks and on a real-time inbox that brings together Zalo and exam support chat.',
      'At Vinsmartfuture, I designed RAG and LLM agent pipelines for automated retrieval. I experimented with prompts and fine-tuning language and vision-language models in PyTorch, evaluated retrieval quality, and proposed Qdrant changes to improve precision and latency.',
      'At Vccorp, I built image preprocessing pipelines and trained PyTorch models to classify images. I also tested OCR for text extraction and evaluated LLM and NLP workflows for internal document processing.',
    ],
    projects: 'Projects', experience: 'Experience', about: 'About', contact: 'Contact',
    download: 'Download CV', viewWork: 'View projects', featured: 'Selected projects',
    navigation: 'Navigation', skip: 'Skip to content', technical: 'Technical details',
    contribution: 'My contribution', challenge: 'The problem', decision: 'Technical decision',
    result: 'Current outcome', evidence: 'Project evidence', education: 'Education', skills: 'Skills',
    roleLabel: 'My role', statusLabel: 'Project status', stackLabel: 'Technology',
    moreProjects: 'More projects', fullImage: 'Open full image', contributionLink: 'See my contribution',
    evidenceTypes: {
      'app-capture': 'Application screenshot',
      'design-artboard': 'Design reference',
      'interface-study': 'Interface study',
      architecture: 'Architecture documentation',
      'product-context': 'Public product information',
    },
    degree: profile.education.degree, university: profile.education.institution,
    screen: 'Learning roadmap · App screenshot',
    live: 'Live demo', missing: 'Page not found', back: 'Back to projects', home: 'Back to home',
    missingHint: 'This link may be out of date. You can still browse my projects or download my CV.',
  },
  vi: {
    name: 'Vũ Việt Dũng', role: 'Kỹ sư AI & Lập trình viên Full Stack', location: 'Hà Nội, Việt Nam',
    intro: 'Tôi xây dựng ứng dụng web, CRM và hệ thống nhắn tin đa kênh, từ giao diện đến API và các tính năng AI.',
    introLead: 'Tôi xây công cụ cho đội ngũ vận hành và phát triển hệ thống AI để tìm kiếm, xử lý thông tin.',
    introDetails: [
      'Tại Edmicro, tôi phát triển CRM chăm sóc khách hàng bằng React và TypeScript, tích hợp API để phân công ticket, cập nhật trạng thái và trả lời email. Tôi cũng xây bot hỗ trợ nhân viên nhận việc và phát triển hộp thư hợp nhất Zalo với chat hỗ trợ kỳ thi, cập nhật hội thoại theo thời gian thực.',
      'Tại Vinsmartfuture, tôi thiết kế pipeline RAG và tác nhân LLM để truy xuất thông tin tự động. Tôi thử nghiệm prompt, tinh chỉnh mô hình ngôn ngữ và mô hình ngôn ngữ–thị giác bằng PyTorch, đánh giá chất lượng truy xuất và đề xuất tối ưu Qdrant để cải thiện độ chính xác và độ trễ.',
      'Tại Vccorp, tôi xây pipeline giảm nhiễu và chuẩn hóa ảnh, rồi huấn luyện mô hình PyTorch để phân loại ảnh. Tôi cũng thử nghiệm OCR để trích xuất văn bản và đánh giá cách dùng LLM, NLP trong xử lý tài liệu nội bộ.',
    ],
    projects: 'Dự án', experience: 'Kinh nghiệm', about: 'Giới thiệu', contact: 'Liên hệ',
    download: 'Tải CV tiếng Anh', viewWork: 'Xem dự án', featured: 'Dự án nổi bật',
    navigation: 'Điều hướng', skip: 'Bỏ qua đến nội dung', technical: 'Chi tiết kỹ thuật',
    contribution: 'Phần tôi thực hiện', challenge: 'Bài toán', decision: 'Quyết định kỹ thuật',
    result: 'Kết quả hiện tại', evidence: 'Bằng chứng dự án', education: 'Học vấn', skills: 'Kỹ năng',
    roleLabel: 'Vai trò của tôi', statusLabel: 'Trạng thái dự án', stackLabel: 'Công nghệ',
    moreProjects: 'Dự án khác', fullImage: 'Mở ảnh đầy đủ', contributionLink: 'Xem phần tôi thực hiện',
    evidenceTypes: {
      'app-capture': 'Ảnh giao diện ứng dụng',
      'design-artboard': 'Ảnh bản thiết kế',
      'interface-study': 'Giao diện minh họa',
      architecture: 'Tài liệu kiến trúc',
      'product-context': 'Thông tin sản phẩm công khai',
    },
    degree: 'Cử nhân Công nghệ thông tin', university: 'Trường Đại học Kiến trúc Hà Nội',
    screen: 'Lộ trình học · Ảnh giao diện ứng dụng',
    live: 'Xem bản chạy', missing: 'Không tìm thấy trang', back: 'Về danh sách dự án', home: 'Về trang chủ',
    missingHint: 'Liên kết này có thể đã thay đổi. Anh chị vẫn có thể xem các dự án hoặc tải CV của tôi.',
  },
};

type ProjectTranslation = {
  title: string;
  category: string;
  summary: string;
  role: string;
  status: string;
  problem: string;
  contribution: readonly string[];
  decision: string;
  tradeoff: string;
  outcome: string;
  evidence: readonly string[];
};

export const vietnameseProjects: Record<ProjectSlug, ProjectTranslation> = {
  'customer-support-crm': {
    title: 'CRM chăm sóc khách hàng', category: 'Công cụ nội bộ · Edmicro',
    summary: 'Không gian làm việc nội bộ quản lý hồ sơ khách hàng, ticket và các cuộc hội thoại hỗ trợ tại Edmicro.',
    role: 'Lập trình viên Full Stack tại Edmicro', status: 'Hệ thống nội bộ đang phát triển',
    problem: 'Nhân viên chăm sóc khách hàng cần xem hồ sơ, ticket và email khi tiếp nhận hoặc bàn giao yêu cầu.',
    contribution: [
      'Xây giao diện khách hàng và ticket bằng React, TypeScript, Mantine và Zustand.',
      'Tích hợp API cho phân công, trạng thái, đính kèm, trả lời email và lịch sử tương tác của khách hàng.',
      'Phát triển giao diện hộp thư đa kênh cho hội thoại, cuộc gọi và lịch gọi lại.',
    ],
    decision: 'Kết nối API ticket và danh bạ hiện có để nhân viên xem được lịch sử khách hàng ngay khi xử lý yêu cầu.',
    tradeoff: 'Giao diện hộp thư có luồng hội thoại, cuộc gọi và lịch gọi lại. Khả năng triển khai thực tế khác nhau theo từng kênh.',
    outcome: 'Tập trung thông tin khách hàng, phân công, trạng thái ticket, tài liệu đính kèm và trả lời email trong cùng hệ thống.',
    evidence: ['Trang giới thiệu công khai của Trường Học Số'],
  },
  'cf-chat': {
    title: 'CF Chat', category: 'Hệ thống thời gian thực · Edmicro',
    summary: 'Kết nối chat hỗ trợ kỳ thi, Zalo và hộp thư nhân viên trong một hệ thống.',
    role: 'Lập trình viên Full Stack tại Edmicro', status: 'Hệ thống hỗ trợ nội bộ',
    problem: 'Nhân viên hỗ trợ cần giữ được ngữ cảnh của hội thoại giữa tiện ích chat kỳ thi và các kênh khác.',
    contribution: [
      'Phát triển API Next.js, luồng sự kiện SSE và webhook cho gateway.',
      'Tích hợp Zalo, xử lý sự kiện và lưu dữ liệu hội thoại.',
      'Triển khai phân quyền, xác thực hai bước và lưu tin nhắn, tệp bằng D1, R2 và Durable Objects.',
    ],
    decision: 'Dùng SSE để cập nhật hội thoại, D1 để lưu bản ghi và R2 để lưu tệp đa phương tiện.',
    tradeoff: 'Nhân viên tiếp nhận yêu cầu chăm sóc khách hàng. Phản hồi tự động phụ thuộc vào cấu hình từng kênh.',
    outcome: 'Gateway hội thoại dùng chung cho các kênh, có cập nhật trực tiếp và hộp thư hỗ trợ nhân viên xử lý yêu cầu.',
    evidence: ['Bản thiết kế hộp thư hợp nhất của CF Chat'],
  },
  'cognitive-atelier': {
    title: 'Cognitive Atelier', category: 'Nền tảng học tập AI',
    summary: 'Không gian học có chatbot RAG, flashcard và công cụ luyện tập.',
    role: 'Phát triển AI và Full Stack', status: 'Có bản chạy công khai',
    problem: 'Người học cần tìm nội dung liên quan, đặt câu hỏi và luyện tập ngay trong cùng không gian làm việc.',
    contribution: [
      'Xây truy xuất kết hợp trên Qdrant, tích hợp OpenAI, Gemini và Ollama.',
      'Thiết kế dữ liệu MongoDB và Qdrant cho truy xuất và metadata của nhiều người dùng.',
      'Phát triển ứng dụng FastAPI và Next.js, truyền phản hồi theo luồng và triển khai bằng Docker cùng CI/CD.',
    ],
    decision: 'Kết hợp truy xuất ngữ nghĩa và BM25 để tìm được cả nội dung tương đồng lẫn từ khóa chính xác.',
    tradeoff: 'Duy trì chỉ mục và metadata theo người dùng trong khi truyền phản hồi dần về giao diện.',
    outcome: 'Có bản chạy công khai với chatbot AI và công cụ luyện tập. Các ảnh ghi lại giao diện ở môi trường kiểm thử hoặc chạy local.',
    evidence: ['Lộ trình học trong bản chạy local', 'Không gian lớp học với dữ liệu demo', 'Màn luyện đọc trong kịch bản kiểm thử'],
  },
  'multi-camera-tracking': {
    title: 'Theo dõi đa camera', category: 'Thị giác máy tính · Tìm kiếm video',
    summary: 'Tìm kiếm và hiển thị quỹ đạo đối tượng qua nhiều luồng camera.',
    role: 'Phát triển AI và Full Stack', status: 'Mã nguồn công khai',
    problem: 'Theo dõi qua nhiều camera cần phát hiện đối tượng, so khớp nhận dạng, tìm kiếm và hiển thị quỹ đạo.',
    contribution: [
      'Xây pipeline suy luận với YOLO, TensorRT, DeepStream và OSNet ReID.',
      'Tích hợp tìm kiếm tương đồng Qdrant và lưu dữ liệu camera trong PostgreSQL.',
      'Phát triển ứng dụng React/FastAPI hiển thị quỹ đạo theo thời gian thực qua WebSocket.',
    ],
    decision: 'Tách tìm kiếm vector trong Qdrant khỏi dữ liệu thời gian và camera trong PostgreSQL.',
    tradeoff: 'Kết quả tương đồng cần được ghép với sự kiện camera để dựng lại quỹ đạo.',
    outcome: 'Kết hợp suy luận đa camera, tìm kiếm theo độ tương đồng và hiển thị quỹ đạo trong React.',
    evidence: ['Sơ đồ kiến trúc trong README của dự án'],
  },
};
