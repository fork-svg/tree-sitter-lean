; Lean 4 highlight queries (node names match grammar.js).

; ---------------------------------------------------------------------------
; Keywords
; ---------------------------------------------------------------------------
[
  "import" "namespace" "section" "end" "open" "scoped" "in"
  "universe" "variable" "set_option"
  "def" "abbrev" "theorem" "lemma" "example"
  "inductive"  "structure" "class" "instance"
  "axiom"  "extends" "where" "deriving"
  "let" "if" "then" "else" "match" "with" "do" "by"
  "at" "using"
] @keyword

(forall "forall" @keyword.function)
(forall "∀" @keyword.function)
(lambda "fun" @keyword.function)
(lambda "λ" @keyword.function)

; ---------------------------------------------------------------------------
; Comments
; ---------------------------------------------------------------------------
[ (line_comment) (block_comment) ] @comment
(doc_comment) @comment.documentation

; ---------------------------------------------------------------------------
; Literals
; ---------------------------------------------------------------------------
(number) @number
(string) @string
(char) @character
(hole) @constant.builtin

; ---------------------------------------------------------------------------
; Sorts / types
; ---------------------------------------------------------------------------
(sort) @type.builtin

; ---------------------------------------------------------------------------
; Declarations (the direct child identifier is the declared name)
; ---------------------------------------------------------------------------
(definition (identifier) @function)
(theorem (identifier) @function.method)
(inductive (identifier) @type)
(structure (identifier) @type)
(ctor (identifier) @constructor)
(field (identifier) @property)
(namespace (identifier) @module)
(instance (identifier) @type)
(axiom (identifier) @constant)

; ---------------------------------------------------------------------------
; Operators
; ---------------------------------------------------------------------------
(binary_op
  [
    "→" "->" "↔" "<->" "∨" "||" "∧" "&&"
    "==" "=" "<" ">" "≤" "≥" "≠" "∈" "∉" "⊆"
    "++" "::" "+" "-" "∪" "*" "/" "%" "×" "∩" "^"
    "∘" ">>=" "|>" "<|"
  ] @operator)


(projection "." @operator)

[ "(" ")" "{" "}" "[" "]" "⟨" "⟩" ] @punctuation.bracket

[ "," ";" ":" "." "=>" ":=" "|"  "↦" ] @punctuation.delimiter

; ---------------------------------------------------------------------------
; Tactics
; ---------------------------------------------------------------------------
(tactic_keyword) @keyword.control
(tactic_op) @operator
(by_block "by" @keyword.control)
(do "do" @keyword.control)

; ---------------------------------------------------------------------------
; Identifiers (fallback)
; ---------------------------------------------------------------------------
(identifier) @variable