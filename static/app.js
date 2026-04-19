'use strict';

var _antd = antd;
var ConfigProvider = _antd.ConfigProvider;
var Button = _antd.Button;
var Drawer = _antd.Drawer;
var Modal = _antd.Modal;
var Spin = _antd.Spin;
var Tag = _antd.Tag;
var Switch = _antd.Switch;
var Tooltip = _antd.Tooltip;

var _react = React;
var h = _react.createElement;
var useState = _react.useState;
var useEffect = _react.useEffect;
var useRef = _react.useRef;
var useCallback = _react.useCallback;

// ── Domino theme ─────────────────────────────────────────────
var dominoTheme = {
  token: {
    colorPrimary: '#543FDE',
    colorPrimaryHover: '#3B23D1',
    colorPrimaryActive: '#311EAE',
    colorText: '#2E2E38',
    colorTextSecondary: '#65657B',
    colorTextTertiary: '#8F8FA3',
    colorSuccess: '#16A34A',
    colorWarning: '#D97706',
    colorError: '#DC2626',
    colorInfo: '#0070CC',
    colorBgContainer: '#FFFFFF',
    colorBgLayout: '#F5F5F7',
    colorBorder: '#E0E0E0',
    fontFamily: 'Inter, Lato, Helvetica Neue, Arial, sans-serif',
    fontSize: 14,
    borderRadius: 4,
    borderRadiusLG: 8,
  },
  components: {
    Button: { primaryShadow: 'none', defaultShadow: 'none' },
    Drawer: { padding: 20 },
  },
};

// ── Utilities ─────────────────────────────────────────────────
function ragDotClass(status) {
  if (!status) return 'UNKNOWN';
  var s = status.toUpperCase();
  return ['RED','AMBER','GREEN'].indexOf(s) !== -1 ? s : 'UNKNOWN';
}

function deltaSymbol(delta) {
  if (!delta) return '→';
  var d = delta.toUpperCase();
  if (d === 'IMPROVING')  return '↑';
  if (d === 'DEGRADING')  return '↓';
  return '→';
}

function deltaClass(delta) {
  if (!delta) return 'STABLE';
  var d = delta.toUpperCase();
  if (d === 'IMPROVING') return 'IMPROVING';
  if (d === 'DEGRADING') return 'DEGRADING';
  return 'STABLE';
}

function tMinus(targetDate) {
  var now = new Date();
  var target = new Date(targetDate);
  var diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  return diff;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return dayjs(dateStr).format('MMM D, YYYY');
}

function apiGet(path) {
  return fetch(path).then(function(r) { return r.json(); });
}

function apiPost(path) {
  return fetch(path, { method: 'POST' }).then(function(r) { return r.json(); });
}

// ── Domino SVG Logo mark ──────────────────────────────────────
function DominoMark() {
  return h('svg', { width: 22, height: 22, viewBox: '0 0 32 32', fill: 'none' },
    h('rect', { width: 32, height: 32, rx: 6, fill: '#543FDE' }),
    h('circle', { cx: 10, cy: 10, r: 3.5, fill: 'white' }),
    h('circle', { cx: 22, cy: 10, r: 3.5, fill: 'white' }),
    h('circle', { cx: 10, cy: 22, r: 3.5, fill: 'white' }),
    h('circle', { cx: 22, cy: 22, r: 3.5, fill: 'white' })
  );
}

