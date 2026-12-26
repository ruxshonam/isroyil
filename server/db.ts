import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type {
  Student,
  Teacher,
  Course,
  Lesson,
  User,
  Announcement,
  ExamQuestion,
  ExamAttempt,
  ExamTopicSummary,
  AcademyStats,
  KnowledgeLevel,
} from '../src/types/campus.js';
import { SEED_EXAM_QUESTIONS } from './examQuestions.js';

const JWT_SECRET = process.env.JWT_SECRET || 'campus_ai_academy_secure_jwt_secret_2026';
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DB_FILE = IS_SERVERLESS
  ? path.join('/tmp', 'academy_db.json')
  : path.resolve('data/academy_db.json');
const CURRENT_SCHEMA_VERSION = 5;

interface DatabaseSchema {
  schemaVersion?: number;
  users: Array<User & { passwordHash: string }>;
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
  lessons: Lesson[];
  announcements: Announcement[];
  examQuestions: ExamQuestion[];
  examAttempts: ExamAttempt[];
}

// Initial seed data
function getInitialSeed(): DatabaseSchema {
  const salt = bcrypt.genSaltSync(10);

  const users: Array<User & { passwordHash: string }> = [
    {
      id: 'usr-admin-1',
      email: 'admin@campus.uz',
      name: 'Bosh Administrator',
      role: 'admin',
      phone: '+998 90 123 45 67',
      passwordHash: bcrypt.hashSync('admin123', salt),
      createdAt: '2026-01-15',
    },
    {
      id: 'usr-std-1',
      email: 'student@campus.uz',
      name: 'Muslimbek Aliyev',
      role: 'student',
      phone: '+998 93 456 78 90',
      passwordHash: bcrypt.hashSync('student123', salt),
      createdAt: '2026-02-01',
    },
  ];

  const teachers: Teacher[] = [
    {
      id: 'tch-1',
      firstName: 'Nurasyit',
      lastName: '',
      phone: '+998 91 200 11 22',
      photo: '',
      subject: 'Robototexnika & Grafik Dizayn',
      position: 'Ustoz',
      role: 'teacher',
      specialties: ['Robototexnika', 'Grafik Dizayn', 'Arduino', 'Photoshop'],
      experienceYears: 6,
      experienceText: '6 yillik robototexnika, Arduino va grafik dizayn bo\'yicha amaliy tajriba',
      bio: "Arduino, sensorlar, robot yig'ish hamda zamonaviy grafik dizayn (logo, banner, brending) bo'yicha kuchli amaliy ustoz.",
      assignedCourses: ['crs-robotics', 'crs-design'],
      assignedStudentsCount: 53,
      email: 'nurasyit@campus.uz',
    },
    {
      id: 'tch-2',
      firstName: 'Ruxshona',
      lastName: '',
      phone: '+998 90 333 44 55',
      photo: '',
      subject: 'Canva & Veb Dasturlash',
      position: 'Ustoz',
      role: 'teacher',
      specialties: ['Canva', 'Veb Dasturlash', 'HTML & CSS', 'JavaScript'],
      experienceYears: 5,
      experienceText: '5 yillik Canva dizayn va zamonaviy veb dasturlash (HTML/CSS/JS) bo\'yicha tajriba',
      bio: "Canva da tezkor professional dizaynlar, taqdimotlar hamda HTML, CSS, JavaScript va zamonaviy veb-saytlar yaratish ustozi.",
      assignedCourses: ['crs-design', 'crs-python', 'crs-ai'],
      assignedStudentsCount: 68,
      email: 'ruxshona@campus.uz',
    },
    {
      id: 'tch-3',
      firstName: 'Javlonbek',
      lastName: '',
      phone: '+998 97 777 88 99',
      photo: '',
      subject: 'Qabul qiluvchi',
      position: 'Qabul qiluvchi',
      role: 'receptionist',
      specialties: ['Qabul & Ro\'yxatga olish', 'O\'quvchilar bilan ishlash', 'Maslahat'],
      experienceYears: 4,
      experienceText: '4 yillik ta\'lim markazi boshqaruvi va qabul bo\'limi tajribasi',
      bio: "CAMPUS AI ACADEMY qabul bo'limi mutaxassisi. Yangi o'quvchilarni ro'yxatga olish, kurs tanlashda yordam berish va dars jadvali bo'yicha maslahat beradi.",
      assignedCourses: ['crs-computer'],
      assignedStudentsCount: 160,
      email: 'javlonbek@campus.uz',
    },
  ];

  const courses: Course[] = [
    {
      id: 'crs-robotics',
      slug: 'robotics',
      title: 'Robototexnika va Arduino Mexatronika',
      category: 'Muhandislik & Uskunalar',
      description: 'Arduino mikrokontrollerlari, sensorlar, motor drayverlari va to\'siqlarni aylanib o\'tuvchi aqlli robotlar yaratish.',
      icon: '🤖',
      gradient: 'from-cyan-500 to-blue-600',
      teacherId: 'tch-1',
      teacherName: 'Nurasyit',
      durationWeeks: 12,
      totalLessons: 6,
      enrolledStudentsCount: 28,
      level: 'EASY',
      badge: 'Amaliy Laboratoriyali',
    },
    {
      id: 'crs-ai',
      slug: 'ai',
      title: 'Sun\'iy Intellekt va Prompt Muhandisligi',
      category: 'AI & Data Science',
      description: 'Generativ AI, ChatGPT, Gemini, professional prompt yozish (RTFC), rasm va video generatsiyasi hamda avtomatlashtirish.',
      icon: '🧠',
      gradient: 'from-purple-500 to-pink-600',
      teacherId: 'tch-2',
      teacherName: 'Ruxshona',
      durationWeeks: 10,
      totalLessons: 6,
      enrolledStudentsCount: 34,
      level: 'MEDIUM',
      badge: 'Eng Ommabop Kurs',
    },
    {
      id: 'crs-design',
      slug: 'design',
      title: 'Grafik Dizayn va Canva Studio',
      category: 'Ijodiyot & UI/UX',
      description: 'Photoshop, Canva, 60-30-10 ranglar uyg\'unligi, tipografika, logo, bannerlar va professional portfolio yaratish.',
      icon: '🎨',
      gradient: 'from-amber-500 to-rose-500',
      teacherId: 'tch-1',
      teacherName: 'Nurasyit & Ruxshona',
      durationWeeks: 8,
      totalLessons: 6,
      enrolledStudentsCount: 25,
      level: 'EASY',
      badge: 'Kreativ Dizayn',
    },
    {
      id: 'crs-python',
      slug: 'python',
      title: 'Python & Veb Dasturlash (HTML, CSS, JS)',
      category: 'Dasturlash & Web',
      description: 'Python sintaksisi, algoritmlar hamda zamonaviy HTML, CSS va JavaScript yordamida veb-saytlar yaratish.',
      icon: '💻',
      gradient: 'from-emerald-500 to-teal-600',
      teacherId: 'tch-2',
      teacherName: 'Ruxshona',
      durationWeeks: 16,
      totalLessons: 6,
      enrolledStudentsCount: 42,
      level: 'MEDIUM',
      badge: 'Dasturchilar Tanlovi',
    },
    {
      id: 'crs-computer',
      slug: 'computer',
      title: 'Zamonaviy Kompyuter Savodxonligi & Office Pro',
      category: 'Boshlang\'ich IT & Ofis',
      description: 'Kompyuter qurilmasi, Windows 11, Word rasmiy hujjatlari, Excel formulalari, PowerPoint taqdimotlari va kiberxavfsizlik.',
      icon: '🖥️',
      gradient: 'from-blue-500 to-indigo-600',
      teacherId: 'tch-3',
      teacherName: 'Javlonbek',
      durationWeeks: 6,
      totalLessons: 6,
      enrolledStudentsCount: 31,
      level: 'EASY',
      badge: 'Noldan Boshlovchilar Uchun',
    },
  ];

  // Boshlang'ichda o'quvchilar yo'q — hamma o'zi yoziladi va ro'yxatdan o'tadi.
  const students: Student[] = [];

  const lessons: Lesson[] = [
    // Robotics
    {
      id: 'les-rob-1',
      courseId: 'crs-robotics',
      number: 1,
      title: 'Robototexnikaga kirish va Arduino anatomiyasi',
      subtitle: 'Mikrokontrollerlar, digital va analog pinlar',
      durationMinutes: 45,
      description: 'Robototexnikaning zamonaviy sohalari, Arduino Uno platasi, 14 ta raqamli pin, 6 ta analog kirish va quvvat ta\'minoti.',
      videoUrl: 'https://www.youtube.com/embed/nL34zDTPkcs',
      keyTopics: ['Arduino Uno', 'Digital Pinlar', 'VCC va GND', 'ATmega328P'],
      visualContent: `PIN SXEMASI:
- Digital Pinlar (0-13): Raqamli signallar (0V/5V)
- PWM Pinlar (~3, ~5, ~6, ~9, ~10, ~11)
- Analog Kirish (A0-A5): Sensor signallari`,
      practicalTask: 'Arduino IDE ni kompyuteringizga o\'rnating va bo\'sh eskizni tekshirib ko\'ring.',
      quiz: {
        question: 'Arduino Uno dagi raqamli (Digital) pinlar soni nechta?',
        options: ['8 ta', '14 ta (0 dan 13 gacha)', '6 ta', '20 ta'],
        correctIndex: 1,
        explanation: 'Arduino Uno platasida jami 14 ta raqamli kirish/chiqish pini mavjud.',
      },
    },
    {
      id: 'les-rob-2',
      courseId: 'crs-robotics',
      number: 2,
      title: 'LED chiroqni miltillatish (Blink loyihasi)',
      subtitle: 'pinMode, digitalWrite va delay buyruqlari',
      durationMinutes: 40,
      description: 'LED diod, 220 Om rezistorning vazifasi hamda C++ tilida dastur tuzish.',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      keyTopics: ['LED anod/katod', 'Qarshilik hisobi', 'digitalWrite(HIGH/LOW)', 'delay(1000)'],
      visualContent: `void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`,
      practicalTask: 'SOS signali (3 qisqa, 3 uzun miltillash) chiqaruvchi dastur yozing.',
    },
    {
      id: 'les-rob-3',
      courseId: 'crs-robotics',
      number: 3,
      title: 'HC-SR04 Ultratovush Masofa Sensori',
      subtitle: 'To\'siqqacha bo\'lgan masofani santimetrda o\'lchash',
      durationMinutes: 50,
      description: 'Trigger va Echo pinlari orqali tovush tezligini hisoblash va robot ko\'zi yasash.',
      keyTopics: ['Tovush tezligi (340 m/s)', 'pulseIn()', 'Santimetrga aylantirish', 'Serial Monitor'],
      practicalTask: 'Agar masofa 15 sm dan kam bo\'lsa signal beruvchi radar kodini tuzing.',
    },

    // Python
    {
      id: 'les-py-1',
      courseId: 'crs-python',
      number: 1,
      title: 'Python Sintaksisi va Ilk Dastur',
      subtitle: 'print(), o\'zgaruvchilar va f-stringlar',
      durationMinutes: 40,
      description: 'Python tilining afzalliklari, matn chiqarish, o\'zgaruvchilarga qiymat yuklash va ma\'lumot turlari (int, float, str, bool).',
      videoUrl: 'https://www.youtube.com/embed/kqtD5dpn9C8',
      keyTopics: ['print()', 'O\'zgaruvchilar', 'f-string', 'Ma\'lumot turlari'],
      visualContent: `ism = "Muslimbek"
yosh = 17
print(f"Salom, mening ismim {ism} va men {yosh} yoshdaman!")`,
      practicalTask: 'Foydalanuvchi ismini va yoshini kiritib ekranga chiroyli xabar chiqaruvchi dastur tuzing.',
      quiz: {
        question: 'Python da o\'zgaruvchi e\'lon qilishda qaysi usul to\'g\'ri?',
        options: ['int x = 5', 'var x = 5', 'x = 5', 'let x = 5'],
        correctIndex: 2,
        explanation: 'Python dinamik tiplangan til bo\'lib, to\'g\'ridan-to\'g\'ri nom va tenglik bilan yoziladi.',
      },
    },
    {
      id: 'les-py-2',
      courseId: 'crs-python',
      number: 2,
      title: 'Shartli Operatorlar: if, elif, else',
      subtitle: 'Mantiqiy amallar va qarorlar qabul qilish',
      durationMinutes: 45,
      description: 'Dasturda shartlarni tekshirish, taqqoslash operatorlari (==, !=, >, <) va indentation (surilish) qoidalari.',
      keyTopics: ['if sharti', 'elif va else', 'and / or', 'Indentation (4 probel)'],
      practicalTask: 'Kiritilgan sonning musbat, manfiy yoki nol ekanligini aniqlovchi kod yozing.',
    },
    {
      id: 'les-py-3',
      courseId: 'crs-python',
      number: 3,
      title: 'Sikllar va Ro\'yxatlar (Lists)',
      subtitle: 'for, while, range() va to\'plamlar ustida amallar',
      durationMinutes: 50,
      description: 'Takrorlanuvchi amallar, for sikli, list metodlari (.append, .pop, .len).',
      keyTopics: ['for sikli', 'while sikli', 'list metodlari', 'range()'],
      practicalTask: '1 dan 100 gacha sonlar ichidan faqat toq sonlarni ro\'yxatga yig\'uvchi sikl yozing.',
    },

    // AI
    {
      id: 'les-ai-1',
      courseId: 'crs-ai',
      number: 1,
      title: 'Generativ AI va Til Modellari (LLM) nima?',
      subtitle: 'ChatGPT, Gemini va Claude modellari ishlash prinsipi',
      durationMinutes: 45,
      description: 'Klassik dasturlash bilan sun\'iy intellekt farqi, tokenlar, neyron to\'rlar va kontekst oynasi.',
      keyTopics: ['LLM', 'Tokenlar', 'Neyron tarmoqlar', 'Kontekst'],
      practicalTask: 'Gemini modeliga 3 xil usulda bir xil savol berib natijalarni tahlil qiling.',
    },
    {
      id: 'les-ai-2',
      courseId: 'crs-ai',
      number: 2,
      title: 'Professional Prompt Engineering (RTFC Formula)',
      subtitle: 'Rol, Vazifa, Format, Kontekst va Cheklovlar',
      durationMinutes: 50,
      description: 'Sun\'iy intellektdan yuqori aniqlikdagi professional natija olish sirlari.',
      keyTopics: ['RTFC formula', 'Kontekst', 'Formatlash', 'Rol berish'],
      practicalTask: 'O\'zingiz uchun shaxsiy repetitor vazifasini bajaruvchi tizim prompti yozing.',
    },

    // Design
    {
      id: 'les-des-1',
      courseId: 'crs-design',
      number: 1,
      title: 'Vizual Kompozitsiya va Dizayn Qonunlari',
      subtitle: 'Vizual ierarxiya, Bo\'shliq (Whitespace) va Balans',
      durationMinutes: 40,
      description: 'Inson nigohini to\'g\'ri yo\'naltirish (F-pattern, Z-pattern) va elementlar nisbati.',
      keyTopics: ['Ierarxiya', 'Whitespace', 'Kontrast', 'Grid tizimi'],
      practicalTask: 'Ijtimoiy tarmoqdagi reklama posterini F-pattern bo\'yicha tahlil qiling.',
    },
    {
      id: 'les-des-2',
      courseId: 'crs-design',
      number: 2,
      title: '60-30-10 Ranglar Uyg\'unligi Qoidasi',
      subtitle: 'Psixologiya, Kontrast va WCAG standartlari',
      durationMinutes: 45,
      description: '60% asosiy fon, 30% ikkilamchi bloklar va 10% CTA aksent ranglarini tanlash.',
      keyTopics: ['60-30-10 qoidasi', 'Rang psixologiyasi', 'Kontrast', 'WCAG'],
      practicalTask: 'Restoran brendi uchun 3 ta rangdan iborat mukammal palitra tuzing.',
    },

    // Computer
    {
      id: 'les-com-1',
      courseId: 'crs-computer',
      number: 1,
      title: 'Kompyuter Qurilmasi va Windows 11 Asoslari',
      subtitle: 'CPU, RAM, SSD va fayllarni boshqarish',
      durationMinutes: 40,
      description: 'Kompyuterning fizik qismlari, tezkor va doimiy xotira farqi, papkalar va arxivlash.',
      keyTopics: ['Protsessor', 'RAM va SSD', 'Fayl kengaytmalari', 'Windows 11'],
      practicalTask: 'Ish stolida Campus_Arxiv papkasi ochib, ichida 3 ta mavzuli papka yarating.',
    },
    {
      id: 'les-com-2',
      courseId: 'crs-computer',
      number: 2,
      title: 'Tezkor Tugmalar (Hotkeys) va Excel Formulalari',
      subtitle: 'Ctrl, Win tugmalari va =SUM, =AVERAGE amallari',
      durationMinutes: 50,
      description: 'Sichqonchasiz tez ishlash va Excel jadvallarida hisob-kitob qilish.',
      keyTopics: ['Hotkeys', 'Excel formulalari', '=SUM', '=AVERAGE'],
      practicalTask: 'Excel da 5 ta talabaning imtihon ballari o\'rtacha qiymatini hisoblang.',
    },
  ];

  const announcements: Announcement[] = [
    {
      id: 'anc-1',
      title: 'Oltinko\'l Tuman O\'quvchilari Uchun Yangi Qabul Boshlandi!',
      content: 'Campus AI Academy ning 2026-yilgi bahorgi mavsumiga qabul ochiq deb e\'lon qilindi. 5 ta yo\'nalish bo\'yicha grant o\'rinlari ajratilgan.',
      date: '2026-02-10',
      author: 'Akademiya Ma\'muriyati',
      badge: 'Yangi Kurs',
    },
    {
      id: 'anc-2',
      title: 'Andijon Viloyat Robofest Tanloviga Tayyorgarlik',
      content: 'Robototexnika kursi talabalari o\'rtasida saralash musobaqasi bo\'lib o\'tadi. G\'oliblar viloyat bosqichiga yo\'llanma oladi.',
      date: '2026-02-08',
      author: 'Temur Rashidov',
      badge: 'Musobaqa',
    },
    {
      id: 'anc-3',
      title: 'Sun\'iy Intellekt Bilan Dars O\'tish Tizimi Ishga Tushirildi',
      content: 'Har bir talaba uchun 24/7 rejimda ishlovchi 5 ta shaxsiy AI ustoz faollashtirildi. Ovozli savol-javob imkoniyati mavjud.',
      date: '2026-02-01',
      author: 'IT Boshqaruv',
      badge: 'Muhim',
    },
  ];

  const examQuestions: ExamQuestion[] = SEED_EXAM_QUESTIONS;

  const examAttempts: ExamAttempt[] = [];

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    users,
    students,
    teachers,
    courses,
    lessons,
    announcements,
    examQuestions,
    examAttempts,
  };
}

