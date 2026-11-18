import type { ElementType, Ref } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type PolymorphicExtras,
} from './utils';

export interface ProseOwnProps {
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  /** Opt a subtree out of prose typography (`.not-prose` instead of `.prose`) */
  not?: boolean;
}

export type ProseProps<T extends ElementType = 'div'> = ProseOwnProps &
  PolymorphicExtras<ProseOwnProps, T>;

/** Typography for unstyled long-form HTML, e.g. rendered Markdown (`.prose`). */
function Prose<T extends ElementType = 'div'>({
  className,
  cssModule,
  innerRef,
  ref,
  not = false,
  tag,
  ...attributes
}: ProseProps<T>) {
  const classes = mapToCssModules(
    classNames(className, not ? 'not-prose' : 'prose'),
    cssModule,
  );
  const Tag: ElementType = tag ?? 'div';

  return <Tag {...attributes} className={classes} ref={innerRef ?? ref} />;
}

export default Prose;
