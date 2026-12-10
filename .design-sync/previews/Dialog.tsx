import { useState } from 'react';
import { Dialog, Button, Field, Group, Input, Select } from '@misterbeardy/design-system';

// The page a dialog dims: the app's, never the system's.
const Page = () => (
  <div style={{ padding: 24, font: 'var(--type-body)', color: 'var(--text-ink)' }}>
    <div style={{ font: 'var(--type-heading)' }}>Trips</div>
    <p style={{ color: 'var(--text-muted)' }}>Blue Ridge Parkway · 82 mi · 14 photos</p>
  </div>
);

export function Confirm() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Page />
      <Dialog open={open} onClose={() => setOpen(false)} title="Delete this trip?" width="sm"
              actions={<>
                <Button variant="secondary" onClick={() => setOpen(false)}>Keep it</Button>
                <Button variant="danger" onClick={() => setOpen(false)}>Delete trip</Button>
              </>}>
        Blue Ridge Parkway, 82 miles, and its 14 photos will be removed. This can't be undone.
      </Dialog>
    </>
  );
}

export function ShortForm() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Page />
      <Dialog open={open} onClose={() => setOpen(false)} title="Rename trip" width="md"
              actions={<>
                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={() => setOpen(false)}>Save</Button>
              </>}>
        <Group>
          <Field label="Name"><Input defaultValue="Blue Ridge Parkway" /></Field>
          <Field label="Kind" help="Groups trips on the summary.">
            <Select value="road" onChange={() => {}} options={[{ value: 'road', label: 'Road trip' }, { value: 'commute', label: 'Commute' }, { value: 'errand', label: 'Errand' }]} />
          </Field>
        </Group>
      </Dialog>
    </>
  );
}

export function MustAnswer() {
  return (
    <>
      <Page />
      <Dialog open dismissible={false} title="Keep your unsaved route?" width="sm"
              actions={<>
                <Button variant="secondary">Discard</Button>
                <Button>Keep route</Button>
              </>}>
        You closed the planner with 3 stops not yet saved.
      </Dialog>
    </>
  );
}
