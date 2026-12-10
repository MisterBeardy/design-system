// One page with every component the package exports, each in a section named
// after it (data-fixture="Button"). The specs in tests/ drive this page.
//
// Adding a component? Add a <Fixture name="…"> for it here. render.spec.mjs
// fails until every export has one.
import { Component, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as DS from "../../components/core/index.js";

const {
  Banner, Button, Card, Checkbox, Chip, EmptyState, ErrorState, Field, GlyphTile, Group, Icon, Input, PageHeader,
  Popover, Row, Segmented, Select, Sheet, SideNav, Skeleton, StatStrip, StatTile, Swatches, Switch, TabBar,
  Textarea, Toast, Toolbar,
  Badge, Dialog, Menu, PageHeading, PageShell, Progress, SearchField, Slider, Table, Tabs, Tooltip,
} = DS;

// What the package exports as components, for the "every export has a
// fixture" test: capitalised functions.
// (Or objects: that is what forwardRef and memo return.)
window.__components = Object.keys(DS).filter((k) => /^[A-Z][a-z]/.test(k) && (typeof DS[k] === "function" || (DS[k] && typeof DS[k] === "object" && "$$typeof" in DS[k])));

const line = { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" };

// One component that throws must not blank the page: then every test fails
// and none of them says which component broke. The boundary keeps the rest
// standing and names the one that fell (render.spec.mjs reads the names).
class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return <p data-fixture-error={this.props.name}>{this.props.name} threw: {String(this.state.error.message)}</p>;
  }
}

function Fixture({ name, children, style }) {
  return (
    <section data-fixture={name} style={{ display: "grid", gap: 8, ...style }}>
      <h2 style={{ font: "var(--type-label)", color: "var(--text-muted)", margin: 0 }}>{name}</h2>
      <Boundary name={name}>{children}</Boundary>
    </section>
  );
}

// A counter the specs read, so "the handler ran" is visible in the page.
function useCount() {
  const [n, setN] = useState(0);
  return [n, () => setN((x) => x + 1)];
}

function Buttons() {
  const [n, bump] = useCount();
  return (
    <Fixture name="Button">
      <div style={line}>
        <Button id="btn" onClick={bump}>Save</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="soft">Share</Button>
        <Button variant="ghost">Skip</Button>
        <Button size="sm">Small</Button>
        <Button id="btn-off" disabled onClick={bump}>Off</Button>
        <output id="btn-count">{n}</output>
      </div>
      {/* Not a flex row: controls side by side in a line of text, where each
          lines up with its neighbours by its own baseline. */}
      <p id="btn-flow" style={{ margin: "10px 0 0" }}>
        <Button id="btn-icon"><Icon name="plus" /> Add trip</Button>{" "}
        <Button id="btn-plain">Save trip</Button>{" "}
        <Button id="btn-icon-sm" size="sm" variant="secondary">Next <Icon name="chevron-right" /></Button>{" "}
        <Button id="btn-plain-sm" size="sm" variant="secondary">Back</Button>{" "}
        <Button id="btn-icon-only" variant="ghost" aria-label="Add"><Icon name="plus" size={20} /></Button>{" "}
        <Button id="btn-icon-marked" variant="ghost" aria-label="Add" data-icon-only=""><><Icon name="plus" size={20} /></></Button>{" "}
        <Chip id="chip-icon" tone="success"><Icon name="check" size={12} /> Paid</Chip>{" "}
        <Chip id="chip-plain" tone="success">Paid</Chip>
      </p>
    </Fixture>
  );
}

function Forms() {
  const [name, setName] = useState("Glasgow to Skye");
  const [unit, setUnit] = useState("mi");
  const [notes, setNotes] = useState("");
  const [agree, setAgree] = useState(false);
  const [rowAgree, setRowAgree] = useState(true);
  const [on, setOn] = useState(false);
  const units = [{ value: "mi", label: "Miles" }, { value: "km", label: "Kilometres" }];
  return (
    <>
      <Fixture name="Input">
        <Input id="input" placeholder="Trip name" aria-label="Trip name" />
        <Input id="input-invalid" defaultValue="Twelve" aria-invalid="true" aria-label="Odometer" />
      </Fixture>
      <Fixture name="Select">
        <Select id="select" options={units} value={unit} onChange={setUnit} aria-label="Unit" />
        <output id="select-value">{unit}</output>
      </Fixture>
      <Fixture name="Textarea">
        <Textarea id="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} aria-label="Notes" />
      </Fixture>
      <Fixture name="Field">
        <Group header="Trip">
          <Field label="Trip name"><Input id="field-input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Odometer" error="Numbers only: take out the km."><Input id="field-error" defaultValue="12km" /></Field>
          <Field label="Distance unit" help="Used on every trip."><Select id="field-select" options={units} value={unit} onChange={setUnit} /></Field>
        </Group>
      </Fixture>
      <Fixture name="Checkbox">
        <Checkbox id="checkbox" checked={agree} onChange={setAgree} label="Send me the monthly summary" />
        <Group><Checkbox id="checkbox-row" row checked={rowAgree} onChange={setRowAgree} label="Include tolls" sub="Adds them to the trip cost" /></Group>
      </Fixture>
      <Fixture name="Switch">
        <div style={line}>
          <Switch id="switch" checked={on} onChange={setOn} label="Charging" />
          <Switch id="switch-off" checked={false} onChange={() => {}} label="Locked" disabled />
        </div>
      </Fixture>
    </>
  );
}

