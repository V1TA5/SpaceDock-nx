
import * as React from 'react';
import * as stylex from '@stylexjs/stylex';
import { styles } from '../styles/FeaturedSlideshow.styles';

interface SlideshowItem {
  id: string;
  name: string;
  modifier: string;
  image: string;
  href: string;
  description?: string;
}

interface FeaturedSlideshowProps {
  items: SlideshowItem[];
}

export function FeaturedSlideshow({
  items,
}: FeaturedSlideshowProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);

  if (!items.length) return null;

  const activeItem = items[activeIndex];

  return (
    <section
      {...stylex.props(styles.root)}
      aria-label="Featured content"
    >
      {/* Image container */}
      <div {...stylex.props(styles.imageContainer)}>
        {items.map((item, index) => (
          <img
            key={item.id}
            src={item.image}
            alt=""
            {...stylex.props(
              styles.slideImage,
              index === activeIndex && styles.slideImageActive,
            )}
            aria-hidden="true"
          />
        ))}

        {/* Fade overlays exactly 10% of image width */}
        <div {...stylex.props(styles.imageFade)} />
      </div>

      {/* Clickable area for active slide */}
      <a
        href={activeItem.href}
        {...stylex.props(styles.slideLink)}
        aria-label={`Open ${activeItem.name}`}
      />

      {/* Content */}
      <div {...stylex.props(styles.content)}>
        <span {...stylex.props(styles.eyebrow)}>
          Mod by {activeItem.modifier}
        </span>

        <h2 {...stylex.props(styles.title)}>
          {activeItem.name}
        </h2>

        {activeItem.description && (
          <p {...stylex.props(styles.description)}>
            {activeItem.description}
          </p>
        )}

        {/* Thumbnail navigation */}
        <div
          {...stylex.props(styles.previews)}
          role="group"
          aria-label="Choose featured item"
        >
          {items.map((item, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={item.id}
                type="button"
                {...stylex.props(styles.previewButton)}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show ${item.name}`}
                aria-pressed={isActive}
              >
                <img
                  src={item.image}
                  alt=""
                  {...stylex.props(
                    styles.previewImage,
                    isActive && styles.previewImageActive,
                  )}
                />

                <span
                  {...stylex.props(
                    styles.previewIndicator,
                    isActive && styles.previewIndicatorActive,
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
