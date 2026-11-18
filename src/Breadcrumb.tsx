import {
  Children,
  Fragment,
  isValidElement,
  type ElementType,
  type ReactNode,
} from 'react';
import classNames from 'classnames';
import BreadcrumbDivider from './BreadcrumbDivider';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface BreadcrumbOwnProps {
  /** Aria label */
  'aria-label'?: string;
  children?: ReactNode;
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  /**
   * Content of the `.breadcrumb-divider` inserted between items. Leave unset for the default CSS
   * chevron; `null` disables automatic dividers (place `BreadcrumbDivider`s yourself).
   */
  divider?: ReactNode | null;
  /** Add custom class to list tag */
  listClassName?: string;
  /** Set a custom element for list tag */
  listTag?: ElementType;
}

export type BreadcrumbProps<T extends ElementType = 'nav'> =
  BreadcrumbOwnProps & PolymorphicExtras<BreadcrumbOwnProps, T>;

function Breadcrumb<T extends ElementType = 'nav'>({
  className,
  listClassName,
  cssModule,
  children,
  divider,
  tag,
  listTag: ListTag = 'ol',
  'aria-label': label = 'breadcrumb',
  ...attributes
}: BreadcrumbProps<T>) {
  const Tag: ElementType = tag ?? 'nav';
  const classes = mapToCssModules(classNames(className), cssModule);
  const listClasses = mapToCssModules(
    classNames('breadcrumb', listClassName),
    cssModule,
  );

  let content: ReactNode = children;
  if (divider !== null) {
    const items = Children.toArray(children).filter(isValidElement);
    if (items.length > 1) {
      content = items.map((item, i) => (
        <Fragment key={item.key ?? i}>
          {i > 0 && (
            <BreadcrumbDivider cssModule={cssModule}>
              {divider}
            </BreadcrumbDivider>
          )}
          {item}
        </Fragment>
      ));
    }
  }

  return (
    <Tag {...attributes} className={classes} aria-label={label}>
      <ListTag className={listClasses}>{content}</ListTag>
    </Tag>
  );
}

export default Breadcrumb;
