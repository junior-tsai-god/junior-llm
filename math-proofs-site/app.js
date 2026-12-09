const ASSET_VERSION = '20261209-3';
const DATA_CSV_URL = `./data/sources.csv?v=${ASSET_VERSION}`;
const COVERAGE_JSON_URL = `./data/coverage.json?v=${ASSET_VERSION}`;
const GUIDE_MD_URL = `./data/guide.md?v=${ASSET_VERSION}`;

const ORG_ORDER = [
  'OpenAI',
  'Anthropic / Claude',
  'Google DeepMind',
  '其他代表性团队',
];

const ARTIFACT_ORDER = [
  '可机检证明脚本',
  '自然语言证明文本',
  '形式化题面(含sorry)',
  '题库',
  '代码',
  '权重',
  '评测',
];

const EXPORT_HEADERS = [
  'repo_name',
  'repo_role',
  'repo_url',
  'crawl_status',
  'archive_size',
  'snapshot_date',
  'lag_days',
  'needs_refresh',
  'item_id',
  'title',
  'lab_group',
  'team',
  'official_or_third_party',
  'formal_or_informal',
  'artifact_types',
  'published_date',
  'latest_commit_date',
  'license',
  'summary',
  'recommended_starter',
];

const COVERAGE_LABELS = {
  full: '已入库',
  partial: '部分入库',
  missing: '未入库',
};

const state = {
  items: [],
  itemsById: new Map(),
  coverage: null,
  guideLoaded: false,
  activeView: 'catalog',
  layout: 'cards',
  filters: {
    query: '',
    coverage: 'ALL',
    org_group: 'ALL',
    source_type: 'ALL',
    modality: 'ALL',
    era: 'ALL',
    starterOnly: false,
    artifacts: new Set(),
    sort: 'default',
  },
};

/* ---------- Safe DOM & URL helpers ---------- */

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') {
      node.className = v;
    } else if (k === 'text') {
      node.textContent = String(v);
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === 'dataset' && typeof v === 'object') {
      for (const [dk, dv] of Object.entries(v)) {
        node.dataset[dk] = String(dv);
      }
    } else if (v === true) {
      node.setAttribute(k, '');
    } else {
      node.setAttribute(k, String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

function clearNode(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function sanitizeUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith('./data/') && !trimmed.includes('..')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function formatLinkLabel(url, fallback) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'github.com') {
      const segs = u.pathname.split('/').filter(Boolean);
      if (segs.length >= 2) return `${segs[0]}/${segs[1]}`;
    }
    if (host === 'huggingface.co') return 'Hugging Face';
    if (host === 'arxiv.org') {
      const id = u.pathname.replace(/^\/abs\//, '').replace(/^\/pdf\//, '');
      return `arXiv:${id}`;
    }
    return fallback || host;
  } catch {
    return fallback || '访问来源';
  }
}

/* ---------- RFC 4180 CSV parser & serializer ---------- */

function parseCsv(text) {
  const input = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (input[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows
    .slice(1)
    .filter((r) => r.some((cell) => cell.trim() !== ''))
    .map((r, index) => {
      const obj = { _index: index };
      headers.forEach((h, idx) => {
        obj[h] = (r[idx] ?? '').trim();
      });
      obj._artifacts = obj.artifact_types
        ? obj.artifact_types.split(';').map((s) => s.trim()).filter(Boolean)
        : [];
      obj._isStarter = obj.recommended_starter === '是';
      return obj;
    });
}

function attachCoverage(items, coverageData) {
  const map = coverageData?.by_item || {};
  for (const item of items) {
    const cov = map[item.id] || {
      status: 'missing',
      needs_refresh: false,
      max_lag_days: 0,
      total_repos: 0,
      crawled_repos: 0,
      missing_repos: [],
      latest_download_date: '',
      total_size_human: '',
      stale_repos: [],
      repos: [],
    };
    item._cov = cov;
    const repoNames = (cov.repos || []).map((r) => r.repo).join(' ');
    item._searchText = [
      item.id,
      item.title,
      item.org_group,
      item.org_name,
      item.source_type,
      item.modality,
      item.artifact_types,
      item.era,
      item.license,
      item.summary,
      repoNames,
      COVERAGE_LABELS[cov.status] || '',
    ]
      .join(' ')
      .toLowerCase();
  }
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function extractGithubRepoName(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const u = new URL(rawUrl.trim());
    const host = u.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    return `${owner}/${repo}`;
  } catch {
    return null;
  }
}

function expandItemsToRepoRows(items) {
  const rows = [];
  const seen = new Set();
  for (const item of items) {
    const covRepos = item._cov?.repos || [];
    const repos = covRepos.length > 0
      ? covRepos
      : [item.primary_url, item.secondary_url]
          .map((u, idx) => {
            const rn = extractGithubRepoName(u);
            return rn
              ? {
                  repo: rn,
                  role: idx === 0 ? '主仓' : '副仓',
                  crawled: false,
                  size_human: '',
                  download_date: '',
                  lag_days: null,
                  url: `https://github.com/${rn}`,
                }
              : null;
          })
          .filter(Boolean);

    for (const r of repos) {
      const rn = String(r.repo || '').trim();
      if (!rn) continue;
      const key = rn.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const crawled = Boolean(r.crawled);
      const rawLag = r.lag_days;
      const lagVal = crawled ? (typeof rawLag === 'number' ? Math.max(0, rawLag) : 0) : '';
      const needsRefresh = crawled && typeof rawLag === 'number' && rawLag > 30 ? '是' : '否';

      rows.push({
        repo_name: rn,
        repo_role: r.role || '主仓',
        repo_url: sanitizeUrl(r.url) || `https://github.com/${rn}`,
        crawl_status: crawled ? '已入库' : '未入库',
        archive_size: crawled ? (r.size_human || '') : '',
        snapshot_date: crawled ? (r.download_date || '') : '',
        lag_days: lagVal,
        needs_refresh: needsRefresh,
        item_id: item.id,
        title: item.title,
        lab_group: item.org_group,
        team: item.org_name,
        official_or_third_party: item.source_type,
        formal_or_informal: item.modality,
        artifact_types: item.artifact_types,
        published_date: item.published_date,
        latest_commit_date: item.latest_commit_date,
        license: item.license,
        summary: item.summary,
        recommended_starter: item.recommended_starter,
      });
    }
  }
  return rows;
}

function buildCsv(items) {
  const repoRows = expandItemsToRepoRows(items);
  const lines = [EXPORT_HEADERS.join(',')];
  for (const record of repoRows) {
    lines.push(EXPORT_HEADERS.map((h) => escapeCsvCell(record[h])).join(','));
  }
  return {
    content: '\uFEFF' + lines.join('\r\n') + '\r\n',
    repoCount: repoRows.length,
  };
}

/* ---------- Helpers ---------- */

function extractSortableDate(str, fallback) {
  const m = String(str || '').match(/\d{4}-\d{2}-\d{2}/);
  if (m) return m[0];
  const fb = String(fallback || '').match(/\d{4}-\d{2}-\d{2}/);
  return fb ? fb[0] : '0000-00-00';
}

function getModalityClass(modality) {
  if (modality === '形式化') return 'badge-formal';
  if (modality === '自然语言') return 'badge-nl';
  return 'badge-hybrid';
}

function getCoverageBadgeClass(status) {
  if (status === 'full') return 'badge-cov-full';
  if (status === 'partial') return 'badge-cov-partial';
  return 'badge-cov-missing';
}

let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2200);
}

async function copyText(text, label) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast(label || '已复制到剪贴板');
  } catch {
    showToast('复制失败，请手动选中复制');
  }
}

