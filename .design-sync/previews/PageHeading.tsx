import { PageHeading, Button, Icon } from '@misterbeardy/design-system';

// The top of a desktop page's column: the heading is content, not chrome, so
// it sits on the page's own background with the first block of the page under it.
const Page = ({ children }: { children: any }) => (
  <div style={{ width: 820, padding: 24, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 12,
    display: 'flex', flexDirection: 'column', gap: 20 }}>
    {children}
  </div>
);
const Stand = ({ h = 56 }: { h?: number }) => (
  <div style={{ height: h, borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }} />
);

export function JobsWithActions() {
  return (
    <Page>
      <PageHeading
        title="Jobs"
        sub="12 open, 3 waiting on parts"
        actions={
          <>
            <Button variant="secondary" size="sm">Export</Button>
            <Button size="sm">New job</Button>
          </>
        }
      />
      <Stand />
    </Page>
  );
}

// A detail page: the record's name, its state underneath, and one primary
// action at the corner with a quieter one before it.
export function InvoiceDetail() {
  return (
    <Page>
      <PageHeading
        title="Invoice 1042"
        sub="Harbour Road Bakery · sent Nov 28 · due in 6 days"
        actions={
          <>
            <Button variant="ghost" size="sm" aria-label="More actions"><Icon name="more" /></Button>
            <Button variant="secondary" size="sm">Download PDF</Button>
            <Button size="sm">Mark as paid</Button>
          </>
        }
      />
      <Stand h={72} />
    </Page>
  );
}

// Title only: no sub when there's nothing true to say, no actions when the
// page has none of its own.
export function TitleOnly() {
  return (
    <Page>
      <PageHeading title="Settings" />
      <Stand />
    </Page>
  );
}
