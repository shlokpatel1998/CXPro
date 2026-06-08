/* assets/primitives.jsx — interactive building blocks layered on the kit.
   Press (clickable), form fields with validation, Modal + Drawer shells,
   SpecNote (the backend contract block), Toast, StatusPill, SegTabs. */

// ── Press — turns any kit element into a real button ────────────────────────
function Press({ onClick, children, style = {}, title, disabled = false, stop = false }) {
  return (
    <span role="button" tabIndex={0} title={title}
      onClick={disabled ? undefined : (e) => { if (stop) e.stopPropagation(); onClick && onClick(e); }}
      onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClick && onClick(e); } }}
      style={{ display: 'inline-flex', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.45 : 1, ...style }}>
      {children}
    </span>
  );
}

// ── Status pill (shared) ────────────────────────────────────────────────────
const STATUS_TONE = { blocked: 'warn', commissioned: 'ok', 'in progress': 'primary', awaiting: 'ink-soft', operational: 'ok', open: 'warn', 'in review': 'ai', resolved: 'ok', closed: 'ink-soft', queued: 'ink-soft', passed: 'ok', failed: 'warn', missing: 'ink-soft', received: 'primary', verified: 'ok' };
function StatusPill({ status, size = 11 }) {
  const tone = STATUS_TONE[status] || 'ink-soft';
  const pulse = status === 'in progress' || status === 'blocked' || status === 'open';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 999, border: `1px solid var(--ui-${tone}-line)`, background: `var(--ui-${tone}-soft)`, color: `var(--ui-${tone})`, fontSize: size, fontFamily: 'Geist Mono', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 500, lineHeight: 1.3, whiteSpace: 'nowrap' }}>
      {pulse ? <WLiveDot tone={tone} size={5} /> : <span style={{ width: 5, height: 5, borderRadius: 3, background: `var(--ui-${tone})` }} />}
      {status}
    </span>
  );
}

