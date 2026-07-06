export type TextInsertion = {
  value: string;
  selectionStart: number;
  selectionEnd: number;
};

export function insertIndent(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  indent = "  ",
): TextInsertion {
  const cursor = selectionStart + indent.length;

  return {
    value:
      value.slice(0, selectionStart) +
      indent +
      value.slice(selectionEnd),
    selectionStart: cursor,
    selectionEnd: cursor,
  };
}
