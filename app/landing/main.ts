import { mount } from "svelte";
import App from "./App.svelte";
import { initLandingLocale } from "./pages/locale";

initLandingLocale();
mount(App, { target: document.getElementById("app")! });
