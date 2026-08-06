// src/pages/ProductsPage.js
import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productApi } from '../services/api';
import ProductCard from '../components/common/ProductCard';
import styles from './ProductsPage.module.css';

const CATEGORIES = [
  { label: 'All Pickles', value: '' },
  { label: '🥭 Veg Pickles',   value: 'VEG' },
  { label: '🐟 Non-Veg',       value: 'NON_VEG' },
  { label: '🌶️ Spicy',        value: 'SPICY' },
  { label: '🎁 Gift Packs',    value: 'GIFT_PACK' },
  { label: '🌿 Organic',       value: 'ORGANIC' },
  { label: '🍋 Citrus',        value: 'CITRUS' },
];

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage]             = useState(0);
  const cat     = params.get('category') || '';
  const search  = params.get('search')   || '';
  const [sort, setSort] = useState('popular');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (search) {
        res = await productApi.search(search, page);
      } else if (cat) {
        res = await productApi.byCategory(cat, page);
      } else {
        res = await productApi.getAll({ page, size: 12, sortBy: sort });
      }
      const data = res.data;
      setProducts(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  }, [cat, search, sort, page]);

  useEffect(() => { setPage(0); }, [cat, search, sort]);
  useEffect(() => { load(); }, [load]);

  return (
    <div className={styles.page}>
      <div className={styles.breadcrumb}>
        <div className="container">
          <span>Home</span> › <span>Products</span>
          {cat && <><span> › </span><span>{cat}</span></>}
        </div>
      </div>

      <div className="container">
        <div className={styles.layout}>
          {/* SIDEBAR */}
          <aside className={styles.sidebar}>
            <div className={styles.sbTitle}>🔍 Filters</div>

            <div className={styles.filterGroup}>
              <div className={styles.filterLabel}>Category</div>
              {CATEGORIES.map(c => (
                <div
                  key={c.value}
                  className={`${styles.catItem} ${cat === c.value ? styles.catActive : ''}`}
                  onClick={() => setParams(c.value ? { category: c.value } : {})}
                >
                  {c.label}
                </div>
              ))}
            </div>

            <div className={styles.filterGroup}>
              <div className={styles.filterLabel}>Sort By</div>
              <select className={styles.sortSelect} value={sort} onChange={e => setSort(e.target.value)}>
                <option value="popular">Most Popular</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </aside>

          {/* MAIN */}
          <div className={styles.main}>
            <div className={styles.topBar}>
              <div className={styles.resultCount}>
                {loading ? 'Loading...' : `${products.length} products`}
                {search && ` for "${search}"`}
              </div>
            </div>

            {loading ? (
              <div className={styles.grid}>
                {[...Array(8)].map((_, i) => (
                  <div key={i} className={`skeleton ${styles.skCard}`} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className={styles.empty}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🏺</div>
                <h3>No products found</h3>
                <p>Try a different category or search term</p>
              </div>
            ) : (
              <div className={styles.grid}>
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className={styles.pagination}>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    className={`${styles.pageBtn} ${page === i ? styles.pageBtnActive : ''}`}
                    onClick={() => setPage(i)}
                  >{i + 1}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
