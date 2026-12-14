import { Card, Table } from "@/components/ui/core";
import { SearchInput } from "@/components/ui/forms";
type Header = {
  title: string;
  description?: string;
  children?: React.ReactNode;
};
export function PageHeader({ title, description, children }: Header) {
  return (
    <div className="row justify-between">
      <div>
        <h1 className="page-title">{title}</h1>
        <p className="secondary mt-2">{description}</p>
      </div>
      {children}
    </div>
  );
}
export function SectionHeader({ title, children }: Header) {
  return (
    <div className="row justify-between">
      <h2 className="section-title">{title}</h2>
      {children}
    </div>
  );
}
export function MetricCard({ title, children, description }: Header) {
  return (
    <Card>
      <p className="secondary">{title}</p>
      <div className="my-2 text-2xl tabular-nums">{children}</div>
      <p className="caption">{description}</p>
    </Card>
  );
}
export function FilterToolbar({ children }: { children: React.ReactNode }) {
  return (
    <div role="group" aria-label="Filters" className="row">
      {children}
    </div>
  );
}
export function SearchFilters({
  label,
  onSearch,
  children,
}: {
  label: string;
  onSearch: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <FilterToolbar>
      <SearchInput
        aria-label={label}
        placeholder={label}
        onChange={(e) => onSearch(e.target.value)}
      />
      {children}
    </FilterToolbar>
  );
}
export function DataTable<T>({
  rows,
  columns,
  caption,
  rowKey,
}: {
  rows: T[];
  columns: Record<string, (row: T) => React.ReactNode>;
  caption: string;
  rowKey: (row: T) => string;
}) {
  return (
    <Table columns={Object.keys(columns)} caption={caption}>
      {rows.map((r) => (
        <tr key={rowKey(r)}>
          {Object.entries(columns).map(([name, cell]) => (
            <td key={name}>{cell(r)}</td>
          ))}
        </tr>
      ))}
    </Table>
  );
}