class DatabaseManager {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadDatabase();
  }

  private loadDatabase(): DatabaseSchema {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed: DatabaseSchema = JSON.parse(raw);

        // Migrate to latest schema: 3 teachers, 120 questions, zero fake students so users register themselves.
        if (!parsed.schemaVersion || parsed.schemaVersion < CURRENT_SCHEMA_VERSION) {
          const freshSeed = getInitialSeed();
          const prevVersion = parsed.schemaVersion || 1;
          parsed.schemaVersion = CURRENT_SCHEMA_VERSION;
          parsed.teachers = freshSeed.teachers;
          parsed.courses = freshSeed.courses.map((c) => ({ ...c, enrolledStudentsCount: 0 }));
          parsed.examQuestions = freshSeed.examQuestions;
          if (prevVersion < 4) {
            parsed.students = [];
            parsed.examAttempts = [];
          }
          this.saveDatabase(parsed);
        }

        return parsed;
      }
    } catch (e) {
      console.warn('Error reading database file, resetting to initial seed:', e);
    }

    const initial = getInitialSeed();
    this.saveDatabase(initial);
    return initial;
  }

  private saveDatabase(dataToSave?: DatabaseSchema) {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to persist database to disk:', err);
    }
  }

  // --- Users & Auth ---
  public findUserByEmail(email: string) {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public findUserById(id: string) {
    const user = this.data.users.find((u) => u.id === id);
    if (!user) return null;
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  public createUser(userData: { email: string; name: string; password: string; role?: 'student' | 'admin' }) {
    if (this.findUserByEmail(userData.email)) {
      throw new Error("Bu elektron pochta bilan foydalanuvchi allaqachon mavjud.");
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(userData.password, salt);
    const newUser = {
      id: `usr-${Date.now()}`,
      email: userData.email,
      name: userData.name,
      role: userData.role || 'student',
      passwordHash,
      createdAt: new Date().toISOString().split('T')[0],
    };

    this.data.users.push(newUser);
    this.saveDatabase();

    const { passwordHash: _, ...safeUser } = newUser;
    return safeUser;
  }

  public verifyPassword(plain: string, hash: string): boolean {
    return bcrypt.compareSync(plain, hash);
  }

  public generateToken(user: User): string {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  public verifyToken(token: string): any {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch {
      return null;
    }
  }

  // --- Students CRUD ---
  public getStudents(filters?: { search?: string; course?: string; level?: string }) {
    let result = [...this.data.students];

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (s) =>
          s.firstName.toLowerCase().includes(q) ||
          s.lastName.toLowerCase().includes(q) ||
          s.phone.includes(q)
      );
    }

    if (filters?.course && filters.course !== 'ALL') {
      result = result.filter((s) => s.courseId === filters.course || s.selectedCourse === filters.course);
    }

    if (filters?.level && filters.level !== 'ALL') {
      result = result.filter((s) => s.level === filters.level);
    }

    return result;
  }

  public getStudentById(id: string) {
    return this.data.students.find((s) => s.id === id);
  }

  public createStudent(input: Omit<Student, 'id' | 'enrollmentDate' | 'points' | 'completedLessons'> & { points?: number }) {
    const courseObj = this.data.courses.find((c) => c.id === input.courseId || c.title === input.selectedCourse);
    const usedSeats = new Set(
      this.data.students.map((s) => s.seatNumber).filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 12)
    );
    let nextSeat: number | null = null;
    for (let i = 1; i <= 12; i++) {
      if (!usedSeats.has(i)) {
        nextSeat = i;
        break;
      }
    }

    const nowTime = new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
    const newStudent: Student = {
      ...input,
      id: `std-${Date.now()}`,
      selectedCourse: courseObj ? courseObj.title : input.selectedCourse,
      courseId: courseObj ? courseObj.id : input.courseId || 'crs-python',
      enrollmentDate: new Date().toISOString().split('T')[0],
      points: input.points || 100,
      completedLessons: [],
      location: input.location || 'entering',
      posture: input.posture || 'walking',
      seatNumber: input.seatNumber !== undefined ? input.seatNumber : nextSeat,
      lastSeenAt: nowTime,
    };

    this.data.students.unshift(newStudent);

    // Update course enrolled count
    if (courseObj) {
      courseObj.enrolledStudentsCount = this.data.students.filter((s) => s.courseId === courseObj.id).length;
    }

    this.saveDatabase();
    return newStudent;
  }

  public updateStudent(id: string, updates: Partial<Student>) {
    const idx = this.data.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Talaba topilmadi");

    const updated = { ...this.data.students[idx], ...updates };
    this.data.students[idx] = updated;
    this.saveDatabase();
    return updated;
  }

  public deleteStudent(id: string) {
    const idx = this.data.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Talaba topilmadi");

    const removed = this.data.students.splice(idx, 1)[0];

    // Decrement course count
    const courseObj = this.data.courses.find((c) => c.id === removed.courseId);
    if (courseObj && courseObj.enrolledStudentsCount > 0) {
      courseObj.enrolledStudentsCount -= 1;
    }

    this.saveDatabase();
    return { success: true, id };
  }

  // --- Teachers CRUD ---
  public getTeachers() {
    return this.data.teachers.map((t) => ({
      ...t,
      assignedStudentsCount:
        t.role === 'receptionist'
          ? this.data.students.length
          : this.data.students.filter((s) => t.assignedCourses?.includes(s.courseId)).length,
    }));
  }

  public getTeacherById(id: string) {
    return this.data.teachers.find((t) => t.id === id);
  }

  public createTeacher(input: Omit<Teacher, 'id' | 'assignedStudentsCount'>) {
    const newTeacher: Teacher = {
      ...input,
      id: `tch-${Date.now()}`,
      assignedStudentsCount: 0,
    };
    this.data.teachers.push(newTeacher);
    this.saveDatabase();
    return newTeacher;
  }

  public updateTeacher(id: string, updates: Partial<Teacher>) {
    const idx = this.data.teachers.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("O'qituvchi topilmadi");

    const updated = { ...this.data.teachers[idx], ...updates };
    this.data.teachers[idx] = updated;
    this.saveDatabase();
    return updated;
  }

  public deleteTeacher(id: string) {
    const idx = this.data.teachers.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("O'qituvchi topilmadi");

    this.data.teachers.splice(idx, 1);
    this.saveDatabase();
    return { success: true, id };
  }

  // --- Courses & Lessons ---
  public getCourses() {
    return this.data.courses.map((c) => ({
      ...c,
      enrolledStudentsCount: this.data.students.filter((s) => s.courseId === c.id).length,
    }));
  }

  public getCourseById(id: string) {
    return this.data.courses.find((c) => c.id === id || c.slug === id);
  }

  public getLessons(courseId?: string) {
    if (courseId) {
      return this.data.lessons.filter((l) => l.courseId === courseId);
    }
    return this.data.lessons;
  }

  public createLesson(input: Omit<Lesson, 'id'>) {
    const newLesson: Lesson = {
      ...input,
      id: `les-${Date.now()}`,
    };
    this.data.lessons.push(newLesson);

    const course = this.data.courses.find((c) => c.id === input.courseId);
    if (course) course.totalLessons += 1;

    this.saveDatabase();
    return newLesson;
  }

  public updateLesson(id: string, updates: Partial<Lesson>) {
    const idx = this.data.lessons.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error("Dars topilmadi");

    const updated = { ...this.data.lessons[idx], ...updates };
    this.data.lessons[idx] = updated;
    this.saveDatabase();
    return updated;
  }

  public deleteLesson(id: string) {
    const idx = this.data.lessons.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error("Dars topilmadi");

    const removed = this.data.lessons.splice(idx, 1)[0];
    const course = this.data.courses.find((c) => c.id === removed.courseId);
    if (course && course.totalLessons > 0) course.totalLessons -= 1;

    this.saveDatabase();
    return { success: true, id };
  }

  public toggleLessonProgress(studentId: string, lessonId: string) {
    const student = this.data.students.find((s) => s.id === studentId || s.userId === studentId);
    if (!student) throw new Error("Talaba topilmadi");

    const completed = student.completedLessons || [];
    const hasCompleted = completed.includes(lessonId);

    if (hasCompleted) {
      student.completedLessons = completed.filter((id: string) => id !== lessonId);
      student.points = Math.max(0, student.points - 25);
    } else {
      student.completedLessons = [...completed, lessonId];
      student.points += 25;
    }

    this.saveDatabase();
    return {
      completedLessons: student.completedLessons,
      points: student.points,
      isCompleted: !hasCompleted,
    };
  }

  // --- Exams & Tests ---
  public getExamTopics(courseId?: string): ExamTopicSummary[] {
    const questions =
      courseId && courseId !== 'ALL'
        ? this.data.examQuestions.filter((q) => q.courseId === courseId)
        : this.data.examQuestions;

    const map = new Map<string, ExamTopicSummary>();
    for (const q of questions) {
      const key = `${q.courseId}::${q.topic}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { topic: q.topic, courseId: q.courseId, count: 1 });
      }
    }
    return Array.from(map.values());
  }

  public getExamQuestions(filters?: {
    courseId?: string;
    difficulty?: KnowledgeLevel | 'ALL';
    topic?: string;
    count?: number;
  }) {
    let questions = [...this.data.examQuestions];

    if (filters?.courseId && filters.courseId !== 'ALL') {
      questions = questions.filter((q) => q.courseId === filters.courseId);
    }
    if (filters?.topic && filters.topic !== 'ALL') {
      questions = questions.filter((q) => q.topic === filters.topic);
    }
    if (filters?.difficulty && filters.difficulty !== 'ALL') {
      questions = questions.filter((q) => q.difficulty === filters.difficulty);
    }

    // Fisher-Yates shuffle so every attempt feels fresh
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    if (filters?.count && filters.count > 0) {
      questions = questions.slice(0, filters.count);
    }

    return questions;
  }

  public recordExamAttempt(attempt: Omit<ExamAttempt, 'id' | 'timestamp'>) {
    const newAttempt: ExamAttempt = {
      ...attempt,
      id: `att-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
    };
    this.data.examAttempts.unshift(newAttempt);

    // Reward points to student
    const student = this.data.students.find((s) => s.id === attempt.studentId || s.userId === attempt.studentId);
    if (student) {
      student.points += attempt.correctAnswers * 20;
    }

    this.saveDatabase();
    return newAttempt;
  }

  public getExamAttempts(studentId?: string) {
    if (studentId) {
      return this.data.examAttempts.filter((a) => a.studentId === studentId);
    }
    return this.data.examAttempts;
  }

  // --- Announcements ---
  public getAnnouncements() {
    return this.data.announcements;
  }

  public createAnnouncement(data: Omit<Announcement, 'id' | 'date'>) {
    const newAnc: Announcement = {
      ...data,
      id: `anc-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    this.data.announcements.unshift(newAnc);
    this.saveDatabase();
    return newAnc;
  }

  // --- Statistics ---
  public getStats(): AcademyStats {
    const totalStudents = this.data.students.length;
    const totalTeachers = this.data.teachers.length;
    const totalCourses = this.data.courses.length;
    const totalLessons = this.data.lessons.length;

    let easyCount = 0;
    let mediumCount = 0;
    let hardCount = 0;

    const courseDistribution: Record<string, number> = {};

    for (const c of this.data.courses) {
      courseDistribution[c.title] = 0;
    }

    for (const s of this.data.students) {
      if (s.level === 'EASY') easyCount++;
      else if (s.level === 'MEDIUM') mediumCount++;
      else if (s.level === 'HARD') hardCount++;

      if (courseDistribution[s.selectedCourse] !== undefined) {
        courseDistribution[s.selectedCourse]++;
      } else {
        courseDistribution[s.selectedCourse] = 1;
      }
    }

    return {
      totalStudents,
      totalTeachers,
      totalCourses,
      totalLessons,
      easyCount,
      mediumCount,
      hardCount,
      courseDistribution,
      newRegistrationsThisMonth: Math.min(totalStudents, 6),
      activeStudents: totalStudents === 0 ? 0 : Math.max(1, Math.round(totalStudents * 0.88)),
    };
  }
}

export const dbManager = new DatabaseManager();
