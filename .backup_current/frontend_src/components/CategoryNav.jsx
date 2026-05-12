import { Link } from 'react-router-dom';

const FIXED_CATEGORIES = [
  { id: 0, name: '全部商品', slug: 'all' },
  { id: 1, name: '衣服', slug: 'clothes' },
  { id: 2, name: '鞋子', slug: 'shoes' },
  { id: 3, name: '包包', slug: 'bags' },
  { id: 4, name: '戶外用品', slug: 'outdoor' },
  { id: 5, name: '健康生活', slug: 'health' },
  { id: 6, name: '3C數碼', slug: '3c' },
  { id: 7, name: '家用電器', slug: 'appliances' },
];

export default function CategoryNav() {
  return (
    <div className="category-nav">
      <div className="category-nav-inner">
        {FIXED_CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            to={`/goods?category=${cat.slug}`}
            className="cat-nav-item"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <style>{`
        .category-nav {
          background: var(--surface);
          border-bottom: 1px solid var(--border);
          padding: 0;
          width: 100%;
        }
        .category-nav-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          align-items: center;
          height: 52px;
          gap: 0;
          overflow-x: auto;
        }
        .cat-nav-item {
          display: flex;
          align-items: center;
          padding: 0 20px;
          height: 100%;
          font-size: 16px;
          font-weight: 700;
          color: var(--text);
          text-decoration: none;
          white-space: nowrap;
          border-bottom: 2px solid transparent;
          transition: color 0.2s, border-color 0.2s;
        }
        .cat-nav-item:hover {
          color: #ff6b6b;
          border-bottom-color: #ff6b6b;
        }
      `}</style>
    </div>
  );
}
