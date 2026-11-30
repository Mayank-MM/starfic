import React from 'react';
import { STYLE_CATEGORIES } from '../data/stylesRegistry';

export function StylesGallery({
  styles,
  selectedStyleId,
  onSelectStyle,
  isDemoMode,
  demoTracks,
  demoIndex,
  onSelectDemoTrack,
}) {
  return (
    <section className="styles-shelf">
      <div className="shelf-header">
        <div className="shelf-title">All styles</div>
        {isDemoMode && demoTracks && (
          <div className="demo-tracks-row">
            <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)', marginRight: 4 }}>
              Demo track:
            </span>
            {demoTracks.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                className={`demo-track-chip ${idx === demoIndex ? 'active' : ''}`}
                onClick={() => onSelectDemoTrack(idx)}
              >
                {t.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="columns-grid">
        {STYLE_CATEGORIES.map((cat) => {
          const catStyles = styles.filter((s) => s.categoryId === cat.id);
          return (
            <div key={cat.id} className="category-column">
              <div className="category-header">
                <div className="category-title-row">
                  <span className="category-title">{cat.title}</span>
                  <span className="category-count">{cat.count}</span>
                  {cat.badge && <span className="category-badge">{cat.badge}</span>}
                </div>
                <div className="category-subtitle">{cat.subtitle}</div>
              </div>

              <div className="category-items">
                {catStyles.map((style) => {
                  const isSelected = style.id === selectedStyleId;
                  const thumbBg = `radial-gradient(circle at 20% 25%, ${style.gradient[0]} 0%, transparent 75%),
                    radial-gradient(circle at 85% 65%, ${style.gradient[2]} 0%, transparent 75%),
                    ${style.gradient[1]}`;

                  return (
                    <button
                      key={style.id}
                      type="button"
                      className={`style-list-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => onSelectStyle(style.id)}
                    >
                      <span className="style-thumb" style={{ background: thumbBg }} />
                      <span className="style-item-text">
                        <span className="style-item-name">{style.name}</span>
                        <span className="style-item-desc">{style.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
