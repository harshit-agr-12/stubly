import './App.css'
import { Route, Routes } from 'react-router'
import { Events } from './pages/Events'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Events />} />
      <Route path="/bookings" element={<Events />} />
      <Route path="/admin" element={<Events />} />
      <Route path="*" element={<Events />} />
    </Routes>
  )
}

export default App