// ── About Modal ───────────────────────────────────────────────
function AboutModal(props) {
  var items = [
    {
      icon: '📋',
      job: 'Roll up launch status before SteerCo',
      before: 'Someone spends 2–3 hours every Monday emailing workstream leads, copying numbers into a slide, and guessing at an overall RAG.',
      after: 'The board synthesizes all 8 workstreams automatically — the Launch Director opens one URL Tuesday morning and the story is already written.'
    },
    {
      icon: '🔍',
      job: 'Understand why something is at risk, not just that it is',
      before: 'The red tile says "Supply: Red." Nobody in the room knows if that means a recall risk or a paperwork delay.',
      after: 'One click opens the full analysis — specific yield numbers, which corrective actions are open, who owns them, and what the next milestone is.'
    },
    {
      icon: '🤝',
      job: 'Align the SteerCo on where to spend the meeting',
      before: 'The first 20 minutes of every SteerCo is spent orienting people — "wait, what\'s the supply issue again?"',
      after: 'Everyone arrives with the same two-sentence summary of each workstream. The meeting starts at the decision, not the recap.'
    },
    {
      icon: '📎',
      job: 'Prove the AI used real facts, not guesses',
      before: 'When an AI writes a summary, there\'s no way to know if it made something up.',
      after: 'Every workstream analysis shows exactly which facts the model used — click any tile, scroll to "What the Model Used."'
    }
  ];

  return h(Modal, {
    open: props.open,
    onCancel: props.onClose,
    footer: null,
    width: 620,
    title: h('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
      h('div', { style: { width: 28, height: 28, borderRadius: 6, background: '#543FDE', display: 'flex', alignItems: 'center', justifyContent: 'center' } },
        h('span', { style: { color: 'white', fontSize: 14, fontWeight: 700 } }, '?')
      ),
      h('span', { style: { fontWeight: 700, fontSize: 16 } }, 'About this app')
    )
  },
    // Workflow phase tag
    h('div', { style: { marginBottom: 20 } },
      h('span', { style: { fontSize: 11, fontWeight: 600, color: '#8F8FA3', textTransform: 'uppercase', letterSpacing: '0.08em', marginRight: 8 } }, 'Workflow phase'),
      h('span', { style: { fontSize: 12, fontWeight: 600, padding: '3px 10px', background: '#EEF0FF', color: '#3B23D1', borderRadius: 4, border: '1px solid #C4BAFF' } },
        'Commercial Launch Execution — SteerCo Readiness Review'
      )
    ),

    // Intro
    h('p', { style: { fontSize: 14, lineHeight: 1.65, color: '#4B4B5A', marginBottom: 20 } },
      'A pharmaceutical launch involves dozens of teams working in parallel for 12–18 months. Every week, a Launch Steering Committee (SteerCo) needs a single answer: ',
      h('em', null, 'are we on track, and if not, what specifically needs to be fixed before next Tuesday?'),
      ' This app answers that question automatically.'
    ),

    // Jobs
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 16 } },
      items.map(function(item, i) {
        return h('div', { key: i, style: { background: '#FAFAFA', border: '1px solid #E8E8EE', borderRadius: 8, padding: '14px 16px' } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 } },
            h('span', { style: { fontSize: 18 } }, item.icon),
            h('span', { style: { fontWeight: 600, fontSize: 13, color: '#2E2E38' } }, item.job)
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 } },
            h('div', { style: { background: '#FEF2F2', borderRadius: 6, padding: '8px 10px' } },
              h('div', { style: { fontSize: 10, fontWeight: 700, color: '#991B1B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 } }, 'Before'),
              h('div', { style: { fontSize: 12, lineHeight: 1.55, color: '#4B4B5A' } }, item.before)
            ),
            h('div', { style: { background: '#F0FDF4', borderRadius: 6, padding: '8px 10px' } },
              h('div', { style: { fontSize: 10, fontWeight: 700, color: '#14532D', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 } }, 'After'),
              h('div', { style: { fontSize: 12, lineHeight: 1.55, color: '#4B4B5A' } }, item.after)
            )
          )
        );
      })
    )
  );
}

