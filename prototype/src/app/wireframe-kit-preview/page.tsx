"use client";

import {
  WFrame,
  WBox,
  WH,
  WT,
  WLabel,
  WLines,
  WPill,
  WBtn,
  WAI,
  WNote,
  WAvatar,
  WBar,
  WIcon,
  WSparkline,
  WDonut,
  WDots,
  WBrandMark,
  WHeader,
  WSideNav,
  WSectionLabel,
  WBrandHeading,
  WLiveDot,
  WStamp,
  WConsole,
  WWell,
} from "@/wireframe-kit";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 40 }}>
      <div style={{ marginBottom: 16, paddingBottom: 8, borderBottom: "1px solid var(--ui-line)" }}>
        <WH size={15} weight={600}>{title}</WH>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-start" }}>
        {children}
      </div>
    </div>
  );
}

export default function WireframeKitPreviewPage() {
  return (
    <div style={{ padding: 32, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ marginBottom: 32 }}>
        <WBrandMark />
        <div style={{ marginTop: 12 }}>
          <WH size={24}>Wireframe Kit Preview</WH>
          <WT color="ink-soft" style={{ marginTop: 4 }}>One of each primitive — visual smoke check for US-003</WT>
        </div>
      </div>

      <Section title="WFrame + WBox">
        <WFrame style={{ width: 200, height: 100 }} label="artboard">
          <WBox style={{ margin: 8 }}>
            <WT size={12}>Nested box</WT>
          </WBox>
        </WFrame>
        <WBox tone="primary">
          <WT size={12}>Primary tone</WT>
        </WBox>
        <WBox tone="warn" dashed>
          <WT size={12}>Warn dashed</WT>
        </WBox>
        <WBox tone="ok">
          <WT size={12}>OK tone</WT>
        </WBox>
      </Section>

      <Section title="WH + WT + WLabel">
        <WH size={28}>Heading 28px</WH>
        <WH size={18}>Heading 18px</WH>
        <WH size={14} mono>Mono heading</WH>
        <WT size={16}>Text 16px</WT>
        <WT size={13}>Text 13px</WT>
        <WT size={11} color="ink-soft">Soft 11px</WT>
        <WT size={11} mono color="ink-faint">Mono faint</WT>
        <WLabel>Section label</WLabel>
      </Section>

      <Section title="WLines">
        <WLines count={3} widths={[100, 80, 60]} />
        <WLines count={2} widths={[70, 50]} gap={6} />
      </Section>

      <Section title="WPill">
        <WPill tone="primary">Primary</WPill>
        <WPill tone="primary" filled>Filled</WPill>
        <WPill tone="ok">OK</WPill>
        <WPill tone="warn">Warn</WPill>
        <WPill tone="ai">AI</WPill>
        <WPill size="sm">Small</WPill>
        <WPill tone="ink" filled>Ink filled</WPill>
      </Section>

      <Section title="WBtn">
        <WBtn tone="primary">Primary solid</WBtn>
        <WBtn tone="primary" variant="outline">Outline</WBtn>
        <WBtn tone="primary" variant="ghost">Ghost</WBtn>
        <WBtn tone="primary" hero>Hero gradient</WBtn>
        <WBtn tone="ok" size="sm">Small OK</WBtn>
        <WBtn tone="warn" size="lg">Large Warn</WBtn>
        <WBtn tone="primary" icon="⚡">With icon</WBtn>
      </Section>

      <Section title="WAI">
        <WAI>AI-drafted</WAI>
        <WAI compact>Compact</WAI>
        <WAI>High confidence</WAI>
      </Section>

      <Section title="WNote">
        <WNote style={{ maxWidth: 260 }}>
          This is a margin annotation. Used to surface designer notes in the canvas.
        </WNote>
      </Section>

      <Section title="WAvatar">
        <WAvatar initials="JM" size={32} seed="jm" />
        <WAvatar initials="OC" size={32} seed="oc" />
        <WAvatar initials="FT" size={32} seed="ft" />
        <WAvatar initials="CE" size={48} seed="ce" />
      </Section>

      <Section title="WBar">
        <div style={{ width: 200 }}>
          <WBar value={72} color="primary" />
          <div style={{ marginTop: 8 }}>
            <WBar value={87} color="ok" height={8} />
          </div>
          <div style={{ marginTop: 8 }}>
            <WBar value={24} color="warn" height={4} />
          </div>
        </div>
      </Section>

      <Section title="WIcon">
        <WIcon glyph="⚡" size={20} color="ai" />
        <WIcon glyph="✓" size={20} color="ok" />
        <WIcon glyph="!" size={20} color="warn" />
        <WIcon glyph="◇" size={20} color="primary" />
        <WIcon glyph="→" size={20} />
      </Section>

      <Section title="WSparkline">
        <WSparkline points={[10, 14, 12, 18, 22, 19, 26, 30]} color="primary" />
        <WSparkline points={[30, 26, 28, 20, 15, 18, 12, 8]} color="warn" fill={false} width={160} height={48} />
      </Section>

      <Section title="WDonut">
        <WDonut value={87} color="primary" label="Ready" />
        <WDonut value={64} color="ok" size={80} label="Complete" />
        <WDonut value={23} color="warn" size={48} />
      </Section>

      <Section title="WDots">
        <WDots style={{ width: 200, height: 80, borderRadius: 8, border: "1px solid var(--ui-line)" }} density={18} />
      </Section>

      <Section title="WBrandMark">
        <WBrandMark />
      </Section>

      <Section title="WHeader">
        <div style={{ width: "100%", border: "1px solid var(--ui-line)", borderRadius: 8, overflow: "hidden" }}>
          <WHeader crumbs={["5MW Colo", "Assets", "UPS-01"]} role="OCA" />
        </div>
      </Section>

      <Section title="WSideNav">
        <WSideNav
          items={["§ Manage", "Dashboard", "Assets", "Checklists", "---", "§ Admin", "Settings"]}
          active="Assets"
          width={180}
        />
      </Section>

      <Section title="WSectionLabel + WLiveDot">
        <WSectionLabel tone="primary">System Active</WSectionLabel>
        <WSectionLabel tone="ok" dot>Live</WSectionLabel>
        <WSectionLabel tone="warn">Critical</WSectionLabel>
        <WSectionLabel tone="ai">AI Draft</WSectionLabel>
        <WLiveDot tone="ok" size={8} />
        <WLiveDot tone="warn" size={8} />
        <WLiveDot tone="primary" size={10} />
      </Section>

      <Section title="WBrandHeading">
        <WBrandHeading size={36}>
          Commission faster. <em>Ship on time.</em>
        </WBrandHeading>
      </Section>

      <Section title="WStamp">
        <WStamp k="TAG" v="UPS-01" />
        <WStamp k="STATUS" v="Energized" />
        <WStamp k="SYSTEM" v="Critical Power Chain" />
      </Section>

      <Section title="WConsole">
        <WConsole cells={[
          { tone: "ok", label: "Power", value: "ON" },
          { tone: "warn", label: "Temp", value: "38°C" },
          { tone: "primary", label: "Load", value: "72%" },
          { tone: "ai", label: "AI", value: "Active" },
        ]} />
      </Section>

      <Section title="WWell">
        <WWell style={{ width: 220 }}>
          <WT size={12} mono color="ink-soft">search assets, docs…</WT>
        </WWell>
      </Section>
    </div>
  );
}
