import type { ElementType, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface BreadcrumbLinkOwnProps {
  /** Current page (`.active`); set `active` on the `BreadcrumbItem` too for `aria-current` */
  active?: boolean;
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
}

export type BreadcrumbLinkProps<T extends ElementType = 'a'> =
  BreadcrumbLinkOwnProps & PolymorphicExtras<BreadcrumbLinkOwnProps, T>;

/** Interactive breadcrumb element (`.breadcrumb-link`), rendered inside a `BreadcrumbItem`. */
function BreadcrumbLink<T extends ElementType = 'a'>({
  className,
  cssModule,
  active,
  tag,
  innerRef,
  ref,
  ...attributes
}: BreadcrumbLinkProps<T>) {
  const Tag: ElementType = tag ?? 'a';
  const classes = mapToCssModules(
    classNames(className, 'breadcrumb-link', active && 'active'),
    cssModule,
  );

  return <Tag {...attributes} ref={innerRef ?? ref} className={classes} />;
}

export default BreadcrumbLink;
