/* assets/store.jsx — in-memory domain store for the Assets workflow.
   Single source of truth for assets + their sub-records, persisted to
   localStorage so a refresh keeps your place and your edits.

   The SCHEMA object below is the canonical data model the wireframes are
   built against — every modal's spec-note reads field lists from here, so
   what you see on screen is exactly what the backend contract should be. */

// ──────────────────────────────────────────────────────────────────────────
// SCHEMA — canonical entities. Each field: [name, type, required?, note?]
// Spec-notes in the modals render straight from this so UI ⇄ contract stay 1:1.
// ──────────────────────────────────────────────────────────────────────────
const SCHEMA = {
  Asset: {
    table: 'assets',
    fields: [
      ['id', 'uuid', true, 'server-assigned'],
      ['tag', 'string', true, 'unique per project · e.g. AHU-007'],
      ['type', 'enum<AssetType>', true],
      ['discipline', 'enum<Discipline>', true],
      ['description', 'string', false],
      ['status', 'enum<AssetStatus>', true, "default 'awaiting'"],
      ['phase', 'enum<Phase>', true, "default 'design'"],
      ['building', 'string', true],
      ['level', 'string', false],
      ['room', 'string', false],
      ['grid', 'string', false, 'BIM grid ref'],
      ['ownerOrgId', 'fk<Org>', false],
      ['vendorOrgId', 'fk<Org>', false],
      ['assigneeId', 'fk<User>', false],
      ['scheduledDate', 'date', false],
      ['revision', 'int', false, "default 1"],
      ['nameplate', 'json<Nameplate>', false, 'spec block — see Nameplate'],
      ['createdAt', 'timestamp', true, 'server'],
      ['updatedAt', 'timestamp', true, 'server'],
    ],
  },
  Nameplate: {
    embeddedIn: 'Asset.nameplate',
    fields: [
      ['manufacturer', 'string', false],
      ['model', 'string', false],
      ['serial', 'string', false],
      ['supplyAirflow', 'string', false, 'AHU-specific'],
      ['externalSP', 'string', false],
      ['motor', 'string', false],
      ['electrical', 'string', false],
      ['coolingCoil', 'string', false],
      ['filtration', 'string', false],
      ['weight', 'string', false],
    ],
  },
  SubAsset: {
    table: 'sub_assets',
    fields: [
      ['id', 'uuid', true, 'server'],
      ['assetId', 'fk<Asset>', true],
      ['tag', 'string', true, 'e.g. COIL-DX'],
      ['description', 'string', false],
      ['deviceType', 'enum<DeviceType>', true],
      ['manufacturer', 'string', false],
      ['model', 'string', false],
      ['status', 'enum<AssetStatus>', true, "default 'awaiting'"],
      ['phase', 'enum<Phase>', false],
    ],
  },
  ChecklistInstance: {
    table: 'checklist_instances',
    fields: [
      ['id', 'uuid', true, 'server'],
      ['assetId', 'fk<Asset>', true],
      ['templateId', 'fk<ChecklistTemplate>', false, 'null if ad-hoc'],
      ['name', 'string', true],
      ['code', 'string', false, 'e.g. M-PFC-AHU'],
      ['status', 'enum<RunStatus>', true, "default 'queued'"],
      ['assigneeId', 'fk<User>', false],
      ['witnessRequired', 'bool', false, "default false"],
      ['itemCount', 'int', true],
      ['passCount', 'int', true],
    ],
  },
  TestScript: {
    table: 'test_scripts',
    fields: [
      ['id', 'uuid', true, 'server'],
      ['assetId', 'fk<Asset>', true],
      ['code', 'string', true, 'e.g. FT-03'],
      ['name', 'string', true],
      ['status', 'enum<RunStatus>', true],
      ['scheduledDate', 'date', false],
    ],
  },
  Issue: {
    table: 'issues',
    fields: [
      ['id', 'uuid', true, 'server'],
      ['assetId', 'fk<Asset>', true],
      ['subAssetId', 'fk<SubAsset>', false],
      ['severity', 'enum<Severity>', true],
      ['title', 'string', true],
      ['description', 'text', false],
      ['status', 'enum<IssueStatus>', true, "default 'open'"],
      ['assigneeId', 'fk<User>', false],
      ['photoIds', 'fk<File>[]', false],
      ['loggedById', 'fk<User>', true, 'server from session'],
      ['loggedAt', 'timestamp', true, 'server'],
    ],
  },
  AssetTemplate: {
    table: 'asset_templates',
    fields: [
      ['id', 'uuid', true],
      ['name', 'string', true],
      ['discipline', 'enum<Discipline>', true],
      ['assetType', 'enum<AssetType>', true],
      ['checklistTemplateIds', 'fk<ChecklistTemplate>[]', true],
      ['testTemplateIds', 'fk<TestTemplate>[]', true],
      ['deviceDefaults', 'json<SubAsset>[]', false],
    ],
  },
  TurnoverItem: {
    table: 'turnover_items',
    fields: [
      ['id', 'uuid', true],
      ['assetId', 'fk<Asset>', true],
      ['category', 'enum<TurnoverCategory>', true],
      ['status', 'enum<TurnoverStatus>', true, "default 'missing'"],
      ['fileId', 'fk<File>', false],
    ],
  },
};

