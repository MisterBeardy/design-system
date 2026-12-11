import { useState } from 'react';
import { Menu, Button, Icon } from '@misterbeardy/design-system';

// Tall enough for the open list, which is drawn on the body under the trigger.
const Frame = ({ children, end, bottom }: { children: any; end?: boolean; bottom?: boolean }) => (
  <div style={{ display: 'flex', justifyContent: end ? 'flex-end' : 'flex-start', alignItems: bottom ? 'flex-end' : 'flex-start',
    width: 300, minHeight: 270, padding: 4, boxSizing: 'border-box' }}>{children}</div>
);

export function InvoiceActions() {
  const [open, setOpen] = useState(true);
  const paid = false;
  return (
    <Frame end>
      <Menu
        label="Invoice actions"
        align="end"
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="ghost" size="sm" aria-label="More"><Icon name="more" /></Button>}
        onSelect={() => {}}
        items={[
          { id: 'edit', label: 'Edit' },
          { id: 'duplicate', label: 'Duplicate', hint: '⌘D' },
          { id: 'export', label: 'Export as PDF', disabled: !paid },
          { separator: true },
          { id: 'delete', label: 'Delete', danger: true },
        ]}
      />
    </Frame>
  );
}

export function AddToTrip() {
  const [open, setOpen] = useState(true);
  return (
    <Frame>
      <Menu
        label="Add to this trip"
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="secondary" size="sm"><Icon name="plus" /> Add</Button>}
        items={[
          { id: 'stop', label: 'Stop', icon: 'pin' },
          { id: 'charge', label: 'Charging session', icon: 'bolt', hint: '3 nearby' },
          { id: 'reminder', label: 'Reminder', icon: 'calendar' },
          { id: 'route', label: 'Route from map', icon: 'map' },
        ]}
      />
    </Frame>
  );
}

export function OpensUpward() {
  const [open, setOpen] = useState(true);
  return (
    <Frame bottom>
      <Menu
        label="Charger actions"
        placement="top"
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="secondary" size="sm">Harbour Road charger <Icon name="chevron-down" /></Button>}
        items={[
          { id: 'directions', label: 'Get directions' },
          { id: 'favourite', label: 'Add to favourites' },
          { id: 'report', label: 'Report a fault', disabled: true },
          { separator: true },
          { id: 'hide', label: 'Hide this charger', danger: true },
        ]}
      />
    </Frame>
  );
}