function Lists() {
  const [n, bump] = useCount();
  return (
    <>
      <Fixture name="Group">
        <Group header="Vehicle" footer="Applies to new trips.">
          <Row label="Name" value="Model 3" />
          <Row label="Plate" value="SK21 ABC" />
        </Group>
      </Fixture>
      <Fixture name="Row">
        <Group>
          <Row id="row-click" glyph={<GlyphTile tone="accent"><Icon name="map" size={13} /></GlyphTile>} label="Trips" sub="48 this year" chevron onClick={bump} />
          <Row id="row-off" label="Archived trips" chevron onClick={bump} disabled />
          <Row id="row-help" label="Round distances" sub="To the nearest mile" help="Distances are rounded when shown, never when stored." trailing={<Switch checked onChange={() => {}} label="Round distances" />} />
        </Group>
        <output id="row-count">{n}</output>
      </Fixture>
      <Fixture name="GlyphTile">
        <div style={line}>
          <GlyphTile tone="accent"><Icon name="bolt" size={13} /></GlyphTile>
          <GlyphTile tone="success"><Icon name="check" size={13} /></GlyphTile>
          <GlyphTile data={3}><Icon name="pin" size={13} /></GlyphTile>
        </div>
      </Fixture>
    </>
  );
}

function Choices() {
  const [range, setRange] = useState("month");
  const [colour, setColour] = useState("blue");
  return (
    <>
      <Fixture name="Segmented">
        <Segmented
          label="Range"
          value={range}
          onChange={setRange}
          options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]}
        />
        <output id="segmented-value">{range}</output>
      </Fixture>
      <Fixture name="Swatches">
        <Swatches
          label="Theme"
          value={colour}
          onChange={setColour}
          options={[
            { value: "blue", label: "Blue", color: "oklch(0.54 0.15 256)" },
            { value: "green", label: "Green", color: "oklch(0.54 0.15 150)" },
            { value: "red", label: "Red", color: "oklch(0.54 0.15 25)" },
          ]}
        />
        <output id="swatches-value">{colour}</output>
      </Fixture>
    </>
  );
}

function Display() {
  return (
    <>
      <Fixture name="Card"><Card>A card holds one thing.</Card></Fixture>
      <Fixture name="Chip">
        <div style={line}>{["neutral", "accent", "ink", "success", "warning", "danger", "info"].map((t) => <Chip key={t} tone={t}>{t}</Chip>)}</div>
      </Fixture>
      <Fixture name="Icon">
        <div style={line}>{DS.ICON_NAMES.map((n) => <Icon key={n} name={n} size={20} />)}<Icon name="alert" label="Sync failed" /></div>
        {/* In a plain block parent, where nothing but its own rule makes it a block. */}
        <div id="icon-alone"><Icon name="pin" /></div>
      </Fixture>
      <Fixture name="StatTile"><div style={line}><StatTile label="Miles" value="12,480" sub="this year" /><StatTile label="Trips" value="48" accent /></div></Fixture>
      <Fixture name="StatStrip">
        <StatStrip stats={[{ label: "Miles", value: "12,480", accent: true }, { label: "Trips", value: "48" }, { label: "Cost", value: "$612", sub: "+4%", subTone: "warning" }]} />
      </Fixture>
      <Fixture name="Skeleton"><Skeleton variant="rows" count={3} label="Loading trips" /></Fixture>
      <Fixture name="EmptyState"><EmptyState title="No trips yet" action={<Button size="sm">Add a trip</Button>}>Trips you log show up here.</EmptyState></Fixture>
    </>
  );
}