// Enumerations — drive the <select> options AND validate writes server-side.
const ENUMS = {
  Discipline: ['Mechanical', 'Electrical', 'Controls', 'Life Safety', 'Security'],
  AssetType: ['AHU', 'CRAH', 'CHW Pump', 'Chiller', 'Cooling Tower', 'Switchgear', 'PDU', 'UPS', 'Generator', 'BMS PLC', 'VESDA', 'Fire Panel', 'CCTV'],
  DeviceType: ['Damper', 'Filter', 'Coil', 'VFD', 'Motor', 'Humidifier', 'Detector', 'Sensor', 'Valve', 'Actuator'],
  AssetStatus: ['awaiting', 'in progress', 'blocked', 'commissioned'],
  Phase: ['design', 'submittals', 'install', 'pre-functional', 'functional', 'IST', 'turnover', 'operations'],
  RunStatus: ['queued', 'in progress', 'passed', 'failed'],
  Severity: ['critical', 'major', 'minor'],
  IssueStatus: ['open', 'in review', 'resolved', 'closed'],
  TurnoverCategory: ['O&M manual', 'Warranty', 'As-built', 'Spare parts', 'Training', 'Test reports'],
  TurnoverStatus: ['missing', 'received', 'verified'],
};

// Reference data — orgs / people (would be /api/orgs, /api/users)
const ORGS = [
  { id: 'org-1', name: 'Hudson DC LLC', role: 'Owner', contact: 'D. Reyes', initials: 'DR' },
  { id: 'org-2', name: 'Meridian Cx', role: 'CxA', contact: 'J. Marsh', initials: 'JM' },
  { id: 'org-3', name: 'Turner Build', role: 'GC', contact: 'P. Okafor', initials: 'PO' },
  { id: 'org-4', name: 'Acme Mechanical', role: 'Mech sub', contact: 'B. Lewis', initials: 'BL' },
  { id: 'org-5', name: 'Apex Electric', role: 'Elec sub', contact: 'A. Cole', initials: 'AC' },
];
const USERS = [
  { id: 'u-bl', name: 'B. Lewis', initials: 'BL' },
  { id: 'u-ac', name: 'A. Cole', initials: 'AC' },
  { id: 'u-jm', name: 'J. Marsh', initials: 'JM' },
  { id: 'u-kp', name: 'K. Patel', initials: 'KP' },
  { id: 'u-dr', name: 'D. Reyes', initials: 'DR' },
];

