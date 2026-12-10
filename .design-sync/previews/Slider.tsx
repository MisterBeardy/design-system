import { useState } from 'react';
import { Slider, Field, Group } from '@misterbeardy/design-system';

const Frame = ({ children }: { children: any }) => (
  <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 18 }}>{children}</div>
);

export function Opacity() {
  const [opacity, setOpacity] = useState(40);
  return (
    <Frame>
      <Slider label="Route opacity" value={opacity} onChange={setOpacity} format={(n) => `${n}%`} />
    </Frame>
  );
}

export function Zoom() {
  const [zoom, setZoom] = useState(1.5);
  return (
    <Frame>
      <Slider label="Map zoom" min={0.5} max={4} step={0.1} value={zoom} onChange={setZoom}
              onChangeEnd={() => {}} format={(n) => `${n.toFixed(1)}×`} />
    </Frame>
  );
}

export function InAField() {
  const [volume, setVolume] = useState(70);
  return (
    <div style={{ width: 340, background: 'var(--bg)', padding: 12, borderRadius: 16 }}>
      <Group header="Navigation">
        <Field label="Voice volume"><Slider value={volume} onChange={setVolume} format={(n) => `${n}%`} /></Field>
      </Group>
    </div>
  );
}

export function Disabled() {
  return (
    <Frame>
      <Slider label="Charge limit" value={80} min={50} max={100} step={5} disabled format={(n) => `${n}%`} />
    </Frame>
  );
}
