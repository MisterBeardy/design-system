import { useState } from 'react';
import { Tabs, Group, Row, Chip } from '@misterbeardy/design-system';

const Col = ({ children, width = 420 }: { children: any; width?: number }) => (
  <div style={{ width, background: 'var(--bg)' }}>{children}</div>
);

// The prompt's own example: a customer's page, its sections with counts, the
// current one's panel under the row.
export function CustomerSections() {
  const [tab, setTab] = useState('jobs');
  return (
    <Col>
      <Tabs label="Customer sections" value={tab} onChange={setTab}
        items={[
          { value: 'jobs', label: 'Jobs', count: 12 },
          { value: 'invoices', label: 'Invoices', count: 3 },
          { value: 'vehicles', label: 'Vehicles' },
          { value: 'notes', label: 'Notes' },
          { value: 'history', label: 'History' },
        ]}>
        {tab === 'jobs' && (
          <Group>
            <Row label="Brake pads, front axle" sub="Ford Transit · KX19 HBT" trailing={<Chip tone="warning">PARTS</Chip>} />
            <Row label="Annual service" sub="Ford Transit · KX19 HBT" trailing={<Chip tone="success">DONE</Chip>} />
          </Group>
        )}
        {tab !== 'jobs' && <Group><Row label="Nothing here yet" /></Group>}
      </Tabs>
    </Col>
  );
}

// A disabled tab is muted and skipped by the arrow keys.
export function WithDisabled() {
  const [tab, setTab] = useState('overdue');
  return (
    <Col>
      <Tabs label="Invoice filters" value={tab} onChange={setTab}
        items={[
          { value: 'all', label: 'All', count: 48 },
          { value: 'overdue', label: 'Overdue', count: 3 },
          { value: 'drafts', label: 'Drafts', count: 5 },
          { value: 'paid', label: 'Paid' },
          { value: 'disputed', label: 'Disputed', disabled: true },
        ]} />
    </Col>
  );
}

// Wider than its space: one line that scrolls sideways, current tab kept in view.
export function Overflowing() {
  const [tab, setTab] = useState('charging');
  return (
    <Col width={300}>
      <Tabs label="Vehicle sections" value={tab} onChange={setTab}
        items={[
          { value: 'overview', label: 'Overview' },
          { value: 'trips', label: 'Trips', count: 128 },
          { value: 'charging', label: 'Charging sessions' },
          { value: 'service', label: 'Service history' },
          { value: 'documents', label: 'Documents' },
          { value: 'drivers', label: 'Drivers' },
        ]} />
    </Col>
  );
}
