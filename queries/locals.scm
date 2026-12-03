; Lean 4 locals / scopes (node names match grammar.js).

(namespace) @local.scope
(section) @local.scope
(lambda) @local.scope
(forall) @local.scope
(let) @local.scope
(do) @local.scope
(by_block) @local.scope
(match) @local.scope

(definition (identifier) @local.definition)
(theorem (identifier) @local.definition)
(inductive (identifier) @local.definition)
(ctor (identifier) @local.definition)
(structure (identifier) @local.definition)
(field (identifier) @local.definition)
(instance (identifier) @local.definition)
(axiom (identifier) @local.definition)

(binder (identifier) @local.definition)
(let (identifier) @local.definition)

(identifier) @local.reference