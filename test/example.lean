/-
  Sample Lean 4 file exercising the grammar for highlighting / folding.
-/
import Mathlib.Data.Nat.Basic
import Mathlib.Algebra.Group.Defs

namespace Demo
open Nat

/-- The double of a natural number. -/
def double (n : Nat) : Nat := n + n

/-- A tiny theorem with a tactic proof. -/
theorem double_zero : double 0 = 0 := by
  unfold double
  rfl

example (a b : Nat) : a + b = b + a := by
  omega

inductive Tree (α : Type) where
  | leaf : Tree α
  | node : Tree α → α → Tree α → Tree α

structure Point where
  x : Nat
  y : Nat
  deriving Repr

class Add' (α : Type) where
  add : α → α → α

instance : Add' Nat where
  add := Nat.add

def swap {α β : Type} (p : α × β) : β × α :=
  let fst := p.1
  let snd := p.2
  (snd, fst)

def classify (n : Nat) : String :=
  if n == 0 then "zero"
  else if n % 2 == 0 then "even"
  else "odd"

def firstSome : List (Option Nat) → Option Nat
  | [] => none
  | some x :: _ => some x
  | none :: rest => firstSome rest

def compose (f g : Nat → Nat) : Nat → Nat :=
  fun x => f (g x)

theorem and_comm' (p q : Prop) : p ∧ q → q ∧ p :=
  fun h => ⟨h.2, h.1⟩

example : ∀ n : Nat, n + 0 = n :=
  fun n => Nat.add_zero n

#check double
#eval double 21

end Demo