/* ---------- Filtering & Sorting ---------- */

function matchesCoverageFilter(item, filterVal) {
  const cov = item._cov;
  if (filterVal === 'ALL') return true;
  if (filterVal === 'full') return cov.status === 'full';
  if (filterVal === 'partial') return cov.status === 'partial';
  if (filterVal === 'missing') return cov.status === 'missing';
  if (filterVal === 'missing_or_partial') return cov.status === 'missing' || cov.status === 'partial';
  if (filterVal === 'refresh') return Boolean(cov.needs_refresh);
  return true;
}

function getFilteredItems() {
  const f = state.filters;
  const terms = f.query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const matched = state.items.filter((item) => {
    if (!matchesCoverageFilter(item, f.coverage)) return false;
    if (f.org_group !== 'ALL' && item.org_group !== f.org_group) return false;
    if (f.source_type !== 'ALL' && item.source_type !== f.source_type) return false;
    if (f.modality !== 'ALL' && item.modality !== f.modality) return false;
    if (f.era !== 'ALL' && item.era !== f.era) return false;
    if (f.starterOnly && !item._isStarter) return false;
    if (f.artifacts.size > 0) {
      for (const req of f.artifacts) {
        if (!item._artifacts.includes(req)) return false;
      }
    }
    if (terms.length > 0) {
      for (const term of terms) {
        if (!item._searchText.includes(term)) return false;
      }
    }
    return true;
  });

  const sorted = [...matched];
  if (f.sort === 'default') {
    sorted.sort((a, b) => {
      if (a._isStarter !== b._isStarter) return a._isStarter ? -1 : 1;
      return a._index - b._index;
    });
  } else if (f.sort === 'gap_first') {
    const rank = (item) => {
      if (item._cov.status === 'missing') return 0;
      if (item._cov.status === 'partial') return 1;
      if (item._cov.needs_refresh) return 2;
      return 3;
    };
    sorted.sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      if (a._cov.max_lag_days !== b._cov.max_lag_days) {
        return b._cov.max_lag_days - a._cov.max_lag_days;
      }
      return a._index - b._index;
    });
  } else if (f.sort === 'latest_desc') {
    sorted.sort((a, b) => {
      const da = extractSortableDate(a.latest_commit_date, a.published_date);
      const db = extractSortableDate(b.latest_commit_date, b.published_date);
      if (da !== db) return db.localeCompare(da);
      return a._index - b._index;
    });
  } else if (f.sort === 'published_desc') {
    sorted.sort((a, b) => {
      const da = extractSortableDate(a.published_date);
      const db = extractSortableDate(b.published_date);
      if (da !== db) return db.localeCompare(da);
      return a._index - b._index;
    });
  } else if (f.sort === 'org_asc') {
    sorted.sort((a, b) => {
      const oa = ORG_ORDER.indexOf(a.org_group);
      const ob = ORG_ORDER.indexOf(b.org_group);
      if (oa !== ob) return oa - ob;
      return a.title.localeCompare(b.title, 'en');
    });
  }
  return sorted;
}

function hasActiveFilters() {
  const f = state.filters;
  return (
    f.query.trim() !== '' ||
    f.coverage !== 'ALL' ||
    f.org_group !== 'ALL' ||
    f.source_type !== 'ALL' ||
    f.modality !== 'ALL' ||
    f.era !== 'ALL' ||
    f.starterOnly ||
    f.artifacts.size > 0
  );
}

function resetAllFilters() {
  state.filters.query = '';
  state.filters.coverage = 'ALL';
  state.filters.org_group = 'ALL';
  state.filters.source_type = 'ALL';
  state.filters.modality = 'ALL';
  state.filters.era = 'ALL';
  state.filters.starterOnly = false;
  state.filters.artifacts.clear();
  const input = document.getElementById('search-input');
  if (input) input.value = '';
  const clearBtn = document.getElementById('search-clear');
  if (clearBtn) clearBtn.hidden = true;
  const starterBox = document.getElementById('filter-starter-only');
  if (starterBox) starterBox.checked = false;
  renderFilterControls();
  renderResults();
}

/* ---------- Render Filter Controls ---------- */

function renderChipGroup(containerId, options, activeValue, onSelect, countFn) {
  const container = document.getElementById(containerId);
  if (!container) return;
  clearNode(container);

  for (const opt of options) {
    const isActive = opt.value === activeValue;
    const count = countFn ? countFn(opt.value) : null;
    const btn = el(
      'button',
      {
        type: 'button',
        className: `chip${isActive ? ' is-active' : ''}`,
        'aria-pressed': isActive ? 'true' : 'false',
        onClick: () => onSelect(opt.value),
      },
      [
        opt.label,
        count !== null ? el('span', { className: 'chip-count', text: count }) : null,
      ]
    );
    container.appendChild(btn);
  }
}

