import { createContext } from 'react';

export interface AccordionItemContextValue {
  /** Id of the enclosing `AccordionItem` */
  targetId?: string;
  /** Whether the enclosing `AccordionItem` is expanded */
  isOpen: boolean;
}

export const AccordionItemContext = createContext<AccordionItemContextValue>({
  isOpen: false,
});
