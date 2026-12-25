function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeNumericDistractors(answer, { min = 0, max = 99, spread = 4 } = {}) {
  const set = new Set();
  const offsets = [-spread, -3, -2, -1, 1, 2, 3, spread, 5, -5, 10, -10];
  let safety = 0;

  while (set.size < 3 && safety < 60) {
    safety += 1;
    const delta = offsets[Math.floor(Math.random() * offsets.length)];
    const candidate = answer + delta;
    if (candidate !== answer && candidate >= min && candidate <= max) {
      set.add(candidate);
    }
  }

  let fallback = Math.max(min, answer + 1);
  while (set.size < 3) {
    if (fallback !== answer) set.add(fallback);
    fallback += 1;
  }

  return Array.from(set).slice(0, 3);
}

const COUNT_EMOJIS = ['🍎', '⭐', '🍊', '🎈', '🌸', '🍓'];

function repeatEmoji(emoji, n) {
  return Array(Math.max(1, n)).fill(emoji).join(' ');
}

/**
 * Generates fresh Grade-1 math challenges (counting, addition, subtraction).
 */
export function generateGrade1Math(count = 5) {
  const questions = [];
  const usedKeys = new Set();

  for (let i = 0; i < count; i += 1) {
    const kind = i === 0 ? 'count' : i % 2 === 1 ? 'add' : 'sub';
    let q = null;
    let tries = 0;

    while (!q && tries < 20) {
      tries += 1;
      if (kind === 'count') {
        const n = randInt(3, 9);
        const emoji = COUNT_EMOJIS[randInt(0, COUNT_EMOJIS.length - 1)];
        const key = `c-${n}-${emoji}`;
        if (usedKeys.has(key)) continue;
        usedKeys.add(key);
        q = {
          id: `g1m-${i}-${Date.now()}-${tries}`,
          visual: repeatEmoji(emoji, n),
          promptAr: 'عدّ الأشكال واصطاد البالونة الصح!',
          spokenAr: 'عدّ الأشكال اللي قدامك، واصطاد البالونة اللي عليها الرقم الصح!',
          visualHint: `تلميح: عدّ واحدة واحدة (${Array.from({ length: n }, (_, k) => k + 1).join(' - ')})`,
          answer: n,
          distractors: makeNumericDistractors(n, { min: 1, max: 14, spread: 3 })
        };
      } else if (kind === 'add') {
        const a = randInt(2, 9);
        const b = randInt(1, Math.min(8, 16 - a));
        const ans = a + b;
        const key = `a-${a}-${b}`;
        if (usedKeys.has(key)) continue;
        usedKeys.add(key);
        q = {
          id: `g1m-${i}-${Date.now()}-${tries}`,
          visual: `${a} + ${b} = ؟`,
          promptAr: `${a} زائد ${b} يساوي كام؟`,
          spokenAr: `${a} زائد ${b} يساوي كام؟`,
          visualHint: `${repeatEmoji('🍎', Math.min(a, 9))} + ${repeatEmoji('🍎', Math.min(b, 8))}`,
          answer: ans,
          distractors: makeNumericDistractors(ans, { min: 1, max: 20, spread: 3 })
        };
      } else {
        const a = randInt(5, 12);
        const b = randInt(1, a - 1);
        const ans = a - b;
        const key = `s-${a}-${b}`;
        if (usedKeys.has(key)) continue;
        usedKeys.add(key);
        q = {
          id: `g1m-${i}-${Date.now()}-${tries}`,
          visual: `${a} - ${b} = ؟`,
          promptAr: `${a} ناقص ${b} يساوي كام؟`,
          spokenAr: `${a} ناقص ${b} يساوي كام؟`,
          visualHint: `معاك ${repeatEmoji('⭐', Math.min(a, 10))} • شيل منهم ${b}`,
          answer: ans,
          distractors: makeNumericDistractors(ans, { min: 0, max: 15, spread: 3 })
        };
      }
    }

    if (q) questions.push(q);
  }

  return questions;
}

/**
 * Generates fresh Grade-2 math challenges (addition & subtraction up to 50).
 */
