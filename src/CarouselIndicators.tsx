import { useContext, type HTMLAttributes, type Key, type Ref } from 'react';
import classNames from 'classnames';
import { mapToCssModules, type CSSModule } from './utils';
import { CarouselContext } from './CarouselContext';

/** Indicator data; extra fields are allowed. */
export interface CarouselIndicatorItem extends Record<string, unknown> {
  /** Used as the indicator's `aria-label` (default `Slide n`) */
  caption?: string;
  /** React key; falls back to the item's position */
  key?: Key;
}

export interface CarouselIndicatorsProps extends HTMLAttributes<HTMLDivElement> {
  /** Array of items to show */
  items: CarouselIndicatorItem[];
  /** The current active index; defaults to the enclosing `Carousel`'s `activeIndex` */
  activeIndex?: number;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /** Function to be triggered on click */
  onClickHandler: (idx: number) => void;
  /** Add custom class */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/** `.carousel-indicators` buttons. Clicking one stops the carousel's autoplay. */
function CarouselIndicators({
  items,
  activeIndex,
  cssModule,
  onClickHandler,
  className,
  ...attributes
}: CarouselIndicatorsProps) {
  const context = useContext(CarouselContext);
  const current = activeIndex ?? context.activeIndex;
  const listClasses = mapToCssModules(
    classNames(className, 'carousel-indicators'),
    cssModule,
  );

  return (
    <div className={listClasses} {...attributes}>
      {items.map((item, idx) => {
        const active = current === idx;
        return (
          <button
            type="button"
            data-bs-target=""
            data-bs-slide-to={idx}
            aria-label={item.caption || `Slide ${idx + 1}`}
            aria-current={active ? 'true' : undefined}
            // Indicators are positional (`data-bs-slide-to`); joined values collide for `{}` items
            key={item.key ?? `indicator-${idx}`}
            onClick={() => onClickHandler(idx)}
            className={mapToCssModules(classNames({ active }), cssModule)}
          />
        );
      })}
    </div>
  );
}

export default CarouselIndicators;