// ── TopBar ────────────────────────────────────────────────────
function TopBar(props) {
  return h('div', { className: 'top-bar' },
    h('div', { className: 'top-bar-logo' },
      h(DominoMark),
      h('span', { className: 'top-bar-title' }, 'Launch Readiness Board')
    ),
    h('div', { className: 'top-bar-spacer' }),
    h('button', {
      onClick: props.onAbout,
      style: {
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.25)',
        borderRadius: 4,
        color: '#C0C0D0',
        fontSize: 12,
        fontWeight: 500,
        padding: '3px 10px',
        cursor: 'pointer',
        marginRight: 12,
        fontFamily: 'inherit'
      }
    }, 'About'),
    h('div', { className: 'top-bar-toggle' },
      h('span', null, 'Live LLM'),
      h(Switch, {
        checked: props.liveMode,
        onChange: props.onToggleLive,
        size: 'small',
        style: { background: props.liveMode ? '#543FDE' : undefined }
      })
    )
  );
}

// ── RAG Badge ────────────────────────────────────────────────
function RagBadge(props) {
  var status = props.status || 'UNKNOWN';
  var label = status === 'UNKNOWN' ? 'LOADING' : status;
  return h('div', { className: 'rag-badge ' + ragDotClass(status) },
    h('div', { className: 'rag-dot ' + ragDotClass(status) }),
    label
  );
}

// ── Launch Banner ─────────────────────────────────────────────
function LaunchBanner(props) {
  var meta = props.meta || {};
  var overall = props.overall || {};
  var days = meta.target_launch_date ? tMinus(meta.target_launch_date) : null;
  var daysClass = days !== null && days < 30 ? 'danger' : days !== null && days < 60 ? 'warning' : '';

  return h('div', { className: 'launch-banner' },
    h('div', { className: 'banner-identity' },
      h('div', { className: 'banner-launch-name' }, meta.launch_name || '—'),
      h('div', { className: 'banner-brand-name' }, meta.brand_name || ''),
      h('div', { className: 'banner-indication' }, meta.indication || '')
    ),
    h('div', { className: 'banner-meta' },
      days !== null
        ? h('div', { className: 'banner-stat' },
            h('div', { className: 'banner-stat-value ' + daysClass }, 'T\u2212' + days),
            h('div', { className: 'banner-stat-label' }, 'Days to GTM')
          )
        : null,
      days !== null ? h('div', { className: 'banner-divider' }) : null,
      h('div', { className: 'banner-stat' },
        h('div', { className: 'banner-stat-label', style: { marginBottom: 6 } }, 'Overall Status'),
        h(RagBadge, { status: overall.overall_status })
      ),
      h('div', { className: 'banner-divider' }),
      h('div', { className: 'banner-stat' },
        h('div', { className: 'banner-stat-value', style: { fontSize: 14, fontWeight: 500 } },
          meta.target_launch_date ? formatDate(meta.target_launch_date) : '—'
        ),
        h('div', { className: 'banner-stat-label' }, 'GTM Date')
      )
    )
  );
}

// ── Narrative Panel ───────────────────────────────────────────
function NarrativePanel(props) {
  var overall = props.overall || {};
  var isRefreshing = props.isRefreshing;

  return h('div', { className: 'narrative-panel' },
    h('div', { className: 'narrative-header' },
      h('span', { className: 'narrative-label' }, 'Executive Narrative'),
      h('div', { className: 'narrative-refresh-row' },
        props.generatedAt
          ? h('span', { className: 'generated-ts' }, 'Last updated ' + dayjs(props.generatedAt).format('MMM D, h:mm A'))
          : null,
        h(Button, {
          type: 'primary',
          size: 'small',
          loading: isRefreshing,
          onClick: props.onRefresh,
          disabled: isRefreshing
        }, isRefreshing ? 'Regenerating\u2026' : 'Refresh Commentary')
      )
    ),
    isRefreshing
      ? h('div', { style: { padding: '12px 0' } },
          h(Spin, { tip: 'LLM synthesizing 8 workstreams\u2026', size: 'small' })
        )
      : h('div', null,
          h('div', { className: 'narrative-text' }, overall.exec_narrative || 'Click Refresh Commentary to generate narrative.'),
          overall.focus_areas && overall.focus_areas.length > 0
            ? h('div', { className: 'focus-areas' },
                h('span', { style: { fontSize: 11, fontWeight: 600, color: '#8F8FA3', textTransform: 'uppercase', letterSpacing: '0.06em', alignSelf: 'center' } }, 'SteerCo Focus:'),
                overall.focus_areas.map(function(fa, i) {
                  return h('span', { key: i, className: 'focus-chip' },
                    h('span', null, '\u25B6'),
                    fa
                  );
                })
              )
            : null
        )
  );
}

