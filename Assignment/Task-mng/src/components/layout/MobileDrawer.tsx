'use client';

import { Sidebar } from './Sidebar';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  return <Sidebar open={open} variant="temporary" onClose={onClose} />;
}
