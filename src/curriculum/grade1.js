const SHAPE_META = {
  sphere: { shape: 'sphere', labelAr: 'كرة', color: '#ff6b6b' },
  cube: { shape: 'cube', labelAr: 'مكعب', color: '#339af0' },
  pyramid: { shape: 'pyramid', labelAr: 'هرم', color: '#ffd43b' },
  cylinder: { shape: 'cylinder', labelAr: 'أسطوانة', color: '#51cf66' },
  star: { shape: 'star', labelAr: 'نجمة', color: '#fcc419' },
  cone: { shape: 'cone', labelAr: 'مخروط', color: '#cc5de8' }
};

function makeShapeQuestion(id, answerKey, colorWordAr, hintAr) {
  const target = SHAPE_META[answerKey];
  const distractors = Object.keys(SHAPE_META).filter((key) => key !== answerKey);
  return {
    id,
    visual: '',
    promptAr: `دَوَّر بالكاميرا واصطاد ال${target.labelAr}!`,
    spokenAr: `دَوَّر بالكاميرا واصطاد ال${target.labelAr} ${colorWordAr}!`,
    visualHint: hintAr,
    answer: answerKey,
    distractors,
    optionMeta: SHAPE_META
  };
}

const ENGLISH_MODEL_META = {
  Apple: { modelKey: 'apple', labelAr: 'Apple', color: '#ff6b6b' },
  Cat: { modelKey: 'cat', labelAr: 'Cat', color: '#ff922b' },
  Sun: { modelKey: 'sun', labelAr: 'Sun', color: '#fcc419' },
  Dog: { modelKey: 'dog', labelAr: 'Dog', color: '#a97142' },
  Fish: { modelKey: 'fish', labelAr: 'Fish', color: '#22b8cf' },
  Car: { modelKey: 'car', labelAr: 'Car', color: '#339af0' },
  Star: { modelKey: 'star', labelAr: 'Star', color: '#ffd43b' },
  Book: { modelKey: 'book', labelAr: 'Book', color: '#5c7cfa' },
  Banana: { modelKey: 'banana', labelAr: 'Banana', color: '#ffe066' },
  House: { modelKey: 'house', labelAr: 'House', color: '#20c997' }
};