function Feedback() {
  const [shown, setShown] = useState(true);
  const [n, bump] = useCount();
  const [toast, setToast] = useState(false);
  const [undone, undo] = useCount();
  return (
    <>
      <Fixture name="Banner">
        {shown && <Banner id="banner" tone="warning" title="Sync is paused" onClose={() => setShown(false)}>Reconnect to carry on.</Banner>}
        <Banner tone="info">A note that stays.</Banner>
        <Banner id="banner-danger" tone="danger">The last sync failed.</Banner>
      </Fixture>
      <Fixture name="ErrorState">
        <ErrorState title="Couldn't load trips" onRetry={bump}>Check the connection and try again.</ErrorState>
        <output id="retry-count">{n}</output>
      </Fixture>
      <Fixture name="Toast">
        <div style={line}>
          <Button id="toast-open" size="sm" variant="secondary" onClick={() => setToast(true)}>Show toast</Button>
          <output id="toast-undone">{undone}</output>
        </div>
        <Toast open={toast} message="Trip deleted" action={{ label: "Undo", onClick: undo }} onClose={() => setToast(false)} duration={3000} />
      </Fixture>
    </>
  );
}

function Chrome() {
  const [tab, setTab] = useState("trips");
  const [page, setPage] = useState("general");
  return (
    <>
      <Fixture name="PageHeader">
        <PageHeader title="Trips" sub="48 this year" sticky={false} trailing={<Button size="sm" variant="ghost" aria-label="Add"><Icon name="plus" /></Button>} />
      </Fixture>
      <Fixture name="Toolbar">
        <Toolbar label="Trip actions"><Button size="sm" variant="secondary">Export</Button><Button size="sm" variant="secondary">Print</Button></Toolbar>
      </Fixture>
      <Fixture name="TabBar">
        <TabBar
          label="Sections"
          fixed={false}
          value={tab}
          onChange={setTab}
          items={[{ value: "trips", label: "Trips", icon: "map" }, { value: "stats", label: "Stats", icon: "ruler" }, { value: "inbox", label: "Inbox", icon: "inbox" }]}
        />
        <output id="tabbar-value">{tab}</output>
      </Fixture>
      <Fixture name="SideNav">
        <div style={{ width: 240 }}>
          <SideNav
            label="Settings"
            layout="rail"
            value={page}
            onChange={setPage}
            items={[{ value: "general", label: "General", icon: "info" }, { value: "vehicle", label: "Vehicle", icon: "bolt" }, { value: "data", label: "Data", icon: "ruler" }]}
          />
        </div>
        <output id="sidenav-value">{String(page)}</output>
      </Fixture>
    </>
  );
}

function Overlays() {
  const [pop, setPop] = useState(false);
  const [low, setLow] = useState(false);
  const [beside, setBeside] = useState(false);
  const [sheet, setSheet] = useState(false);
  const target = useRef(null);
  return (
    <>
      <Fixture name="Popover">
        <div style={line}>
          <Popover open={pop} onClose={() => setPop(false)} title="Filter" trigger={<Button id="pop-open" size="sm" variant="secondary" onClick={() => setPop((v) => !v)}>Filter</Button>}>
            <div style={{ padding: 12, display: "grid", gap: 8 }}>
              <Input id="pop-first" aria-label="Search trips" placeholder="Search" />
              <Button id="pop-last" size="sm">Apply</Button>
            </div>
          </Popover>
          <Popover
            open={beside}
            onClose={() => setBeside(false)}
            label="Edit the amount"
            anchor={target}
            pointer
            trigger={<Button id="beside-open" size="sm" variant="secondary" onClick={() => setBeside((v) => !v)}>Edit beside the box</Button>}
          >
            <div style={{ padding: 12 }}><Input id="beside-first" aria-label="Amount" defaultValue="1,200" /></div>
          </Popover>
          <div id="beside-target" ref={target} style={{ width: 120, padding: 10, border: "1px dashed var(--border)", font: "var(--type-row-value)" }}>$1,200.00</div>
        </div>
      </Fixture>
      <Fixture name="Sheet">
        <div style={line}><Button id="sheet-open" size="sm" variant="secondary" onClick={() => setSheet(true)}>Open sheet</Button></div>
        <Sheet open={sheet} onClose={() => setSheet(false)} title="Trip details">
          <div style={{ padding: 16 }}><Button id="sheet-first" size="sm">Done</Button></div>
        </Sheet>
      </Fixture>
      {/* At the very bottom of the page, so its popover has no room below. */}
      <section data-fixture-extra="Popover at the bottom" style={{ display: "flex", justifyContent: "flex-end", paddingTop: 40 }}>
        <Popover open={low} onClose={() => setLow(false)} title="Up here" trigger={<Button id="low-open" size="sm" variant="secondary" onClick={() => setLow((v) => !v)}>Open upward</Button>}>
          <div style={{ padding: 12 }}><Button id="low-first" size="sm">Fine</Button></div>
        </Popover>
      </section>
    </>
  );
}

