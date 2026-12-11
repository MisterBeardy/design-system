import { PageShell, PageHeading, StatStrip, Group, Row, Button, Banner } from '@misterbeardy/design-system';

// A desktop window. The dashed outline marks the shell's own box (width plus
// gutter): PageShell draws nothing itself.
const Window = ({ children, sidebar = false }: { children: any; sidebar?: boolean }) => (
  <div style={{ width: 848, height: 500, overflow: 'hidden', borderRadius: 12, border: '1px solid var(--border)',
    background: 'var(--bg)', display: 'flex' }}>
    {sidebar && <div style={{ width: 140, flex: 'none', background: 'var(--surface)', borderRight: '1px solid var(--border)' }} />}
    <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>{children}</div>
  </div>
);
const outline = { outline: '1px dashed var(--border)', outlineOffset: -1 };

export function JobsPage() {
  return (
    <Window sidebar>
      <PageShell as="main" style={outline}>
        <PageHeading title="Jobs" sub="12 open, 3 waiting on parts" actions={<Button size="sm">New job</Button>} />
        <StatStrip stats={[
          { label: 'Open', value: '12' },
          { label: 'Waiting on parts', value: '3', sub: 'oldest 9 days', subTone: 'warning' },
          { label: 'Done this week', value: '27', sub: '+4 on last week', subTone: 'success' },
        ]} />
        <Group header="In progress">
          <Row label="Brake pads, front axle" sub="Meridian Garage · Ford Transit" value="Today" chevron onClick={() => {}} />
          <Row label="Charger fault, bay 2" sub="Harbour Road depot" value="Tue" chevron onClick={() => {}} />
        </Group>
      </PageShell>
    </Window>
  );
}

// A settings page: "narrow" caps it at --page-narrow, kept against the
// leading edge so it lines up with every other page.
export function NarrowSettings() {
  return (
    <Window sidebar>
      <PageShell width="narrow" style={outline}>
        <PageHeading title="Notifications" sub="What we email you about, and when" />
        <Group header="Email">
          <Row label="Invoice paid" value="Instantly" chevron onClick={() => {}} />
          <Row label="Job overdue" value="Daily digest" chevron onClick={() => {}} />
          <Row label="Weekly summary" value="Mondays" chevron onClick={() => {}} />
        </Group>
      </PageShell>
    </Window>
  );
}

// No sidebar: align="center" puts the column in the middle of the window.
export function CenteredNoSidebar() {
  return (
    <Window>
      <PageShell width="narrow" align="center" style={outline}>
        <PageHeading title="Book a charger" sub="Harbour Road depot · 4 of 6 free" />
        <Banner tone="info" title="Bay 2 is out of service until Friday." />
        <Group header="Slot">
          <Row label="Thursday, 18:00 to 19:30" sub="150 kW" value="Free" chevron onClick={() => {}} />
          <Row label="Friday, 07:00 to 08:00" sub="50 kW" value="Free" chevron onClick={() => {}} />
        </Group>
      </PageShell>
    </Window>
  );
}
