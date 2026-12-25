export const grade2Pack = {
  id: 'grade-2',
  titleAr: 'الصف الثاني الابتدائي',
  shortTitleAr: 'تانية ابتدائي',
  badgeAr: '3 مراحل ✨',
  locked: false,
  stages: [
    {
      id: 'g2-math',
      titleAr: 'جمع وطرح الأبطال',
      subtitleAr: 'مسائل متجددة لحد رقم 50',
      icon: '➕',
      mode: 'balloons',
      subject: 'math',
      dynamicGenerator: 'g2-math',
      accentColor: '#ff922b',
      shadowColor: '#e8590c',
      questionsPerRound: 5
    },
    {
      id: 'g2-multiply',
      titleAr: 'بداية جدول الضرب',
      subtitleAr: 'جداول 2 و3 و4 و5 بشكل بصري سهل',
      icon: '✖️',
      mode: 'balloons',
      subject: 'math',
      dynamicGenerator: 'g2-multiply',
      accentColor: '#f06595',
      shadowColor: '#c2255c',
      questionsPerRound: 5
    },
    {
      id: 'g2-english',
      titleAr: 'كلمات إنجليزي (تانية)',
      subtitleAr: 'حيوانات وألوان وأدوات المدرسة',
      icon: '🦁',
      mode: 'words',
      subject: 'english',
      accentColor: '#7950f2',
      shadowColor: '#5f3dc4',
      questionsPerRound: 5,
      questions: [
        {
          id: 'g2w1',
          visual: '🦁',
          promptAr: 'يعني إيه «أسد» بالإنجليزي؟',
          spokenAr: 'يعني إيه أسد بالإنجليزي؟',
          visualHint: 'تلميح: ملك الغابة بيبدأ بحرف L!',
          answer: 'Lion',
          speakAnswerEn: 'Lion',
          distractors: ['Bird', 'Tree', 'Milk']
        },
        {
          id: 'g2w2',
          visual: '🐦',
          promptAr: 'يعني إيه «عصفور / طائر» بالإنجليزي؟',
          spokenAr: 'يعني إيه عصفور بالإنجليزي؟',
          visualHint: 'تلميح: بيطير في السماء وبيبدأ بـ B!',
          answer: 'Bird',
          speakAnswerEn: 'Bird',
          distractors: ['Ball', 'Bag', 'Red']
        },
        {
          id: 'g2w3',
          visual: '🌳',
          promptAr: 'يعني إيه «شجرة» بالإنجليزي؟',
          spokenAr: 'يعني إيه شجرة بالإنجليزي؟',
          visualHint: 'تلميح: خضرا وطويلة وبتبدأ بـ T!',
          answer: 'Tree',
          speakAnswerEn: 'Tree',
          distractors: ['Pen', 'Blue', 'Lion']
        },
        {
          id: 'g2w4',
          visual: '🔴',
          promptAr: 'يعني إيه اللون «الأحمر» بالإنجليزي؟',
          spokenAr: 'يعني إيه اللون الأحمر بالإنجليزي؟',
          visualHint: 'تلميح: لون الفراولة — كلمة من 3 حروف!',
          answer: 'Red',
          speakAnswerEn: 'Red',
          distractors: ['Blue', 'Green', 'Bag']
        },
        {
          id: 'g2w5',
          visual: '🔵',
          promptAr: 'يعني إيه اللون «الأزرق» بالإنجليزي؟',
          spokenAr: 'يعني إيه اللون الأزرق بالإنجليزي؟',
          visualHint: 'تلميح: لون السماء والبحر — بيبدأ بـ B!',
          answer: 'Blue',
          speakAnswerEn: 'Blue',
          distractors: ['Red', 'Green', 'Ball']
        },
        {
          id: 'g2w6',
          visual: '🟢',
          promptAr: 'يعني إيه اللون «الأخضر» بالإنجليزي؟',
          spokenAr: 'يعني إيه اللون الأخضر بالإنجليزي؟',
          visualHint: 'تلميح: لون الشجر والعشب — بيبدأ بـ G!',
          answer: 'Green',
          speakAnswerEn: 'Green',
          distractors: ['Blue', 'Red', 'Tree']
        },
        {
          id: 'g2w7',
          visual: '🖊️',
          promptAr: 'يعني إيه «قلم جاف» بالإنجليزي؟',
          spokenAr: 'يعني إيه قلم بالإنجليزي؟',
          visualHint: 'تلميح: بنكتب بيه — كلمة من 3 حروف بتبدأ بـ P!',
          answer: 'Pen',
          speakAnswerEn: 'Pen',
          distractors: ['Bag', 'Milk', 'Bird']
        },
        {
          id: 'g2w8',
          visual: '🎒',
          promptAr: 'يعني إيه «شنطة» بالإنجليزي؟',
          spokenAr: 'يعني إيه شنطة بالإنجليزي؟',
          visualHint: 'تلميح: بنشيل فيها الكتب — B A G!',
          answer: 'Bag',
          speakAnswerEn: 'Bag',
          distractors: ['Ball', 'Pen', 'Lion']
        },
        {
          id: 'g2w9',
          visual: '🥛',
          promptAr: 'يعني إيه «لبن / حليب» بالإنجليزي؟',
          spokenAr: 'يعني إيه لبن بالإنجليزي؟',
          visualHint: 'تلميح: أبيض ومفيد وبيبدأ بـ M!',
          answer: 'Milk',
          speakAnswerEn: 'Milk',
          distractors: ['Tree', 'Red', 'Pen']
        },
        {
          id: 'g2w10',
          visual: '⚽',
          promptAr: 'يعني إيه «كرة» بالإنجليزي؟',
          spokenAr: 'يعني إيه كرة بالإنجليزي؟',
          visualHint: 'تلميح: بنلعب بيها — بتبدأ بـ B وآخرها L L!',
          answer: 'Ball',
          speakAnswerEn: 'Ball',
          distractors: ['Bird', 'Bag', 'Blue']
        }
      ]
    }
  ]
};