// ── Workstream Tile ───────────────────────────────────────────
function WorkstreamTile(props) {
  var ws = props.ws || {};
  var name = props.name || '';
  var ownerInfo = props.ownerInfo || {};
  var status = ragDotClass(ws.status);
  var risks = ws.risks || [];

  return h('div', {
    className: 'ws-tile ' + status,
    onClick: function() { props.onClick(name); },
    role: 'button',
    tabIndex: 0,
    onKeyDown: function(e) { if (e.key === 'Enter' || e.key === ' ') props.onClick(name); }
  },
    h('div', { className: 'ws-tile-top' },
      h('div', { className: 'ws-tile-name' }, name),
      h('div', { className: 'ws-tile-status-dot ' + status })
    ),
    ws.two_liner
      ? h('div', { className: 'ws-tile-summary' }, ws.two_liner)
      : h('div', { className: 'ws-tile-summary skeleton-block', style: { height: 36 } }),
    h('div', { className: 'ws-tile-footer' },
      h(Tooltip, { title: ownerInfo.owner_full || '' },
        h('span', { className: 'ws-tile-owner' }, ownerInfo.owner || '?')
      ),
      h('span', {
        className: 'ws-tile-delta ' + deltaClass(ws.delta)
      }, deltaSymbol(ws.delta) + ' ' + (ws.delta ? ws.delta.charAt(0) + ws.delta.slice(1).toLowerCase() : 'Stable')),
      h('span', {
        className: 'ws-tile-risks ' + (risks.length > 0 ? 'has-risks' : 'no-risks')
      }, risks.length > 0 ? '\u26A0 ' + risks.length + ' risk' + (risks.length !== 1 ? 's' : '') : '\u2713 Clear')
    )
  );
}

// ── Workstream Grid ───────────────────────────────────────────
function WorkstreamGrid(props) {
  var workstreams = props.workstreams || {};
  var meta = props.meta || { workstreams: [] };
  var wsOrder = meta.workstreams || [];

  return h('div', null,
    h('div', { className: 'section-label' }, 'Workstream Status — click any tile for full analysis'),
    h('div', { className: 'workstream-grid' },
      wsOrder.map(function(wsInfo) {
        var name = wsInfo.name;
        var data = workstreams[name] || {};
        return h(WorkstreamTile, {
          key: name,
          name: name,
          ws: data,
          ownerInfo: wsInfo,
          onClick: props.onTileClick
        });
      })
    )
  );
}

// ── Milestone Row ─────────────────────────────────────────────
function MilestoneRow(props) {
  var m = props.milestone;
  return h('div', { className: 'milestone-row' },
    h('div', { className: 'milestone-dot ' + (m.status || 'UPCOMING') }),
    h('div', { className: 'milestone-title' }, m.title),
    h('div', { style: { display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 } },
      h('span', { className: 'milestone-date' }, formatDate(m.due_date)),
      h('span', { className: 'milestone-status-chip ' + (m.status || 'UPCOMING') },
        (m.status || 'UPCOMING').replace(/_/g, ' ')
      )
    )
  );
}