function renderFilterControls() {
  const total = state.items.length;

  renderChipGroup(
    'filter-coverage',
    [
      { value: 'ALL', label: '全部' },
      { value: 'full', label: '已入库' },
      { value: 'partial', label: '部分入库' },
      { value: 'missing', label: '未入库' },
      { value: 'refresh', label: '需增量刷新' },
    ],
    state.filters.coverage,
    (val) => {
      state.filters.coverage = val;
      renderFilterControls();
      renderResults();
    },
    (val) => state.items.filter((i) => matchesCoverageFilter(i, val)).length
  );

  renderChipGroup(
    'filter-org',
    [{ value: 'ALL', label: '全部机构' }, ...ORG_ORDER.map((o) => ({ value: o, label: o }))],
    state.filters.org_group,
    (val) => {
      state.filters.org_group = val;
      renderFilterControls();
      renderResults();
    },
    (val) => (val === 'ALL' ? total : state.items.filter((i) => i.org_group === val).length)
  );

  renderChipGroup(
    'filter-source-type',
    [
      { value: 'ALL', label: '全部' },
      { value: '官方', label: '官方' },
      { value: '第三方', label: '第三方' },
    ],
    state.filters.source_type,
    (val) => {
      state.filters.source_type = val;
      renderFilterControls();
      renderResults();
    },
    (val) => (val === 'ALL' ? total : state.items.filter((i) => i.source_type === val).length)
  );

  renderChipGroup(
    'filter-modality',
    [
      { value: 'ALL', label: '全部' },
      { value: '形式化', label: '形式化' },
      { value: '自然语言', label: '自然语言' },
      { value: '混合', label: '混合' },
    ],
    state.filters.modality,
    (val) => {
      state.filters.modality = val;
      renderFilterControls();
      renderResults();
    },
    (val) => (val === 'ALL' ? total : state.items.filter((i) => i.modality === val).length)
  );

  renderChipGroup(
    'filter-era',
    [
      { value: 'ALL', label: '全部' },
      { value: '2025-2026近期', label: '2025-2026近期' },
      { value: '早期里程碑(2021-2024)', label: '早期里程碑' },
    ],
    state.filters.era,
    (val) => {
      state.filters.era = val;
      renderFilterControls();
      renderResults();
    },
    (val) => (val === 'ALL' ? total : state.items.filter((i) => i.era === val).length)
  );

  const artContainer = document.getElementById('filter-artifacts');
  if (artContainer) {
    clearNode(artContainer);
    for (const art of ARTIFACT_ORDER) {
      const active = state.filters.artifacts.has(art);
      const count = state.items.filter((i) => i._artifacts.includes(art)).length;
      artContainer.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: `chip${active ? ' is-active' : ''}`,
            'aria-pressed': active ? 'true' : 'false',
            onClick: () => {
              if (state.filters.artifacts.has(art)) {
                state.filters.artifacts.delete(art);
              } else {
                state.filters.artifacts.add(art);
              }
              renderFilterControls();
              renderResults();
            },
          },
          [art, el('span', { className: 'chip-count', text: count })]
        )
      );
    }
  }
}

function renderActiveFilterTags() {
  const container = document.getElementById('active-filters');
  const resetBtn = document.getElementById('reset-filters');
  if (!container) return;
  clearNode(container);

  const f = state.filters;
  const covFilterLabelMap = {
    full: '已入库',
    partial: '部分入库',
    missing: '未入库',
    missing_or_partial: '未入库 / 部分入库',
    refresh: '需增量刷新（>30天）',
  };
  const tags = [];
  if (f.query.trim()) {
    tags.push({
      label: `关键词：${f.query.trim()}`,
      clear: () => {
        f.query = '';
        const inp = document.getElementById('search-input');
        if (inp) inp.value = '';
        const clr = document.getElementById('search-clear');
        if (clr) clr.hidden = true;
      },
    });
  }
  if (f.coverage !== 'ALL') {
    tags.push({
      label: `覆盖：${covFilterLabelMap[f.coverage] || f.coverage}`,
      clear: () => { f.coverage = 'ALL'; },
    });
  }
  if (f.org_group !== 'ALL') {
    tags.push({ label: `机构：${f.org_group}`, clear: () => { f.org_group = 'ALL'; } });
  }
  if (f.source_type !== 'ALL') {
    tags.push({ label: `来源：${f.source_type}`, clear: () => { f.source_type = 'ALL'; } });
  }
  if (f.modality !== 'ALL') {
    tags.push({ label: `模态：${f.modality}`, clear: () => { f.modality = 'ALL'; } });
  }
  if (f.era !== 'ALL') {
    tags.push({ label: `时期：${f.era}`, clear: () => { f.era = 'ALL'; } });
  }
  if (f.starterOnly) {
    tags.push({
      label: '仅看推荐首取',
      clear: () => {
        f.starterOnly = false;
        const cb = document.getElementById('filter-starter-only');
        if (cb) cb.checked = false;
      },
    });
  }
  for (const art of f.artifacts) {
    tags.push({ label: `产出：${art}`, clear: () => f.artifacts.delete(art) });
  }

  for (const t of tags) {
    container.appendChild(
      el('span', { className: 'active-tag' }, [
        t.label,
        el('button', {
          type: 'button',
          'aria-label': `移除筛选 ${t.label}`,
          text: '×',
          onClick: () => {
            t.clear();
            renderFilterControls();
            renderResults();
          },
        }),
      ])
    );
  }

  if (resetBtn) {
    resetBtn.disabled = !hasActiveFilters();
  }
}

/* ---------- Compact Coverage Badges ---------- */

function buildCoverageBadges(item) {
  const cov = item._cov;
  const nodes = [
    el('span', {
      className: `badge ${getCoverageBadgeClass(cov.status)}`,
      text: COVERAGE_LABELS[cov.status] || '未知',
    }),
  ];

  if (cov.status === 'missing') {
    const missList = cov.missing_repos || [];
    if (missList.length === 1) {
      nodes.push(el('span', { className: 'badge badge-cov-missing', text: `缺 ${missList[0]}` }));
    } else if (missList.length > 1) {
      nodes.push(el('span', { className: 'badge badge-cov-missing', text: `缺 ${missList[0]} 等 ${missList.length} 仓` }));
    }
  } else if (cov.status === 'partial') {
    const missRepo = (cov.missing_repos && cov.missing_repos[0]) || '';
    nodes.push(
      el('span', {
        className: 'badge badge-meta-pill',
        text: `${cov.crawled_repos}/${cov.total_repos} 仓 · ${cov.total_size_human}`,
      })
    );
    if (missRepo) {
      nodes.push(el('span', { className: 'badge badge-cov-missing', text: `缺 ${missRepo}` }));
    }
  } else {
    const parts = [];
    if (cov.latest_download_date) parts.push(`归档 ${cov.latest_download_date}`);
    if (cov.total_size_human) parts.push(cov.total_size_human);
    if (parts.length > 0) {
      nodes.push(el('span', { className: 'badge badge-meta-pill', text: parts.join(' · ') }));
    }
  }

  if (cov.needs_refresh && cov.max_lag_days > 30) {
    nodes.push(
      el('span', {
        className: 'badge badge-cov-stale',
        text: `滞后 ${cov.max_lag_days} 天`,
      })
    );
  }

  return nodes;
}

