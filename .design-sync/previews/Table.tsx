import { Table, Chip } from '@misterbeardy/design-system';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const invoices = [
  { id: 'INV-1042', customer: 'Harbour Road Bakery', sent: 'Nov 28', paid: true, total: 1240 },
  { id: 'INV-1043', customer: 'Meridian Garage', sent: 'Dec 2', paid: false, total: 386.5 },
  { id: 'INV-1044', customer: 'Station Street Florists and Plant Supply', sent: 'Dec 4', paid: false, total: 2091.5 },
  { id: 'INV-1045', customer: 'Coastline Cycles', sent: 'Dec 6', paid: true, total: 600 },
];

export function Invoices() {
  return (
    <div style={{ width: 620 }}>
      <Table
        header="Invoices"
        rowKey="id"
        columns={[
          { key: 'customer', label: 'Customer' },
          { key: 'sent', label: 'Sent', numeric: true },
          { key: 'status', label: 'Status', nowrap: true, render: (r: any) => <Chip tone={r.paid ? 'success' : 'neutral'}>{r.paid ? 'PAID' : 'SENT'}</Chip> },
          { key: 'total', label: 'Total', numeric: true, render: (r: any) => money(r.total) },
        ]}
        rows={invoices}
        footer="4 invoices, $4,318.00"
      />
    </div>
  );
}

export function DenseNumbers() {
  return (
    <div style={{ width: 620 }}>
      <Table
        header="Trips this week"
        dense
        rowKey="day"
        columns={[
          { key: 'day', label: 'Day' },
          { key: 'trips', label: 'Trips', numeric: true },
          { key: 'miles', label: 'Distance, mi', numeric: true },
          { key: 'time', label: 'Time driving', numeric: true },
        ]}
        rows={[
          { day: 'Monday', trips: 3, miles: '42.8', time: '1:12' },
          { day: 'Tuesday', trips: 2, miles: '18.1', time: '0:37' },
          { day: 'Wednesday', trips: 5, miles: '96.4', time: '2:05' },
          { day: 'Thursday', trips: 1, miles: '7.3', time: '0:14' },
        ]}
        footer="Dec 1 – Dec 4"
      />
    </div>
  );
}

export function Empty() {
  return (
    <div style={{ width: 620 }}>
      <Table
        header="Failed payments"
        columns={[
          { key: 'customer', label: 'Customer' },
          { key: 'date', label: 'Date', numeric: true },
          { key: 'amount', label: 'Amount', numeric: true },
        ]}
        rows={[]}
        empty="No failed payments in the last 30 days."
      />
    </div>
  );
}
