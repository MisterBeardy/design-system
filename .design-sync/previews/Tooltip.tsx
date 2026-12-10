import { useEffect, useRef } from 'react';
import { Tooltip, Button, Icon } from '@misterbeardy/design-system';

// A tooltip has no prop to hold it open: it shows on hover and on keyboard
// focus. Each story focuses its control once, so the words are visible in a
// still picture. Room above for the tooltip.
const Shown = ({ children }: { children: any }) => {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('button, a, input')?.focus();
  }, []);
  return (
    <div ref={box} style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', width: 320, paddingTop: 56, paddingBottom: 12 }}>
      {children}
    </div>
  );
};

export function IconButton() {
  return (
    <Shown>
      <Tooltip content="Add a stop">
        <Button variant="ghost" size="sm" aria-label="Add a stop"><Icon name="plus" /></Button>
      </Tooltip>
    </Shown>
  );
}

export function MoreWords() {
  return (
    <Shown>
      <Tooltip content="Syncs every 15 minutes while the app is open">
        <Button variant="secondary" size="sm">Sync now</Button>
      </Tooltip>
    </Shown>
  );
}

export function Below() {
  return (
    <Shown>
      <Tooltip content="Nearest charger" placement="bottom">
        <Button variant="ghost" size="sm" aria-label="Nearest charger"><Icon name="bolt" /></Button>
      </Tooltip>
    </Shown>
  );
}