/* ---------- Render Compact Cards & Table ---------- */

function buildSourceCard(item) {
  const cov = item._cov;
  const primaryHref = sanitizeUrl(item.primary_url);
  const secondaryHref = sanitizeUrl(item.secondary_url);

  const statusClasses = [
    'source-card',
    item._isStarter ? 'is-starter' : '',
    cov.status === 'missing' ? 'is-missing' : '',
    cov.status === 'partial' ? 'is-partial' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const rightBadges = [
    item._isStarter ? el('span', { className: 'badge badge-starter', text: '★ 首取' }) : null,
    el('span', { className: `badge ${getModalityClass(item.modality)}`, text: item.modality }),
  ].filter(Boolean);

  const links = [];
  if (primaryHref) {
    links.push(
      el(
        'a',
        {
          className: 'source-link',
          href: primaryHref,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
        [formatLinkLabel(primaryHref, '源码仓库'), ' ↗']
      )
    );
  }
  if (secondaryHref) {
    links.push(
      el(
        'a',
        {
          className: 'source-link source-link-secondary',
          href: secondaryHref,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
        [formatLinkLabel(secondaryHref, '相关链接'), ' ↗']
      )
    );
  }
  if (cov.total_repos > 1 || cov.needs_refresh || cov.status !== 'full') {
    links.push(
      el('button', {
        type: 'button',
        className: 'detail-trigger-btn',
        text: '仓库明细',
        onClick: () => openDetailModal(item),
      })
    );
  }

  return el('article', { className: statusClasses }, [
    el('div', { className: 'card-top-row' }, [
      el('div', { className: 'card-badges' }, buildCoverageBadges(item)),
      el('div', { className: 'card-badges' }, rightBadges),
    ]),
    el('div', { className: 'card-title-block' }, [
      el('h2', { className: 'card-title', text: item.title }),
      el('div', { className: 'card-org-line' }, [
        el('span', { className: 'card-org-name', text: item.org_name }),
        '·',
        el('span', { text: `${item.org_group}（${item.source_type}）` }),
        el('span', { className: 'card-id', text: item.id }),
      ]),
    ]),
    el('p', { className: 'card-summary', text: item.summary }),
    el(
      'div',
      { className: 'artifact-tags' },
      item._artifacts.map((a) => el('span', { className: 'artifact-tag', text: a }))
    ),
    el('div', { className: 'card-footer' }, [
      el('div', {
        className: 'card-dates',
        text: `发布 ${item.published_date} · 提交 ${item.latest_commit_date}`,
      }),
      el('div', { className: 'card-links' }, links),
    ]),
  ]);
}

function buildResultsTable(items) {
  const tbody = el('tbody');
  for (const item of items) {
    const primaryHref = sanitizeUrl(item.primary_url);
    const secondaryHref = sanitizeUrl(item.secondary_url);
    tbody.appendChild(
      el('tr', {}, [
        el('td', {}, [
          el('button', {
            type: 'button',
            className: 'table-title-btn',
            text: item.title,
            onClick: () => openDetailModal(item),
          }),
          el('div', { className: 'table-sub' }, [
            item.org_name,
            ' · ',
            el('code', { text: item.id }),
            item._isStarter ? ' · ★ 首取' : '',
          ]),
        ]),
        el('td', {}, [
          el('div', { className: 'card-badges' }, buildCoverageBadges(item)),
        ]),
        el('td', {}, [
          el('span', { className: `badge ${getModalityClass(item.modality)}`, text: item.modality }),
          el('div', { className: 'table-sub', text: item._artifacts.join(' / ') }),
        ]),
        el('td', {}, [
          el('div', { text: `发：${item.published_date}` }),
          el('div', { className: 'table-sub', text: `更：${item.latest_commit_date}` }),
        ]),
        el('td', {}, [
          el('div', { className: 'card-links' }, [
            primaryHref
              ? el(
                  'a',
                  {
                    className: 'source-link',
                    href: primaryHref,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  },
                  [formatLinkLabel(primaryHref, '源码'), ' ↗']
                )
              : null,
            secondaryHref
              ? el(
                  'a',
                  {
                    className: 'source-link source-link-secondary',
                    href: secondaryHref,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  },
                  ['辅链 ↗']
                )
              : null,
          ]),
        ]),
      ])
    );
  }

  return el('div', { className: 'results-table-wrap' }, [
    el('table', { className: 'data-table' }, [
      el('thead', {}, [
        el('tr', {}, [
          el('th', { text: '项目 / 机构' }),
          el('th', { text: '爬取覆盖与归档状态' }),
          el('th', { text: '模态与产出类型' }),
          el('th', { text: '发布 / 最新提交' }),
          el('th', { text: '源码直达' }),
        ]),
      ]),
      tbody,
    ]),
  ]);
}

function renderResults() {
  const matched = getFilteredItems();
  const container = document.getElementById('results-container');
  const emptyState = document.getElementById('empty-state');
  const countNode = document.getElementById('results-count');
  const exportBtn = document.getElementById('export-filtered-csv');

  if (countNode) {
    countNode.textContent = `当前显示 ${matched.length} / ${state.items.length} 项公开源码条目`;
  }
  if (exportBtn) {
    exportBtn.disabled = matched.length === 0;
  }

  renderActiveFilterTags();

  if (!container) return;
  clearNode(container);

  if (matched.length === 0) {
    container.hidden = true;
    if (emptyState) emptyState.hidden = false;
    return;
  }

  container.hidden = false;
  if (emptyState) emptyState.hidden = true;

  if (state.layout === 'table') {
    container.className = '';
    container.appendChild(buildResultsTable(matched));
  } else {
    container.className = 'results-cards';
    for (const item of matched) {
      container.appendChild(buildSourceCard(item));
    }
  }
}

/* ---------- Gaps & Stale View ---------- */

function renderGapsView() {
  const cov = state.coverage;
  if (!cov) return;

  // Compact strip on Catalog view
  const stripRepos = document.getElementById('gap-strip-repos');
  if (stripRepos) {
    clearNode(stripRepos);
    for (const m of cov.missing_repos || []) {
      const href = sanitizeUrl(m.url);
      if (href) {
        stripRepos.appendChild(
          el('a', {
            className: 'gap-repo-pill',
            href,
            target: '_blank',
            rel: 'noopener noreferrer',
            title: `${m.priority}：${m.reason}`,
            text: m.repo,
          })
        );
      }
    }
  }

  // Missing 5 repos table
  const missWrap = document.getElementById('missing-repos-container');
  if (missWrap) {
    clearNode(missWrap);
    const tbody = el('tbody');
    for (const m of cov.missing_repos || []) {
      const href = sanitizeUrl(m.url);
      const linkedItem = state.itemsById.get(m.item_id);
      tbody.appendChild(
        el('tr', {}, [
          el('td', {}, [
            el('span', {
              className: `badge ${m.priority.includes('高优') ? 'badge-cov-missing' : 'badge-cov-partial'}`,
              text: m.priority,
            }),
          ]),
          el('td', {}, [
            href
              ? el(
                  'a',
                  {
                    className: 'repo-mono-link',
                    href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  },
                  [m.repo, ' ↗']
                )
              : el('span', { className: 'repo-mono-link', text: m.repo }),
            el('div', { className: 'table-sub', text: `${m.role} · ${m.org_group}` }),
          ]),
          el('td', {}, [
            linkedItem
              ? el('button', {
                  type: 'button',
                  className: 'table-title-btn',
                  text: m.title,
                  onClick: () => openDetailModal(linkedItem),
                })
              : m.title,
            el('div', { className: 'table-sub', text: m.item_id }),
          ]),
          el('td', {}, [
            el('div', { text: `发：${m.published_date}` }),
            el('div', { className: 'table-sub', text: `更：${m.latest_commit_date}` }),
          ]),
          el('td', { text: m.reason }),
        ])
      );
    }
    missWrap.appendChild(
      el('table', { className: 'data-table' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: '优先级' }),
            el('th', { text: '未入库仓库' }),
            el('th', { text: '所属条目' }),
            el('th', { text: '发布 / 最新提交' }),
            el('th', { text: '缺口说明' }),
          ]),
        ]),
        tbody,
      ])
    );
  }

  // Stale 12 repos table
  const staleWrap = document.getElementById('stale-repos-container');
  if (staleWrap) {
    clearNode(staleWrap);
    const tbody = el('tbody');
    for (const s of cov.stale_repos || []) {
      const href = sanitizeUrl(s.url);
      const linkedItem = state.itemsById.get(s.item_id);
      tbody.appendChild(
        el('tr', {}, [
          el('td', {}, [
            el('span', {
              className: `lag-pill ${s.lag_days > 180 ? 'lag-severe' : 'lag-moderate'}`,
              text: `${s.lag_days} 天`,
            }),
          ]),
          el('td', {}, [
            href
              ? el(
                  'a',
                  {
                    className: 'repo-mono-link',
                    href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  },
                  [s.repo, ' ↗']
                )
              : el('span', { className: 'repo-mono-link', text: s.repo }),
            el('div', { className: 'table-sub', text: `${s.org_group} · 现有归档 ${s.size_human}` }),
          ]),
          el('td', {}, [
            linkedItem
              ? el('button', {
                  type: 'button',
                  className: 'table-title-btn',
                  text: s.title,
                  onClick: () => openDetailModal(linkedItem),
                })
              : s.title,
            el('div', { className: 'table-sub', text: s.item_id }),
          ]),
          el('td', {}, [
            el('div', { text: `归档：${s.download_date}` }),
            el('div', { className: 'table-sub', text: `最新：${s.latest_commit_date}` }),
          ]),
          el('td', { text: s.note }),
        ])
      );
    }
    staleWrap.appendChild(
      el('table', { className: 'data-table' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: '滞后天数' }),
            el('th', { text: '仓库与现有归档' }),
            el('th', { text: '所属条目' }),
            el('th', { text: '归档日 / 最新提交' }),
            el('th', { text: '刷新说明' }),
          ]),
        ]),
        tbody,
      ])
    );
  }
}

