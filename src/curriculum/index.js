import { grade1Pack } from './grade1.js';
import { grade2Pack } from './grade2.js';
import { grade3Pack } from './grade3.js';
import { generateDynamicQuestions } from './mathGenerator.js';

export const CURRICULUM_GRADES = [grade1Pack, grade2Pack, grade3Pack];
export { MAGIC_FLASHCARDS, findFlashcardByCode } from './flashcards.js';

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks shuffled questions for a stage round (static OR dynamic generator),
 * each containing 4 shuffled unique options with exactly 1 correct answer.
 */
export function pickStageQuestions(stage, count = stage.questionsPerRound ?? 5) {
  const rawList = stage.dynamicGenerator
    ? generateDynamicQuestions(stage.dynamicGenerator, count)
    : shuffle(stage.questions).slice(0, Math.min(count, stage.questions.length));

  return rawList.map((q, qIdx) => {
    const chosenDistractors = shuffle(q.distractors).slice(0, 3);
    const rawOptions = shuffle([q.answer, ...chosenDistractors]);

    const options = rawOptions.map((val, idx) => {
      const meta = q.optionMeta ? q.optionMeta[val] || null : null;
      return {
        id: `${q.id}-opt-${idx}-${String(val)}`,
        label: meta?.labelAr ?? String(val),
        value: val,
        isCorrect: String(val) === String(q.answer),
        meta
      };
    });

    let spawnMode = stage.mode;
    if (stage.mode === 'hybrid-3d-words') {
      spawnMode = qIdx % 2 === 0 ? 'models-3d' : 'words';
    }

    return {
      ...q,
      spawnMode,
      options
    };
  });
}
