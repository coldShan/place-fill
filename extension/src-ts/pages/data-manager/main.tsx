import { render } from "preact";
import { App } from "./app";
import "./ui/styles";

const mountNode = document.getElementById("app");
if (mountNode) render(<App />, mountNode);
