// What the text controls agree counts as invalid. The two looks they share
// (boxed on their own, bare inside a Field) are in core.css under .ds-input.
export const isInvalid = (v) => v === true || v === "true";
