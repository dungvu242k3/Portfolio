import { profile } from './profile';
import type { ProjectSlug } from '../lib/content-types';

export { languageOf, localizedPath, type Locale } from '../lib/locale-paths';

export const copy = {
  en: {
    name: profile.name, role: profile.role, location: profile.location, intro: profile.summary,
    introLead: 'I build tools for operations teams and develop AI systems that find and process information.',
    introDetails: [
      {
        company: 'At Edmicro',
        description: 'I build a React and TypeScript CRM for support tickets, develop bots that send tasks to staff, and combine Zalo and exam support chats in one inbox.',
      },
      {
        company: 'At Vinsmartfuture',
        description: 'I built a RAG chatbot and AI agents for document search, fine-tuned models in PyTorch and evaluated search quality in Qdrant.',
      },
      {
        company: 'At Vccorp',
        description: 'I preprocessed images, trained image classifiers in PyTorch, tested OCR for text extraction, and evaluated LLM and NLP tools for internal documents.',
      },
    ],
    projects: 'Projects', experience: 'Experience', about: 'Education & credentials', contact: 'Contact',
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
      {
        company: 'Tại Edmicro',
        description: 'tôi xây CRM quản lý ticket bằng React và TypeScript, tạo bot giúp nhân viên nhận việc và đưa tin nhắn Zalo cùng chat hỗ trợ kỳ thi vào một hộp thư.',
      },
      {
        company: 'Tại Vinsmartfuture',
        description: 'tôi xây chatbot hỏi đáp trên tài liệu bằng RAG, phát triển AI agent tra cứu thông tin, tinh chỉnh mô hình bằng PyTorch và đánh giá chất lượng tìm kiếm trên Qdrant.',
      },
      {
        company: 'Tại Vccorp',
        description: 'tôi tiền xử lý ảnh, huấn luyện mô hình phân loại ảnh bằng PyTorch, thử nghiệm OCR và đánh giá cách ứng dụng LLM và NLP để xử lý tài liệu nội bộ.',
      },
    ],
    projects: 'Dự án', experience: 'Kinh nghiệm', about: 'Học vấn và chứng chỉ', contact: 'Liên hệ',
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