/* ---------- Compact Detail Modal (Coverage & Core Metadata Only) ---------- */

let lastFocusedElement = null;

function openDetailModal(item) {
  const backdrop = document.getElementById('detail-backdrop');
  const modal = document.getElementById('detail-modal');
  const badgesEl = document.getElementById('detail-badges');
  const titleEl = document.getElementById('detail-title');
  const bodyEl = document.getElementById('detail-body');
  const footerEl = document.getElementById('detail-footer');
  if (!backdrop || !modal || !bodyEl || !footerEl) return;

  lastFocusedElement = document.activeElement;
  clearNode(badgesEl);
  clearNode(bodyEl);
  clearNode(footerEl);

  const cov = item._cov;
  [
    ...buildCoverageBadges(item),
    item._isStarter ? el('span', { className: 'badge badge-starter', text: '★ 推荐首取' }) : null,
    el('span', { className: `badge ${getModalityClass(item.modality)}`, text: item.modality }),
    el('span', { className: 'card-id', text: item.id }),
  ].forEach((n) => n && badgesEl.appendChild(n));

  titleEl.textContent = item.title;

  bodyEl.appendChild(
    el('div', { className: 'detail-section' }, [
      el('div', { className: 'detail-section-title', text: '项目摘要' }),
      el('p', { style: 'margin:0;', text: item.summary }),
    ])
  );

  bodyEl.appendChild(
    el('div', { className: 'detail-grid' }, [
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '机构 / 团队' }),
        el('span', { className: 'meta-v', text: `${item.org_name}（${item.source_type}）` }),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '发布 / 最新提交' }),
        el('span', { className: 'meta-v', text: `${item.published_date} / ${item.latest_commit_date}` }),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '许可协议' }),
        el('span', { className: 'meta-v', text: item.license }),
      ]),
    ])
  );

  bodyEl.appendChild(
    el('div', { className: 'detail-section' }, [
      el('div', { className: 'detail-section-title', text: '产出类型' }),
      el(
        'div',
        { className: 'artifact-tags' },
        item._artifacts.map((a) => el('span', { className: 'artifact-tag', text: a }))
      ),
    ])
  );

  const repoRows = (cov.repos || []).map((r) => {
    const href = sanitizeUrl(r.url);
    const statusNodes = [
      el('span', {
        className: `badge ${r.crawled ? 'badge-cov-full' : 'badge-cov-missing'}`,
        text: r.crawled ? '已入库' : '未入库',
      }),
    ];
    if (r.crawled) {
      statusNodes.push(
        el('span', {
          className: 'badge badge-meta-pill',
          text: `${r.download_date} · ${r.size_human}`,
        })
      );
      if (r.lag_days > 30) {
        statusNodes.push(el('span', { className: 'badge badge-cov-stale', text: `滞后 ${r.lag_days} 天` }));
      }
    }
    return el('div', { className: 'repo-status-row' }, [
      el('div', {}, [
        href
          ? el('a', { className: 'repo-mono-link', href, target: '_blank', rel: 'noopener noreferrer' }, [r.repo, ' ↗'])
          : el('span', { className: 'repo-mono-link', text: r.repo }),
        el('span', { className: 'table-sub', style: 'margin-left:8px;', text: r.role }),
      ]),
      el('div', { className: 'card-badges' }, statusNodes),
    ]);
  });

  bodyEl.appendChild(
    el('div', { className: 'detail-section' }, [
      el('div', {
        className: 'detail-section-title',
        text: `关联 GitHub 仓库爬取覆盖（${cov.crawled_repos}/${cov.total_repos} 已入库）`,
      }),
      el('div', { className: 'repo-status-list' }, repoRows),
    ])
  );

  const primaryHref = sanitizeUrl(item.primary_url);
  const secondaryHref = sanitizeUrl(item.secondary_url);

  footerEl.appendChild(
    el('div', { className: 'card-links' }, [
      primaryHref
        ? el('a', { className: 'btn btn-primary btn-sm', href: primaryHref, target: '_blank', rel: 'noopener noreferrer' }, ['直达主源码仓 ↗'])
        : null,
      secondaryHref
        ? el('a', { className: 'btn btn-outline btn-sm', href: secondaryHref, target: '_blank', rel: 'noopener noreferrer' }, ['访问相关链接 ↗'])
        : null,
    ])
  );

  footerEl.appendChild(
    el('button', {
      type: 'button',
      className: 'btn btn-secondary btn-sm',
      text: '关闭',
      onClick: closeDetailModal,
    })
  );

  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  modal.focus();
}