export function generateGrade2Math(count = 5) {
  const questions = [];
  const used = new Set();

  for (let i = 0; i < count; i += 1) {
    const isAdd = i % 2 === 0;
    let q = null;
    let tries = 0;

    while (!q && tries < 25) {
      tries += 1;
      if (isAdd) {
        const a = randInt(11, 32);
        const b = randInt(4, 18);
        const ans = a + b;
        const key = `g2a-${a}-${b}`;
        if (used.has(key)) continue;
        used.add(key);
        const onesA = a % 10;
        const onesB = b % 10;
        q = {
          id: `g2m-${i}-${Date.now()}-${tries}`,
          visual: `${a} + ${b} = ؟`,
          promptAr: `احسب ناتج ${a} + ${b}`,
          spokenAr: `${a} زائد ${b} يساوي كام؟`,
          visualHint: `تلميح: اجمع الآحاد الأول (${onesA} + ${onesB}) وبعدين العشرات!`,
          answer: ans,
          distractors: makeNumericDistractors(ans, { min: 10, max: 60, spread: 4 })
        };
      } else {
        const a = randInt(20, 48);
        const b = randInt(5, 19);
        const ans = a - b;
        const key = `g2s-${a}-${b}`;
        if (used.has(key)) continue;
        used.add(key);
        q = {
          id: `g2m-${i}-${Date.now()}-${tries}`,
          visual: `${a} - ${b} = ؟`,
          promptAr: `احسب ناتج ${a} - ${b}`,
          spokenAr: `${a} ناقص ${b} يساوي كام؟`,
          visualHint: `تلميح: عدّ من ${b} لحد ما توصل لـ ${a}!`,
          answer: ans,
          distractors: makeNumericDistractors(ans, { min: 1, max: 50, spread: 4 })
        };
      }
    }

    if (q) questions.push(q);
  }

  return questions;
}

/**
 * Generates Grade-2 intro multiplication (tables 2, 3, 4, 5).
 */
export function generateGrade2Multiply(count = 5) {
  const questions = [];
  const used = new Set();

  for (let i = 0; i < count; i += 1) {
    let q = null;
    let tries = 0;
    while (!q && tries < 25) {
      tries += 1;
      const a = randInt(2, 5);
      const b = randInt(2, 6);
      const ans = a * b;
      const key = `g2x-${a}-${b}`;
      if (used.has(key)) continue;
      used.add(key);

      const groups = Array.from({ length: a }, () => repeatEmoji('⭐', b)).join('  |  ');
      q = {
        id: `g2x-${i}-${Date.now()}-${tries}`,
        visual: `${a} × ${b} = ؟`,
        promptAr: `${a} في ${b} يساوي كام؟`,
        spokenAr: `${a} في ${b} يساوي كام؟`,
        visualHint: `${a} مجموعات كل واحدة فيها ${b}: ${groups}`,
        answer: ans,
        distractors: makeNumericDistractors(ans, { min: 2, max: 35, spread: 4 })
      };
    }
    if (q) questions.push(q);
  }

  return questions;
}

/**
 * Generates Grade-3 multiplication (tables 3..9) and exact integer division.
 */
export function generateGrade3Math(count = 5) {
  const questions = [];
  const used = new Set();

  for (let i = 0; i < count; i += 1) {
    const isMul = i % 2 === 0;
    let q = null;
    let tries = 0;

    while (!q && tries < 30) {
      tries += 1;
      const a = randInt(3, 9);
      const b = randInt(2, 9);
      const product = a * b;

      if (isMul) {
        const key = `g3x-${a}-${b}`;
        if (used.has(key)) continue;
        used.add(key);
        q = {
          id: `g3m-${i}-${Date.now()}-${tries}`,
          visual: `${a} × ${b} = ؟`,
          promptAr: `احسب حاصل ضرب ${a} × ${b}`,
          spokenAr: `${a} في ${b} يساوي كام؟`,
          visualHint: `تلميح: اجمع ${a} على نفسها ${b} مرات!`,
          answer: product,
          distractors: makeNumericDistractors(product, { min: 4, max: 90, spread: 6 })
        };
      } else {
        const key = `g3d-${product}-${a}`;
        if (used.has(key)) continue;
        used.add(key);
        q = {
          id: `g3m-${i}-${Date.now()}-${tries}`,
          visual: `${product} ÷ ${a} = ؟`,
          promptAr: `احسب ناتج قسمة ${product} ÷ ${a}`,
          spokenAr: `${product} على ${a} يساوي كام؟`,
          visualHint: `تلميح: إيه الرقم اللي تضربه في ${a} يديك ${product}؟`,
          answer: b,
          distractors: makeNumericDistractors(b, { min: 1, max: 12, spread: 2 })
        };
      }
    }

    if (q) questions.push(q);
  }

  return questions;
}

export function generateDynamicQuestions(generatorId, count = 5) {
  switch (generatorId) {
    case 'g1-math':
      return generateGrade1Math(count);
    case 'g2-math':
      return generateGrade2Math(count);
    case 'g2-multiply':
      return generateGrade2Multiply(count);
    case 'g3-math':
      return generateGrade3Math(count);
    default:
      throw new Error(`Unknown dynamicGenerator: ${generatorId}`);
  }
}
