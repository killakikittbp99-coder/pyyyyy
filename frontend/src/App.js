import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { Toaster } from "sonner";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import DownloadPage from "./pages/DownloadPage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import NewsPage from "./pages/NewsPage";
import RankingPage from "./pages/RankingPage";

function App() {
  return (
    <div className="App grain-overlay" data-testid="app-root">
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <main className="relative z-10">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/letoltes" element={<DownloadPage />} />
              <Route path="/regisztracio" element={<RegisterPage />} />
              <Route path="/belepes" element={<LoginPage />} />
              <Route path="/hirek" element={<NewsPage />} />
              <Route path="/ranglista" element={<RankingPage />} />
            </Routes>
          </main>
          <Footer />
          <Toaster
            theme="dark"
            position="top-right"
            toastOptions={{
              style: {
                background: "#0A0D14",
                border: "1px solid #1A2333",
                color: "#F8FAFC",
              },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
