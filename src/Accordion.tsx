import { useMemo, type ElementType, type Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type CSSModule,
  type PolymorphicExtras,
  type ThemeColor,
} from './utils';
import { AccordionContext } from './AccordionContext';

/** Own props shared by `Accordion` and `UncontrolledAccordion`. */
export interface AccordionBaseOwnProps {
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  /** Render accordions edge-to-edge with their parent container (`.accordion-flush`) */
  flush?: boolean;
  /** Compact padding (`.accordion-sm`) */
  size?: 'sm';
  /** Separate the items with a gap instead of joined borders (`.accordion-gap`) */
  gap?: boolean;
  /** Theme color (`.theme-*`); `null`/unset for the neutral look */
  color?: ThemeColor | null;
  innerRef?: Ref<any>;
}

/** Props shared by `Accordion` and `UncontrolledAccordion`. */
export type AccordionBaseProps<T extends ElementType = 'div'> =
  AccordionBaseOwnProps & PolymorphicExtras<AccordionBaseOwnProps, T>;

export interface AccordionOwnProps extends AccordionBaseOwnProps {
  /** `targetId`(s) of the expanded `AccordionItem`(s) */
  open: string | string[];
  /** Called with an item's `targetId` when its `AccordionHeader` is activated */
  toggle: (targetId: string) => void;
}

export type AccordionProps<T extends ElementType = 'div'> = AccordionOwnProps &
  PolymorphicExtras<AccordionOwnProps, T>;

function Accordion<T extends ElementType = 'div'>({
  flush,
  size,
  gap,
  color,
  open,
  toggle,
  className,
  cssModule,
  tag,
  innerRef,
  ref,
  ...attributes
}: AccordionProps<T>) {
  const Tag: ElementType = tag ?? 'div';
  const classes = mapToCssModules(
    classNames(
      className,
      'accordion',
      flush && 'accordion-flush',
      size && `accordion-${size}`,
      gap && 'accordion-gap',
      themeClass(color),
    ),
    cssModule,
  );

  const accordionContext = useMemo(() => ({ open, toggle }), [open, toggle]);

  return (
    <AccordionContext.Provider value={accordionContext}>
      <Tag {...attributes} className={classes} ref={innerRef ?? ref} />
    </AccordionContext.Provider>
  );
}

export default Accordion;