function closeDetailModal() {
  const backdrop = document.getElementById('detail-backdrop');
  if (!backdrop || backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

/* ---------- Safe Markdown Renderer (DOM-only nodes) ---------- */

function prettifyInlineMath(expr) {
  return expr
    .replace(/\\mathbb\{Z\}_\{>0\}/g, 'ℤ₊')
    .replace(/\\mathbb\{Z\}/g, 'ℤ')
    .replace(/\\mathbb\{R\}/g, 'ℝ')
    .replace(/\\mathbb\{N\}/g, 'ℕ')
    .replace(/\\ge\b/g, '≥')
    .replace(/\\le\b/g, '≤')
    .replace(/\\ne\b/g, '≠')
    .replace(/\\to\b/g, '→')
    .replace(/\\in\b/g, '∈')
    .replace(/\\partial\b/g, '∂')
    .replace(/\\dots\b/g, '…')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\frac\{1\}\{3\}/g, '1/3')
    .replace(/\\,/g, ' ')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}');
}

function renderInlineMarkdown(text) {
  const frag = document.createDocumentFragment();
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`|\$[^$]+\$)/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      frag.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const token = match[0];

    if (token.startsWith('[')) {
      const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const label = m[1];
        const safeHref = sanitizeUrl(m[2]);
        if (safeHref) {
          const isLocalData = safeHref.startsWith('./data/');
          const linkAttrs = isLocalData
            ? { href: safeHref, download: safeHref.split('/').pop() }
            : { href: safeHref, target: '_blank', rel: 'noopener noreferrer' };
          const a = el('a', linkAttrs);
          a.appendChild(renderInlineMarkdown(label));
          frag.appendChild(a);
        } else {
          frag.appendChild(document.createTextNode(label));
        }
      }
    } else if (token.startsWith('**')) {
      const strong = el('strong');
      strong.appendChild(renderInlineMarkdown(token.slice(2, -2)));
      frag.appendChild(strong);
    } else if (token.startsWith('`')) {
      const codeText = token.slice(1, -1);
      if (state.itemsById.has(codeText)) {
        const item = state.itemsById.get(codeText);
        frag.appendChild(
          el('button', {
            type: 'button',
            className: 'md-item-ref',
            title: `点击查看 ${item.title} 覆盖明细`,
            text: codeText,
            onClick: () => openDetailModal(item),
          })
        );
      } else {
        frag.appendChild(el('code', { text: codeText }));
      }
    } else if (token.startsWith('$')) {
      frag.appendChild(el('span', { className: 'math-inline', text: prettifyInlineMath(token.slice(1, -1)) }));
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    frag.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
  return frag;
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((c) => c.trim());
}

function isTableSeparator(line) {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
}

