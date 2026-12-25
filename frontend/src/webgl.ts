export const lite = matchMedia("(pointer: coarse)").matches || navigator.hardwareConcurrency <= 4;
export const hasWebgl = () => !!document.createElement("canvas").getContext("webgl2");
