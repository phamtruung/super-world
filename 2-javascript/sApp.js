import { sWorld } from "./sWorld.js";

const sApp = {
    async install(body) {
        await sWorld.install(body);
    },

}
// #region DOM
document.addEventListener("DOMContentLoaded", async () => {
    const body = window.body;
    sApp.install(body);

});