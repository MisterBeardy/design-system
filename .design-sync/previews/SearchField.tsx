import { useState } from 'react';
import { SearchField, Button } from '@misterbeardy/design-system';

const Frame = ({ children }: { children: any }) => (
  <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>
);

export function WithCount() {
  const [q, setQ] = useState('harbour');
  return (
    <Frame>
      <SearchField label="Search trips" value={q} onChange={setQ} count={q ? '3 of 48' : undefined} />
    </Frame>
  );
}

export function Empty() {
  const [q, setQ] = useState('');
  return (
    <Frame>
      <SearchField label="Find a setting" value={q} onChange={setQ} />
    </Frame>
  );
}

export function NoMatches() {
  const [q, setQ] = useState('INV-2091');
  return (
    <Frame>
      <SearchField label="Search invoices" value={q} onChange={setQ} count={q ? 'No matches' : undefined} />
    </Frame>
  );
}

export function SmallInAToolbar() {
  const [q, setQ] = useState('');
  return (
    <Frame>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{ flex: 1 }}><SearchField size="sm" label="Filter chargers" value={q} onChange={setQ} /></div>
        <Button variant="secondary" size="sm">Sort</Button>
      </div>
    </Frame>
  );
}