// ── Drill-Through Drawer ──────────────────────────────────────
function DrillDrawer(props) {
  var detail = props.detail || {};
  var isLoading = props.isLoading;
  var risks = props.workstreamRisks || [];
  var status = props.workstreamStatus || 'UNKNOWN';

  return h(Drawer, {
    title: h('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
      h('div', { className: 'rag-dot ' + ragDotClass(status), style: { width: 12, height: 12 } }),
      h('span', { style: { fontWeight: 700, fontSize: 16 } }, props.name || '')
    ),
    open: props.open,
    onClose: props.onClose,
    width: 520,
    styles: { body: { paddingTop: 4 } }
  },
    isLoading
      ? h('div', { style: { textAlign: 'center', padding: '60px 0' } },
          h(Spin, { tip: 'Generating full analysis\u2026' })
        )
      : h('div', null,
          // Commentary
          h('div', { className: 'drill-section-title' }, 'Analysis'),
          h('div', { className: 'drill-commentary' }, detail.commentary || 'Loading analysis\u2026'),

          // Risks
          risks.length > 0
            ? h('div', null,
                h('div', { className: 'drill-section-title' }, 'Open Risks'),
                risks.map(function(r, i) {
                  return h('div', { key: i, className: 'risk-item' },
                    h('div', { className: 'risk-bullet' }),
                    h('div', null, r)
                  );
                })
              )
            : null,

          // Milestones
          detail.milestones && detail.milestones.length > 0
            ? h('div', null,
                h('div', { className: 'drill-section-title' }, 'Next Milestones'),
                detail.milestones.map(function(m) {
                  return h(MilestoneRow, { key: m.id, milestone: m });
                })
              )
            : null,

          // Traceability
          detail.source_facts && detail.source_facts.length > 0
            ? h('div', null,
                h('div', { className: 'drill-section-title' }, 'What the Model Used'),
                h('div', { className: 'traceability-box' },
                  detail.source_facts.slice(0, 8).map(function(fact, i) {
                    return h('div', { key: i, className: 'traceability-fact' }, fact);
                  })
                )
              )
            : null
        )
  );
}

// ── Primitives Footer ─────────────────────────────────────────
function PrimitivesFooter() {
  var primitives = ['Data Sources', 'Model Endpoint', 'Agent Orchestration', 'Domino Apps', 'Scheduled Jobs', 'RBAC'];
  return h('div', { className: 'primitives-footer' },
    h('strong', null, 'Built on Domino Platform Primitives:'),
    primitives.map(function(p, i) {
      return h('span', { key: p, style: { display: 'flex', alignItems: 'center', gap: 6 } },
        i > 0 ? h('span', { className: 'primitives-sep' }, '\u00B7') : null,
        h('span', null, p)
      );
    })
  );
}

