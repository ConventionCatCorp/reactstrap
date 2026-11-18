import type { HTMLAttributes, ReactNode, Ref } from 'react';
import classNames from 'classnames';
import { mapToCssModules, type CSSModule, type Tag } from './utils';

export interface CarouselItemProps extends HTMLAttributes<HTMLElement> {
  /** Set a custom element for this component */
  tag?: Tag;
  /** Whether this slide is the active one (`.active`); set by `Carousel` */
  active?: boolean;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  children?: ReactNode;
  /** Add custom class */
  className?: string;
  ref?: Ref<HTMLElement>;
}

/** One slide (`.carousel-item`). Must be a direct child of `Carousel`. */
function CarouselItem({
  active,
  cssModule,
  tag: Tag = 'div',
  className,
  ...attributes
}: CarouselItemProps) {
  const classes = mapToCssModules(
    classNames(className, 'carousel-item', active && 'active'),
    cssModule,
  );

  return <Tag {...attributes} className={classes} />;
}

export default CarouselItem;
