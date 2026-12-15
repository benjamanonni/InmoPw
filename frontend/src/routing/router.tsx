import { createBrowserRouter, Link } from 'react-router-dom';
import LoginPage from '../features/auth/LoginPage';
import ChangePasswordPage from '../features/auth/ChangePasswordPage';
import DashboardPage from '../features/dashboard/DashboardPage';
import PropertiesPage from '../features/properties/PropertiesPage';
import NewPropertyPage from '../features/properties/NewPropertyPage';
import EditPropertyPage from '../features/properties/EditPropertyPage';
import ClientsPage from '../features/clients/ClientsPage';
import NewClientPage from '../features/clients/NewClientPage';
import ClientDetailPage from '../features/clients/ClientDetailPage';
import OperationsPage from '../features/operations/OperationsPage';
import NewOperationPage from '../features/operations/NewOperationPage';
import OperationDetailPage from '../features/operations/OperationDetailPage';
import PortalOperationsPage from '../features/portal/PortalOperationsPage';
import PortalOperationDetailPage from '../features/portal/PortalOperationDetailPage';
import AdminLayout from '../layouts/AdminLayout';
import ClientLayout from '../layouts/ClientLayout';
import NotFoundPage from './NotFoundPage';
import ProtectedRoute from './ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <main>
        <h1>Umbral Inmobiliaria</h1>
        <nav aria-label="Accesos">
          <Link to="login">Iniciar sesión</Link>{' '}
          <Link to="change-password">Cambiar contraseña</Link>{' '}
          <Link to="admin">Administración</Link>{' '}
          <Link to="client">Portal de clientes</Link>
        </nav>
      </main>
    ),
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/change-password', element: <ChangePasswordPage /> },
  {
    element: <ProtectedRoute role="ADMIN" />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'properties', element: <PropertiesPage /> },
          { path: 'properties/new', element: <NewPropertyPage /> },
          { path: 'properties/:id', element: <EditPropertyPage /> },
          { path: 'clients', element: <ClientsPage /> },
          { path: 'clients/new', element: <NewClientPage /> },
          { path: 'clients/:id', element: <ClientDetailPage /> },
          { path: 'operations', element: <OperationsPage /> },
          { path: 'operations/new', element: <NewOperationPage /> },
          { path: 'operations/:id', element: <OperationDetailPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute role="CLIENTE" />,
    children: [
      {
        path: '/client',
        element: <ClientLayout />,
        children: [
          { index: true, element: <PortalOperationsPage /> },
          { path: 'operations/:id', element: <PortalOperationDetailPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  }
], { basename: import.meta.env.BASE_URL });
