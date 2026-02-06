import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DemoDashboardPage } from "./src/demo/DemoDashboardPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DemoDashboardPage />} />
        <Route path="/demo" element={<DemoDashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
