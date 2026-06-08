/* print-canvas.jsx — drop-in replacement for design-canvas.jsx when exporting
   to PDF. Overrides DesignCanvas/DCSection/DCArtboard so the SAME app.jsx
   structure renders as one artboard per landscape page (with a caption),
   instead of an infinite pan/zoom canvas. Also neutralizes the Tweaks panel. */

const PAGE_W = 1280, PAGE_H = 800;
const PAD_X = 44, HEAD_H = 60, PAD_BOTTOM = 22;

function dcFlatten(children) {
  const out = [];
  React.Children.forEach(children, (c) => {
    if (c && c.type === React.Fragment) out.push(...dcFlatten(c.props.children));
    else out.push(c);
  });
  return out;
}

// markers — collected by DesignCanvas
function DCSection() { return null; }
function DCArtboard() { return null; }
function DCPostIt() { return null; }

function PrintPage({ stitle, ssub, label, w, h, node, abStyle, index, total }) {
  const availW = PAGE_W - PAD_X * 2;
  const availH = PAGE_H - HEAD_H - PAD_BOTTOM;
  const scale = Math.min(availW / w, availH / h, 1.6);
  return (
    <div className="page">
      <div className="page-head">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, minWidth: 0 }}>
          <span className="ph-title">{stitle}</span>
          <span className="ph-label">{label}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <span className="ph-brand">CX&nbsp;Pro · wireframes</span>
          <span className="ph-num">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
        </div>
      </div>
      <div className="page-body">
        <div className="ab-clip" style={{ width: Math.round(w * scale), height: Math.round(h * scale) }}>
          <div className="ab-inner" style={{ width: w, height: h, transform: `scale(${scale})`, ...(abStyle || {}) }}>
            {node}
          </div>
        </div>
      </div>
    </div>
  );
}

function DesignCanvas({ children }) {
  const pages = [];
  dcFlatten(children).forEach((sec) => {
    if (!sec || sec.type !== DCSection) return;
    const stitle = sec.props.title;
    const ssub = sec.props.subtitle;
    dcFlatten(sec.props.children).forEach((ab) => {
      if (!ab || ab.type !== DCArtboard) return;
      pages.push({ stitle, ssub, label: ab.props.label, w: ab.props.width || 260, h: ab.props.height || 480, node: ab.props.children, abStyle: ab.props.style });
    });
  });

  return (
    <div className="print-root">
      {/* cover */}
      <div className="page cover">
        <div style={{ textAlign: 'center' }}>
          <div className="wk-display" style={{ fontSize: 88, color: 'var(--ui-ink)' }}>CX&nbsp;Pro <em>wireframes</em></div>
          <div style={{ marginTop: 18, fontFamily: 'Geist Mono, monospace', fontSize: 15, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ui-ink-faint)' }}>Data-center commissioning · {pages.length} frames</div>
        </div>
      </div>
      {pages.map((p, i) => <PrintPage key={i} {...p} index={i} total={pages.length} />)}
    </div>
  );
}

// kill the floating tweaks panel in the print copy
function TweaksPanel() { return null; }

Object.assign(window, { DesignCanvas, DCSection, DCArtboard, DCPostIt, TweaksPanel, dcFlatten });
