import { render } from "preact";
import "../styles/gig-ui.css";
import "./preview.css";
import { PreviewApp } from "./preview-app.js";

const root = document.getElementById("app");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
if (root) render(<PreviewApp theme={{ mode: "system" }} prefersDark={prefersDark} />, root);