// ── App Root ──────────────────────────────────────────────────
function App() {
  var _dashboard = useState(null);
  var dashboard = _dashboard[0];
  var setDashboard = _dashboard[1];

  var _loading = useState(true);
  var loading = _loading[0];
  var setLoading = _loading[1];

  var _refreshing = useState(false);
  var refreshing = _refreshing[0];
  var setRefreshing = _refreshing[1];

  var _liveMode = useState(true);
  var liveMode = _liveMode[0];
  var setLiveMode = _liveMode[1];

  var _aboutOpen = useState(false);
  var aboutOpen = _aboutOpen[0];
  var setAboutOpen = _aboutOpen[1];

  var _selectedWs = useState(null);
  var selectedWs = _selectedWs[0];
  var setSelectedWs = _selectedWs[1];

  var _drillDetail = useState(null);
  var drillDetail = _drillDetail[0];
  var setDrillDetail = _drillDetail[1];

  var _drillLoading = useState(false);
  var drillLoading = _drillLoading[0];
  var setDrillLoading = _drillLoading[1];

  var _generatedAt = useState(null);
  var generatedAt = _generatedAt[0];
  var setGeneratedAt = _generatedAt[1];

  // Load dashboard on mount
  useEffect(function() {
    setLoading(true);
    apiGet('api/dashboard')
      .then(function(data) {
        setDashboard(data);
        setGeneratedAt(data.generated_at || new Date().toISOString());
        setLoading(false);
      })
      .catch(function(err) {
        console.error('Dashboard load failed:', err);
        setLoading(false);
      });
  }, []);

  // Refresh handler
  function handleRefresh() {
    setRefreshing(true);
    apiPost('api/dashboard/refresh')
      .then(function(data) {
        setDashboard(data);
        setGeneratedAt(new Date().toISOString());
        setRefreshing(false);
      })
      .catch(function(err) {
        console.error('Refresh failed:', err);
        setRefreshing(false);
      });
  }

  // Tile click → open drawer + fetch detail
  function handleTileClick(wsName) {
    setSelectedWs(wsName);
    setDrillDetail(null);
    setDrillLoading(true);
    apiGet('api/workstream/' + encodeURIComponent(wsName) + '/detail')
      .then(function(data) {
        setDrillDetail(data);
        setDrillLoading(false);
      })
      .catch(function(err) {
        console.error('Detail failed:', err);
        setDrillLoading(false);
      });
  }

  function handleDrawerClose() {
    setSelectedWs(null);
    setDrillDetail(null);
  }

  var meta = (dashboard && dashboard.meta) || {};
  var overall = (dashboard && dashboard.overall) || {};
  var workstreams = (dashboard && dashboard.workstreams) || {};
  var metaWithWorkstreams = Object.assign({}, meta, {
    workstreams: [
      { name: 'Supply & Manufacturing',     owner: 'JK', owner_full: 'James Kowalski' },
      { name: 'Medical Affairs',            owner: 'SR', owner_full: 'Sarah Rodriguez' },
      { name: 'Market Access & Pricing',    owner: 'TL', owner_full: 'Thomas Liu' },
      { name: 'Commercial / Sales Force',   owner: 'AP', owner_full: 'Amanda Pierce' },
      { name: 'Marketing & HCP Engagement', owner: 'MN', owner_full: 'Maya Nair' },
      { name: 'Regulatory',                 owner: 'BW', owner_full: 'Brian Walsh' },
      { name: 'Patient Services & Hub',     owner: 'CH', owner_full: 'Carla Hughes' },
      { name: 'Digital & Omnichannel',      owner: 'DK', owner_full: 'Derek Kim' },
    ]
  });

  var selectedWsData = selectedWs ? (workstreams[selectedWs] || {}) : {};

  return h(ConfigProvider, { theme: dominoTheme },
    h('div', { className: 'app-shell' },
      h(TopBar, {
        liveMode: liveMode,
        onToggleLive: function(v) { setLiveMode(v); },
        onAbout: function() { setAboutOpen(true); }
      }),
      h(AboutModal, {
        open: aboutOpen,
        onClose: function() { setAboutOpen(false); }
      }),
      loading
        ? h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: 400 } },
            h(Spin, { size: 'large', tip: 'Loading launch data\u2026' })
          )
        : h('div', { className: 'main-content' },
            h(LaunchBanner, { meta: metaWithWorkstreams, overall: overall }),
            h(NarrativePanel, {
              overall: overall,
              isRefreshing: refreshing,
              onRefresh: handleRefresh,
              generatedAt: generatedAt
            }),
            h(WorkstreamGrid, {
              workstreams: workstreams,
              meta: metaWithWorkstreams,
              onTileClick: handleTileClick
            })
          ),
      h(DrillDrawer, {
        open: !!selectedWs,
        name: selectedWs,
        detail: drillDetail,
        isLoading: drillLoading,
        workstreamRisks: selectedWsData.risks || [],
        workstreamStatus: selectedWsData.status,
        onClose: handleDrawerClose
      }),
      h(PrimitivesFooter)
    )
  );
}

// Mount
var root = ReactDOM.createRoot(document.getElementById('root'));
root.render(h(App));
