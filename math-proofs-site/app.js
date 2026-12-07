const DATA_CSV_URL = './data/sources.csv';
const GUIDE_MD_URL = './data/guide.md';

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

const CSV_HEADERS = [
  'id',
  'title',
  'org_group',
  'org_name',
  'source_type',
  'modality',
  'artifact_types',
  'era',
  'published_date',
  'latest_commit_date',
  'accessed_date_cst',
  'license',
  'primary_url',
  'secondary_url',
  'key_paths',
  'reproducibility_boundary',
  'summary',
  'recommended_starter',
];

const state = {
  items: [],
  itemsById: new Map(),
  guideLoaded: false,
  activeView: 'catalog',
  layout: 'cards',
  filters: {
    query: '',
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
      if (segs.length >= 2) return `GitHub: ${segs[0]}/${segs[1]}`;
    }
    if (host === 'huggingface.co') {
      return 'Hugging Face';
    }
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
      obj._paths = obj.key_paths
        ? obj.key_paths.split(';').map((s) => s.trim()).filter(Boolean)
        : [];
      obj._isStarter = obj.recommended_starter === '是';
      obj._searchText = [
        obj.id,
        obj.title,
        obj.org_group,
        obj.org_name,
        obj.source_type,
        obj.modality,
        obj.artifact_types,
        obj.era,
        obj.license,
        obj.key_paths,
        obj.reproducibility_boundary,
        obj.summary,
      ]
        .join(' ')
        .toLowerCase();
      return obj;
    });
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function buildCsv(items) {
  const lines = [CSV_HEADERS.join(',')];
  for (const item of items) {
    lines.push(CSV_HEADERS.map((h) => escapeCsvCell(item[h])).join(','));
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

/* ---------- Date & License helpers ---------- */

function extractSortableDate(str, fallback) {
  const m = String(str || '').match(/\d{4}-\d{2}-\d{2}/);
  if (m) return m[0];
  const fb = String(fallback || '').match(/\d{4}-\d{2}-\d{2}/);
  return fb ? fb[0] : '0000-00-00';
}

function getLicenseClass(license) {
  const s = String(license || '');
  if (/未附|未声明/.test(s)) return 'license-caution';
  if (/AGPL|DATA-LICENSE|Model License|CC-BY/i.test(s)) return 'license-warn';
  if (/MIT|Apache-2\.0|FreeBSD/i.test(s)) return 'license-ok';
  return 'license-caution';
}

function getModalityClass(modality) {
  if (modality === '形式化') return 'badge-formal';
  if (modality === '自然语言') return 'badge-nl';
  return 'badge-hybrid';
}

/* ---------- Clipboard & Toast ---------- */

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

function getFilteredItems() {
  const f = state.filters;
  const terms = f.query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const matched = state.items.filter((item) => {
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
      { value: '早期里程碑(2021-2024)', label: '早期里程碑(2021-2024)' },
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
    tags.push({ label: `类型：${art}`, clear: () => f.artifacts.delete(art) });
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

/* ---------- Render Cards & Table ---------- */

function buildSourceCard(item) {
  const primaryHref = sanitizeUrl(item.primary_url);
  const secondaryHref = sanitizeUrl(item.secondary_url);

  const badges = [
    item._isStarter ? el('span', { className: 'badge badge-starter', text: '★ 推荐首取' }) : null,
    el('span', { className: 'badge badge-org', text: item.org_name }),
    el('span', {
      className: `badge ${item.source_type === '官方' ? 'badge-official' : 'badge-thirdparty'}`,
      text: item.source_type,
    }),
    el('span', { className: `badge ${getModalityClass(item.modality)}`, text: item.modality }),
    el('span', { className: 'badge badge-era', text: item.era }),
  ];

  const maxVisiblePaths = 5;
  const visiblePaths = item._paths.slice(0, maxVisiblePaths);
  const remainingPaths = item._paths.length - visiblePaths.length;

  const pathsNodes = visiblePaths.map((p) =>
    el('button', {
      type: 'button',
      className: 'path-chip',
      title: `点击复制路径：${p}`,
      text: p,
      onClick: () => copyText(p, `已复制路径：${p}`),
    })
  );

  if (remainingPaths > 0) {
    pathsNodes.push(
      el('button', {
        type: 'button',
        className: 'path-more',
        text: `+${remainingPaths} 条路径（查看全部）`,
        onClick: () => openDetailModal(item),
      })
    );
  }

  const cardLinks = [];
  if (primaryHref) {
    cardLinks.push(
      el(
        'a',
        {
          className: 'source-link',
          href: primaryHref,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
        [formatLinkLabel(primaryHref, '主来源'), ' ↗']
      )
    );
  }
  if (secondaryHref) {
    cardLinks.push(
      el(
        'a',
        {
          className: 'source-link source-link-secondary',
          href: secondaryHref,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
        [formatLinkLabel(secondaryHref, '辅助来源'), ' ↗']
      )
    );
  }

  return el('article', { className: `source-card${item._isStarter ? ' is-starter' : ''}` }, [
    el('div', { className: 'card-header' }, [
      el('div', { className: 'card-badges' }, badges),
      el('div', { className: 'card-title-row' }, [
        el('h2', { className: 'card-title', text: item.title }),
        el('span', { className: 'card-id', text: item.id }),
      ]),
    ]),
    el('p', { className: 'card-summary', text: item.summary }),
    el('div', { className: 'card-meta-grid' }, [
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '发布 / 建仓日' }),
        el('span', { className: 'meta-v', text: item.published_date }),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '最新提交 / 更新日' }),
        el('span', { className: 'meta-v', text: item.latest_commit_date }),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '许可协议' }),
        el('span', { className: 'meta-v' }, [
          el('span', {
            className: `license-pill ${getLicenseClass(item.license)}`,
            text: item.license,
          }),
        ]),
      ]),
    ]),
    el(
      'div',
      { className: 'artifact-tags' },
      item._artifacts.map((a) => el('span', { className: 'artifact-tag', text: a }))
    ),
    el('div', { className: 'paths-box' }, [
      el('div', { className: 'paths-header' }, [
        el('span', { className: 'paths-label', text: `具体关键路径（${item._paths.length}）` }),
        el('button', {
          type: 'button',
          className: 'copy-mini-btn',
          text: '复制全部路径',
          onClick: () => copyText(item._paths.join('\n'), `已复制 ${item.id} 的全部关键路径`),
        }),
      ]),
      el('div', { className: 'paths-list' }, pathsNodes),
    ]),
    el('div', { className: 'boundary-box' }, [
      el('span', { className: 'boundary-label', text: '可复现边界：' }),
      item.reproducibility_boundary,
    ]),
    el('div', { className: 'card-footer' }, [
      el('div', { className: 'card-links' }, cardLinks),
      el('button', {
        type: 'button',
        className: 'btn btn-outline btn-sm',
        text: '完整详情',
        onClick: () => openDetailModal(item),
      }),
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
            el('code', { text: item.id }),
            item._isStarter ? ' · ★ 推荐首取' : '',
          ]),
        ]),
        el('td', {}, [
          item.org_name,
          el('div', { className: 'table-sub', text: `${item.org_group} · ${item.source_type}` }),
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
          el('span', {
            className: `license-pill ${getLicenseClass(item.license)}`,
            text: item.license,
          }),
        ]),
        el('td', {}, [
          el('div', { className: 'paths-list' }, [
            ...item._paths.slice(0, 3).map((p) =>
              el('button', {
                type: 'button',
                className: 'path-chip',
                text: p,
                onClick: () => copyText(p, `已复制路径：${p}`),
              })
            ),
            item._paths.length > 3
              ? el('button', {
                  type: 'button',
                  className: 'path-more',
                  text: `+${item._paths.length - 3}`,
                  onClick: () => openDetailModal(item),
                })
              : null,
          ]),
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
                  ['主来源 ↗']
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
                  ['辅来源 ↗']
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
          el('th', { text: '项目 / ID' }),
          el('th', { text: '机构与来源' }),
          el('th', { text: '模态与材料类型' }),
          el('th', { text: '发布 / 最新更新' }),
          el('th', { text: '许可协议' }),
          el('th', { text: '关键路径' }),
          el('th', { text: '一手链接' }),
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
    countNode.textContent = `当前显示 ${matched.length} / ${state.items.length} 项原材料`;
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

/* ---------- Detail Modal ---------- */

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
  const badgeNodes = [
    item._isStarter ? el('span', { className: 'badge badge-starter', text: '★ 推荐首取' }) : null,
    el('span', { className: 'badge badge-org', text: `${item.org_group} · ${item.org_name}` }),
    el('span', {
      className: `badge ${item.source_type === '官方' ? 'badge-official' : 'badge-thirdparty'}`,
      text: item.source_type,
    }),
    el('span', { className: `badge ${getModalityClass(item.modality)}`, text: item.modality }),
    el('span', { className: 'badge badge-era', text: item.era }),
    el('span', { className: 'card-id', text: item.id }),
  ];
  badgeNodes.forEach((n) => n && badgesEl.appendChild(n));

  titleEl.textContent = item.title;
  clearNode(bodyEl);
  clearNode(footerEl);

  const primaryHref = sanitizeUrl(item.primary_url);
  const secondaryHref = sanitizeUrl(item.secondary_url);

  bodyEl.appendChild(
    el('div', { className: 'detail-section' }, [
      el('div', { className: 'detail-section-title', text: '核心摘要' }),
      el('p', { style: 'margin:0;', text: item.summary }),
    ])
  );

  bodyEl.appendChild(
    el('div', { className: 'detail-grid' }, [
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '发布 / 建仓日' }),
        el('span', { className: 'meta-v', text: item.published_date }),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '最新提交 / 更新日' }),
        el('span', { className: 'meta-v', text: item.latest_commit_date }),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '核验查阅日 (UTC+8)' }),
        el('span', { className: 'meta-v', text: item.accessed_date_cst }),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '许可协议' }),
        el('span', { className: 'meta-v' }, [
          el('span', { className: `license-pill ${getLicenseClass(item.license)}`, text: item.license }),
        ]),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '材料类型' }),
        el('span', { className: 'meta-v', text: item._artifacts.join('、') }),
      ]),
      el('div', { className: 'meta-item' }, [
        el('span', { className: 'meta-k', text: '推荐首取' }),
        el('span', { className: 'meta-v', text: item._isStarter ? '是（Quick-Start 清单）' : '否' }),
      ]),
    ])
  );

  const urlRows = [];
  if (primaryHref) {
    urlRows.push(
      el('div', { className: 'detail-url-row' }, [
        el('span', { className: 'meta-k', text: '主来源链接' }),
        el('a', { href: primaryHref, target: '_blank', rel: 'noopener noreferrer', text: primaryHref }),
      ])
    );
  }
  if (secondaryHref) {
    urlRows.push(
      el('div', { className: 'detail-url-row' }, [
        el('span', { className: 'meta-k', text: '辅助来源链接' }),
        el('a', { href: secondaryHref, target: '_blank', rel: 'noopener noreferrer', text: secondaryHref }),
      ])
    );
  }

  bodyEl.appendChild(
    el('div', { className: 'detail-section' }, [
      el('div', { className: 'detail-section-title', text: '具体一手来源' }),
      el('div', { className: 'detail-url-list' }, urlRows),
    ])
  );

  bodyEl.appendChild(
    el('div', { className: 'detail-section' }, [
      el('div', { className: 'paths-header' }, [
        el('div', { className: 'detail-section-title', text: `全部关键文件路径（${item._paths.length}）` }),
        el('button', {
          type: 'button',
          className: 'copy-mini-btn',
          text: '复制全部路径',
          onClick: () => copyText(item._paths.join('\n'), `已复制 ${item.id} 的全部路径`),
        }),
      ]),
      el(
        'div',
        { className: 'paths-list' },
        item._paths.map((p) =>
          el('button', {
            type: 'button',
            className: 'path-chip',
            text: p,
            onClick: () => copyText(p, `已复制路径：${p}`),
          })
        )
      ),
    ])
  );

  bodyEl.appendChild(
    el('div', { className: 'detail-section' }, [
      el('div', { className: 'detail-section-title', text: '可复现边界与注意事项' }),
      el('div', { className: 'boundary-box', text: item.reproducibility_boundary }),
    ])
  );

  const footerLeft = el('div', { className: 'card-links' }, [
    primaryHref
      ? el(
          'a',
          {
            className: 'btn btn-primary btn-sm',
            href: primaryHref,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          ['打开主来源 ↗']
        )
      : null,
    secondaryHref
      ? el(
          'a',
          {
            className: 'btn btn-outline btn-sm',
            href: secondaryHref,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          ['打开辅助来源 ↗']
        )
      : null,
  ]);

  const footerRight = el('div', { className: 'card-links' }, [
    el('button', {
      type: 'button',
      className: 'btn btn-outline btn-sm',
      text: '导出此条 CSV',
      onClick: () => downloadCsv([item], `math-proofs-${item.id}.csv`),
    }),
    el('button', {
      type: 'button',
      className: 'btn btn-secondary btn-sm',
      text: '关闭',
      onClick: closeDetailModal,
    }),
  ]);

  footerEl.appendChild(footerLeft);
  footerEl.appendChild(footerRight);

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
      const inner = token.slice(2, -2);
      const strong = el('strong');
      strong.appendChild(renderInlineMarkdown(inner));
      frag.appendChild(strong);
    } else if (token.startsWith('`')) {
      const codeText = token.slice(1, -1);
      if (state.itemsById.has(codeText)) {
        const item = state.itemsById.get(codeText);
        frag.appendChild(
          el('button', {
            type: 'button',
            className: 'md-item-ref',
            title: `点击查看 ${item.title} 完整详情`,
            text: codeText,
            onClick: () => openDetailModal(item),
          })
        );
      } else {
        frag.appendChild(el('code', { text: codeText }));
      }
    } else if (token.startsWith('$')) {
      const mathText = prettifyInlineMath(token.slice(1, -1));
      frag.appendChild(el('span', { className: 'math-inline', text: mathText }));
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

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      bodyContainer.appendChild(el('hr'));
      i += 1;
      continue;
    }

    // Fenced code block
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
      const wrap = el('div', { className: 'code-block-wrap' }, [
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
      ]);
      bodyContainer.appendChild(wrap);
      continue;
    }

    // Heading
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

    // Blockquote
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

    // Table
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const thead = el('thead', {}, [
        el(
          'tr',
          {},
          headers.map((h) => {
            const th = el('th');
            th.appendChild(renderInlineMarkdown(h));
            return th;
          })
        ),
      ]);
      const tbody = el(
        'tbody',
        {},
        rows.map((r) =>
          el(
            'tr',
            {},
            headers.map((_, idx) => {
              const td = el('td');
              td.appendChild(renderInlineMarkdown(r[idx] || ''));
              return td;
            })
          )
        )
      );
      bodyContainer.appendChild(el('div', { className: 'md-table-wrap' }, [el('table', {}, [thead, tbody])]));
      continue;
    }

    // Lists (unordered & ordered, supporting 1 level nesting)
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

    // Paragraph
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
  const csvContent = buildCsv(items);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`已导出 ${items.length} 条记录至 ${filename}`);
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
      el('p', {
        text: `取用指南加载失败（${err.message}），您仍可直接下载 guide.md 原文查看。`,
      })
    );
  }
}

