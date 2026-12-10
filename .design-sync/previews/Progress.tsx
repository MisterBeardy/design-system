import { Progress } from '@misterbeardy/design-system';

const Frame = ({ children }: { children: any }) => (
  <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 18 }}>{children}</div>
);

export function Upload() {
  const uploaded = 9;
  return (
    <Frame>
      <Progress label="Uploading 14 photos" value={uploaded} max={14} valueText={`${uploaded} of 14`} />
    </Frame>
  );
}

export function Indeterminate() {
  return (
    <Frame>
      <Progress label="Matching trips to roads" />
      <Progress label="Exporting invoices" valueText="Preparing" />
    </Frame>
  );
}

export function Tones() {
  return (
    <Frame>
      <Progress label="Storage nearly full" value={4.6} max={5} valueText="4.6 GB of 5 GB" tone="warning" />
      <Progress label="Import failed at row 312" value={62} tone="danger" />
      <Progress label="Backup finished" value={100} tone="success" />
    </Frame>
  );
}

export function Small() {
  return (
    <Frame>
      <Progress label="Syncing trips" value={38} size="sm" />
      <Progress label="December mileage" value={812} max={1200} valueText="812 of 1,200 mi" size="sm" />
    </Frame>
  );
}