// ── Form field wrapper ──────────────────────────────────────────────────────
function Field({ label, required, hint, error, children, wide, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, gridColumn: wide ? '1 / -1' : 'auto', ...style }}>
      {label ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <WT size={11} mono color="ink-soft" weight={500} style={{ textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}</WT>
          {required ? <span style={{ color: 'var(--ui-warn)', fontSize: 12, lineHeight: 1, transform: 'translateY(1px)' }}>*</span> : null}
          {hint && !error ? <WT size={10.5} color="ink-faint">· {hint}</WT> : null}
        </div>
      ) : null}
      {children}
      {error ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 13, height: 13, borderRadius: 3, background: 'var(--ui-warn-soft)', border: '1px solid var(--ui-warn-line)', color: 'var(--ui-warn)', fontSize: 9, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>!</span>
          <WT size={11} color="warn">{error}</WT>
        </div>
      ) : null}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, mono = false, invalid = false, onBlur, type = 'text', rightAdorn }) {
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input className={`ax-input${mono ? ' ax-mono' : ''}${invalid ? ' ax-invalid' : ''}`} type={type}
        value={value} placeholder={placeholder} onBlur={onBlur}
        onChange={(e) => onChange(e.target.value)} style={rightAdorn ? { paddingRight: 76 } : undefined} />
      {rightAdorn ? <div style={{ position: 'absolute', right: 8 }}>{rightAdorn}</div> : null}
    </div>
  );
}
function Select({ value, onChange, options, invalid = false, placeholder }) {
  return (
    <select className={`ax-select${invalid ? ' ax-invalid' : ''}`} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder ? <option value="">{placeholder}</option> : null}
      {options.map((o) => {
        const [val, label] = Array.isArray(o) ? o : [o, o];
        return <option key={val} value={val}>{label}</option>;
      })}
    </select>
  );
}
function Textarea({ value, onChange, placeholder, invalid = false, rows = 3 }) {
  return <textarea className={`ax-textarea${invalid ? ' ax-invalid' : ''}`} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

// ── Toggle / checkbox row ───────────────────────────────────────────────────
function Toggle({ on, onChange, label, sub }) {
  return (
    <Press onClick={() => onChange(!on)} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
      <span style={{ width: 38, height: 22, borderRadius: 999, flexShrink: 0, background: on ? 'var(--ui-primary)' : 'var(--ui-line-strong)', position: 'relative', transition: 'background .15s' }}>
        <span style={{ position: 'absolute', top: 2, left: on ? 18 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left .15s', boxShadow: '0 1px 2px rgba(0,0,0,.25)' }} />
      </span>
      {label ? <span><WT size={12.5} weight={500}>{label}</WT>{sub ? <WT size={11} color="ink-soft">{sub}</WT> : null}</span> : null}
    </Press>
  );
}
function CheckRow({ on, onChange, children, sub, right }) {
  return (
    <Press onClick={() => onChange(!on)} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 11px', borderRadius: 7, border: `1px solid ${on ? 'var(--ui-primary-line)' : 'var(--ui-line)'}`, background: on ? 'var(--ui-primary-soft)' : 'var(--ui-panel)' }}>
      <span style={{ width: 17, height: 17, borderRadius: 4, flexShrink: 0, background: on ? 'var(--ui-primary)' : 'var(--ui-panel)', border: `1.5px solid ${on ? 'var(--ui-primary)' : 'var(--ui-line-strong)'}`, color: '#fff', fontSize: 11, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{on ? '✓' : ''}</span>
      <span style={{ flex: 1, minWidth: 0 }}><WT size={12.5} weight={500}>{children}</WT>{sub ? <WT size={11} color="ink-soft" style={{ marginTop: 1 }}>{sub}</WT> : null}</span>
      {right || null}
    </Press>
  );
}

// ── Segmented control / tab ────────────────────────────────────────────────
function Seg({ value, onChange, options }) {
  return (
    <div style={{ display: 'inline-flex', padding: 3, gap: 2, background: 'var(--ui-panel-3)', borderRadius: 8, border: '1px solid var(--ui-line)' }}>
      {options.map((o) => {
        const [val, label] = Array.isArray(o) ? o : [o, o];
        const on = val === value;
        return (
          <Press key={val} onClick={() => onChange(val)} style={{ borderRadius: 6 }}>
            <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 6, fontSize: 12.5, fontWeight: 500, fontFamily: 'Geist, sans-serif', background: on ? 'var(--ui-panel)' : 'transparent', color: on ? 'var(--ui-ink)' : 'var(--ui-ink-soft)', boxShadow: on ? 'var(--ui-shadow)' : 'none' }}>{label}</span>
          </Press>
        );
      })}
    </div>
  );
}

// ── SpecNote — the backend contract block, toggled by the showSpec flag ─────
const SpecCtx = React.createContext({ show: true });
function methodTone(m) { return { POST: 'ok', PATCH: 'primary', PUT: 'primary', DELETE: 'warn', GET: 'ink-soft' }[m] || 'ink-soft'; }

function SpecNote({ method = 'POST', path, entity, fields, extra, note }) {
  const { show } = React.useContext(SpecCtx);
  const [open, setOpen] = React.useState(false);
  if (!show) return null;
  // fields can be an explicit array of [name,type,req,note] or pulled from SCHEMA[entity]
  const rows = fields || (entity && SCHEMA[entity] ? SCHEMA[entity].fields : []);
  const mt = methodTone(method);
  return (
    <div style={{ borderRadius: 8, border: '1px dashed var(--ui-line-strong)', background: 'var(--ui-panel-3)', overflow: 'hidden' }}>
      <Press onClick={() => setOpen((o) => !o)} style={{ width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 11px', width: '100%' }}>
          <span style={{ fontFamily: 'Geist Mono', fontSize: 10, fontWeight: 600, color: `var(--ui-${mt})`, border: `1px solid var(--ui-${mt}-line)`, background: `var(--ui-${mt}-soft)`, padding: '2px 6px', borderRadius: 4, letterSpacing: 0.5 }}>{method}</span>
          <span style={{ fontFamily: 'Geist Mono', fontSize: 11.5, color: 'var(--ui-ink)', fontWeight: 500 }} data-mono>{path}</span>
          <div style={{ flex: 1 }} />
          <WT size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>contract</WT>
          <span style={{ color: 'var(--ui-ink-faint)', fontSize: 11, transform: open ? 'rotate(90deg)' : 'none', transition: 'transform .12s', display: 'inline-block' }}>›</span>
        </div>
      </Press>
      {open ? (
        <div style={{ padding: '4px 11px 11px', borderTop: '1px solid var(--ui-line)' }}>
          {extra ? <WT size={11} mono color="ink-soft" style={{ margin: '8px 0 6px' }}>{extra}</WT> : null}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0, marginTop: 6 }}>
            {rows.map(([name, type, req, fnote], i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 8, padding: '4px 0', borderBottom: i < rows.length - 1 ? '1px solid var(--ui-line)' : 'none', alignItems: 'baseline' }}>
                <span style={{ fontFamily: 'Geist Mono', fontSize: 11, color: 'var(--ui-ink)', fontWeight: 500 }}>
                  {name}{req ? <span style={{ color: 'var(--ui-warn)' }}> *</span> : <span style={{ color: 'var(--ui-ink-faint)' }}>?</span>}
                </span>
                <span style={{ fontFamily: 'Geist Mono', fontSize: 10.5, color: 'var(--ui-ink-soft)' }}>
                  {type}{fnote ? <span style={{ color: 'var(--ui-ink-faint)' }}> — {fnote}</span> : null}
                </span>
              </div>
            ))}
          </div>
          {note ? <WT size={10.5} mono color="ink-faint" style={{ marginTop: 8 }}>{note}</WT> : null}
        </div>
      ) : null}
    </div>
  );
}

// ── Modal shell (centered, for short actions) ───────────────────────────────
function Modal({ title, subtitle, icon, tone = 'primary', onClose, children, footer, width = 480 }) {
  React.useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return ReactDOM.createPortal(
    <div className="ax-backdrop" onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(12,17,26,.42)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="ax-modal" onClick={(e) => e.stopPropagation()} style={{ width, maxWidth: '100%', maxHeight: '88vh', display: 'flex', flexDirection: 'column', background: 'var(--ui-panel)', borderRadius: 12, border: '1px solid var(--ui-line)', boxShadow: '0 24px 80px rgba(12,17,26,.34)' }}>
        <ModalHead title={title} subtitle={subtitle} icon={icon} tone={tone} onClose={onClose} />
        <div className="ax-scroll" style={{ padding: 18, overflow: 'auto' }}>{children}</div>
        {footer ? <div style={{ padding: '13px 18px', borderTop: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', borderRadius: '0 0 12px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

// ── Drawer shell (right side, for big multi-field forms) ────────────────────
function Drawer({ title, subtitle, icon, tone = 'primary', onClose, children, footer, width = 620 }) {
  React.useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return ReactDOM.createPortal(
    <div className="ax-backdrop" onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(12,17,26,.42)', backdropFilter: 'blur(3px)', display: 'flex', justifyContent: 'flex-end' }}>
      <div className="ax-drawer" onClick={(e) => e.stopPropagation()} style={{ width, maxWidth: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-panel)', borderLeft: '1px solid var(--ui-line)', boxShadow: '-24px 0 80px rgba(12,17,26,.28)' }}>
        <ModalHead title={title} subtitle={subtitle} icon={icon} tone={tone} onClose={onClose} />
        <div className="ax-scroll" style={{ padding: 20, overflow: 'auto', flex: 1 }}>{children}</div>
        {footer ? <div style={{ padding: '14px 20px', borderTop: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

function ModalHead({ title, subtitle, icon, tone, onClose }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '15px 16px 14px', borderBottom: '1px solid var(--ui-line)', flexShrink: 0 }}>
      {icon ? <span style={{ width: 34, height: 34, flexShrink: 0, borderRadius: 8, background: `var(--ui-${tone}-soft)`, border: `1px solid var(--ui-${tone}-line)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{icon}</span> : null}
      <div style={{ flex: 1, minWidth: 0 }}>
        <WH size={16} weight={600}>{title}</WH>
        {subtitle ? <WT size={12} color="ink-soft" style={{ marginTop: 2 }}>{subtitle}</WT> : null}
      </div>
      <Press onClick={onClose} title="Close (Esc)" style={{ borderRadius: 7 }}>
        <span style={{ width: 30, height: 30, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 7, color: 'var(--ui-ink-soft)', fontSize: 17, border: '1px solid var(--ui-line)', background: 'var(--ui-panel)' }}>✕</span>
      </Press>
    </div>
  );
}

// ── Section divider inside forms ────────────────────────────────────────────
function FormSection({ label, children, right }) {
  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '4px 0 12px' }}>
        <WT size={10.5} mono color="ink-faint" weight={500} style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>{label}</WT>
        <div style={{ flex: 1, height: 1, background: 'var(--ui-line)' }} />
        {right || null}
      </div>
      {children}
    </div>
  );
}

// ── Busy button — shows spinner + label while "saving" ──────────────────────
function BusyBtn({ busy, onClick, children, tone = 'primary', icon, hero = false, disabled = false, variant = 'solid' }) {
  return (
    <Press onClick={busy || disabled ? undefined : onClick} disabled={busy || disabled}>
      <WBtn tone={tone} hero={hero} variant={variant} icon={busy ? <Spinner /> : icon}>{busy ? 'Saving…' : children}</WBtn>
    </Press>
  );
}
function Spinner({ size = 13 }) {
  return <span className="ax-spin" style={{ width: size, height: size, borderRadius: '50%', border: '2px solid currentColor', borderTopColor: 'transparent', display: 'inline-block', opacity: 0.9 }} />;
}

// ── Toast host ──────────────────────────────────────────────────────────────
const ToastCtx = React.createContext(() => {});
function ToastHost({ children }) {
  const [toasts, setToasts] = React.useState([]);
  const push = React.useCallback((t) => {
    const id = uid('toast');
    setToasts((ts) => [...ts, { id, ...t }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), t.duration || 3400);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      {ReactDOM.createPortal(
        <div style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 400, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', pointerEvents: 'none' }}>
          {toasts.map((t) => {
            const tone = t.tone || 'ok';
            return (
              <div key={t.id} className="ax-toast" style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 15px', borderRadius: 10, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)', boxShadow: '0 16px 50px rgba(12,17,26,.26)', minWidth: 280, maxWidth: 460, pointerEvents: 'auto' }}>
                <span style={{ width: 24, height: 24, flexShrink: 0, borderRadius: 6, background: `var(--ui-${tone}-soft)`, border: `1px solid var(--ui-${tone}-line)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{tone === 'warn' ? '!' : '✓'}</span>
                <div style={{ flex: 1 }}>
                  <WT size={13} weight={500}>{t.title}</WT>
                  {t.body ? <WT size={11.5} color="ink-soft" style={{ marginTop: 1 }}>{t.body}</WT> : null}
                </div>
                {t.endpoint ? <span style={{ fontFamily: 'Geist Mono', fontSize: 10.5, color: 'var(--ui-ink-faint)', padding: '2px 6px', borderRadius: 4, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)' }} data-mono>{t.endpoint}</span> : null}
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </ToastCtx.Provider>
  );
}
function useToast() { return React.useContext(ToastCtx); }

// helper: fake an async save so loading states are real
function fakeSave(ms = 700) { return new Promise((res) => setTimeout(res, ms)); }

Object.assign(window, {
  Press, StatusPill, STATUS_TONE, Field, TextInput, Select, Textarea, Toggle, CheckRow, Seg,
  SpecCtx, SpecNote, Modal, Drawer, ModalHead, FormSection, BusyBtn, Spinner,
  ToastHost, ToastCtx, useToast, fakeSave,
});
