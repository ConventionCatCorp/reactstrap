import type { ElementType } from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  type CSSModule,
  type Size,
  type PolymorphicExtras,
} from './utils';
import Dropdown, { type DropdownProps } from './Dropdown';
import { InputGroupContext } from './InputGroupContext';

export interface InputGroupOwnProps {
  /** Add custom class */
  readonly className?: string;
  /** Change underlying component's CSS base class name */
  readonly cssModule?: CSSModule;
  /** Sets size of InputGroup */
  readonly size?: Size;
  /** Only `'dropdown'` is meaningful (see `InputGroupDropdownProps`) */
  readonly type?: undefined;
}

/** `type="dropdown"`: renders a `Dropdown`, which receives the remaining props. */
export type InputGroupDropdownProps = Omit<DropdownProps, 'type'> & {
  readonly type: 'dropdown';
};

export type InputGroupProps<T extends ElementType = 'div'> =
  | (InputGroupOwnProps & PolymorphicExtras<InputGroupOwnProps, T>)
  | InputGroupDropdownProps;

const contextValue = { insideInputGroup: true };

function InputGroup<T extends ElementType = 'div'>({
  className,
  cssModule,
  tag,
  type,
  size,
  ...attributes
}: InputGroupProps<T>) {
  const classes = mapToCssModules(
    classNames(className, 'input-group', size && `input-group-${size}`),
    cssModule,
  );

  if (type === 'dropdown') {
    return <Dropdown {...attributes} className={classes} />;
  }

  const Tag: ElementType = tag ?? 'div';
  return (
    <InputGroupContext.Provider value={contextValue}>
      <Tag {...attributes} className={classes} />
    </InputGroupContext.Provider>
  );
}

export default InputGroup;
