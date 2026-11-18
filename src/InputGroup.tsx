import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type Size,
  type PolymorphicExtras,
} from './utils';
import { InputGroupContext } from './InputGroupContext';

export interface InputGroupOwnProps {
  /** Add custom class */
  className?: string;
  /** Change underlying component's CSS base class name */
  cssModule?: CSSModule;
  /** Sets size of InputGroup */
  size?: Size;
}

export type InputGroupProps<T extends ElementType = 'div'> =
  InputGroupOwnProps & PolymorphicExtras<InputGroupOwnProps, T>;

const contextValue = { insideInputGroup: true };

/**
 * `.input-group`. `Button`s (and the default `MenuToggle`) inside get `.input-group-btn`; a
 * `MenuToggle` + `MenuList` can sit directly inside (Bootstrap 6 menus have no wrapper).
 */
function InputGroup<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  size,
  ...attributes
}: InputGroupProps<T>) {
  const classes = mapToCssModules(
    classNames(className, 'input-group', size && `input-group-${size}`),
    cssModule,
  );

  const Tag: ElementType = tag ?? 'div';
  return (
    <InputGroupContext.Provider value={contextValue}>
      <Tag {...attributes} className={classes} />
    </InputGroupContext.Provider>
  );
}

export default InputGroup;
