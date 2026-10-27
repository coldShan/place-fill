import { render } from "preact";
import { App } from "./app";
import "animal-island-ui/style";
import "./style.css";

const mountNode = document.getElementById("app");
if (mountNode) render(<App />, mountNode);
