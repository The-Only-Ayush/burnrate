
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Shared from "./pages/Shared.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/r/:id" element={<Shared />} />
    </Routes>
  );
}