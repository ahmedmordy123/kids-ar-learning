export const grade3Pack = {
  id: 'grade-3',
  titleAr: 'الصف الثالث الابتدائي',
  shortTitleAr: 'تالتة ابتدائي',
  badgeAr: '3 مراحل 🚀',
  locked: false,
  stages: [
    {
      id: 'g3-math',
      titleAr: 'بطل الضرب والقسمة',
      subtitleAr: 'جداول الضرب حتى 9 وقسمة سهلة',
      icon: '🚀',
      mode: 'balloons',
      subject: 'math',
      dynamicGenerator: 'g3-math',
      accentColor: '#339af0',
      shadowColor: '#1971c2',
      questionsPerRound: 5
    },
    {
      id: 'g3-science',
      titleAr: 'علوم وفضاء 3D',
      subtitleAr: 'معلومات شيّقة عن الكواكب والطبيعة',
      icon: '🪐',
      mode: 'balloons',
      subject: 'science',
      accentColor: '#0ca678',
      shadowColor: '#087f5b',
      questionsPerRound: 5,
      questions: [
        {
          id: 'sc1',
          visual: '☀️ 🪐',
          promptAr: 'إيه هو أقرب كوكب للشمس؟',
          spokenAr: 'إيه هو أقرب كوكب للشمس؟',
          visualHint: 'تلميح: أصغر كوكب في المجموعة الشمسية — عطارد!',
          answer: 'عطارد',
          distractors: ['المريخ', 'الأرض', 'زحل']
        },
        {
          id: 'sc2',
          visual: '🔴 🌌',
          promptAr: 'أي كوكب بنسميه «الكوكب الأحمر»؟',
          spokenAr: 'أي كوكب بنسميه الكوكب الأحمر؟',
          visualHint: 'تلميح: لونه أحمر بسبب تربته — المريخ!',
          answer: 'المريخ',
          distractors: ['الزهرة', 'عطارد', 'الأرض']
        },
        {
          id: 'sc3',
          visual: '💡 🌍',
          promptAr: 'إيه هو المصدر الرئيسي للضوء على الأرض؟',
          spokenAr: 'إيه هو المصدر الرئيسي للضوء على الأرض؟',
          visualHint: 'تلميح: بتطلع الصبح وتنور الدنيا كلها!',
          answer: 'الشمس',
          distractors: ['القمر', 'النجوم فقط', 'الغيوم']
        },
        {
          id: 'sc4',
          visual: '🌱 ☀️',
          promptAr: 'النبات بيصنع أكله في أي جزء؟',
          spokenAr: 'النبات بيصنع أكله في أي جزء؟',
          visualHint: 'تلميح: الجزء الأخضر اللي بيمتص ضوء الشمس!',
          answer: 'الأوراق',
          distractors: ['الجذور', 'البذور', 'الزهرة']
        },
        {
          id: 'sc5',
          visual: '🧊 ❄️',
          promptAr: 'لما المية تتجمّد بتتحول لـ حالة إيه؟',
          spokenAr: 'لما المية تتجمد بتتحول لحالة إيه؟',
          visualHint: 'تلميح: بتبقى جامدة زي مكعب التلج!',
          answer: 'صلبة',
          distractors: ['غازية', 'سائلة', 'دخانية']
        },
        {
          id: 'sc6',
          visual: '❤️ 🩺',
          promptAr: 'إيه العضو اللي بيضخ الدم في الجسم كله؟',
          spokenAr: 'إيه العضو اللي بيضخ الدم في الجسم كله؟',
          visualHint: 'تلميح: موجود في صدرنا وبيدق طول الوقت!',
          answer: 'القلب',
          distractors: ['المعدة', 'العين', 'الأسنان']
        },
        {
          id: 'sc7',
          visual: '🐟 🌊',
          promptAr: 'أي حيوان بيتنفس تحت المية بالخياشيم؟',
          spokenAr: 'أي حيوان بيتنفس تحت المية بالخياشيم؟',
          visualHint: 'تلميح: بيعوم في البحر وله زعانف!',
          answer: 'السمكة',
          distractors: ['القطة', 'الأسد', 'البطة']
        },
        {
          id: 'sc8',
          visual: '📅 ✨',
          promptAr: 'الأسبوع فيه كام يوم؟',
          spokenAr: 'الأسبوع فيه كام يوم؟',
          visualHint: 'تلميح: السبت، الأحد، الإثنين، الثلاثاء، الأربعاء، الخميس، الجمعة!',
          answer: '7',
          distractors: ['5', '6', '10']
        }
      ]
    },
    {
      id: 'g3-english',
      titleAr: 'تحدي الإنجليزي السريع',
      subtitleAr: 'الصفات والعكس بالإنجليزي',
      icon: '🏆',
      mode: 'words',
      subject: 'english',
      accentColor: '#e64980',
      shadowColor: '#a61e4d',
      questionsPerRound: 5,
      questions: [
        {
          id: 'g3w1',
          visual: '🐘 ↔️',
          promptAr: 'يعني إيه «كبير» بالإنجليزي؟',
          spokenAr: 'يعني إيه كبير بالإنجليزي؟',
          visualHint: 'تلميح: عكس Small — كلمة من 3 حروف!',
          answer: 'Big',
          speakAnswerEn: 'Big',
          distractors: ['Small', 'Fast', 'Cold']
        },
        {
          id: 'g3w2',
          visual: '🐜 ↔️',
          promptAr: 'يعني إيه «صغير» بالإنجليزي؟',
          spokenAr: 'يعني إيه صغير بالإنجليزي؟',
          visualHint: 'تلميح: عكس Big — بتبدأ بحرف S!',
          answer: 'Small',
          speakAnswerEn: 'Small',
          distractors: ['Big', 'Hot', 'Happy']
        },
        {
          id: 'g3w3',
          visual: '🔥 ↔️',
          promptAr: 'يعني إيه «سخن / حار» بالإنجليزي؟',
          spokenAr: 'يعني إيه سخن بالإنجليزي؟',
          visualHint: 'تلميح: عكس Cold — H O T!',
          answer: 'Hot',
          speakAnswerEn: 'Hot',
          distractors: ['Cold', 'Night', 'Slow']
        },
        {
          id: 'g3w4',
          visual: '🧊 ↔️',
          promptAr: 'يعني إيه «بارد» بالإنجليزي؟',
          spokenAr: 'يعني إيه بارد بالإنجليزي؟',
          visualHint: 'تلميح: عكس Hot — بتبدأ بحرف C!',
          answer: 'Cold',
          speakAnswerEn: 'Cold',
          distractors: ['Hot', 'Fast', 'Big']
        },
        {
          id: 'g3w5',
          visual: '🐆 ⚡',
          promptAr: 'يعني إيه «سريع» بالإنجليزي؟',
          spokenAr: 'يعني إيه سريع بالإنجليزي؟',
          visualHint: 'تلميح: عكس Slow — بتبدأ بحرف F!',
          answer: 'Fast',
          speakAnswerEn: 'Fast',
          distractors: ['Slow', 'Small', 'Night']
        },
        {
          id: 'g3w6',
          visual: '🐢',
          promptAr: 'يعني إيه «بطيء» بالإنجليزي؟',
          spokenAr: 'يعني إيه بطيء بالإنجليزي؟',
          visualHint: 'تلميح: زي السلحفاة — بتبدأ بـ S L!',
          answer: 'Slow',
          speakAnswerEn: 'Slow',
          distractors: ['Fast', 'Happy', 'Hot']
        },
        {
          id: 'g3w7',
          visual: '😄',
          promptAr: 'يعني إيه «سعيد / فرحان» بالإنجليزي؟',
          spokenAr: 'يعني إيه سعيد بالإنجليزي؟',
          visualHint: 'تلميح: Happy birthday — بتبدأ بـ H!',
          answer: 'Happy',
          speakAnswerEn: 'Happy',
          distractors: ['Cold', 'Slow', 'Small']
        },
        {
          id: 'g3w8',
          visual: '🌙',
          promptAr: 'يعني إيه «الليل» بالإنجليزي؟',
          spokenAr: 'يعني إيه الليل بالإنجليزي؟',
          visualHint: 'تلميح: بنقول Good ____ قبل ما ننام!',
          answer: 'Night',
          speakAnswerEn: 'Night',
          distractors: ['Fast', 'Big', 'Hot']
        }
      ]
    }
  ]
};
