import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button disabled={pagination.page <= 1} onClick={() => onChange(pagination.page - 1)}>
        <ChevronLeft size={16} /> Previous
      </button>
      <span>Page {pagination.page} of {pagination.totalPages}</span>
      <button disabled={pagination.page >= pagination.totalPages} onClick={() => onChange(pagination.page + 1)}>
        Next <ChevronRight size={16} />
      </button>
    </nav>
  );
}
