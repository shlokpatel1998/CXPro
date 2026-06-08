/* app.jsx — composes the design canvas with all wireframe variations */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "showNotes": true,
  "accent": "azure",
  "density": "balanced"
}/*EDITMODE-END*/;

function applyTheme(theme, accent) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-accent', accent);
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => { applyTheme(t.theme, t.accent); }, [t.theme, t.accent]);
  React.useEffect(() => {
    document.documentElement.classList.toggle('hide-notes', !t.showNotes);
    document.documentElement.setAttribute('data-density', t.density);
  }, [t.showNotes, t.density]);

  return (
    <>
      <DesignCanvas>
        <DCSection id="framework" title="Framework" subtitle="Vision, AI surfaces, and information architecture">
          <DCArtboard id="overview" label="01 · system overview" width={1200} height={720}>
            <FrameworkOverview />
          </DCArtboard>
        </DCSection>

        <DCSection id="ai-capabilities" title="AI Capabilities · CxAI" subtitle="Deep, agent-native workflows that compress schedule and cut cost for data-center Cx teams · extends CxPlanner's CxAI">
          <DCArtboard id="ai-model" label="01 · operating model · autonomy ladder + grounding + agent roster" width={1320} height={1000}>
            <AIOperatingModel />
          </DCArtboard>
          <DCArtboard id="ai-agents" label="02 · agent orchestration console · autonomous + gated" width={1440} height={900}>
            <AIAgentConsole />
          </DCArtboard>
          <DCArtboard id="ai-ist" label="03 · IST orchestrator · live integrated systems test ★ flagship" width={1520} height={940}>
            <AIISTOrchestrator />
          </DCArtboard>
          <DCArtboard id="ai-issues" label="04 · issue resolution workflow · capture → RFI → verified closure" width={1520} height={940}>
            <AIIssueFlow />
          </DCArtboard>
          <DCArtboard id="ai-closeout" label="05 · closeout / turnover agent · completeness → owner package" width={1520} height={940}>
            <AICloseout />
          </DCArtboard>
          <DCArtboard id="ai-extract" label="06 · extract · drawings/specs/photos → asset register" width={1440} height={900}>
            <AIExtract />
          </DCArtboard>
          <DCArtboard id="ai-generate" label="07 · generate · specs → L1–L5 test scripts" width={1440} height={900}>
            <AIGenerate />
          </DCArtboard>
        </DCSection>

        <DCSection id="ai-integrations" title="Integrations & Comms Flows" subtitle="CxAI orchestrating the external stack Cx teams already run on — Procore · P6 · BMS · Teams · SMS · workforce mgmt">
          <DCArtboard id="int-fabric" label="01 · integration fabric · sources → CxAI → actions + routing rules" width={1440} height={940}>
            <AIIntegrationFabric />
          </DCArtboard>
          <DCArtboard id="int-coord" label="02 · cross-discipline coordination · one thread across Teams / SMS / Procore" width={1520} height={940}>
            <AICrossDisciplineFlow />
          </DCArtboard>
          <DCArtboard id="int-dispatch" label="03 · witness & workforce dispatch · WFM + schedule + multi-channel notify" width={1520} height={940}>
            <AIWorkforceDispatch />
          </DCArtboard>
          <DCArtboard id="int-rules" label="04 · alerts & escalation · editable rules + escalation ladder" width={1520} height={940}>
            <AIRulesEditor />
          </DCArtboard>
          <DCArtboard id="int-field" label="05 · field companion · SMS / WhatsApp as the crew sees it" width={1320} height={760}>
            <AIFieldMobile />
          </DCArtboard>
        </DCSection>

        <DCSection id="integration-data" title="Data Contracts & Workflows · NEW" subtitle="What actually flows in & out per system — the contract + ingest + procurement + publish layer beneath the fabric diagram">
          <DCArtboard id="dc-contract" label="01 · connector data contract · Procore read vs write, field-level + source-of-truth" width={1440} height={980}>
            <IntegContract />
          </DCArtboard>
          <DCArtboard id="dc-ingest" label="02 · flexible ingest · any vendor asset/timeline file or API → CX Pro canonical schema ★" width={1480} height={960}>
            <IntegIngest />
          </DCArtboard>
          <DCArtboard id="dc-procurement" label="03 · procurement → readiness · milestone dates drive Cx; a slip ripples the schedule ★" width={1480} height={980}>
            <IntegProcurement />
          </DCArtboard>
          <DCArtboard id="dc-publish" label="04 · publish → turnover · CX Pro system-of-record → CMMS · BI · turnover package" width={1440} height={940}>
            <IntegPublish />
          </DCArtboard>
        </DCSection>

        <DCSection id="field-companion" title="Field Companion · AI · NEW" subtitle="Research-led: the highest-value AI surfaces for the person actually on the floor · phone + tablet · offline-first">
          <DCArtboard id="fc-priorities" label="00 · research → priorities · pain points ranked into the 4 we build ★" width={1440} height={1000}>
            <FieldPriorities />
          </DCArtboard>
          <DCArtboard id="fc-capture" label="A · capture-anything · photo+voice → classified, routed, cited record ★ highest value" width={1320} height={820}>
            <FieldCapture />
          </DCArtboard>
          <DCArtboard id="fc-walk" label="B · my walk · spatial today · AI-sequenced route + proceed status" width={1440} height={900}>
            <FieldWalk />
          </DCArtboard>
          <DCArtboard id="fc-ask" label="C · ask the project · grounded, cited, offline voice Q&A" width={1320} height={820}>
            <FieldAsk />
          </DCArtboard>
          <DCArtboard id="fc-test" label="D · proceed-check + live readings · readiness gate → out-of-range flags" width={1440} height={900}>
            <FieldProceed />
          </DCArtboard>
        </DCSection>

        <DCSection id="knowledge" title="Knowledge & Onboarding · NEW" subtitle="Capture the senior tech's judgment in the flow, verify it, and feed it back — so juniors ramp faster and the same mistakes stop repeating">
          <DCArtboard id="kn-priorities" label="00 · research → priorities · the lead-tech bottleneck ranked into the 4 we build ★" width={1440} height={1000}>
            <KnowledgePriorities />
          </DCArtboard>
          <DCArtboard id="kn-lessons" label="A · lessons learned · in-flow capture button · voice/text/photo → AI-tagged ★ highest value" width={1440} height={940}>
            <LessonsLearned />
          </DCArtboard>
          <DCArtboard id="kn-base" label="B · verified knowledge base · raw → reviewed → surfaced just-in-time at the gear" width={1440} height={920}>
            <KnowledgeBase />
          </DCArtboard>
          <DCArtboard id="kn-mentor" label="C · AI mentor in the flow · the 'why' + corrections become micro-lessons + rework loop" width={1440} height={900}>
            <MentorInFlow />
          </DCArtboard>
          <DCArtboard id="kn-competency" label="D · competency ladder + onboarding · sign-offs, gaps → path tied to real gear" width={1440} height={940}>
            <CompetencyLadder />
          </DCArtboard>
        </DCSection>

        <DCSection id="dashboard" title="Project Dashboard" subtitle="Role-aware overview · 3 directions">
          <DCArtboard id="dash-v1" label="A · command center (Linear-like)" width={1280} height={820}>
            <DashboardV1 />
          </DCArtboard>
          <DCArtboard id="dash-v2" label="B · bay-map first (spatial)" width={1280} height={820}>
            <DashboardV2 />
          </DCArtboard>
          <DCArtboard id="dash-v3" label="C · prompt-first (agentic)" width={1280} height={820}>
            <DashboardV3 />
          </DCArtboard>
        </DCSection>

        <DCSection id="asset-nav" title="Asset Detail · navigation A/B" subtitle="Same page, two chromes — how should we move through 9 sections? (recommendation: left rail)">
          <DCArtboard id="asset-tabs" label="A · top tab strip (current style)" width={1440} height={900}>
            <AssetDetail tab="overview" nav="tabs" />
          </DCArtboard>
          <DCArtboard id="asset-rail" label="B · left section rail (recommended)" width={1440} height={900}>
            <AssetDetail tab="overview" nav="rail" />
          </DCArtboard>
        </DCSection>

        <DCSection id="asset-detail" title="Asset Detail · all tabs" subtitle="Every section built for CxA / construction manager / owner · left-rail chrome">
          <DCArtboard id="t-overview" label="Overview" width={1440} height={900}>
            <AssetDetail tab="overview" nav="rail" />
          </DCArtboard>
          <DCArtboard id="t-devices" label="Devices · sub-assets" width={1440} height={900}>
            <AssetDetail tab="devices" nav="rail" />
          </DCArtboard>
          <DCArtboard id="t-checklists" label="Checklists" width={1440} height={900}>
            <AssetDetail tab="checklists" nav="rail" />
          </DCArtboard>
          <DCArtboard id="t-tests" label="Tests · functional / performance" width={1440} height={900}>
            <AssetDetail tab="tests" nav="rail" />
          </DCArtboard>
          <DCArtboard id="t-issues" label="Issues · punch list" width={1440} height={900}>
            <AssetDetail tab="issues" nav="rail" />
          </DCArtboard>
          <DCArtboard id="t-files" label="Files & documents" width={1440} height={900}>
            <AssetDetail tab="files" nav="rail" />
          </DCArtboard>
          <DCArtboard id="t-rfis" label="RFIs & submittals" width={1440} height={900}>
            <AssetDetail tab="rfis" nav="rail" />
          </DCArtboard>
          <DCArtboard id="t-history" label="History · audit log" width={1440} height={900}>
            <AssetDetail tab="history" nav="rail" />
          </DCArtboard>
          <DCArtboard id="t-linked" label="Linked · drawings / systems" width={1440} height={900}>
            <AssetDetail tab="linked" nav="rail" />
          </DCArtboard>
        </DCSection>

        <DCSection id="templates" title="Templates" subtitle="Was Asset Register · asset / checklist / test templates — separated by discipline, attached to live assets">
          <DCArtboard id="tpl-library" label="A · template library · asset templates · Mechanical" width={1440} height={900}>
            <TemplatesLibrary />
          </DCArtboard>
          <DCArtboard id="tpl-search" label="B · search any template → attached assets" width={1440} height={900}>
            <TemplateSearch />
          </DCArtboard>
          <DCArtboard id="tpl-cfg-details" label="C · asset template · configure · details + spec + bundles" width={1440} height={900}>
            <AssetTemplateConfig section="details" />
          </DCArtboard>
          <DCArtboard id="tpl-cfg-checklists" label="D · asset template · configure · modify checklists within" width={1440} height={900}>
            <AssetTemplateConfig section="checklists" />
          </DCArtboard>
          <DCArtboard id="tpl-cfg-devices" label="E · configure · sub-asset defaults" width={1440} height={900}>
            <AssetTemplateConfig section="devices" />
          </DCArtboard>
          <DCArtboard id="tpl-cfg-tests" label="F · configure · modify tests within" width={1440} height={900}>
            <AssetTemplateConfig section="tests" />
          </DCArtboard>
          <DCArtboard id="tpl-cfg-settings" label="G · configure · gates, witness & turnover rules" width={1440} height={900}>
            <AssetTemplateConfig section="settings" />
          </DCArtboard>
        </DCSection>

        <DCSection id="asset-register" title="Asset Register · earlier list directions" subtitle="Superseded by Templates — kept for reference">
          <DCArtboard id="eq-register" label="E · register w/ type filter" width={1440} height={900}>
            <EquipmentRegister />
          </DCArtboard>
          <DCArtboard id="eq-v1" label="A · dense table + AI command" width={1280} height={820}>
            <EquipmentV1 />
          </DCArtboard>
          <DCArtboard id="eq-v2" label="B · kanban by phase" width={1280} height={820}>
            <EquipmentV2 />
          </DCArtboard>
          <DCArtboard id="eq-v3" label="C · hierarchy + detail" width={1280} height={820}>
            <EquipmentV3 />
          </DCArtboard>
        </DCSection>

        <DCSection id="checklists" title="Checklists" subtitle="Field execution + desktop configuration + templates">
          <DCArtboard id="cl-config" label="D · desktop configurator" width={1440} height={900}>
            <ChecklistConfig />
          </DCArtboard>
          <DCArtboard id="cl-templates" label="E · template library" width={1440} height={900}>
            <ChecklistTemplates />
          </DCArtboard>
          <DCArtboard id="cl-v1" label="A · mobile field, one item at a time" width={760} height={820}>
            <ChecklistsV1 />
          </DCArtboard>
          <DCArtboard id="cl-v2" label="B · desktop spreadsheet" width={1280} height={820}>
            <ChecklistsV2 />
          </DCArtboard>
          <DCArtboard id="cl-v3" label="C · AI-guided wizard" width={1280} height={820}>
            <ChecklistsV3 />
          </DCArtboard>
        </DCSection>

        <DCSection id="documents" title="Documents & Drawings" subtitle="BIM + spec library + markup/collab">
          <DCArtboard id="doc-collab" label="D · markup + RFI collab" width={1440} height={900}>
            <DrawingCollab />
          </DCArtboard>
          <DCArtboard id="doc-v1" label="A · library with AI search" width={1280} height={820}>
            <DocumentsV1 />
          </DCArtboard>
          <DCArtboard id="doc-v2" label="B · drawing viewer with pins" width={1280} height={820}>
            <DocumentsV2 />
          </DCArtboard>
          <DCArtboard id="doc-v3" label="C · revision diff" width={1280} height={820}>
            <DocumentsV3 />
          </DCArtboard>
        </DCSection>
      </DesignCanvas>

      <TweaksPanel title="Wireframe tweaks">
        <TweakSection label="Theme">
          <TweakRadio label="mode" value={t.theme} options={['light', 'dark']}
            onChange={(v) => setTweak('theme', v)} />
          <TweakSelect label="primary accent" value={t.accent}
            options={['azure', 'cobalt', 'copper', 'emerald']}
            onChange={(v) => setTweak('accent', v)} />
        </TweakSection>
        <TweakSection label="Wireframe">
          <TweakRadio label="density" value={t.density}
            options={['compact', 'balanced', 'roomy']}
            onChange={(v) => setTweak('density', v)} />
          <TweakToggle label="show margin notes" value={t.showNotes}
            onChange={(v) => setTweak('showNotes', v)} />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
