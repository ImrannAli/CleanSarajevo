
import { useState, useEffect } from "react";
import Navbar from "./components/navbar";
import Footer from "./components/footer";
import Home from "./pages/home";
import "./App.css";

function App() {
    const [status, setStatus] = useState("Connecting...");

    useEffect(() => {
        fetch("/api/health")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Request failed");
                }

                return response.json();
            })
            .then((data) => {
                setStatus(data.status);
            })
            .catch(() => {
                setStatus("Connection failed");
            });
    }, []);

    return (
        <>
            <Navbar />
            <Home />

            <div className="backend-status">
                Backend status: {status}
            </div>

            <Footer />
        </>
    );
}

export default App;

