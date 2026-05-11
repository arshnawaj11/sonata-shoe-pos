import { useState } from "react";
import axios from "axios";

import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import POS from "./pages/POS";
import Inventory from "./pages/Inventory";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

function App() {
  const [email, setEmail] = useState("admin@test.com");
  const [password, setPassword] = useState("123456");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activePage, setActivePage] = useState("Dashboard");

  const login = async () => {
    try {
      setLoading(true);

      const res = await axios.post("http://127.0.0.1:8000/api/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      setMessage("Login successful");

      setTimeout(() => setIsLoggedIn(true), 500);
    } catch (error) {
      setMessage("Login failed");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const renderPage = () => {
    if (activePage === "Dashboard") return <Dashboard />;
    if (activePage === "POS") return <POS />;
    if (activePage === "Products") return <Products />;
    if (activePage === "Inventory") return <Inventory />;
    if (activePage === "Customers") return <Customers />;
    if (activePage === "Reports") return <Reports />;
    if (activePage === "Settings") return <Settings />;
  };

  if (isLoggedIn) {
    return (
      <MainLayout activePage={activePage} setActivePage={setActivePage}>
        {renderPage()}
      </MainLayout>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white/10 border border-white/10 rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white">Sonata Shoe POS</h1>
          <p className="text-gray-300 mt-2">
            Modern Shoe Shop Management System
          </p>
        </div>

        <div className="space-y-5">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#1e293b] text-white border border-gray-700"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#1e293b] text-white border border-gray-700"
          />

          <button
            onClick={login}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-semibold"
          >
            {loading ? "Please wait..." : "Login"}
          </button>

          {message && (
            <p className="text-center text-sm text-gray-300">{message}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;