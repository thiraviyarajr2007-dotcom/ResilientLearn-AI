import { NavLink } from 'react-router-dom';
import { BrandMark } from '../ui/BrandMark';
import { Drawer } from '../ui/Drawer';
import { SidebarNavContent } from './Sidebar';

export function MobileNavigation({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="left"
      widthClass="w-[min(300px,84vw)]"
      title="ResilientLearn AI"
      subtitle="Intelligence without interruption"
    >
      <div className="flex flex-col h-full -mx-5 -my-5">
        <div
          style={{ borderBottom: '1px solid var(--rl-border-default)' }}
          className="px-4 py-3 flex items-center gap-2.5"
        >
          <NavLink to="/" onClick={onClose} className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="font-display text-sm font-bold" style={{ color: 'var(--rl-text-primary)' }}>
              Platform Landing (S01)
            </span>
          </NavLink>
        </div>
        <div className="flex-1 min-h-0">
          <SidebarNavContent collapsed={false} onNavigate={onClose} />
        </div>
      </div>
    </Drawer>
  );
}
