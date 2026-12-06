import sourceRegistry from '../data/source-registry.json';
import entryData from '../data/anatomy-entries.json';
import OpenCC from 'opencc-js';

const toTraditional = OpenCC.Converter({ from: 'cn', to: 'twp' });
const toSimplified = OpenCC.Converter({ from: 'twp', to: 'cn' });
export const translateBodyPartsTerm = (value) => value ? toTraditional(value) : '';
export const normalizeAnatomySearch = (value = '') => [...new Set([value, toSimplified(value)].map((item) => item.trim().toLocaleLowerCase()).filter(Boolean))];

export const CONTENT_SOURCES = sourceRegistry.sources;

const SYSTEM_ALIASES = {
  skeleton: 'skeletal', bones: 'skeletal', organs: 'digestive',
  circulatory: 'arterial', heart: 'cardiac', lungs: 'respiratory',
  muscles: 'muscular'
};

const normalizeSystem = (value) => SYSTEM_ALIASES[value] || value;

export const QUICK_STRUCTURES = entryData.structures.map((entry) => ({
  key: entry.id,
  name: entry.name.en || entry.name.la || entry.name['zh-Hant'],
  english: entry.name.en || '',
  nameZh: translateBodyPartsTerm(entry.name['zh-Hant'] || ''),
  latin: entry.name.la || '',
  system: normalizeSystem(entry.systems[0]),
  region: entry.region,
  description: entry.description,
  sources: entry.sources,
  reviewStatus: entry.reviewStatus,
  reviewNotes: entry.reviewNotes || [],
}));

export const REVIEW_STATUS_LABELS = {
  draft: '模型名稱已載入・解說待核對',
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
      name: entry.name.en || entry.name.la || entry.name['zh-Hant'],
      english: entry.name.en || '',
      nameZh: translateBodyPartsTerm(entry.name['zh-Hant'] || ''),
      latin: entry.name.la || '',
      description: entry.description, region: entry.region,
      system: normalizeSystem(entry.systems[0]), sources: entry.sources,
      reviewStatus: entry.reviewStatus, reviewNotes: entry.reviewNotes || [],
    } : null];
  }).filter(([, value]) => value)
);
