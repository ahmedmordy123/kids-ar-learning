export const MAGIC_FLASHCARDS = [
  {
    code: 'AR:apple',
    modelKey: 'apple',
    emoji: '🍎',
    nameAr: 'تفاحة',
    nameEn: 'Apple',
    factAr: 'التفاح غني بالفيتامينات والألياف وبيساعد الجسم يفضل نشيط وصحي كل يوم!',
    accentColor: '#ff6b6b',
    quizPromptAr: 'يعني إيه «تفاحة» بالإنجليزي؟',
    quizAnswer: 'Apple',
    quizDistractors: ['Cat', 'Car', 'Sun']
  },
  {
    code: 'AR:cat',
    modelKey: 'cat',
    emoji: '🐱',
    nameAr: 'قطة',
    nameEn: 'Cat',
    factAr: 'القطة حيوان أليف ذكي، تقدر تسمع أصوات خفيفة جدًا وتنام ساعات طويلة عشان تستريح.',
    accentColor: '#ff922b',
    quizPromptAr: 'القطة بتبدأ بحرف إيه في العربي؟',
    quizAnswer: 'ق',
    quizDistractors: ['ب', 'ت', 'س']
  },
  {
    code: 'AR:sun',
    modelKey: 'sun',
    emoji: '☀️',
    nameAr: 'شمس',
    nameEn: 'Sun',
    factAr: 'الشمس نجم ضخم بيِدّي الأرض الضوء والدفء ويساعد النباتات تكبر وتطلع الأكسجين.',
    accentColor: '#fcc419',
    quizPromptAr: 'الشمس مصدر مهم لـ إيه؟',
    quizAnswer: 'الضوء والدفء',
    quizDistractors: ['الثلج', 'الظلام', 'المطر فقط']
  },
  {
    code: 'AR:car',
    modelKey: 'car',
    emoji: '🚗',
    nameAr: 'عربية',
    nameEn: 'Car',
    factAr: 'العربية وسيلة مواصلات لها 4 عجلات، ودايمًا لازم نربط حزام الأمان وإحنا راكبينها!',
    accentColor: '#339af0',
    quizPromptAr: 'يعني إيه «عربية» بالإنجليزي؟',
    quizAnswer: 'Car',
    quizDistractors: ['House', 'Star', 'Book']
  },
  {
    code: 'AR:house',
    modelKey: 'house',
    emoji: '🏠',
    nameAr: 'بيت',
    nameEn: 'House',
    factAr: 'البيت هو المكان الدافئ اللي بيجمع العيلة ويحمينا من الحر والبرد والمطر.',
    accentColor: '#20c997',
    quizPromptAr: 'يعني إيه «بيت» بالإنجليزي؟',
    quizAnswer: 'House',
    quizDistractors: ['Cat', 'Apple', 'Sun']
  },
  {
    code: 'AR:star',
    modelKey: 'star',
    emoji: '⭐',
    nameAr: 'نجمة',
    nameEn: 'Star',
    factAr: 'النجوم بتلمع في السماء بالليل لأنها كرات ضخمة من الغاز الساخن المضيء بعيد جدًا عننا.',
    accentColor: '#845ef7',
    quizPromptAr: 'يعني إيه «نجمة» بالإنجليزي؟',
    quizAnswer: 'Star',
    quizDistractors: ['Car', 'Apple', 'House']
  }
];

export function findFlashcardByCode(code) {
  if (!code) return null;
  const normalized = String(code).trim().toLowerCase();
  return MAGIC_FLASHCARDS.find((c) => c.code.toLowerCase() === normalized) || null;
}
