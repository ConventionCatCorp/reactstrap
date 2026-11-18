import type { ElementType, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface AccordionBodyOwnProps {
  /** Add custom class */
  className?: string;
  /** Change existing base class name with a new class name */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
}

export type AccordionBodyProps<T extends ElementType = 'div'> =
  AccordionBodyOwnProps & PolymorphicExtras<AccordionBodyOwnProps, T>;

/** Content of an `AccordionItem` (`.accordion-body`); shown/hidden by the native `<details>`. */
function AccordionBody<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  innerRef,
  ref,
  ...attributes
}: AccordionBodyProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const classes = mapToCssModules(
    classNames(className, 'accordion-body'),
    cssModule,
  );

  return <Tag {...attributes} className={classes} ref={innerRef ?? ref} />;
}

export default AccordionBody;
