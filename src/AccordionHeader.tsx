import {
  useContext,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import { mapToCssModules, type CSSModule } from './utils';
import { AccordionContext } from './AccordionContext';
import { AccordionItemContext } from './AccordionItemContext';

/** Bootstrap's default accordion chevron. */
const chevron = (
  <svg
    className="accordion-icon"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m2 5 6 6 6-6" />
  </svg>
);

export interface AccordionHeaderProps extends HTMLAttributes<HTMLElement> {
  /** Add custom class */
  className?: string;
  /** Change existing base class name with a new class name */
  cssModule?: CSSModule;
  /**
   * Trailing icon. Defaults to Bootstrap's chevron (`svg.accordion-icon`, rotated when open);
   * `false` renders none. Give custom icons `className="accordion-icon"` for the styling.
   */
  icon?: ReactNode | false;
  innerRef?: Ref<HTMLElement>;
  ref?: Ref<HTMLElement>;
}

/** The item's `<summary class="accordion-header">`; toggles the enclosing `AccordionItem`. */
function AccordionHeader({
  className,
  cssModule,
  icon = chevron,
  innerRef,
  ref,
  children,
  onClick,
  ...attributes
}: AccordionHeaderProps) {
  const { toggle } = useContext(AccordionContext);
  const { targetId } = useContext(AccordionItemContext);

  const classes = mapToCssModules(
    classNames(className, 'accordion-header'),
    cssModule,
  );

  // Enter/Space on a `<summary>` dispatch `click`, so this covers keyboard activation too.
  const handleClick = (e: MouseEvent<HTMLElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    // Keep `<details open>` controlled: cancel the native toggle, let the parent decide.
    e.preventDefault();
    if (targetId !== undefined) toggle?.(targetId);
  };

  return (
    <summary
      {...attributes}
      className={classes}
      onClick={handleClick}
      ref={innerRef ?? ref}
    >
      {children}
      {icon}
    </summary>
  );
}

export default AccordionHeader;
