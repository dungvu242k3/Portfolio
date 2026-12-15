import { profile } from './profile';
import type { Project, ProjectSlug } from '../lib/content-types';

export { languageOf, localizedPath, type Locale } from '../lib/locale-paths';

export const copy = {
  en: {
    name: profile.name, role: profile.role, location: profile.location, intro: profile.summary,
    introLead: 'I build web applications and AI systems that help teams find information and support customers.',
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
    viewCV: 'View CV', viewWork: 'View projects', featured: 'Selected projects',
    certificate: 'VinUni certificate', viewCertificate: 'View certificate',
    navigation: 'Navigation', skip: 'Skip to content', technical: 'Technical details',
    overview: 'How it works', gallery: 'Inside the app', education: 'Education', skills: 'Skills', stackLabel: 'Technology',
    fullImage: 'Open full image',
    degree: profile.education.degree, university: profile.education.institution,
    screen: 'Learning roadmap · App screenshot',
    live: 'Live demo', missing: 'Page not found', back: 'Back to projects', home: 'Back to home',
    missingHint: 'This link may be out of date. You can still browse my projects or view my CV.',
  },
  vi: {
    name: 'Vũ Việt Dũng', role: 'Kỹ sư AI & Lập trình viên Full Stack', location: 'Hà Nội, Việt Nam',
    intro: 'Tôi xây dựng ứng dụng web, CRM và hệ thống nhắn tin đa kênh, từ giao diện đến API và các tính năng AI.',
    introLead: 'Tôi xây dựng ứng dụng web và hệ thống AI giúp các nhóm tìm thông tin và hỗ trợ khách hàng.',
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
    viewCV: 'Xem CV', viewWork: 'Xem dự án', featured: 'Dự án nổi bật',
    certificate: 'Chứng chỉ VinUni', viewCertificate: 'Xem chứng chỉ',
    navigation: 'Điều hướng', skip: 'Bỏ qua đến nội dung', technical: 'Chi tiết kỹ thuật',
    overview: 'Cách hoạt động', gallery: 'Giao diện ứng dụng', education: 'Học vấn', skills: 'Kỹ năng', stackLabel: 'Công nghệ',
    fullImage: 'Mở ảnh đầy đủ',
    degree: 'Cử nhân Công nghệ thông tin', university: 'Trường Đại học Kiến trúc Hà Nội',
    screen: 'Lộ trình học · Ảnh giao diện ứng dụng',
    live: 'Xem bản chạy', missing: 'Không tìm thấy trang', back: 'Về danh sách dự án', home: 'Về trang chủ',
    missingHint: 'Liên kết này có thể đã thay đổi. Anh chị vẫn có thể xem các dự án hoặc xem CV của tôi.',
  },
};

type ProjectTranslation = {
  title: string;
  category: string;
  summary: string;
  features: Project['features'];
  evidence: readonly string[];
};

