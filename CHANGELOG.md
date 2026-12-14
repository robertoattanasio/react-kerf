# @robertoattanasio/react-kerf

## 0.2.0
### Minor Changes

- `Kerf.Char` and `Kerf.Line` take elements around the text as children, such as the output of a markdown renderer: only the text is split, and each piece goes back inside clones of the elements that wrapped it, within its word.

## 0.1.0
### Minor Changes

- First release: `Kerf.Char` splits a text into characters, `Kerf.Line` into lines, as plain elements with `data-kerf` and their index as a custom property.