function Added() {
  const [dialog, setDialog] = useState(false);
  const [picked, setPicked] = useState("none");
  const [tab, setTab] = useState("open");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState(40);
  const trips = [
    { id: 1, name: "Glasgow to Skye", miles: 216 },
    { id: 2, name: "Skye to Inverness", miles: 112 },
  ];
  return (
    <>
      <Fixture name="Badge">
        <div style={line}>
          <Badge id="badge-over" count={12} max={9} label="12 unread" />
          <Badge count={3} tone="danger" />
          <Badge dot label="New" />
          <Badge id="badge-zero" count={0} />
          <Badge count={4}><Button size="sm" variant="secondary" aria-label="Inbox, 4 unread"><Icon name="inbox" /></Button></Badge>
        </div>
      </Fixture>
      <Fixture name="Dialog">
        <div style={line}><Button id="dialog-open" size="sm" variant="secondary" onClick={() => setDialog(true)}>Delete trip</Button></div>
        <Dialog
          open={dialog}
          onClose={() => setDialog(false)}
          title="Delete this trip?"
          actions={<><Button id="dialog-cancel" variant="secondary" onClick={() => setDialog(false)}>Cancel</Button><Button id="dialog-confirm" variant="danger" onClick={() => setDialog(false)}>Delete</Button></>}
        >
          It can't be brought back.
        </Dialog>
      </Fixture>
      <Fixture name="Menu">
        <div style={line}>
          <Menu
            label="Trip actions"
            trigger={<Button id="menu-open" size="sm" variant="secondary">Actions</Button>}
            onSelect={setPicked}
            items={[
              { id: "rename", label: "Rename", icon: "info" },
              { id: "archive", label: "Archive", disabled: true },
              { id: "export", label: "Export" },
              { separator: true },
              { id: "delete", label: "Delete", danger: true },
            ]}
          />
          <output id="menu-picked">{picked}</output>
        </div>
      </Fixture>
      <Fixture name="Tooltip">
        <div style={line}>
          <Tooltip content="Add a trip" delay={100}><Button id="tip-target" size="sm" variant="ghost" aria-label="Add"><Icon name="plus" /></Button></Tooltip>
        </div>
      </Fixture>
      <Fixture name="Tabs">
        <Tabs
          label="Trips"
          value={tab}
          onChange={setTab}
          items={[{ value: "open", label: "Open", count: 3 }, { value: "done", label: "Done" }, { value: "locked", label: "Locked", disabled: true }, { value: "all", label: "All" }]}
        >
          <p id="tabs-panel" style={{ margin: 0 }}>Showing: {tab}</p>
        </Tabs>
      </Fixture>
      <Fixture name="SearchField">
        <SearchField id="search" label="Search trips" value={query} onChange={setQuery} count={query ? "2 of 48" : undefined} placeholder="Search" />
        <SearchField id="search-sm" size="sm" label="Filter invoices" />
        <output id="search-value">{query}</output>
      </Fixture>
      <Fixture name="Slider">
        <Slider id="slider" label="Charge limit" value={level} onChange={setLevel} min={0} max={100} step={10} showValue format={(v) => `${v}%`} />
        <output id="slider-value">{level}</output>
        <Slider label="Locked" defaultValue={20} disabled />
      </Fixture>
      <Fixture name="Progress">
        <Progress id="progress" label="Importing trips" value={30} max={120} showValue />
        <Progress id="progress-unknown" label="Syncing" />
      </Fixture>
      <Fixture name="Table">
        <Table
          label="Trips"
          rowKey="id"
          columns={[{ key: "name", label: "Trip", rowHeader: true }, { key: "miles", label: "Miles", numeric: true }]}
          rows={trips}
        />
        <Table label="Archived trips" columns={[{ key: "name", label: "Trip" }]} rows={[]} empty="Nothing archived." />
      </Fixture>
      <Fixture name="PageShell">
        <PageShell id="shell" width="narrow" style={{ border: "1px dashed var(--border)" }}><p style={{ margin: 0 }}>A page's column.</p></PageShell>
      </Fixture>
      <Fixture name="PageHeading">
        <PageHeading title="Trips" sub="48 this year" headingLevel={3} actions={<Button size="sm">Add a trip</Button>} />
      </Fixture>
    </>
  );
}

function App() {
  return (
    <main style={{ padding: 20, display: "grid", gap: 28, maxWidth: 720, margin: "0 auto" }}>
      <Buttons />
      <Forms />
      <Lists />
      <Choices />
      <Display />
      <Feedback />
      <Chrome />
      <Added />
      <Overlays />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
