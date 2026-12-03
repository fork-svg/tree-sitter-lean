; Lean 4 text objects (node names match grammar.js).

(definition) @function.outer
(theorem) @function.outer
(example) @function.outer
(inductive) @function.outer
(structure) @function.outer
(instance) @function.outer

(binder) @parameter.inner
(lambda) @function.inner
(forall) @function.inner

(do) @block.outer
(by_block) @block.outer
(match) @conditional.outer
(if_expr) @conditional.outer

(line_comment) @comment.outer
(block_comment) @comment.outer
(doc_comment) @comment.outer

(application (_) @parameter.inner)