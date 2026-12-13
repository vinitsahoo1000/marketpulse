const categories = ['All News', 'Markets', 'Business', 'Economy', 'Finance', 'Banking'];

export default function CategoryFilter({ active, onChange }) {
  return (
    <div className="category-scroll" role="group" aria-label="News categories">
      {categories.map((category) => (
        <button
          key={category}
          className={active === category ? 'category-button active' : 'category-button'}
          onClick={() => onChange(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
