import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import QcInput from './pages/QcInput';
import LeakTest from './pages/LeakTest';
import Monitoring from './pages/Monitoring';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={
            <ProtectedRoute>
                <Layout />
            </ProtectedRoute>
        }>
            <Route path="/" element={<Dashboard />} />
            <Route path="/qc-input" element={<QcInput />} />
            <Route path="/leak-test" element={<LeakTest />} />
            <Route path="/monitoring" element={<Monitoring />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
