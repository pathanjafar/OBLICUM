function resolveStorage(storage) {
  if (storage !== undefined) return storage;
  return typeof localStorage !== 'undefined' ? localStorage : null;
}

function readStorageItem(storage, key) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function readValidIndexSet(storage, key, limit) {
  const valid = new Set();
  if (!limit || limit <= 0) return valid;
  const raw = readStorageItem(storage, key);
  if (!raw) return valid;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return valid;
    for (const value of parsed) {
      if (Number.isInteger(value) && value >= 0 && value < limit) {
        valid.add(value);
      }
    }
    return valid;
  } catch {
    return valid;
  }
}

function countCourseCheckpoints(slug, unitList, storage) {
  if (
    typeof itemsByCourse !== 'undefined' &&
    typeof checkpointKeys !== 'undefined' &&
    itemsByCourse &&
    typeof itemsByCourse.get === 'function' &&
    typeof checkpointKeys.get === 'function'
  ) {
    const courseItems = itemsByCourse.get(slug);
    if (courseItems && typeof courseItems.get === 'function') {
      let checkpointsPassed = 0;
      let checkpointsTotal = 0;
      for (const unit of unitList) {
        const item = unit ? courseItems.get(unit.title) : null;
        const key = item ? checkpointKeys.get(item) : null;
        if (!key) continue;
        checkpointsTotal++;
        if (readStorageItem(storage, key) === 'passed') checkpointsPassed++;
      }
      return { checkpointsPassed, checkpointsTotal };
    }
  }

  const checkpointsTotal = unitList.length;
  if (checkpointsTotal === 0 || !storage) {
    return { checkpointsPassed: 0, checkpointsTotal };
  }

  const titles = new Set(unitList.map(unit => unit && unit.title).filter(Boolean));
  const passedTitles = new Set();

  if (typeof storage.length === 'number' && typeof storage.key === 'function') {
    const prefix = 'orbit.plan.';
    const suffix = '.check';
    const marker = '.' + slug + '.';
    for (let i = 0; i < storage.length; i++) {
      let key;
      try {
        key = storage.key(i);
      } catch {
        key = null;
      }
      if (typeof key !== 'string' || !key.startsWith(prefix) || !key.endsWith(suffix)) continue;
      const markerIndex = key.indexOf(marker, prefix.length);
      if (markerIndex <= prefix.length) continue;
      const title = key.slice(markerIndex + marker.length, -suffix.length);
      if (titles.has(title) && readStorageItem(storage, key) === 'passed') {
        passedTitles.add(title);
      }
    }
  } else {
    const candidateGoals = ['course-' + slug, 'web', 'python', 'fullstack'];
    for (const title of titles) {
      for (const goal of candidateGoals) {
        if (readStorageItem(storage, 'orbit.plan.' + goal + '.' + slug + '.' + title + '.check') === 'passed') {
          passedTitles.add(title);
          break;
        }
      }
    }
  }

  return { checkpointsPassed: passedTitles.size, checkpointsTotal };
}

/**
 * Compute completion and checkpoint progress for a single course or roadmap track.
 * @param {string} slug
 * @param {Storage|object|null} [storage]
 */
function getCourseProgress(slug, storage) {
  const store = resolveStorage(storage);
  const unitList =
    slug &&
    typeof slug === 'string' &&
    typeof lessons !== 'undefined' &&
    lessons &&
    Array.isArray(lessons[slug])
      ? lessons[slug]
      : [];
  const totalLessons = unitList.length;
  if (!totalLessons) {
    return {
      completedCount: 0,
      totalLessons: 0,
      checkpointsPassed: 0,
      checkpointsTotal: 0,
      percent: 0
    };
  }

  const completedCount = readValidIndexSet(store, 'orbit-school.completed.' + slug, totalLessons).size;
  const { checkpointsPassed, checkpointsTotal } = countCourseCheckpoints(slug, unitList, store);
  const percent = Math.round((completedCount / totalLessons) * 100);

  return {
    completedCount,
    totalLessons,
    checkpointsPassed,
    checkpointsTotal,
    percent
  };
}

/**
 * Compute aggregate lesson and milestone progress across Web Path, Online courses,
 * Full-Stack Roadmap, and Lead Tracker milestones.
 * @param {Storage|object|null} [storage]
 */
function getOverallProgress(storage) {
  const store = resolveStorage(storage);
  let webCompleted = 0;
  let webTotal = 0;
  let onlineCompleted = 0;
  let onlineTotal = 0;
  let roadmapCompleted = 0;
  let roadmapTotal = 0;

  const seenSlugs = new Set();
  const baseCourses = typeof courses !== 'undefined' && Array.isArray(courses) ? courses : [];
  const trackCourses = typeof roadmapTracks !== 'undefined' && Array.isArray(roadmapTracks) ? roadmapTracks : [];

  for (const courseRecord of [...baseCourses, ...trackCourses]) {
    if (!courseRecord || !courseRecord.slug || seenSlugs.has(courseRecord.slug)) continue;
    seenSlugs.add(courseRecord.slug);
    const progress = getCourseProgress(courseRecord.slug, store);
    if (courseRecord.roadmap) {
      roadmapCompleted += progress.completedCount;
      roadmapTotal += progress.totalLessons;
    } else if (courseRecord.online) {
      onlineCompleted += progress.completedCount;
      onlineTotal += progress.totalLessons;
    } else {
      webCompleted += progress.completedCount;
      webTotal += progress.totalLessons;
    }
  }

  const phases = typeof leadTrackerPhases !== 'undefined' && Array.isArray(leadTrackerPhases)
    ? leadTrackerPhases
    : [];
  const milestonesTotal = phases.length;
  const milestonesDone = milestonesTotal > 0
    ? readValidIndexSet(store, 'orbit.roadmap.project.v1', milestonesTotal).size
    : 0;

  return {
    webCompleted,
    webTotal,
    onlineCompleted,
    onlineTotal,
    roadmapCompleted,
    roadmapTotal,
    milestonesDone,
    milestonesTotal
  };
}

/**
 * Resolve the learner's last-active study plan lesson and step without splitting titles on dots.
 * @param {Storage|object|null} [storage]
 */
function getLastActivity(storage) {
  const store = resolveStorage(storage);
  const goal = readStorageItem(store, 'orbit.plan.goal');
  if (!goal) return null;

  const lastKey = readStorageItem(store, 'orbit.plan.' + goal + '.last');
  if (!lastKey) return null;

  const plan = typeof activePlan === 'function' ? activePlan(goal) : null;
  if (!plan || !Array.isArray(plan.lessons)) return null;

  const keyFor = typeof planProgressKey === 'function'
    ? planProgressKey
    : (g, item) => 'orbit.plan.' + g + '.' + item[0] + '.' + item[1];

  const matched = plan.lessons.find(item => Array.isArray(item) && keyFor(goal, item) === lastKey);
  if (!matched) return null;

  const [courseSlug, title] = matched;
  const courseUnits = typeof lessons !== 'undefined' && lessons && Array.isArray(lessons[courseSlug])
    ? lessons[courseSlug]
    : null;
  const lessonIndex = courseUnits ? courseUnits.findIndex(unit => unit && unit.title === title) : -1;
  if (lessonIndex < 0) return null;

  const rawStep = readStorageItem(store, lastKey + '.step');
  const parsedStep = rawStep !== null && rawStep !== '' ? Number(rawStep) : 0;
  const step = Number.isInteger(parsedStep) && parsedStep >= 0 ? parsedStep : 0;

  return {
    goal,
    courseSlug,
    lessonIndex,
    step,
    title
  };
}