function switchView(view, updateHash = true) {
  const target = view === 'guide' ? 'guide' : 'catalog';
  state.activeView = target;

  const catalogSec = document.getElementById('view-catalog');
  const guideSec = document.getElementById('view-guide');
  const tabCatalog = document.getElementById('tab-catalog');
  const tabGuide = document.getElementById('tab-guide');

  if (catalogSec) catalogSec.hidden = target !== 'catalog';
  if (guideSec) guideSec.hidden = target !== 'guide';

  if (tabCatalog) {
    tabCatalog.classList.toggle('is-active', target === 'catalog');
    tabCatalog.setAttribute('aria-selected', target === 'catalog' ? 'true' : 'false');
  }
  if (tabGuide) {
    tabGuide.classList.toggle('is-active', target === 'guide');
    tabGuide.setAttribute('aria-selected', target === 'guide' ? 'true' : 'false');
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

/* ---------- Event Wiring & Initialization ---------- */

function bindEvents() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.getElementById('brand-home')?.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('catalog');
  });

  document.getElementById('hero-open-guide')?.addEventListener('click', () => switchView('guide'));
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
    const fname = hasActiveFilters()
      ? `math-proofs-filtered-${matched.length}.csv`
      : 'math-proofs-sources.csv';
    downloadCsv(matched, fname);
  });

  document.querySelectorAll('[data-quick-filter]').forEach((card) => {
    card.addEventListener('click', () => {
      const mode = card.dataset.quickFilter;
      resetAllFilters();
      if (mode === 'recent') {
        state.filters.era = '2025-2026近期';
      } else if (mode === 'official') {
        state.filters.source_type = '官方';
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
    if (window.location.hash === '#guide') {
      switchView('guide', false);
    } else {
      switchView('catalog', false);
    }
  });
}

function updateKpiCounts() {
  const total = state.items.length;
  const recent = state.items.filter((i) => i.era === '2025-2026近期').length;
  const official = state.items.filter((i) => i.source_type === '官方').length;
  const thirdParty = total - official;
  const starter = state.items.filter((i) => i._isStarter).length;
  const accessedDates = state.items
    .map((i) => extractSortableDate(i.accessed_date_cst))
    .filter((d) => d !== '0000-00-00')
    .sort();
  const latestAccessed = accessedDates.length > 0 ? accessedDates[accessedDates.length - 1] : '';

  const setTxt = (id, v) => {
    const n = document.getElementById(id);
    if (n) n.textContent = String(v);
  };
  setTxt('nav-total-count', total);
  setTxt('hero-total-pill', `${total} 项一手公开原材料`);
  if (latestAccessed) {
    setTxt('hero-latest-date', `最新查阅日：${latestAccessed} (UTC+8)`);
  }
  setTxt('kpi-total', total);
  setTxt('kpi-recent', recent);
  setTxt('kpi-official', official);
  setTxt('kpi-official-note', `其余 ${thirdParty} 项为第三方生态/基准`);
  setTxt('kpi-starter', starter);
  setTxt('starter-toggle-label', `仅看推荐首取（${starter} 项）`);
  setTxt(
    'footer-summary',
    `共 ${total} 项一手公开条目 · 最新核验查阅日：${latestAccessed || '—'} (UTC+8) · 具体许可与引用规范以各一手仓库声明为准`
  );
}

async function init() {
  bindEvents();
  try {
    const res = await fetch(DATA_CSV_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = await res.text();
    state.items = parseCsv(csvText);
    state.itemsById = new Map(state.items.map((item) => [item.id, item]));

    updateKpiCounts();
    renderFilterControls();
    renderResults();

    if (window.location.hash === '#guide') {
      switchView('guide', false);
    }
  } catch (err) {
    const errBanner = document.getElementById('load-error');
    if (errBanner) {
      errBanner.textContent = `加载数据源失败（${err.message}），请确认站点通过 HTTP 服务运行且 data/sources.csv 可访问。`;
      errBanner.hidden = false;
    }
  }
}

init();
