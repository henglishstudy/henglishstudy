// Factory: initialization and patch order are controlled by main.js.
export default function createPREVIEW_SAMPLE_DATA(__hsDeps){
const PREVIEW_SAMPLE_DATA = {
        courses: [
          {
            id: 'course_c1',
            name: 'English C1',
            totalCourses: 1,
            totalLessons: 3,
            totalSentences: 9,
            lessons: [
              {
                id: 'lesson_c1_1',
                name: 'Ought to, should, there ought to be',
                totalSentences: 4,
                sentences: [
                  {
                    id: 'c1_1_s1',
                    english: 'We ought to take immediate action to protect endangered wildlife.',
                    vietnamese: 'Chúng ta nên hành động ngay lập tức để bảo vệ động vật hoang dã có nguy cơ tuyệt chủng.',
                    image: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect width="640" height="320" rx="18" fill="#E5F0E9"/><circle cx="515" cy="82" r="36" fill="#E5B85C" opacity="0.88"/><path d="M0 248 Q160 180 320 225 T640 205 L640 320 L0 320 Z" fill="#459879" opacity="0.5"/><path d="M0 272 Q200 220 420 262 T640 250 L640 320 L0 320 Z" fill="#28785F"/><g fill="#1D5947"><rect x="108" y="160" width="12" height="72" rx="4"/><circle cx="114" cy="148" r="34"/><rect x="190" y="178" width="10" height="58" rx="4"/><circle cx="195" cy="166" r="26"/></g></svg>'),
                    vocab: ['ought to', 'take immediate action', 'endangered wildlife']
                  },
                  {
                    id: 'c1_1_s2',
                    english: 'There ought to be stricter regulations on industrial carbon emissions.',
                    vietnamese: 'Cần có các quy định nghiêm ngặt hơn về khí thải carbon công nghiệp.',
                    image: '',
                    vocab: ['there ought to be', 'stricter regulations', 'carbon emissions']
                  },
                  {
                    id: 'c1_1_s3',
                    english: 'You should have informed the coordinator before changing the schedule.',
                    vietnamese: 'Lẽ ra bạn nên thông báo cho điều phối viên trước khi thay đổi lịch trình.',
                    image: '',
                    vocab: ['should have informed', 'coordinator']
                  },
                  {
                    id: 'c1_1_s4',
                    english: 'Local communities should collaborate to preserve historical architecture.',
                    vietnamese: 'Các cộng đồng địa phương nên hợp tác để bảo tồn kiến trúc lịch sử.',
                    image: '',
                    vocab: ['collaborate', 'historical architecture']
                  }
                ]
              },
              {
                id: 'lesson_c1_2',
                name: 'Life Stories',
                totalSentences: 3,
                sentences: [
                  {
                    id: 'c1_2_s1',
                    english: 'She overcame numerous obstacles to establish her own research lab.',
                    vietnamese: 'Cô ấy đã vượt qua nhiều trở ngại để thành lập phòng thí nghiệm nghiên cứu của riêng mình.',
                    image: '',
                    vocab: ['overcame numerous obstacles', 'research lab']
                  },
                  {
                    id: 'c1_2_s2',
                    english: 'His lifelong dedication inspired an entire generation of young engineers.',
                    vietnamese: 'Sự cống hiến suốt đời của ông đã truyền cảm hứng cho cả một thế hệ kỹ sư trẻ.',
                    image: '',
                    vocab: ['lifelong dedication', 'inspired']
                  },
                  {
                    id: 'c1_2_s3',
                    english: 'Despite facing early setbacks, they remained determined to succeed.',
                    vietnamese: 'Mặc dù đối mặt với những thất bại ban đầu, họ vẫn kiên định để thành công.',
                    image: '',
                    vocab: ['early setbacks', 'remained determined']
                  }
                ]
              },
              {
                id: 'lesson_c1_3',
                name: 'Environmental Issues',
                totalSentences: 2,
                sentences: [
                  {
                    id: 'c1_3_s1',
                    english: 'Reducing our daily carbon footprint requires mindful consumption habits.',
                    vietnamese: 'Việc giảm dấu chân carbon hằng ngày đòi hỏi thói quen tiêu dùng có ý thức.',
                    image: '',
                    vocab: ['carbon footprint', 'mindful consumption']
                  },
                  {
                    id: 'c1_3_s2',
                    english: 'Renewable energy infrastructure is expanding rapidly across coastal cities.',
                    vietnamese: 'Cơ sở hạ tầng năng lượng tái tạo đang mở rộng nhanh chóng tại các thành phố ven biển.',
                    image: '',
                    vocab: ['renewable energy', 'infrastructure']
                  }
                ]
              }
            ]
          },
          {
            id: 'course_b2',
            name: 'English B2',
            totalLessons: 2,
            totalSentences: 5,
            lessons: [
              {
                id: 'lesson_b2_1',
                name: 'Workplace Communication',
                totalSentences: 3,
                sentences: [
                  {
                    id: 'b2_1_s1',
                    english: 'Clear communication prevents misunderstandings during complex projects.',
                    vietnamese: 'Giao tiếp rõ ràng giúp ngăn ngừa hiểu lầm trong các dự án phức tạp.',
                    image: '',
                    vocab: ['clear communication', 'misunderstandings']
                  },
                  {
                    id: 'b2_1_s2',
                    english: 'Could you clarify the deadline for submitting the quarterly report?',
                    vietnamese: 'Bạn có thể làm rõ hạn chót nộp báo cáo quý được không?',
                    image: '',
                    vocab: ['clarify', 'quarterly report']
                  },
                  {
                    id: 'b2_1_s3',
                    english: 'Constructive feedback helps team members refine their workflow.',
                    vietnamese: 'Phản hồi mang tính xây dựng giúp các thành viên cải thiện quy trình làm việc.',
                    image: '',
                    vocab: ['constructive feedback', 'refine']
                  }
                ]
              },
              {
                id: 'lesson_b2_2',
                name: 'Critical Thinking',
                totalSentences: 2,
                sentences: [
                  {
                    id: 'b2_2_s1',
                    english: 'Students should develop critical thinking skills when evaluating sources.',
                    vietnamese: 'Học sinh nên phát triển kỹ năng tư duy phản biện khi đánh giá nguồn thông tin.',
                    image: '',
                    vocab: ['critical thinking skills', 'evaluating sources']
                  },
                  {
                    id: 'b2_2_s2',
                    english: 'Always verify statistical claims before drawing firm conclusions.',
                    vietnamese: 'Luôn kiểm chứng các tuyên bố thống kê trước khi đưa ra kết luận chắc chắn.',
                    image: '',
                    vocab: ['verify', 'firm conclusions']
                  }
                ]
              }
            ]
          },
          {
            id: 'course_b1',
            name: 'English B1',
            totalLessons: 2,
            totalSentences: 4,
            lessons: [
              {
                id: 'lesson_b1_1',
                name: 'Daily Routines & Habits',
                totalSentences: 2,
                sentences: [
                  {
                    id: 'b1_1_s1',
                    english: 'Drinking enough water every morning boosts your focus.',
                    vietnamese: 'Uống đủ nước mỗi sáng giúp tăng cường sự tập trung của bạn.',
                    image: '',
                    vocab: ['boosts your focus']
                  },
                  {
                    id: 'b1_1_s2',
                    english: 'Consistent short practice sessions yield better results than cramming.',
                    vietnamese: 'Những buổi luyện tập ngắn đều đặn mang lại kết quả tốt hơn việc học dồn.',
                    image: '',
                    vocab: ['consistent', 'yield better results']
                  }
                ]
              },
              {
                id: 'lesson_b1_2',
                name: 'Travel & Culture',
                totalSentences: 2,
                sentences: [
                  {
                    id: 'b1_2_s1',
                    english: 'Exploring local markets offers an authentic glimpse into daily life.',
                    vietnamese: 'Khám phá các khu chợ địa phương mang lại cái nhìn chân thực về đời sống thường ngày.',
                    image: '',
                    vocab: ['authentic glimpse']
                  },
                  {
                    id: 'b1_2_s2',
                    english: 'Learning a few polite phrases always enriches your travel experience.',
                    vietnamese: 'Học một vài câu giao tiếp lịch sự luôn làm phong phú thêm trải nghiệm du lịch.',
                    image: '',
                    vocab: ['enriches']
                  }
                ]
              }
            ]
          }
        ],
        totalCourses: 3,
        totalLessons: 7,
        totalSentences: 18
      };
return PREVIEW_SAMPLE_DATA;
}
