export default function SourceFilter({ sources, value, onChange }) {
  return (
    <select className="source-select" value={value} onChange={(event) => onChange(event.target.value)} aria-label="Filter by source">
      <option value="">All Sources</option>
      {sources.map((source) => <option key={source} value={source}>{source}</option>)}
    </select>
  );
}
