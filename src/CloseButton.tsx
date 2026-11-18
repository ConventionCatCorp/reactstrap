import type { ButtonHTMLAttributes, Ref } from 'react';
import classNames from 'classnames';
import { mapToCssModules, type CSSModule } from './utils';

export interface CloseButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
  cssModule?: CSSModule;
  innerRef?: Ref<HTMLButtonElement>;
  ref?: Ref<HTMLButtonElement>;
}

function CloseButton({
  className,
  cssModule,
  innerRef,
  ref,
  ...attributes
}: CloseButtonProps) {
  const classes = mapToCssModules(
    classNames(className, 'btn-close'),
    cssModule,
  );

  return (
    <button
      ref={innerRef ?? ref}
      type="button"
      className={classes}
      aria-label="close"
      {...attributes}
    />
  );
}

export default CloseButton;