function renderMarkdownDocument(mdText, bodyContainer, tocDesktop, tocMobile) {
  clearNode(bodyContainer);
  clearNode(tocDesktop);
  clearNode(tocMobile);

  const lines = mdText.replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  let headingCounter = 0;

  function addTocItem(level, text, id) {
    if (level !== 2 && level !== 3) return;
    const makeLink = (closeMobile) =>
      el('a', {
        href: `#${id}`,
        className: `toc-link ${level === 3 ? 'toc-h3' : 'toc-h2'}`,
        text,
        onClick: (ev) => {
          ev.preventDefault();
          const target = document.getElementById(id);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (closeMobile) {
            tocMobile.hidden = true;
            const btn = document.getElementById('mobile-toc-toggle');
            if (btn) btn.setAttribute('aria-expanded', 'false');
          }
        },
      });
    tocDesktop.appendChild(makeLink(false));
    tocMobile.appendChild(makeLink(true));
  }

  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') {
      i += 1;
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      bodyContainer.appendChild(el('hr'));
      i += 1;
      continue;
    }
    const fenceMatch = line.match(/^```(\w*)/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || 'text';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const codeStr = codeLines.join('\n');
      bodyContainer.appendChild(
        el('div', { className: 'code-block-wrap' }, [
          el('div', { className: 'code-block-header' }, [
            el('span', { text: lang.toUpperCase() }),
            el('button', {
              type: 'button',
              className: 'code-copy-btn',
              text: '复制代码',
              onClick: () => copyText(codeStr, `已复制 ${lang} 代码样本`),
            }),
          ]),
          el('pre', {}, [el('code', { text: codeStr })]),
        ])
      );
      continue;
    }
    const headMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headMatch) {
      const level = headMatch[1].length;
      const rawTitle = headMatch[2].trim();
      headingCounter += 1;
      const id = `guide-sec-${headingCounter}`;
      const heading = el(`h${level}`, { id });
      heading.appendChild(renderInlineMarkdown(rawTitle));
      bodyContainer.appendChild(heading);
      addTocItem(level, rawTitle.replace(/`/g, ''), id);
      i += 1;
      continue;
    }
    if (line.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        quoteLines.push(lines[i].replace(/^>\s?/, '').trim());
        i += 1;
      }
      const bq = el('blockquote');
      for (const ql of quoteLines) {
        if (!ql) continue;
        const p = el('p');
        p.appendChild(renderInlineMarkdown(ql));
        bq.appendChild(p);
      }
      bodyContainer.appendChild(bq);
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const thead = el('thead', {}, [
        el('tr', {}, headers.map((h) => {
          const th = el('th');
          th.appendChild(renderInlineMarkdown(h));
          return th;
        })),
      ]);
      const tbody = el('tbody', {}, rows.map((r) =>
        el('tr', {}, headers.map((_, idx) => {
          const td = el('td');
          td.appendChild(renderInlineMarkdown(r[idx] || ''));
          return td;
        }))
      ));
      bodyContainer.appendChild(el('div', { className: 'md-table-wrap' }, [el('table', {}, [thead, tbody])]));
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const isOrdered = /^\s*\d+\.\s+/.test(line);
      const listEl = el(isOrdered ? 'ol' : 'ul');
      let lastLi = null;
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        const current = lines[i];
        const indent = current.match(/^(\s*)/)[1].length;
        const isSubOrdered = /^\s*\d+\.\s+/.test(current);
        const content = current.replace(/^\s*([-*]|\d+\.)\s+/, '').trim();
        if (indent >= 2 && lastLi) {
          let subList = lastLi.querySelector('ul, ol');
          if (!subList) {
            subList = el(isSubOrdered ? 'ol' : 'ul');
            lastLi.appendChild(subList);
          }
          const subLi = el('li');
          subLi.appendChild(renderInlineMarkdown(content));
          subList.appendChild(subLi);
        } else {
          const li = el('li');
          li.appendChild(renderInlineMarkdown(content));
          listEl.appendChild(li);
          lastLi = li;
        }
        i += 1;
      }
      bodyContainer.appendChild(listEl);
      continue;
    }
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s|```|>|---+$|\s*([-*]|\d+\.)\s+)/.test(lines[i]) &&
      !(lines[i].includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      const p = el('p');
      p.appendChild(renderInlineMarkdown(paraLines.join(' ')));
      bodyContainer.appendChild(p);
    }
  }
}

/* ---------- Download CSV ---------- */

function downloadCsv(items, filename) {
  const { content, repoCount } = buildCsv(items);
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`已导出 ${repoCount} 个仓库（每仓一行）至 ${filename}`);
}

/* ---------- View Navigation ---------- */

async function ensureGuideLoaded() {
  if (state.guideLoaded) return;
  const bodyEl = document.getElementById('guide-body');
  const tocDesktop = document.getElementById('guide-toc');
  const tocMobile = document.getElementById('guide-toc-mobile');
  try {
    const res = await fetch(GUIDE_MD_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const md = await res.text();
    renderMarkdownDocument(md, bodyEl, tocDesktop, tocMobile);
    state.guideLoaded = true;
  } catch (err) {
    clearNode(bodyEl);
    bodyEl.appendChild(
      el('p', { text: `取用指南加载失败（${err.message}），您仍可直接下载 guide.md 原文查看。` })
    );
  }
}

function switchView(view, updateHash = true) {
  const target = view === 'guide' ? 'guide' : view === 'gaps' ? 'gaps' : 'catalog';
  state.activeView = target;

  const views = ['catalog', 'gaps', 'guide'];
  for (const v of views) {
    const sec = document.getElementById(`view-${v}`);
    const tab = document.getElementById(`tab-${v}`);
    if (sec) sec.hidden = v !== target;
    if (tab) {
      tab.classList.toggle('is-active', v === target);
      tab.setAttribute('aria-selected', v === target ? 'true' : 'false');
    }
  }

  if (target === 'guide') {
    ensureGuideLoaded();
  }

  if (updateHash) {
    const nextHash = `#${target}`;
    if (window.location.hash !== nextHash) {
      history.replaceState(null, '', nextHash);
    }
  }
}

/* ---------- Summary & KPIs ---------- */

function updateSummaryCounts() {
  const total = state.items.length;
  const recent = state.items.filter((i) => i.era === '2025-2026近期').length;
  const official = state.items.filter((i) => i.source_type === '官方').length;
  const thirdParty = total - official;
  const starter = state.items.filter((i) => i._isStarter).length;
  const sum = state.coverage?.summary;
  const snap = state.coverage?.snapshot_date || '2026-12-09 UTC+8';

  const setTxt = (id, v) => {
    const n = document.getElementById(id);
    if (n) n.textContent = String(v);
  };

  setTxt('brand-sub-text', `${total} 项源码条目 · 爬取覆盖追踪`);
  setTxt('nav-total-count', total);
  setTxt('hero-snapshot-date', `覆盖统计基准：${snap}`);
  setTxt('gaps-snapshot-pill', `统计基准：${snap}`);
  setTxt('kpi-starter', starter);
  setTxt('kpi-total-items-denom', `/${total} 项`);
  setTxt('kpi-meta-note', `近期 ${recent} · 官方 ${official} · 第三方 ${thirdParty}`);
  setTxt('starter-toggle-label', `仅看推荐首取（${starter} 项）`);

  if (sum) {
    setTxt('nav-gaps-count', `${sum.missing_repos}+${sum.stale_repos_gt30}`);
    setTxt('hero-total-pill', `${sum.total_items} 项公开源码 · ${sum.total_repos} 个去重 GitHub 仓`);
    setTxt('hero-open-gaps', `查看待补爬 ${sum.missing_repos} 仓与滞后清单`);
    setTxt(
      'cov-bar-text',
      `${sum.total_repos} 仓中 ${sum.crawled_repos} 已入库（${sum.coverage_rate}），总归档 ${sum.total_archive_size} · ${sum.total_items} 条目：${sum.items_full} 全命中 / ${sum.items_partial} 部分命中 / ${sum.items_missing} 未命中`
    );
    setTxt('cov-rate-badge', sum.coverage_rate);
    const fill = document.getElementById('cov-progress-fill');
    if (fill) fill.style.width = sum.coverage_rate;
    const bar = document.getElementById('cov-progress-bar');
    if (bar) bar.setAttribute('aria-valuenow', sum.coverage_rate.replace('%', ''));

    setTxt('kpi-crawled-repos', sum.crawled_repos);
    setTxt('kpi-total-repos-denom', `/${sum.total_repos} 仓`);
    setTxt('kpi-items-breakdown', `${sum.items_full} 全命中 · ${sum.items_partial} 部分 · ${sum.items_missing} 未命中`);
    setTxt('kpi-missing-repos', sum.missing_repos);
    setTxt('kpi-missing-note', `${sum.items_missing} 未入库 + ${sum.items_partial} 部分入库条目`);
    setTxt('kpi-stale-repos', sum.stale_repos_gt30);
    setTxt('kpi-refresh-note', `涉及 ${sum.items_needs_refresh} 条目，点击筛选`);
    setTxt('gap-strip-title', `待补爬 ${sum.missing_repos} 仓速览`);
    setTxt('gap-strip-btn', `全部缺口与 ${sum.stale_repos_gt30} 滞后仓 →`);

    setTxt('gaps-coverage-pill', `${sum.total_repos} 仓覆盖 ${sum.crawled_repos} 仓（${sum.coverage_rate}）`);
    setTxt(
      'gaps-intro-desc',
      `汇总 ${sum.total_items} 项公开源码条目中尚未入库的 ${sum.missing_repos} 个 GitHub 仓库，以及虽已入库但归档快照落后于最新提交超过 30 天的 ${sum.stale_repos_gt30} 个重点滞后仓库，便于优先安排补爬与增量刷新。`
    );
    setTxt('missing-section-title', `一、待补爬仓库清单（${sum.missing_repos} 仓）`);
    setTxt('missing-section-sub', `对应 ${sum.items_missing} 个未入库条目（含双仓项目）与 ${sum.items_partial} 个部分入库条目的缺失副仓`);
    setTxt('missing-section-badge', `${sum.missing_repos} 仓缺失`);
    setTxt('stale-section-title', `二、已入库但滞后 >30 天仓库（${sum.stale_repos_gt30} 仓）`);
    setTxt('stale-section-badge', `${sum.stale_repos_gt30} 仓需刷新`);

    setTxt(
      'footer-summary',
      `共 ${sum.total_items} 项公开源码条目 · ${sum.total_repos} 仓覆盖 ${sum.crawled_repos} 仓（${sum.coverage_rate}）· 统计基准：${snap}`
    );
  }
}