export const vietnameseProjects: Record<ProjectSlug, ProjectTranslation> = {
  'customer-support-crm': {
    title: 'CRM chăm sóc khách hàng', category: 'Công cụ nội bộ · Edmicro',
    summary: 'CRM là công cụ nội bộ trong trang quản trị Trường Học Số của Edmicro. Đội chăm sóc khách hàng dùng CRM để tra cứu hồ sơ, xử lý yêu cầu và theo dõi lịch gọi lại từ cùng một hộp thư.',
    features: [
      { title: 'Hồ sơ và hội thoại', description: 'Khi mở hội thoại, nhân viên xem được thông tin liên hệ, nhãn, ghi chú và lịch sử trao đổi của khách hàng.' },
      { title: 'Xử lý ticket', description: 'Nhân viên phân công người phụ trách, cập nhật trạng thái, đính kèm tài liệu và trả lời email ngay trong ticket.' },
      { title: 'Hẹn gọi lại', description: 'Từ cuộc trò chuyện, nhân viên chọn ngày giờ, giao người gọi lại, đặt lời nhắc và ghi nội dung cần trao đổi.' },
    ],
    evidence: [],
  },
  'cf-chat': {
    title: 'CF Chat', category: 'Hộp thư nội bộ · Edmicro',
    summary: "CF Chat đưa tin nhắn Zalo và câu hỏi từ cửa sổ hỗ trợ kỳ thi về cùng một hộp thư. Nhân viên có thể nhận hội thoại, trả lời và chuyển tiếp cho đồng nghiệp.",
    features: [
      { title: "Tiếp nhận đa kênh", description: "Tin nhắn từ Zalo đi qua webhook và xuất hiện cùng các cuộc trò chuyện từ phòng thi. Nhân viên có thể lọc theo kênh và xem các yêu cầu đang chờ hỗ trợ." },
      { title: "Bàn giao hội thoại", description: "Nhân viên nhận cuộc trò chuyện từ hàng chờ, thêm nhãn hoặc ghi chú nội bộ và chuyển cho đồng nghiệp khi cần. Lịch sử trao đổi đi cùng hội thoại." },
      { title: "Cập nhật trực tiếp", description: "SSE đưa tin nhắn mới đến hộp thư mà không cần tải lại trang. D1 lưu nội dung hội thoại, còn R2 lưu hình ảnh và tệp đính kèm." },
    ],
    evidence: ['Xem thiết kế hộp thư'],
  },
  'cognitive-atelier': {
    title: 'Cognitive Atelier', category: 'Nền tảng học tập AI',
    summary: "Cognitive Atelier biến tài liệu của người học thành một góc học tập cá nhân. Người học có thể hỏi AI, mở lại đoạn trích dẫn và luyện tập bằng thẻ ghi nhớ hoặc câu hỏi trắc nghiệm.",
    features: [
      { title: "Chọn tài liệu", description: "Người học gom tài liệu theo chủ đề vào sổ tay và chọn nguồn cho từng lần hỏi đáp hoặc tạo bài tập." },
      { title: "Đối chiếu câu trả lời", description: "Qdrant kết hợp tìm kiếm theo nghĩa với tìm từ khóa bằng BM25. Chatbot trả lời dựa trên các đoạn liên quan và cho phép mở trích dẫn để kiểm tra nguồn." },
      { title: "Ôn tập cách quãng", description: "Người học tạo thẻ và bài trắc nghiệm từ tài liệu đã chọn. Thuật toán SM-2 điều chỉnh lịch ôn từng thẻ theo mức độ ghi nhớ." },
    ],
    evidence: ['Lộ trình học · Bản xem thử', 'Lớp học · Dữ liệu mẫu', 'Luyện đọc · Bài tập mẫu'],
  },
  'multi-camera-tracking': {
    title: 'Theo dõi đa camera', category: 'Thị giác máy tính · Tìm kiếm video',
    summary: "Hệ thống giúp người xem tìm những lần một người có thể đã xuất hiện trên nhiều camera. Giao diện sắp xếp kết quả theo thời gian để đối chiếu hình ảnh và xem lại đường di chuyển.",
    features: [
      { title: "Xử lý video", description: "DeepStream tiếp nhận nhiều luồng video. YOLOv8 phát hiện người trong khung hình và bộ theo dõi nối các lần xuất hiện liên tiếp trong cùng một camera." },
      { title: "Tìm hình ảnh tương đồng", description: "OSNet chuyển đặc điểm ngoại hình thành vector. Qdrant tìm các kết quả gần nhất để người xem đối chiếu những lần xuất hiện ở các góc quay khác nhau." },
      { title: "Dựng lại hành trình", description: "Hệ thống ghép kết quả với thời gian và thông tin camera trong PostgreSQL. Giao diện React nhận sự kiện qua WebSocket để cập nhật quỹ đạo trên màn hình." },
    ],
    evidence: ['Sơ đồ kiến trúc trong README của dự án'],
  },
};
