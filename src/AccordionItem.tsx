import {
  useContext,
  useMemo,
  type DetailsHTMLAttributes,
  type Ref,
  type ToggleEvent,
} from 'react';
import classNames from 'classnames';
import { mapToCssModules, type CSSModule } from './utils';
import { AccordionContext } from './AccordionContext';
import { AccordionItemContext } from './AccordionItemContext';

export interface AccordionItemProps extends Omit<
  DetailsHTMLAttributes<HTMLDetailsElement>,
  'open'
> {
  /** To add custom class */
  className?: string;
  /** Change existing base class name with a new class name */
  cssModule?: CSSModule;
  /** Unique key used to control the item's expand/collapse (matched against `Accordion`'s `open`) */
  targetId: string;
  innerRef?: Ref<HTMLDetailsElement>;
  ref?: Ref<HTMLDetailsElement>;
}

/** One `<details class="accordion-item">`; its `open` state comes from the parent `Accordion`. */
function AccordionItem({
  className,
  cssModule,
  targetId,
  innerRef,
  ref,
  onToggle,
  ...attributes
}: AccordionItemProps) {
  const { open } = useContext(AccordionContext);
  const isOpen = Array.isArray(open)
    ? open.includes(targetId)
    : open === targetId;

  const classes = mapToCssModules(
    classNames(className, 'accordion-item'),
    cssModule,
  );

  const itemContext = useMemo(() => ({ targetId, isOpen }), [targetId, isOpen]);

  // The header cancels the native toggle and asks the parent instead; anything else that flips
  // `open` behind React's back (scripts, devtools) is reverted to the controlled state.
  const handleToggle = (e: ToggleEvent<HTMLDetailsElement>) => {
    const el = e.currentTarget;
    if (el.open !== isOpen) el.open = isOpen;
    onToggle?.(e);
  };

  return (
    <AccordionItemContext.Provider value={itemContext}>
      <details
        {...attributes}
        className={classes}
        open={isOpen}
        onToggle={handleToggle}
        ref={innerRef ?? ref}
      />
    </AccordionItemContext.Provider>
  );
}

export default AccordionItem;
