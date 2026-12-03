; Lean 4 indentation hints (node names match grammar.js).

[
  (paren)
  (anon)
  (list)
  (array)
  (attribute_command)
] @indent

[
  (lambda)
  (forall)
  (let)
  (if_expr)
  (match)
  (do)
  (by_block)
] @indent

[ ")" "}" "]" "⟨" "⟩" ] @indent.branch

(line_comment) @indent.ignore