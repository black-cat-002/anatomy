import sourceRegistry from '../data/source-registry.json';
import entryData from '../data/anatomy-entries.json';

export const CONTENT_SOURCES = sourceRegistry.sources;
export const QUICK_STRUCTURES = entryData.structures.map((entry) => ({
  key: entry.id,
  name: entry.name['zh-Hant'],
  latin: entry.name.la || entry.name.en,
  english: entry.name.en,
  system: entry.systems[0],
  region: entry.region,
  description: entry.description,
  sources: entry.sources,
  reviewStatus: entry.reviewStatus,
  reviewNotes: entry.reviewNotes || [],
}));

export const REVIEW_STATUS_LABELS = {
  draft: '草稿',
  'single-source-provisional': '單一來源・待覆核',
  'cross-checked': '多來源已核對',
  'expert-reviewed': '專業人員已覆核',
  conflict: '來源內容有差異',
};

const byId = Object.fromEntries(entryData.structures.map((entry) => [entry.id, entry]));
const modelKeyMap = {
  skull: 'skull', bones: 'bones-general', spine: 'vertebral-column', ribs: 'ribs',
  heart: 'heart', lungs: 'lungs', liver: 'liver', stomach: 'stomach',
  kidneys: 'kidneys', muscles: 'skeletal-muscles', brain: 'brain', aorta: 'aorta',
};
export const MODEL_STRUCTURE_INFO = Object.fromEntries(
  Object.entries(modelKeyMap).map(([modelKey, entryId]) => {
    const entry = byId[entryId];
    return [modelKey, entry ? {
      name: entry.name['zh-Hant'], latin: entry.name.la || entry.name.en,
      description: entry.description, region: entry.region,
      system: entry.systems[0], sources: entry.sources,
      reviewStatus: entry.reviewStatus, reviewNotes: entry.reviewNotes || [],
    } : null];
  }).filter(([, value]) => value)
);