// Asset-template library — what "attach template" instantiates from.
const ASSET_TEMPLATES = [
  { id: 'tpl-ahu', name: 'AHU · Air handler (standard)', discipline: 'Mechanical', assetType: 'AHU',
    checklists: [['M-PFC-AHU', 'Mechanical pre-functional', 18], ['M-FT-AHU', 'Mechanical functional', 22], ['LS-SMK', 'Smoke control test', 9]],
    tests: [['FT-01', 'Supply fan VFD speed verification'], ['FT-02', 'Airflow balancing & damper stroke'], ['FT-03', 'CHW coil valve control loop'], ['FT-04', 'Economizer & mixed-air sequence']],
    devices: [['DMP', 'Damper', 2], ['FIL', 'Filter', 2], ['COIL', 'Coil', 2], ['FAN', 'VFD', 1]] },
  { id: 'tpl-crah', name: 'CRAH · Computer-room AHU', discipline: 'Mechanical', assetType: 'CRAH',
    checklists: [['M-PFC-CRAH', 'CRAH pre-functional', 14], ['M-FT-CRAH', 'CRAH functional', 16]],
    tests: [['FT-01', 'Fan speed verification'], ['FT-02', 'Supply air temp control']],
    devices: [['FAN', 'VFD', 1], ['COIL', 'Coil', 1], ['HUM', 'Humidifier', 1]] },
  { id: 'tpl-pdu', name: 'PDU · Power distribution unit', discipline: 'Electrical', assetType: 'PDU',
    checklists: [['E-PFC-PDU', 'PDU pre-functional', 12], ['E-LV', 'Load validation', 14]],
    tests: [['ET-01', 'Breaker trip curve'], ['ET-02', 'Ground-fault sensing']],
    devices: [['BRK', 'Actuator', 4]] },
];

