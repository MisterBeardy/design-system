import { useState } from 'react';
import { Swatches, Group, Row } from '@misterbeardy/design-system';

const LIVERIES = [
  { value: 'night', label: 'Tower Night', color: '#0a1c2e' },
  { value: 'sunrise', label: 'Sunrise', color: '#ffd24a' },
  { value: 'twotone', label: 'Two-tone', color: 'linear-gradient(135deg, #0a1c2e 50%, #ffd24a 50%)' },
];

const Col = ({ children }: { children: any }) => <div style={{ width: 340 }}>{children}</div>;

// The prompt's own example: the chosen colour's name in the Row above, the
// chips on their own line under it.
export function Livery() {
  const [livery, setLivery] = useState('sunrise');
  const current = LIVERIES.find((o) => o.value === livery)!;
  return (
    <Col>
      <Group header="Livery">
        <Row label="Fleet colour" sub={current.label} />
        <div style={{ padding: '0 var(--row-pad-x) 12px' }}>
          <Swatches label="Fleet colour" value={livery} onChange={setLivery} options={LIVERIES} />
        </div>
      </Group>
    </Col>
  );
}

const TAGS = [
  { value: 'red', label: 'Red', color: '#d94a3d' },
  { value: 'orange', label: 'Orange', color: '#ef8a2c' },
  { value: 'yellow', label: 'Yellow', color: '#f2c230' },
  { value: 'green', label: 'Green', color: '#3fa35b' },
  { value: 'teal', label: 'Teal', color: '#2a9d9a' },
  { value: 'blue', label: 'Blue', color: '#3a73d1' },
  { value: 'purple', label: 'Purple', color: '#8156c7' },
  { value: 'white', label: 'White', color: '#ffffff' },
  { value: 'graphite', label: 'Graphite', color: '#2b2d31' },
];

// A label colour: more than three, so they wrap on their own line. White
// keeps a faint edge on the white card.
export function CalendarColour() {
  const [tag, setTag] = useState('teal');
  const current = TAGS.find((o) => o.value === tag)!;
  return (
    <Col>
      <Group header="Calendar">
        <Row label="Site visits" sub={current.label} />
        <div style={{ padding: '0 var(--row-pad-x) 12px' }}>
          <Swatches label="Calendar colour" value={tag} onChange={setTag} options={TAGS} />
        </div>
      </Group>
    </Col>
  );
}

// Up to three fit in a Row's trailing, with the name as the Row's value.
// A disabled option is dimmed and skipped by the arrow keys.
export function InRowWithDisabled() {
  const [theme, setTheme] = useState('ink');
  const opts = [
    { value: 'ink', label: 'Ink', color: '#1d2433' },
    { value: 'coast', label: 'Coast', color: '#2a9d9a' },
    { value: 'ember', label: 'Ember (Pro)', color: '#e2603a', disabled: true },
  ];
  return (
    <Col>
      <Group header="Theme" footer="Ember comes with Pro.">
        <Row label="Accent" value={opts.find((o) => o.value === theme)!.label}
             trailing={<Swatches label="Accent colour" value={theme} onChange={setTheme} options={opts} />} />
      </Group>
    </Col>
  );
}
