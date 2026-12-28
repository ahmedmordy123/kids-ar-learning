import { CURRICULUM_GRADES, pickStageQuestions } from '../curriculum/index.js';

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds a balanced, normalized question deck for Duel Arena
 * (10 rounds by default, 4 unique options per round, exactly 1 correct).
 */
export function buildDuelDeck({ gradeId = 'grade-1', topic = 'mixed', count = 10 } = {}) {
  const grade = CURRICULUM_GRADES.find((g) => g.id === gradeId) || CURRICULUM_GRADES[0];

  const eligibleStages = grade.stages.filter((stage) => {
    if (stage.mode === 'shapes') return false; // Shapes require 3D geometry inspection, not split buttons
    if (topic === 'mixed') return true;
    return stage.subject === topic;
  });

  const poolStages = eligibleStages.length > 0 ? eligibleStages : grade.stages.filter((s) => s.mode !== 'shapes');
  const perStage = Math.max(4, Math.ceil((count + 4) / Math.max(1, poolStages.length)));

  const gathered = [];
  const seenKeys = new Set();

  for (const stage of poolStages) {
    const qs = pickStageQuestions(stage, perStage);
    for (const q of qs) {
      const dedupKey = `${stage.id}:${q.visual}:${q.promptAr}:${q.answer}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);

      gathered.push({
        id: `duel-${stage.id}-${q.id}-${gathered.length}`,
        subject: stage.subject,
        visual: q.visual || '',
        promptAr: q.promptAr,
        spokenAr: q.spokenAr,
        visualHint: q.visualHint || '',
        options: q.options.map((o, idx) => ({
          id: `${q.id}-d-${idx}`,
          label: String(o.label),
          value: String(o.value),
          isCorrect: Boolean(o.isCorrect)
        }))
      });
    }
  }

  return shuffle(gathered).slice(0, Math.min(count, gathered.length));
}
