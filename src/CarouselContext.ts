import { createContext } from 'react';

export interface CarouselContextValue {
  /** Index of the active slide */
  activeIndex?: number;
  /** Whether autoplay is on (not stopped by the user or the play/pause button) */
  playing: boolean;
  /** Turn autoplay on/off */
  setPlaying?: (playing: boolean) => void;
}

export const CarouselContext = createContext<CarouselContextValue>({
  playing: false,
});
