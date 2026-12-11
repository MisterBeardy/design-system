import { Badge, Button, Icon, Group, Row } from '@misterbeardy/design-system';

export function OnAControl() {
  return (
    <div style={{ display: 'flex', gap: 28, alignItems: 'center', padding: 12 }}>
      <Badge count={4}>
        <Button variant="ghost" size="sm" aria-label="Inbox, 4 unread"><Icon name="inbox" /></Button>
      </Badge>
      <Badge dot>
        <Button variant="ghost" size="sm" aria-label="Calendar, new activity"><Icon name="calendar" /></Button>
      </Badge>
      <Badge count={128}>
        <Button variant="ghost" size="sm" aria-label="Inbox, 128 unread"><Icon name="inbox" /></Button>
      </Badge>
    </div>
  );
}

export function Tones() {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: 12 }}>
      <Badge count={3} label="3 unread" />
      <Badge count={12} tone="neutral" label="12 trips" />
      <Badge count={2} tone="danger" label="2 failed" />
      <Badge count={0} showZero tone="neutral" label="0 drafts" />
    </div>
  );
}

export function AtTheEndOfARow() {
  return (
    <div style={{ width: 340 }}>
      <Group>
        <Row label="Overdue invoices" trailing={<Badge count={3} tone="danger" label="3 overdue" />} chevron onClick={() => {}} />
        <Row label="Drafts" trailing={<Badge count={7} tone="neutral" label="7 drafts" />} chevron onClick={() => {}} />
      </Group>
    </div>
  );
}
