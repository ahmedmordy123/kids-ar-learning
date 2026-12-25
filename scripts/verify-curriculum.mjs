import assert from 'node:assert/strict';
import { CURRICULUM_GRADES, MAGIC_FLASHCARDS, pickStageQuestions } from '../src/curriculum/index.js';
import { validateCurriculum } from '../src/curriculum/schema.js';
import { buildDuelDeck } from '../src/duel/duelDeck.js';

const result = validateCurriculum(CURRICULUM_GRADES);
assert.equal(result.ok, true, `Curriculum validation failed:\n- ${result.errors.join('\n- ')}`);

assert.equal(CURRICULUM_GRADES.length, 3, 'All 3 grades must exist');
for (const grade of CURRICULUM_GRADES) {
  assert.equal(grade.locked, false, `${grade.id} should be unlocked in v2`);
  console.log(`\nChecking ${grade.id} (${grade.stages.length} stages):`);

  for (const stage of grade.stages) {
    const runs = stage.dynamicGenerator ? 20 : 5;
    for (let trial = 0; trial < runs; trial += 1) {
      const picked = pickStageQuestions(stage, 5);
      assert.equal(picked.length, 5, `${stage.id} must pick 5 questions`);

      for (const q of picked) {
        assert.equal(q.options.length, 4, `${stage.id}/${q.id} must have 4 options`);
        const values = new Set(q.options.map((o) => String(o.value)));
        assert.equal(values.size, 4, `${stage.id}/${q.id} options must be unique`);
        const correctCount = q.options.filter((o) => o.isCorrect).length;
        assert.equal(correctCount, 1, `${stage.id}/${q.id} must have exactly 1 correct option`);
      }

      if (stage.mode === 'hybrid-3d-words') {
        assert.equal(picked[0].spawnMode, 'models-3d', 'hybrid round 0 should spawn 3D models');
        assert.equal(picked[1].spawnMode, 'words', 'hybrid round 1 should spawn 3D word cards');
      }
    }
    console.log(
      `  PASS ${stage.id} (${stage.mode} / ${stage.subject}): ${stage.dynamicGenerator ? 'dynamic generator x20' : `${stage.questions.length} static Qs x5`}`
    );
  }
}

assert.ok(MAGIC_FLASHCARDS.length >= 6, 'At least 6 printable AR flashcards required');
const seenCodes = new Set();
for (const card of MAGIC_FLASHCARDS) {
  assert.ok(card.code.startsWith('AR:'), `Flashcard code must start with AR: (${card.code})`);
  assert.equal(seenCodes.has(card.code), false, `Duplicate flashcard code ${card.code}`);
  seenCodes.add(card.code);
  assert.ok(card.nameAr && card.nameEn && card.factAr && card.modelKey, `Flashcard ${card.code} missing fields`);
  assert.equal(card.quizDistractors.length, 3, `Flashcard ${card.code} must have 3 quiz distractors`);
  assert.equal(card.quizDistractors.includes(card.quizAnswer), false, `Flashcard ${card.code} answer inside distractors`);
}
console.log(`\nPASS MAGIC_FLASHCARDS: ${MAGIC_FLASHCARDS.length} printable QR cards verified.`);

for (const gradeId of ['grade-1', 'grade-2', 'grade-3']) {
  for (const topic of ['mixed', 'math', 'english']) {
    const deck = buildDuelDeck({ gradeId, topic, count: 8 });
    assert.ok(deck.length >= 4, `Duel deck ${gradeId}/${topic} must contain >= 4 questions`);
    for (const q of deck) {
      assert.equal(q.options.length, 4, `Duel Q ${q.id} must have 4 options`);
      assert.equal(q.options.filter((o) => o.isCorrect).length, 1, `Duel Q ${q.id} must have exactly 1 correct option`);
    }
  }
}
console.log('PASS buildDuelDeck: verified across all 3 grades (mixed, math, english).');
console.log('ALL V2 CURRICULUM CHECKS PASSED');
