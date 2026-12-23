import { createRoot } from "react-dom/client";
import { KLearnDashboard } from "../app/k-learn-dashboard";

const root = document.getElementById("root");
if (!root) throw new Error("Missing application root.");
createRoot(root).render(<KLearnDashboard demo />);