/* ---------- Events & Init ---------- */

function bindEvents() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.getElementById('brand-home')?.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('catalog');
  });

  document.getElementById('hero-open-gaps')?.addEventListener('click', () => switchView('gaps'));
  document.getElementById('gap-strip-btn')?.addEventListener('click', () => switchView('gaps'));
  document.getElementById('hero-open-guide')?.addEventListener('click', () => switchView('guide'));
  document.getElementById('gaps-back-catalog')?.addEventListener('click', () => switchView('catalog'));
  document.getElementById('guide-back-catalog')?.addEventListener('click', () => switchView('catalog'));

  const mobileTocBtn = document.getElementById('mobile-toc-toggle');
  const mobileToc = document.getElementById('guide-toc-mobile');
  if (mobileTocBtn && mobileToc) {
    mobileTocBtn.addEventListener('click', () => {
      const willShow = mobileToc.hidden;
      mobileToc.hidden = !willShow;
      mobileTocBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
    });
  }

  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  if (searchInput && searchClear) {
    searchInput.addEventListener('input', () => {
      state.filters.query = searchInput.value;
      searchClear.hidden = searchInput.value.length === 0;
      renderResults();
    });
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      state.filters.query = '';
      searchClear.hidden = true;
      searchInput.focus();
      renderResults();
    });
  }

  document.getElementById('sort-select')?.addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    renderResults();
  });

  document.querySelectorAll('.layout-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.layout = btn.dataset.layout;
      document.querySelectorAll('.layout-btn').forEach((b) => {
        const active = b.dataset.layout === state.layout;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderResults();
    });
  });

  document.getElementById('filter-starter-only')?.addEventListener('change', (e) => {
    state.filters.starterOnly = e.target.checked;
    renderResults();
  });

  document.getElementById('reset-filters')?.addEventListener('click', resetAllFilters);
  document.getElementById('empty-reset-btn')?.addEventListener('click', resetAllFilters);

  document.getElementById('export-filtered-csv')?.addEventListener('click', () => {
    const matched = getFilteredItems();
    const repoCount = expandItemsToRepoRows(matched).length;
    const fname = hasActiveFilters()
      ? `math-proofs-repos-filtered-${repoCount}.csv`
      : 'math-proofs-repos.csv';
    downloadCsv(matched, fname);
  });

  document.querySelectorAll('[data-quick-filter]').forEach((card) => {
    card.addEventListener('click', () => {
      const mode = card.dataset.quickFilter;
      resetAllFilters();
      if (mode === 'crawled') {
        state.filters.coverage = 'full';
      } else if (mode === 'missing_or_partial') {
        state.filters.coverage = 'missing_or_partial';
      } else if (mode === 'refresh') {
        state.filters.coverage = 'refresh';
      } else if (mode === 'starter') {
        state.filters.starterOnly = true;
        const cb = document.getElementById('filter-starter-only');
        if (cb) cb.checked = true;
      }
      renderFilterControls();
      renderResults();
    });
  });

  document.getElementById('detail-close')?.addEventListener('click', closeDetailModal);
  document.getElementById('detail-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDetailModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDetailModal();
    } else if (
      e.key === '/' &&
      state.activeView === 'catalog' &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA' &&
      document.activeElement?.tagName !== 'SELECT'
    ) {
      e.preventDefault();
      document.getElementById('search-input')?.focus();
    }
  });

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace(/^#/, '');
    if (h === 'guide' || h === 'gaps' || h === 'catalog') {
      switchView(h, false);
    }
  });
}

async function init() {
  bindEvents();
  try {
    const [csvRes, covRes] = await Promise.all([
      fetch(DATA_CSV_URL),
      fetch(COVERAGE_JSON_URL),
    ]);
    if (!csvRes.ok) throw new Error(`sources.csv HTTP ${csvRes.status}`);
    if (!covRes.ok) throw new Error(`coverage.json HTTP ${covRes.status}`);

    const [csvText, covData] = await Promise.all([csvRes.text(), covRes.json()]);
    state.items = parseCsv(csvText);
    state.coverage = covData;
    attachCoverage(state.items, covData);
    state.itemsById = new Map(state.items.map((item) => [item.id, item]));

    updateSummaryCounts();
    renderFilterControls();
    renderGapsView();
    renderResults();

    const h = window.location.hash.replace(/^#/, '');
    if (h === 'guide' || h === 'gaps') {
      switchView(h, false);
    }
  } catch (err) {
    const errBanner = document.getElementById('load-error');
    if (errBanner) {
      errBanner.textContent = `加载数据失败（${err.message}），请确认站点通过 HTTP 服务运行且数据文件可访问。`;
      errBanner.hidden = false;
    }
  }
}

init();