// ──────────────────────────────────────────────────────────────────────────
// SEED — the project as it currently stands. AHU-007 is fully populated
// (the worked example); the rest are realistic rows, some intentionally thin
// (empty devices/checklists) so empty-states are exercised too.
// ──────────────────────────────────────────────────────────────────────────
function seedData() {
  const A = (o) => ({
    description: '', status: 'awaiting', phase: 'design', level: '', room: '', grid: '',
    ownerOrgId: 'org-1', vendorOrgId: null, assigneeId: null, scheduledDate: '', revision: 1,
    nameplate: {}, ...o,
  });
  const assets = [
    A({ id: 'a-007', tag: 'AHU-007', type: 'AHU', discipline: 'Mechanical', description: 'Hall B north · supply 28k cfm',
        status: 'in progress', phase: 'pre-functional', building: 'B', level: 'Level 1', room: 'Mech rm 1.04', grid: 'C-7',
        vendorOrgId: 'org-4', assigneeId: 'u-bl', scheduledDate: '2026-05-28', revision: 2,
        nameplate: { manufacturer: 'Daikin Applied', model: 'Vision 042-CW', serial: 'STX-0042-118', supplyAirflow: '28,000 cfm', externalSP: '3.5 in. w.c.', motor: '75 hp · premium eff', electrical: '460 V / 3Ø / 92 A', coolingCoil: 'CHW · 12-row', filtration: 'MERV 13 + 14', weight: '9,840 lb' } }),
    A({ id: 'a-008', tag: 'AHU-008', type: 'AHU', discipline: 'Mechanical', description: 'Hall B south · supply 28k cfm', status: 'commissioned', phase: 'functional', building: 'B', level: 'Level 1', room: 'Mech rm 1.04', vendorOrgId: 'org-4', assigneeId: 'u-bl', revision: 2 }),
    A({ id: 'a-009', tag: 'AHU-009', type: 'AHU', discipline: 'Mechanical', description: 'Hall A east · supply 24k cfm', status: 'in progress', phase: 'functional', building: 'A', level: 'Penthouse', vendorOrgId: 'org-4', assigneeId: 'u-bl' }),
    A({ id: 'a-010', tag: 'AHU-010', type: 'AHU', discipline: 'Mechanical', description: 'Hall A west · supply 24k cfm', status: 'in progress', phase: 'pre-functional', building: 'A', level: 'Penthouse', assigneeId: 'u-jm' }),
    A({ id: 'a-011', tag: 'AHU-011', type: 'AHU', discipline: 'Mechanical', description: 'Hall C north · supply 30k cfm', status: 'blocked', phase: 'pre-functional', building: 'C', level: 'Penthouse', assigneeId: 'u-bl' }),
    A({ id: 'a-012', tag: 'AHU-012', type: 'AHU', discipline: 'Mechanical', description: 'Hall C south · supply 30k cfm', status: 'awaiting', phase: 'design', building: 'C', level: 'Penthouse' }),
    A({ id: 'a-pdu04', tag: 'PDU-04', type: 'PDU', discipline: 'Electrical', description: 'Power distribution · 1200A', status: 'blocked', phase: 'pre-functional', building: 'B', level: 'Row 3', vendorOrgId: 'org-5', assigneeId: 'u-ac' }),
    A({ id: 'a-ups12', tag: 'UPS-12', type: 'UPS', discipline: 'Electrical', description: 'UPS string A', status: 'in progress', phase: 'pre-functional', building: 'B', level: 'Row 3', vendorOrgId: 'org-5', assigneeId: 'u-ac' }),
    A({ id: 'a-crah12', tag: 'CRAH-12', type: 'CRAH', discipline: 'Mechanical', description: 'Computer-room air handler', status: 'in progress', phase: 'pre-functional', building: 'B', level: 'Hot aisle', assigneeId: 'u-bl' }),
  ];

  const subAssets = {
    'a-007': [
      { id: 'd-1', assetId: 'a-007', tag: 'DMP-01', description: 'Outside air damper', deviceType: 'Damper', manufacturer: 'Belimo', model: 'F6...', status: 'commissioned', phase: 'functional' },
      { id: 'd-2', assetId: 'a-007', tag: 'DMP-02', description: 'Mixed air damper', deviceType: 'Damper', manufacturer: 'Belimo', model: 'F6...', status: 'commissioned', phase: 'functional' },
      { id: 'd-3', assetId: 'a-007', tag: 'FIL-01', description: 'Pre-filter rack', deviceType: 'Filter', manufacturer: 'AAF', model: 'MERV-13', status: 'commissioned', phase: 'functional' },
      { id: 'd-4', assetId: 'a-007', tag: 'FIL-02', description: 'Final filter rack', deviceType: 'Filter', manufacturer: 'AAF', model: 'MERV-14', status: 'in progress', phase: 'pre-functional' },
      { id: 'd-5', assetId: 'a-007', tag: 'COIL-CHW', description: 'Chilled water coil', deviceType: 'Coil', manufacturer: 'Daikin', model: '12-row', status: 'in progress', phase: 'pre-functional' },
      { id: 'd-6', assetId: 'a-007', tag: 'COIL-DX', description: 'DX cooling coil', deviceType: 'Coil', manufacturer: 'Trane', model: 'DX-A', status: 'blocked', phase: 'pre-functional' },
      { id: 'd-7', assetId: 'a-007', tag: 'FAN-SF1', description: 'Supply fan VFD', deviceType: 'VFD', manufacturer: 'ABB', model: 'ACS580', status: 'in progress', phase: 'pre-functional' },
      { id: 'd-8', assetId: 'a-007', tag: 'FAN-SF1-M', description: 'Supply fan motor', deviceType: 'Motor', manufacturer: 'Baldor', model: '75hp', status: 'commissioned', phase: 'functional' },
    ],
    'a-pdu04': [
      { id: 'd-9', assetId: 'a-pdu04', tag: 'BRK-MAIN', description: 'Main breaker', deviceType: 'Actuator', manufacturer: 'Square D', model: 'PowerPact', status: 'in progress', phase: 'pre-functional' },
    ],
  };

  const checklists = {
    'a-007': [
      { id: 'c-1', assetId: 'a-007', templateId: 'tpl-ahu', name: 'Mechanical pre-functional', code: 'M-PFC-AHU', status: 'in progress', assigneeId: 'u-bl', witnessRequired: true, itemCount: 18, passCount: 12 },
      { id: 'c-2', assetId: 'a-007', templateId: 'tpl-ahu', name: 'Mechanical functional', code: 'M-FT-AHU', status: 'queued', assigneeId: null, witnessRequired: true, itemCount: 22, passCount: 0 },
      { id: 'c-3', assetId: 'a-007', templateId: 'tpl-ahu', name: 'Smoke control test', code: 'LS-SMK', status: 'queued', assigneeId: null, witnessRequired: false, itemCount: 9, passCount: 0 },
    ],
  };

  const tests = {
    'a-007': [
      { id: 't-1', assetId: 'a-007', code: 'FT-01', name: 'Supply fan VFD speed verification', status: 'passed', scheduledDate: '2026-05-26' },
      { id: 't-2', assetId: 'a-007', code: 'FT-02', name: 'Airflow balancing & damper stroke', status: 'passed', scheduledDate: '2026-05-27' },
      { id: 't-3', assetId: 'a-007', code: 'FT-03', name: 'CHW coil valve control loop', status: 'in progress', scheduledDate: '' },
      { id: 't-4', assetId: 'a-007', code: 'FT-04', name: 'Economizer & mixed-air sequence', status: 'queued', scheduledDate: '2026-06-04' },
    ],
  };

  const issues = {
    'a-007': [
      { id: 'i-1', assetId: 'a-007', subAssetId: 'd-6', severity: 'critical', title: 'COIL-DX refrigerant charge below spec', description: 'Charge measured 12% under nameplate. Linked to spec 23-23.', status: 'open', assigneeId: 'u-bl', photoIds: ['IMG_2051'], loggedById: 'u-bl', loggedAt: '3d ago' },
      { id: 'i-2', assetId: 'a-007', subAssetId: null, severity: 'minor', title: 'Filter rack tag faded — replace', description: '', status: 'open', assigneeId: 'u-bl', photoIds: [], loggedById: 'u-bl', loggedAt: 'today' },
    ],
    'a-pdu04': [
      { id: 'i-3', assetId: 'a-pdu04', subAssetId: null, severity: 'critical', title: 'Ground fault sensor reading inconsistent with E-302', description: '', status: 'open', assigneeId: 'u-ac', photoIds: [], loggedById: 'u-ac', loggedAt: '4d ago' },
    ],
  };

  const turnover = {
    'a-007': [
      { id: 'to-1', assetId: 'a-007', category: 'O&M manual', status: 'verified', fileId: 'f-1' },
      { id: 'to-2', assetId: 'a-007', category: 'Warranty', status: 'verified', fileId: 'f-2' },
      { id: 'to-3', assetId: 'a-007', category: 'As-built', status: 'missing', fileId: null },
      { id: 'to-4', assetId: 'a-007', category: 'Spare parts', status: 'missing', fileId: null },
      { id: 'to-5', assetId: 'a-007', category: 'Training', status: 'missing', fileId: null },
      { id: 'to-6', assetId: 'a-007', category: 'Test reports', status: 'received', fileId: 'f-3' },
    ],
  };

  return { assets, subAssets, checklists, tests, issues, turnover };
}

