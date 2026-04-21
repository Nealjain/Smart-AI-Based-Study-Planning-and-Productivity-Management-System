import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Step1 from './pages/Step1';
import Step2 from './pages/Step2';
import Step3 from './pages/Step3';
import Dashboard from './pages/Dashboard';
import Schedule from './pages/Schedule';
import Analysis from './pages/Analysis';
import EditSchedule from './pages/EditSchedule';

function Protected({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/step1" element={<Protected><Step1 /></Protected>} />
        <Route path="/step2" element={<Protected><Step2 /></Protected>} />
        <Route path="/step3" element={<Protected><Step3 /></Protected>} />
        <Route path="/dashboard"     element={<Protected><Dashboard /></Protected>} />
        <Route path="/schedule"      element={<Protected><Schedule /></Protected>} />
        <Route path="/schedule/edit" element={<Protected><EditSchedule /></Protected>} />
        <Route path="/analysis"      element={<Protected><Analysis /></Protected>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
