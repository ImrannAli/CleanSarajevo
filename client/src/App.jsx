
import { useState, useEffect } from "react";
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
        <main>
            <h1>CleanSarajevo</h1>
            <p>Report. Unite. Restore.</p>
            <p>Backend status: {status}</p>
        </main>
    );
}

export default App;