// ──────────────────────────────────────────────────────────────────────────
// Store hook — useStore() gives { db, ...actions }. Persists to localStorage.
// Actions return the created/updated record so callers can navigate to it.
// ──────────────────────────────────────────────────────────────────────────
const STORE_KEY = 'cxpro-assets-db-v1';
const uid = (p) => p + '-' + Math.random().toString(36).slice(2, 8);

function loadDb() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return seedData();
}

function useStore() {
  const [db, setDb] = React.useState(loadDb);
  React.useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) {}
  }, [db]);

  const list = (key, assetId) => (db[key] && db[key][assetId]) || [];

  const api = React.useMemo(() => ({
    db,
    reset: () => setDb(seedData()),
    asset: (id) => db.assets.find((a) => a.id === id),
    devicesFor: (id) => list('subAssets', id),
    checklistsFor: (id) => list('checklists', id),
    testsFor: (id) => list('tests', id),
    issuesFor: (id) => list('issues', id),
    turnoverFor: (id) => list('turnover', id),
    openIssueCount: (id) => list('issues', id).filter((i) => i.status === 'open' || i.status === 'in review').length,

    createAsset: (data) => {
      const rec = { id: uid('a'), revision: 1, nameplate: {}, ...data, createdAt: 'now', updatedAt: 'now' };
      setDb((d) => ({ ...d, assets: [rec, ...d.assets] }));
      return rec;
    },
    updateAsset: (id, patch) => {
      setDb((d) => ({ ...d, assets: d.assets.map((a) => (a.id === id ? { ...a, ...patch, updatedAt: 'now' } : a)) }));
    },
    deleteAsset: (id) => {
      setDb((d) => ({ ...d, assets: d.assets.filter((a) => a.id !== id) }));
    },
    bulkUpdate: (ids, patch) => {
      setDb((d) => ({ ...d, assets: d.assets.map((a) => (ids.includes(a.id) ? { ...a, ...patch, updatedAt: 'now' } : a)) }));
    },

    addDevice: (assetId, data) => {
      const rec = { id: uid('d'), assetId, status: 'awaiting', phase: 'pre-functional', ...data };
      setDb((d) => ({ ...d, subAssets: { ...d.subAssets, [assetId]: [...list('subAssets', assetId), rec] } }));
      return rec;
    },
    updateDevice: (assetId, id, patch) => {
      setDb((d) => ({ ...d, subAssets: { ...d.subAssets, [assetId]: list('subAssets', assetId).map((x) => (x.id === id ? { ...x, ...patch } : x)) } }));
    },

    attachTemplate: (assetId, tpl, opts) => {
      // instantiate selected checklists + tests (+ optional device defaults)
      const newCl = (opts.checklists || []).map(([code, name, n]) => ({ id: uid('c'), assetId, templateId: tpl.id, name, code, status: 'queued', assigneeId: null, witnessRequired: true, itemCount: n, passCount: 0 }));
      const newTests = (opts.tests || []).map(([code, name]) => ({ id: uid('t'), assetId, code, name, status: 'queued', scheduledDate: '' }));
      const newDev = (opts.devices || []).flatMap(([prefix, type, n]) => Array.from({ length: n }, (_, k) => ({ id: uid('d'), assetId, tag: `${prefix}-${String(k + 1).padStart(2, '0')}`, description: '', deviceType: type, manufacturer: '', model: '', status: 'awaiting', phase: 'pre-functional' })));
      setDb((d) => ({
        ...d,
        checklists: { ...d.checklists, [assetId]: [...list('checklists', assetId), ...newCl] },
        tests: { ...d.tests, [assetId]: [...list('tests', assetId), ...newTests] },
        subAssets: { ...d.subAssets, [assetId]: [...list('subAssets', assetId), ...newDev] },
      }));
      return { checklists: newCl.length, tests: newTests.length, devices: newDev.length };
    },
    assignChecklist: (assetId, data) => {
      const rec = { id: uid('c'), assetId, templateId: data.templateId || null, name: data.name, code: data.code || '', status: 'queued', assigneeId: data.assigneeId, witnessRequired: !!data.witnessRequired, itemCount: data.itemCount || 0, passCount: 0 };
      setDb((d) => ({ ...d, checklists: { ...d.checklists, [assetId]: [...list('checklists', assetId), rec] } }));
      return rec;
    },
    updateChecklist: (assetId, id, patch) => {
      setDb((d) => ({ ...d, checklists: { ...d.checklists, [assetId]: list('checklists', assetId).map((x) => (x.id === id ? { ...x, ...patch } : x)) } }));
    },

    logIssue: (assetId, data) => {
      const rec = { id: uid('i'), assetId, subAssetId: data.subAssetId || null, severity: data.severity, title: data.title, description: data.description || '', status: 'open', assigneeId: data.assigneeId || null, photoIds: data.photoIds || [], loggedById: 'u-jm', loggedAt: 'just now' };
      setDb((d) => ({ ...d, issues: { ...d.issues, [assetId]: [rec, ...list('issues', assetId)] } }));
      return rec;
    },
    setTurnover: (assetId, id, status) => {
      setDb((d) => ({ ...d, turnover: { ...d.turnover, [assetId]: list('turnover', assetId).map((x) => (x.id === id ? { ...x, status } : x)) } }));
    },
  }), [db]);

  return api;
}

Object.assign(window, { SCHEMA, ENUMS, ORGS, USERS, ASSET_TEMPLATES, useStore, uid });
