import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import PropertiesPage from './pages/PropertiesPage'
import PropertyDetailsPage from './pages/PropertyDetailsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import FavoritesPage from './pages/FavoritesPage'
import ProtectedRoute from './components/ProtectedRoute'
import AgentsPage from './pages/AgentsPage'
import AgentDetailsPage from './pages/AgentDetailsPage'
import MyInquiriesPage from './pages/MyInquiriesPage'
import ProfilePage from './pages/ProfilePage'
import AgentDashboardPage from './pages/AgentDashboardPage'
import AddPropertyPage from './pages/AddPropertyPage'
import EditPropertyPage from './pages/EditPropertyPage'
import AgentInquiriesPage from './pages/AgentInquiriesPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
function App() {
    return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/properties/:id" element={<PropertyDetailsPage />} />
        <Route path="/properties/:id" element={<PropertyDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
                <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <FavoritesPage />
            </ProtectedRoute>
          }
        />
        <Route path="/agents" element={<AgentsPage />} />
        <Route path="/agents/:id" element={<AgentDetailsPage />} />
                <Route
          path="/my-inquiries"
          element={
            <ProtectedRoute>
              <MyInquiriesPage />
            </ProtectedRoute>
          }
        />
                <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
                <Route
          path="/agent"
          element={
            <ProtectedRoute roles={['AGENT', 'ADMIN']}>
              <AgentDashboardPage />
            </ProtectedRoute>
          }
        />
                <Route
          path="/agent/properties/new"
          element={
            <ProtectedRoute roles={['AGENT', 'ADMIN']}>
              <AddPropertyPage />
            </ProtectedRoute>
          }
        />
        <Route
  path="/agent/properties/:id/edit"
  element={
    <ProtectedRoute roles={['AGENT', 'ADMIN']}>
      <EditPropertyPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/agent/inquiries"
  element={
    <ProtectedRoute roles={['AGENT', 'ADMIN']}>
      <AgentInquiriesPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin"
  element={
    <ProtectedRoute roles={['ADMIN']}>
      <AdminDashboardPage />
    </ProtectedRoute>
  }
/>
      </Route>
    </Routes>
  )
}
export default App