import { SEMESTERS } from './syllabus-data.js';

export function getSubjectUnits(semester, subjectCode) {
  const sem = SEMESTERS.find((s) => s.semester === Number(semester));
  if (!sem) return { sem: null, subj: null, units: [] };
  const subj = sem.subjects.find((sub) => sub.code === subjectCode);
  if (!subj) return { sem, subj: null, units: [] };

  const units = [];
  const seen = new Map();
  subj.topics.forEach((entry, idx) => {
    const unitName = entry[0];
    const mainTopicName = entry.length >= 3 ? entry[1] : 'Core Topics';
    const topicName = entry.length >= 3 ? entry[2] : entry[1];

    if (!seen.has(unitName)) {
      const unitObj = {
        unitIndex: units.length,
        unitName,
        topics: [],
        items: [],
        mainTopicOrder: [],
        mainTopicMap: new Map(),
      };
      seen.set(unitName, unitObj);
      units.push(unitObj);
    }

    const u = seen.get(unitName);
    const item = { sno: idx + 1, name: topicName, mainTopic: mainTopicName };
    u.topics.push(topicName);
    u.items.push(item);

    if (!u.mainTopicMap.has(mainTopicName)) {
      u.mainTopicOrder.push(mainTopicName);
      u.mainTopicMap.set(mainTopicName, { title: mainTopicName, items: [] });
    }
    u.mainTopicMap.get(mainTopicName).items.push(item);
  });

  const normalizedUnits = units.map((u) => ({
    unitIndex: u.unitIndex,
    unitName: u.unitName,
    topics: u.topics,
    items: u.items,
    mainTopics: u.mainTopicOrder.map((title) => u.mainTopicMap.get(title)),
  }));

  return { sem, subj, units: normalizedUnits };
}
