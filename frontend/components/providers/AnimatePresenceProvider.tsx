/**
 * AnimatePresenceProvider Component
 * 
 * Wraps the application with Framer Motion's AnimatePresence to enable
 * page transition animations between routes.
 * 
 * Features:
 * - Enables shared layout animations using layoutId
 * - Configures mode="wait" to wait for exit animations before entering
 * - Provides smooth transitions between gallery and detail pages
 * 
 * Requirements: 3.5, 3.6
 */

'use client';

import { AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

interface AnimatePresenceProviderProps {
  children: React.ReactNode;
}

export function AnimatePresenceProvider({ children }: AnimatePresenceProviderProps) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <div key={pathname}>{children}</div>
    </AnimatePresence>
  );
}
