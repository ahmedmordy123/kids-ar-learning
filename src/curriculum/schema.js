const VALID_MODES = new Set(['balloons', 'shapes', 'words', 'models-3d', 'hybrid-3d-words']);
const VALID_SUBJECTS = new Set(['math', 'shapes', 'arabic', 'english', 'science', 'flashcards']);

/**
 * Validates all curriculum grades, stages, static questions, and dynamic generators.
 */
export function validateCurriculum(grades) {
  const errors = [];

  if (!Array.isArray(grades) || grades.length === 0) {
    return { ok: false, errors: ['CURRICULUM_GRADES must be a non-empty array'] };
  }

  for (const grade of grades) {
    if (!grade?.id || !grade?.titleAr) {
      errors.push(`Grade is missing id or titleAr: ${JSON.stringify(grade)}`);
      continue;
    }

    if (grade.locked) continue;

    if (!Array.isArray(grade.stages) || grade.stages.length === 0) {
      errors.push(`Unlocked grade "${grade.id}" must contain at least one stage`);
      continue;
    }

    const stageIds = new Set();

    for (const stage of grade.stages) {
      if (!stage?.id || !stage?.titleAr || !stage?.subtitleAr || !stage?.icon || !stage?.accentColor) {
        errors.push(`Stage in "${grade.id}" is missing required display fields: ${stage?.id}`);
        continue;
      }

      if (stageIds.has(stage.id)) {
        errors.push(`Duplicate stage id "${stage.id}" in grade "${grade.id}"`);
      }
      stageIds.add(stage.id);

      if (!VALID_MODES.has(stage.mode)) {
        errors.push(`Stage "${stage.id}" has unsupported mode "${stage.mode}"`);
      }

      if (!VALID_SUBJECTS.has(stage.subject)) {
        errors.push(`Stage "${stage.id}" has invalid subject "${stage.subject}"`);
      }

      if (stage.dynamicGenerator) {
        // Validated dynamically at runtime / verify script
        continue;
      }

      if (!Array.isArray(stage.questions) || stage.questions.length < 4) {
        errors.push(`Stage "${stage.id}" must have at least 4 questions`);
        continue;
      }

      const questionIds = new Set();

      for (const q of stage.questions) {
        const prefix = `Question "${q?.id}" in stage "${stage.id}"`;
        if (!q?.id || !q?.promptAr || !q?.spokenAr || q.answer === undefined || q.answer === null) {
          errors.push(`${prefix} is missing id, promptAr, spokenAr, or answer`);
          continue;
        }
        if (questionIds.has(q.id)) {
          errors.push(`${prefix} has duplicate id`);
        }
        questionIds.add(q.id);

        if (!Array.isArray(q.distractors) || q.distractors.length < 3) {
          errors.push(`${prefix} must have at least 3 distractors`);
          continue;
        }

        const uniqueDistractors = new Set(q.distractors.map((d) => String(d)));
        if (uniqueDistractors.size !== q.distractors.length) {
          errors.push(`${prefix} has duplicate distractors`);
        }
        if (uniqueDistractors.has(String(q.answer))) {
          errors.push(`${prefix} includes the answer inside distractors`);
        }
      }
    }
  }

  return { ok: errors.length === 0, errors };
}