export const grade1Pack = {
  id: 'grade-1',
  titleAr: 'الصف الأول الابتدائي',
  shortTitleAr: 'أولى ابتدائي',
  badgeAr: '4 مراحل',
  locked: false,
  stages: [
    {
      id: 'g1-math',
      titleAr: 'مغامرة الأرقام',
      subtitleAr: 'مسائل متجددة للعدّ والجمع والطرح',
      icon: '🎈',
      mode: 'balloons',
      subject: 'math',
      dynamicGenerator: 'g1-math',
      accentColor: '#ff6b6b',
      shadowColor: '#d94848',
      questionsPerRound: 5
    },
    {
      id: 'g1-shapes',
      titleAr: 'صيد الأشكال 3D',
      subtitleAr: 'الأشكال الهندسية والألوان بعيون مرحة',
      icon: '🔷',
      mode: 'shapes',
      subject: 'shapes',
      accentColor: '#22b8cf',
      shadowColor: '#0c8599',
      questionsPerRound: 5,
      questions: [
        makeShapeQuestion('s1', 'sphere', 'الحمرا', 'تلميح: شكلها مدوّر زي الكورة الحمرا!'),
        makeShapeQuestion('s2', 'cube', 'الأزرق', 'تلميح: ليه 6 وشوش مربعة لونه أزرق!'),
        makeShapeQuestion('s3', 'pyramid', 'الأصفر', 'تلميح: عامل زي الهرم لونه أصفر!'),
        makeShapeQuestion('s4', 'cylinder', 'الخضرا', 'تلميح: عاملة زي الكوباية أو العلبة الخضرا!'),
        makeShapeQuestion('s5', 'star', 'الدهبية', 'تلميح: ليها 5 أطراف وبتلمع زي الدهب!'),
        makeShapeQuestion('s6', 'cone', 'البنفسجي', 'تلميح: عامل زي طاقية عيد الميلاد البنفسجي!')
      ]
    },
    {
      id: 'g1-arabic',
      titleAr: 'حروف وكلمات عربي',
      subtitleAr: 'اصطاد الحرف اللي بتبدأ بيه الكلمة',
      icon: '🔤',
      mode: 'balloons',
      subject: 'arabic',
      accentColor: '#20c997',
      shadowColor: '#0ca678',
      questionsPerRound: 5,
      questions: [
        {
          id: 'ar1',
          visual: '🦁 أسد',
          promptAr: 'كلمة «أسد» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة أسد بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: أَسَد — أول حرف عليه همزة (أ)!',
          answer: 'أ',
          distractors: ['ب', 'ت', 'م']
        },
        {
          id: 'ar2',
          visual: '🦆 بطة',
          promptAr: 'كلمة «بطة» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة بطة بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: بَطّة — الحرف اللي تحته نقطة واحدة!',
          answer: 'ب',
          distractors: ['أ', 'ن', 'س']
        },
        {
          id: 'ar3',
          visual: '🍎 تفاحة',
          promptAr: 'كلمة «تفاحة» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة تفاحة بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: تُفّاحة — الحرف اللي فوقه نقطتين!',
          answer: 'ت',
          distractors: ['ب', 'ج', 'ق']
        },
        {
          id: 'ar4',
          visual: '🐪 جمل',
          promptAr: 'كلمة «جمل» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة جمل بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: جَمَل — الحرف اللي في بطنه نقطة!',
          answer: 'ج',
          distractors: ['ح', 'ش', 'و']
        },
        {
          id: 'ar5',
          visual: '🐟 سمكة',
          promptAr: 'كلمة «سمكة» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة سمكة بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: سَمَكة — عنده 3 سنون ومن غير نقط!',
          answer: 'س',
          distractors: ['ش', 'ن', 'ب']
        },
        {
          id: 'ar6',
          visual: '☀️ شمس',
          promptAr: 'كلمة «شمس» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة شمس بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: شَمس — زي السين بس فوقه 3 نقط!',
          answer: 'ش',
          distractors: ['س', 'ق', 'م']
        },
        {
          id: 'ar7',
          visual: '🌙 قمر',
          promptAr: 'كلمة «قمر» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة قمر بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: قَمَر — دايرة فوقها نقطتين!',
          answer: 'ق',
          distractors: ['و', 'ت', 'أ']
        },
        {
          id: 'ar8',
          visual: '🍌 موزة',
          promptAr: 'كلمة «موزة» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة موزة بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: مَوزة — أول صوت هو مِيم!',
          answer: 'م',
          distractors: ['ن', 'ب', 'ج']
        },
        {
          id: 'ar9',
          visual: '⭐ نجمة',
          promptAr: 'كلمة «نجمة» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة نجمة بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: نَجمة — طبق صغير فوقه نقطة واحدة!',
          answer: 'ن',
          distractors: ['ت', 'م', 'س']
        },
        {
          id: 'ar10',
          visual: '🌸 وردة',
          promptAr: 'كلمة «وردة» بتبدأ بحرف إيه؟',
          spokenAr: 'كلمة وردة بتبدأ بحرف إيه؟',
          visualHint: 'تلميح: وَردة — أول حرف هو وَاو!',
          answer: 'و',
          distractors: ['ق', 'أ', 'ش']
        }
      ]
    },
    {
      id: 'g1-english',
      titleAr: 'كلمات إنجليزي 3D',
      subtitleAr: 'مجسمات حقيقية وكروت كلمات بالصوت',
      icon: '🍎',
      mode: 'hybrid-3d-words',
      subject: 'english',
      accentColor: '#845ef7',
      shadowColor: '#5f3dc4',
      questionsPerRound: 5,
      questions: [
        {
          id: 'w1',
          visual: '🍎',
          promptAr: 'يعني إيه «تفاحة» بالإنجليزي؟',
          spokenAr: 'فين التفاحة بالإنجليزي؟ Apple',
          visualHint: 'تلميح: بتبدأ بحرف A — Apple!',
          answer: 'Apple',
          speakAnswerEn: 'Apple',
          distractors: ['Cat', 'Sun', 'Car'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w2',
          visual: '🐱',
          promptAr: 'يعني إيه «قطة» بالإنجليزي؟',
          spokenAr: 'فين القطة بالإنجليزي؟ Cat',
          visualHint: 'تلميح: كلمة من 3 حروف بتبدأ بـ C!',
          answer: 'Cat',
          speakAnswerEn: 'Cat',
          distractors: ['Dog', 'Fish', 'Book'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w3',
          visual: '☀️',
          promptAr: 'يعني إيه «شمس» بالإنجليزي؟',
          spokenAr: 'فين الشمس بالإنجليزي؟ Sun',
          visualHint: 'تلميح: لونها أصفر وبتبدأ بـ S!',
          answer: 'Sun',
          speakAnswerEn: 'Sun',
          distractors: ['Star', 'House', 'Apple'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w4',
          visual: '🐶',
          promptAr: 'يعني إيه «كلب» بالإنجليزي؟',
          spokenAr: 'فين الكلب بالإنجليزي؟ Dog',
          visualHint: 'تلميح: بتبدأ بحرف D — Dog!',
          answer: 'Dog',
          speakAnswerEn: 'Dog',
          distractors: ['Cat', 'Banana', 'Car'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w5',
          visual: '🐟',
          promptAr: 'يعني إيه «سمكة» بالإنجليزي؟',
          spokenAr: 'فين السمكة بالإنجليزي؟ Fish',
          visualHint: 'تلميح: بتعوم في المية وبتبدأ بـ F!',
          answer: 'Fish',
          speakAnswerEn: 'Fish',
          distractors: ['Book', 'Sun', 'House'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w6',
          visual: '🚗',
          promptAr: 'يعني إيه «عربية» بالإنجليزي؟',
          spokenAr: 'فين العربية بالإنجليزي؟ Car',
          visualHint: 'تلميح: بتبدأ بـ C وآخرها R!',
          answer: 'Car',
          speakAnswerEn: 'Car',
          distractors: ['Star', 'Dog', 'Banana'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w7',
          visual: '⭐',
          promptAr: 'يعني إيه «نجمة» بالإنجليزي؟',
          spokenAr: 'فين النجمة بالإنجليزي؟ Star',
          visualHint: 'تلميح: بتلمع بالليل وبتبدأ بـ S T!',
          answer: 'Star',
          speakAnswerEn: 'Star',
          distractors: ['Sun', 'Apple', 'Fish'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w8',
          visual: '📘',
          promptAr: 'يعني إيه «كتاب» بالإنجليزي؟',
          spokenAr: 'فين الكتاب بالإنجليزي؟ Book',
          visualHint: 'تلميح: بنقرا فيه وبيبدأ بـ B!',
          answer: 'Book',
          speakAnswerEn: 'Book',
          distractors: ['House', 'Cat', 'Car'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w9',
          visual: '🍌',
          promptAr: 'يعني إيه «موزة» بالإنجليزي؟',
          spokenAr: 'فين الموزة بالإنجليزي؟ Banana',
          visualHint: 'تلميح: صفرا وطويلة وبتبدأ بـ B!',
          answer: 'Banana',
          speakAnswerEn: 'Banana',
          distractors: ['Apple', 'Star', 'Dog'],
          optionMeta: ENGLISH_MODEL_META
        },
        {
          id: 'w10',
          visual: '🏠',
          promptAr: 'يعني إيه «بيت» بالإنجليزي؟',
          spokenAr: 'فين البيت بالإنجليزي؟ House',
          visualHint: 'تلميح: بنعيش فيه وبيبدأ بـ H!',
          answer: 'House',
          speakAnswerEn: 'House',
          distractors: ['Book', 'Fish', 'Sun'],
          optionMeta: ENGLISH_MODEL_META
        }
      ]
    }
  ]
};
