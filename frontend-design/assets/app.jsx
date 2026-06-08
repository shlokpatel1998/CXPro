/* assets/app.jsx — Assets workflow shell: routing (register ⇄ detail),
   the fire() action dispatcher, the modal/drawer host, toasts and tweaks. */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "accent": "azure",
  "showSpec": true
}/*EDITMODE-END*/;

const VIEW_KEY = 'cxpro-assets-view-v1';
function loadView() {
  try { const v = JSON.parse(localStorage.getItem(VIEW_KEY)); if (v && v.view) return v; } catch (e) {}
  return { view: 'register', selectedId: null };
}

function App() {
  const st = useStore();
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = React.useState(loadView);
  const [modal, setModal] = React.useState(null); // { kind, payload }

  React.useEffect(() => { document.documentElement.setAttribute('data-theme', t.theme); document.documentElement.setAttribute('data-accent', t.accent); }, [t.theme, t.accent]);
  React.useEffect(() => { try { localStorage.setItem(VIEW_KEY, JSON.stringify(route)); } catch (e) {} }, [route]);

  // if the selected asset vanished (deleted/reset), fall back to the register
  const selected = route.selectedId ? st.asset(route.selectedId) : null;
  React.useEffect(() => { if (route.view === 'detail' && !selected) setRoute({ view: 'register', selectedId: null }); }, [route.view, selected]);

  const openAsset = (id) => setRoute({ view: 'detail', selectedId: id });
  const goRegister = () => setRoute({ view: 'register', selectedId: null });
  const fire = (kind, payload) => setModal({ kind, payload: payload || {} });
  const closeModal = () => setModal(null);

  return (
    <SpecCtx.Provider value={{ show: t.showSpec }}>
      <ToastHost>
        <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
          {route.view === 'register' || !selected ? (
            <RegisterScreen st={st} onOpen={openAsset} onCreate={() => fire('create')} onBulk={(ids, kind) => fire('bulk', { ids, kind })} />
          ) : (
            <DetailScreen st={st} asset={selected} onBack={goRegister} fire={fire} />
          )}
        </div>

        <ModalHost st={st} modal={modal} selected={selected} close={closeModal} openAsset={openAsset} goRegister={goRegister} fire={fire} />

        <TweaksPanel title="Tweaks">
          <TweakSection label="Theme">
            <TweakRadio label="mode" value={t.theme} options={['light', 'dark']} onChange={(v) => setTweak('theme', v)} />
            <TweakSelect label="accent" value={t.accent} options={['azure', 'cobalt', 'copper', 'emerald']} onChange={(v) => setTweak('accent', v)} />
          </TweakSection>
          <TweakSection label="Integration">
            <TweakToggle label="show backend contracts" value={t.showSpec} onChange={(v) => setTweak('showSpec', v)} />
          </TweakSection>
        </TweaksPanel>
      </ToastHost>
    </SpecCtx.Provider>
  );
}

// ── Modal/drawer host — turns fire() actions into overlays ──────────────────
function ModalHost({ st, modal, selected, close, openAsset, goRegister, fire }) {
  if (!modal) return null;
  const { kind, payload } = modal;
  const a = selected;

  switch (kind) {
    case 'create':
      return <CreateAssetDrawer st={st} onClose={close} onCreated={(rec) => { close(); openAsset(rec.id); }} />;
    case 'duplicate':
      return <CreateAssetDrawer st={st} seed={a ? { ...a, id: undefined, tag: '', status: 'awaiting', phase: 'design' } : null} onClose={close} onCreated={(rec) => { close(); openAsset(rec.id); }} />;
    case 'edit':
      return a ? <EditAssetDrawer st={st} asset={a} onClose={close} onSaved={() => close()} /> : null;
    case 'addDevice':
      return a ? <DeviceModal st={st} assetId={a.id} onClose={close} /> : null;
    case 'editDevice':
      return a ? <DeviceModal st={st} assetId={a.id} device={payload} onClose={close} /> : null;
    case 'attachTemplate':
      return a ? <AttachTemplateDrawer st={st} asset={a} onClose={close} /> : null;
    case 'assignChecklist':
      return a ? <AssignChecklistModal st={st} asset={a} onClose={close} /> : null;
    case 'openChecklist':
      return a ? <ChecklistRunnerDrawer st={st} asset={a} checklist={payload} onClose={close} /> : null;
    case 'logIssue':
      return a ? <LogIssueModal st={st} asset={a} prefill={payload} onClose={close} /> : null;
    case 'turnover':
      return a ? <TurnoverDrawer st={st} asset={a} onClose={close} /> : null;
    case 'delete':
      return a ? <DeleteAssetModal st={st} asset={a} onClose={close} onDeleted={() => { close(); goRegister(); }} /> : null;
    case 'copilot':
      return a ? <CopilotModal st={st} asset={a} onClose={close} fire={fire} /> : null;
    case 'bulk':
      return <BulkActionModal st={st} ids={payload.ids} kind={payload.kind} onClose={close} />;
    default:
      return null;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
