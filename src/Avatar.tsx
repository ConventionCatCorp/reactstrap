import {
  useState,
  type ElementType,
  type ImgHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import classNames from 'classnames';
import {
  mapToCssModules,
  themeClass,
  type CSSModule,
  type PolymorphicExtras,
  type ThemeColor,
} from './utils';

/** Avatar size (`.avatar-*`); medium is the default and adds no class. */
export type AvatarSize = 'xs' | 'sm' | 'lg' | 'xl';

/** Presence indicator (`.avatar-status.status-*`). */
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

export interface AvatarOwnProps {
  /** Add custom class */
  className?: string;
  /** Change existing className with a new className */
  cssModule?: CSSModule;
  innerRef?: Ref<any>;
  /** Size (`.avatar-xs|sm|lg|xl`) */
  size?: AvatarSize;
  /** Theme color (`.theme-*`); unset for the neutral look */
  color?: ThemeColor | null;
  /** Subtle background from the theme color (`.avatar-subtle`) */
  subtle?: boolean;
  /** Image URL; renders `img.avatar-img`. Falls back to `children` if it fails to load. */
  src?: string;
  /**
   * Image alt text
   * @default ''
   */
  alt?: string;
  /** Extra attributes for the `img.avatar-img` */
  imgProps?: ImgHTMLAttributes<HTMLImageElement>;
  /** Fallback content (initials, icon) shown without `src` or when the image fails */
  children?: ReactNode;
  /** Presence indicator (`span.avatar-status.status-*`) */
  status?: AvatarStatus;
  /**
   * Accessible label of the status indicator
   * @default the capitalised status, e.g. `'Online'`
   */
  statusLabel?: string;
}

export type AvatarProps<T extends ElementType = 'span'> = AvatarOwnProps &
  PolymorphicExtras<AvatarOwnProps, T>;

function Avatar<T extends ElementType = 'span'>({
  className,
  cssModule,
  innerRef,
  ref,
  size,
  color,
  subtle = false,
  src,
  alt = '',
  imgProps,
  children,
  status,
  statusLabel,
  tag,
  ...attributes
}: AvatarProps<T>) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>();
  const showImage = src !== undefined && src !== failedSrc;

  const classes = mapToCssModules(
    classNames(
      className,
      'avatar',
      size && `avatar-${size}`,
      subtle && 'avatar-subtle',
      themeClass(color),
    ),
    cssModule,
  );
  const Tag: ElementType = tag ?? 'span';

  return (
    <Tag {...attributes} className={classes} ref={innerRef ?? ref}>
      {showImage ? (
        <img
          alt={alt}
          {...imgProps}
          src={src}
          className={mapToCssModules(
            classNames(imgProps?.className, 'avatar-img'),
            cssModule,
          )}
          onError={(event) => {
            setFailedSrc(src);
            imgProps?.onError?.(event);
          }}
        />
      ) : (
        children
      )}
      {status && (
        <span
          className={mapToCssModules(
            classNames('avatar-status', `status-${status}`),
            cssModule,
          )}
          // Bootstrap's markup: a CSS-drawn dot labelled as an image
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
          role="img"
          aria-label={
            statusLabel ?? status.charAt(0).toUpperCase() + status.slice(1)
          }
        />
      )}
    </Tag>
  );
}

export default Avatar;
