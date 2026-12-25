import { useEffect, useState } from "react";

import { Link } from "react-router";

import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowLeft
} from "lucide-react";

import api from "../services/api.js";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function StatusPage() {
  const [status, setStatus] = useState("loading");

  const [message, setMessage] = useState(
    "Checking backend connection..."
  );

  const [checking, setChecking] = useState(false);

  async function checkBackend() {
    setChecking(true);
    setStatus("loading");

    try {
      const response = await api.get("/health");

      if (response.data.status !== "success") {
        throw new Error("Unexpected backend response");
      }

      setStatus("connected");
      setMessage(response.data.message);

    } catch (error) {
      setStatus("error");

      setMessage(
        error.response?.data?.message ||
        error.message ||
        "Unable to connect to backend"
      );

    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    checkBackend();
  }, []);

  return (
    <div className="status-page-shell">
      <Navbar />

      <main className="status-main">

        <div className="status-page-back">
          <Link to="/" className="back-link">
            <ArrowLeft size={18} />
            Back Home
          </Link>
        </div>

        <section className="status-card" aria-live="polite">

          <h1>Application Status</h1>

          <p>
            Checking the connection between
            React and Express.
          </p>

          <div className={`status-indicator ${status}`}>

            {status === "connected" && (
              <CheckCircle2 size={28} />
            )}

            {status === "error" && (
              <AlertCircle size={28} />
            )}

            {status === "loading" && (
              <RefreshCw size={28} />
            )}

            <div>
              <strong>
                {status === "connected"
                  ? "Backend Connected"
                  : status === "error"
                    ? "Connection Failed"
                    : "Checking Connection"}
              </strong>

              <p>{message}</p>
            </div>

          </div>

          <button
            type="button"
            className="primary-button"
            onClick={checkBackend}
            disabled={checking}
          >
            <RefreshCw size={18} />

            {checking ? "Checking..." : "Check Again"}
          </button>

        </section>

      </main>

      <Footer />
    </div>
  );
}

export default StatusPage;
