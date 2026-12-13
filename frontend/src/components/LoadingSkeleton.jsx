export default function LoadingSkeleton() {
  return (
    <section className="news-grid" aria-label="Loading news">
      {[1, 2, 3, 4].map((item) => (
        <article className="skeleton-card" key={item}>
          <span /><strong /><p /><div />
        </article>
      ))}
    </section>
  );
}
