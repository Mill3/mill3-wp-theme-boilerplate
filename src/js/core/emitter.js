import Emitter from "@utils/emitter";

const MILL3_EMITTER = new Emitter();

// attach to window global thios Emitter
window._emitter = MILL3_EMITTER;

export default MILL3_EMITTER;
