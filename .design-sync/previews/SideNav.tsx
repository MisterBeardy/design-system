import { useState } from 'react';
import { SideNav, PageHeading, Group, Row, Switch, Button, Icon } from '@misterbeardy/design-system';

// A desktop window with room for the rail. layout="rail" keeps it a rail at
// any cell width (the default "auto" turns into the phone list below 720px).
const Window = ({ children, height = 420 }: { children: any; height?: number }) => (
  <div style={{ width: 840, height, overflow: 'hidden', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)' }}>
    {children}
  </div>
);

// The prompt's own example: a settings area, the page laid out beside the rail.
export function SettingsWithPage() {
  const [page, setPage] = useState<string | null>('display/appearance');
  const [dark, setDark] = useState(true);
  return (
    <Window>
      <SideNav
        label="Settings"
        layout="rail"
        value={page}
        onChange={setPage}
        items={[
          { value: 'general', label: 'General', icon: 'bolt' },
          { value: 'display', label: 'Display', icon: 'map', children: [
            { value: 'display/appearance', label: 'Appearance' },
            { value: 'display/camera', label: 'Camera' },
          ] },
          { value: 'alerts', label: 'Alerts', icon: 'alert', badge: 2 },
          { value: 'about', label: 'About', icon: 'info' },
        ]}
      >
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <PageHeading headingLevel={2} title="Appearance" sub="How the dashboard looks on this screen" />
          <Group header="Theme">
            <Row label="Dark mode" trailing={<Switch checked={dark} onChange={setDark} label="Dark mode" />} />
            <Row label="Map style" value="Terrain" chevron onClick={() => {}} />
          </Group>
        </div>
      </SideNav>
    </Window>
  );
}

const MAIN_ITEMS: any[] = [
  { value: 'home', label: 'Overview', icon: 'bolt', href: '#' },
  { value: 'inbox', label: 'Needs attention', icon: 'inbox', href: '#', badge: 12 },
  { heading: 'Workshop' },
  { value: 'printers', label: 'Printers', icon: 'map', href: '#' },
  { value: 'jobs', label: 'Jobs', icon: 'ruler', children: [
    { value: 'jobs/queue', label: 'Queue', href: '#' },
    { value: 'jobs/history', label: 'History', href: '#' },
  ] },
  { value: 'calendar', label: 'Schedule', icon: 'calendar', href: '#' },
  { divider: true },
  { value: 'settings', label: 'Settings', icon: 'info', href: '#' },
];

// An app's main sidebar: the panel (surface, rule, width) is the app's column;
// SideNav draws the items, a header and a footer.
const Sidebar = ({ width, children }: { width: number; children: any }) => (
  <div style={{ width, height: '100%', flex: 'none', display: 'flex', flexDirection: 'column',
    background: 'var(--surface)', borderRight: '1px solid var(--border)' }}>
    {children}
  </div>
);
const StandIn = () => (
  <div style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
    <PageHeading headingLevel={2} title="Queue" sub="5 prints waiting, 2 running" />
    <div style={{ height: 120, borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }} />
  </div>
);

export function AppSidebar() {
  return (
    <Window height={480}>
      <div style={{ display: 'flex', height: '100%' }}>
        <Sidebar width={248}>
          <SideNav
            label="Main"
            layout="rail"
            value="jobs/queue"
            style={{ flex: 1, minHeight: 0 }}
            header={<div style={{ font: 'var(--type-subhead)', color: 'var(--text-ink)', padding: '4px 8px' }}>Print Farm</div>}
            footer={<Button variant="ghost" size="sm" aria-expanded><Icon name="chevron-left" /> Collapse</Button>}
            items={MAIN_ITEMS}
          />
        </Sidebar>
        <StandIn />
      </div>
    </Window>
  );
}

// Collapsed: icons only, the count becomes a dot, labels stay as titles.
export function Collapsed() {
  return (
    <Window height={480}>
      <div style={{ display: 'flex', height: '100%' }}>
        <Sidebar width={68}>
          <SideNav
            label="Main"
            layout="rail"
            collapsed
            value="printers"
            style={{ flex: 1, minHeight: 0 }}
            footer={<Button variant="ghost" size="sm" aria-label="Expand sidebar" aria-expanded={false}><Icon name="chevron-right" /></Button>}
            items={MAIN_ITEMS}
          />
        </Sidebar>
        <StandIn />
      </div>
    </Window>
  );
}

// layout="list": the grouped chevron rows a phone gets below 720px.
export function PhoneList() {
  return (
    <div style={{ width: 390, padding: '8px 16px 16px', borderRadius: 22, border: '1px solid var(--border)', background: 'var(--bg)' }}>
      <SideNav
        label="Settings"
        layout="list"
        value={null}
        onChange={() => {}}
        items={[
          { value: 'general', label: 'General', icon: 'bolt' },
          { value: 'display', label: 'Display', icon: 'map', children: [
            { value: 'display/appearance', label: 'Appearance' },
            { value: 'display/camera', label: 'Camera' },
          ] },
          { value: 'alerts', label: 'Alerts', icon: 'alert', badge: 2 },
          { value: 'about', label: 'About', icon: 'info' },
        ]}
      />
    </div>
  );
}
