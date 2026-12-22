import { Outlet } from 'react-router-dom';
import { TabBar } from './TabBar';

export function AppShell() {
  return (
    <div className="page-body">
      <Outlet />
      <TabBar />
    </div>
  );
}
