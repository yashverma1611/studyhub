import { SEMESTERS } from './syllabus-data.js';
import { CURATED_REVISION } from './revision-seed.js';

export function getSubjectUnits(semester, subjectCode) {
  const sem = SEMESTERS.find((s) => s.semester === Number(semester));
  if (!sem) return { sem: null, subj: null, units: [] };
  const subj = sem.subjects.find((sub) => sub.code === subjectCode);
  if (!subj) return { sem, subj: null, units: [] };

  const units = [];
  const seen = new Map();
  subj.topics.forEach(([unitName, topicName], idx) => {
    if (!seen.has(unitName)) {
      seen.set(unitName, units.length);
      units.push({ unitIndex: units.length, unitName, topics: [], items: [] });
    }
    const u = units[seen.get(unitName)];
    u.topics.push(topicName);
    u.items.push({ sno: idx + 1, name: topicName });
  });
  return { sem, subj, units };
}

export function getCuratedRevisionForUnit(semester, subjectCode, unitIndex) {
  const key = `${subjectCode}:${unitIndex}`;
  const curated = CURATED_REVISION[key];
  if (curated) {
    return {
      pyq: (curated.pyq || []).map(([question, answer], i) => ({
        id: `curated-pyq-${subjectCode}-${unitIndex}-${i}`,
        itemType: 'pyq',
        question,
        answer,
        authorName: 'Curated Bank',
        isCurated: true,
        canEdit: false,
        isShared: true,
      })),
      important: (curated.important || []).map(([question, answer], i) => ({
        id: `curated-imp-${subjectCode}-${unitIndex}-${i}`,
        itemType: 'important',
        question,
        answer,
        authorName: 'Curated Bank',
        isCurated: true,
        canEdit: false,
        isShared: true,
      })),
    };
  }

  const { subj, units } = getSubjectUnits(semester, subjectCode);
  const unit = units[unitIndex];
  if (!subj || !unit || unit.topics.length === 0) {
    return { pyq: [], important: [] };
  }

  const topics = unit.topics;
  const firstT = topics[0];
  const midT = topics[Math.floor(topics.length / 2)];
  const lastT = topics[topics.length - 1];
  const summaryList = topics.slice(0, 4).join(', ');

  const pyq = [
    {
      id: `curated-pyq-${subjectCode}-${unitIndex}-0`,
      itemType: 'pyq',
      question: `Explain ${firstT} and its significance in ${subj.name} (${unit.unitName}).`,
      answer: `Key exam answer points for ${firstT}: define the core concept, explain its role alongside ${midT}, and illustrate with a concise diagram or practical example from ${subj.name}.`,
      authorName: 'Curated Bank',
      isCurated: true,
      canEdit: false,
      isShared: true,
    },
  ];
  if (topics.length > 1) {
    pyq.push({
      id: `curated-pyq-${subjectCode}-${unitIndex}-1`,
      itemType: 'pyq',
      question: `Compare ${firstT} with ${lastT} in ${unit.unitName}.`,
      answer: `Structured comparison: focus on purpose, workflow/mechanism, advantages, limitations, and real-world BCA exam scenarios covering ${summaryList}.`,
      authorName: 'Curated Bank',
      isCurated: true,
      canEdit: false,
      isShared: true,
    });
  }

  const important = [
    {
      id: `curated-imp-${subjectCode}-${unitIndex}-0`,
      itemType: 'important',
      question: `High-priority revision checklist for ${subj.name} — ${unit.unitName}.`,
      answer:
        'Focus topics to revise before exams: ' +
        topics.slice(0, 6).join('; ') +
        (topics.length <= 6 ? '.' : ` (and ${topics.length - 6} more).`),
      authorName: 'Curated Bank',
      isCurated: true,
      canEdit: false,
      isShared: true,
    },
  ];

  return { pyq, important };
}
