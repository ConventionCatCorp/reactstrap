import {
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type DetailsHTMLAttributes,
  type Ref,
  type ToggleEvent,
} from 'react';
import classNames from 'classnames';
import { mapToCssModules, type CSSModule } from './utils';
import { useMergedRef } from './hooks';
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
  const { open, toggle } = useContext(AccordionContext);
  const isOpen = Array.isArray(open)
    ? open.includes(targetId)
    : open === targetId;

  const classes = mapToCssModules(
    classNames(className, 'accordion-item'),
    cssModule,
  );

  const itemContext = useMemo(() => ({ targetId, isOpen }), [targetId, isOpen]);

  const nodeRef = useRef<HTMLDetailsElement>(null);
  const setRef = useMergedRef(nodeRef, innerRef ?? ref);

  // React only writes `open` when `isOpen` changes, so re-assert it after every render: if the
  // parent ignored a native toggle request (below), the element snaps back on its next render.
  useLayoutEffect(() => {
    const el = nodeRef.current;
    if (el && el.open !== isOpen) el.open = isOpen;
  });

  // The header cancels the native toggle and asks the parent instead. Anything else that flips
  // `open` natively (find-in-page, `#hash` navigation, scripts) is forwarded to the parent as a
  // toggle request, so controlled state follows the browser rather than undoing it.
  const handleToggle = (e: ToggleEvent<HTMLDetailsElement>) => {
    if (e.currentTarget.open !== isOpen) toggle?.(targetId);
    onToggle?.(e);
  };

  return (
    <AccordionItemContext.Provider value={itemContext}>
      <details
        {...attributes}
        className={classes}
        open={isOpen}
        onToggle={handleToggle}
        ref={setRef}
      />
    </AccordionItemContext.Provider>
  );
}

export default AccordionItem;
