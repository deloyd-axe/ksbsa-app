import { createContext, useContext } from 'react';

/** True while the app is rendered inside the desktop device frame. */
export const FramedContext = createContext(false);

export function useFramed(): boolean {
  return useContext(FramedContext);
}
