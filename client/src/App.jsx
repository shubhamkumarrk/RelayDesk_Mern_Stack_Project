import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import HandoffsPage from "./pages/HandoffsPage";
import CreateHandoffPage from "./pages/CreateHandoffPage";
import HandoffDetailPage from "./pages/HandoffDetailPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ActivityPage from "./pages/ActivityPage";
import NotificationsPage from "./pages/NotificationsPage";
import ProfilePage from "./pages/ProfilePage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import "./styles.css";

function AppRoutes() {
  return <Routes>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/register" element={<RegisterPage/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<Layout/>}>
      <Route path="/" element={<DashboardPage/>}/>
      <Route path="/handoffs" element={<HandoffsPage/>}/>
      <Route path="/assigned" element={<HandoffsPage assignedOnly/>}/>
      <Route path="/create" element={<CreateHandoffPage/>}/>
      <Route path="/handoffs/:id" element={<HandoffDetailPage/>}/>
      <Route path="/analytics" element={<AnalyticsPage/>}/>
      <Route path="/activity" element={<ActivityPage/>}/>
      <Route path="/notifications" element={<NotificationsPage/>}/>
      <Route path="/profile" element={<ProfilePage/>}/>
    </Route></Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
export default function App() { return <BrowserRouter><AuthProvider><AppRoutes/></AuthProvider></BrowserRouter>; }
