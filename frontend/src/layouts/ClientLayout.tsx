import AppLayout from './AppLayout';
import type { NavItem } from '../components/Sidebar';

const MENU_CLIENTE: NavItem[] = [{ to: '/client', label: 'Mis operaciones' }];

export default function ClientLayout() {
  return <AppLayout area="Mi portal" inicio="/client" menu={MENU_CLIENTE} />;
}
