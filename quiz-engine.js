import { SEMESTERS } from './syllabus-data.js';
import { CURATED_REVISION } from './revision-seed.js';
import { CURATED_MCQS } from './quiz-bank.js';
import { getSubjectUnits } from './revision-helpers.js';

function shuffled(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function synthesizeQuestions(semester, subjectCode, unitIndex, needed, existingPrompts) {
  const { sem, subj, units } = getSubjectUnits(semester, subjectCode);
  const targetUnit = units[unitIndex];
  if (!subj || !targetUnit) return [];

  const generated = [];
  const qaPool = [];
  const curated = CURATED_REVISION[`${subjectCode}:${unitIndex}`];
  if (curated) {
    qaPool.push(...(curated.pyq || []), ...(curated.important || []));
  }

  const distractorAnswers = [];
  for (const [k, bundle] of Object.entries(CURATED_REVISION)) {
    if (k !== `${subjectCode}:${unitIndex}`) {
      for (const [, a] of [...(bundle.pyq || []), ...(bundle.important || [])]) {
        const shortA = a.split('.')[0].trim();
        if (shortA.length >= 20 && shortA.length <= 130) {
          distractorAnswers.push(shortA);
        }
      }
    }
  }
  const shuffledDistractors = shuffled(distractorAnswers);

  for (const [qText, aText] of qaPool) {
    if (generated.length >= needed) break;
    const shortCorrect = aText.split('.')[0].trim();
    if (shortCorrect.length < 18 || shortCorrect.length > 135) continue;
    const prompt = `Which statement accurately answers: ${qText}`;
    if (existingPrompts.has(prompt)) continue;
    const dPool = shuffledDistractors.filter((d) => d !== shortCorrect).slice(0, 3);
    if (dPool.length < 3) continue;
    existingPrompts.add(prompt);
    generated.push([prompt, [shortCorrect, dPool[0], dPool[1], dPool[2]], aText]);
  }

  const unitTopics = shuffled(targetUnit.topics);
  const otherTopics = shuffled(
    units.filter((u) => u.unitIndex !== unitIndex).flatMap((u) => u.topics)
  );

  if (unitTopics.length > 0 && otherTopics.length >= 3 && generated.length < needed) {
    const prompt = `In ${subj.name}, which topic is covered under ${targetUnit.unitName}?`;
    if (!existingPrompts.has(prompt)) {
      existingPrompts.add(prompt);
      generated.push([
        prompt,
        [unitTopics[0], otherTopics[0], otherTopics[1], otherTopics[2]],
        `'${unitTopics[0]}' is part of ${targetUnit.unitName} in ${subj.name}.`,
      ]);
    }
  }

  if (units.length >= 4) {
    const otherUnitNames = units.filter((u) => u.unitIndex !== unitIndex).map((u) => u.unitName);
    for (const t of unitTopics) {
      if (generated.length >= needed) break;
      const prompt = `Under which unit of ${subj.name} do you study '${t}'?`;
      if (existingPrompts.has(prompt)) continue;
      const dUnits = shuffled(otherUnitNames).slice(0, 3);
      existingPrompts.add(prompt);
      generated.push([
        prompt,
        [targetUnit.unitName, dUnits[0], dUnits[1], dUnits[2]],
        `'${t}' belongs to ${targetUnit.unitName} of ${subj.name}.`,
      ]);
    }
  }

  if (unitTopics.length >= 3 && otherTopics.length > 0 && generated.length < needed) {
    const prompt = `Which of the following topics is NOT part of ${targetUnit.unitName} in ${subj.name}?`;
    if (!existingPrompts.has(prompt)) {
      const inside = shuffled(unitTopics).slice(0, 3);
      existingPrompts.add(prompt);
      generated.push([
        prompt,
        [otherTopics[0], inside[0], inside[1], inside[2]],
        `'${otherTopics[0]}' belongs to a different unit of ${subj.name}, not ${targetUnit.unitName}.`,
      ]);
    }
  }

  if (sem && sem.subjects.length >= 4) {
    const otherSubjNames = sem.subjects.filter((s) => s.code !== subjectCode).map((s) => s.name);
    for (const t of unitTopics) {
      if (generated.length >= needed) break;
      const prompt = `Which BCA Semester ${semester} subject includes the topic '${t}'?`;
      if (existingPrompts.has(prompt)) continue;
      const dSubjs = shuffled(otherSubjNames).slice(0, 3);
      existingPrompts.add(prompt);
      generated.push([
        prompt,
        [subj.name, dSubjs[0], dSubjs[1], dSubjs[2]],
        `'${t}' is taught in ${subj.name} (${targetUnit.unitName}).`,
      ]);
    }
  }

  return generated.slice(0, needed);
}

export function generateUnitQuiz(semester, subjectCode, unitIndex, numQuestions = 5) {
  const pool = shuffled(CURATED_MCQS[`${subjectCode}:${unitIndex}`] || []);
  const selected = pool.slice(0, numQuestions);
  const existingPrompts = new Set(selected.map((q) => q[0]));

  if (selected.length < numQuestions) {
    const extra = synthesizeQuestions(
      Number(semester),
      subjectCode,
      Number(unitIndex),
      numQuestions - selected.length,
      existingPrompts
    );
    selected.push(...extra);
  }

  return selected.map(([question, opts, explanation], idx) => {
    const correctText = opts[0];
    const shuffledOpts = shuffled(opts);
    return {
      qid: idx + 1,
      question,
      options: shuffledOpts,
      correctIndex: shuffledOpts.indexOf(correctText),
      explanation,
    };
  });
}

export function gradeQuiz(questions, answers) {
  let score = 0;
  const details = questions.map((q) => {
    const chosenRaw = answers[String(q.qid)];
    const chosenIndex = chosenRaw !== undefined && chosenRaw !== null ? Number(chosenRaw) : -1;
    const isCorrect = chosenIndex === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      qid: q.qid,
      question: q.question,
      options: q.options,
      chosenIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });
  const total = questions.length;
  const percentage = total ? Math.round((score / total) * 1000) / 10 : 0;
  return { score, totalQuestions: total, percentage, details };
}
