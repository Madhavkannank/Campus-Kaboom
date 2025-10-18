import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import CampusShare from "./components/CampusShare";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<CampusShare />} />
      </Routes>
    </Router>
  );
}

export default App;