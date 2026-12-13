import { useEffect, useState } from 'react';

// Shows every photo of a listing in full (nothing is cropped), with arrows and thumbnails.
export default function ImageGallery({ images, alt, fallback }) {
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState({});
  const count = images.length;

  useEffect(() => { setIndex(0); }, [images.join('|')]);

  if (count === 0) return <div className="gallery"><div className="gallery-main empty-img"><span>{fallback}</span></div></div>;

  const go = (step) => setIndex((i) => (i + step + count) % count);
  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };
  const current = images[index];

  return (
    <div className="gallery" tabIndex={0} onKeyDown={onKey} aria-label={`${alt} photos`}>
      <div className="gallery-main media" style={{ '--img': `url("${current}")` }}>
        {broken[current]
          ? <span className="muted">Image could not be loaded</span>
          : <img src={current} alt={`${alt} (photo ${index + 1} of ${count})`} onError={() => setBroken({ ...broken, [current]: true })} />}
        {count > 1 && (
          <>
            <button type="button" className="gal-btn prev" onClick={() => go(-1)} aria-label="Previous photo">‹</button>
            <button type="button" className="gal-btn next" onClick={() => go(1)} aria-label="Next photo">›</button>
            <span className="gal-count">{index + 1} / {count}</span>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="gallery-thumbs">
          {images.map((src, i) => (
            <button type="button" key={src} className={'gal-thumb' + (i === index ? ' active' : '')} onClick={() => setIndex(i)} aria-label={`Show photo ${i + 1}`}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
