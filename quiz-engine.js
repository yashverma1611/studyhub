import { SEMESTERS } from './syllabus-data.js';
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
  const unitTopics = shuffled(targetUnit.topics);
  const otherTopics = shuffled(
    units.filter((u) => u.unitIndex !== unitIndex).flatMap((u) => u.topics)
  );

  // Type A: Identify topic belonging to this unit
  if (unitTopics.length > 0 && otherTopics.length >= 3 && generated.length < needed) {
    const prompt = `In ${subj.name}, which sub-topic is covered under ${targetUnit.unitName}?`;
    if (!existingPrompts.has(prompt)) {
      existingPrompts.add(prompt);
      generated.push([
        prompt,
        [unitTopics[0], otherTopics[0], otherTopics[1], otherTopics[2]],
        `'${unitTopics[0]}' is part of ${targetUnit.unitName} in ${subj.name}.`,
      ]);
    }
  }

  // Type B: Which unit covers this sub-topic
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

  // Type C: Main Topic -> Sub-topic mapping within unit / subject
  const mainTopics = targetUnit.mainTopics || [];
  if (mainTopics.length >= 2) {
    const otherUnitMains = units
      .filter((u) => u.unitIndex !== unitIndex)
      .flatMap((u) => (u.mainTopics || []).map((mt) => mt.title));

    for (const mt of shuffled(mainTopics)) {
      if (generated.length >= needed) break;
      const subItems = mt.items || [];
      if (subItems.length === 0) continue;
      const chosenItem = subItems[Math.floor(Math.random() * subItems.length)];
      const sameUnitOthers = mainTopics.filter((m) => m.title !== mt.title).map((m) => m.title);
      const distractorPool = Array.from(new Set([...sameUnitOthers, ...otherUnitMains]));
      if (distractorPool.length < 3) continue;

      const dMains = shuffled(distractorPool).slice(0, 3);
      const prompt = `In ${subj.name} (${targetUnit.unitName}), sub-topic '${chosenItem.name}' falls under which main topic?`;
      if (existingPrompts.has(prompt)) continue;
      existingPrompts.add(prompt);
      generated.push([
        prompt,
        [mt.title, dMains[0], dMains[1], dMains[2]],
        `'${chosenItem.name}' is grouped under the main topic '${mt.title}' in ${targetUnit.unitName}.`,
      ]);
    }
  }

  // Type D: Which topic is NOT in this unit
  if (unitTopics.length >= 3 && otherTopics.length > 0 && generated.length < needed) {
    const prompt = `Which of the following sub-topics is NOT part of ${targetUnit.unitName} in ${subj.name}?`;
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

  // Type E: Subject classification within semester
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
