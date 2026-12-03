const PREC={arrow:10,iff:20,or:30,and:35,cmp:50,append:60,add:70,mul:80,pow:85,comp:90,pipe:95,prefix:100,app:110,proj:120};
const sep1=(r,s)=>seq(r,repeat(seq(s,r)));
const sep0=(r,s)=>optional(sep1(r,s));
const cb=()=>repeat(choice(/[^-]/,seq('-',/[^\/]/)));
module.exports=grammar({
 name:'lean',
 word:$=>$.identifier,
 extras:$=>[/[ \t\r\n\u000C]/,$.line_comment,$.doc_comment,$.block_comment],
 conflicts:$=>[
    [$.match],
    [$.do],
  ],
 rules:{
  source_file:$=>repeat($._command),

  line_comment:_=>token(seq('--',/.*/)),
  doc_comment:_=>token(prec(2,seq('/--',cb(),'-/'))),
  block_comment:_=>token(prec(-1,seq('/-',cb(),'-/'))),

  _command:$=>choice($.import,$.namespace,$.section,$.end,$.open,$.universe,$.variable,$.set_option,$.attribute_command,$.definition,$.theorem,$.example,$.inductive,$.structure,$.instance,$.axiom,$.hash_command),
  import:$=>seq('import',sep1($.module_name,',')),
  module_name:_=>token(/[A-Za-z_][A-Za-z0-9_']*(\.[A-Za-z_][A-Za-z0-9_']*)*/),
  namespace:$=>seq('namespace',$.identifier),
  section:$=>seq('section',optional($.identifier)),
  end:$=>seq('end',optional($.identifier)),
  open:$=>seq('open',optional('scoped'),sep1($.identifier,','),optional('in')),
  universe:$=>seq('universe',repeat1($.identifier)),
  variable:$=>seq('variable',repeat1($.binder)),
  set_option:$=>seq('set_option',$.identifier,$._term),
  attribute_command:$=>seq('attribute','[',repeat($.identifier),']',repeat($.identifier)),
  hash_command:$=>seq('#',$.identifier,repeat($.atom_i)),

  definition:$=>seq(choice('def','abbrev'),$.identifier,repeat($.binder),seq(optional(seq(':',$._term)),optional(choice(seq(':=',choice($._term,$.by_block)),repeat1($.equation))))),
  theorem:$=>seq(choice('theorem','lemma'),$.identifier,repeat($.binder),seq(optional(seq(':',$._term)),optional(choice(seq(':=',choice($._term,$.by_block)),repeat1($.equation))))),
  example:$=>seq('example',repeat($.binder),seq(optional(seq(':',$._term)),optional(choice(seq(':=',choice($._term,$.by_block)),repeat1($.equation))))),
  inductive:$=>seq('inductive',$.identifier,repeat($.binder),optional(seq(':',$._term)),optional(seq('where',repeat($.ctor))),optional(seq('deriving',repeat1($.identifier)))),
  ctor:$=>seq(optional('|'),$.identifier,repeat($.binder),optional(seq(':',$._term))),
  structure:$=>seq(choice('structure','class'),$.identifier,repeat($.binder),optional(seq('extends',repeat1($._term))),optional(seq('where',repeat($.field))),optional(seq('deriving',repeat1($.identifier)))),
  field:$=>seq(optional('|'),$.identifier,repeat($.binder),choice(seq(':',$._term,optional(seq(':=',$._term))),seq(':=',$._term))),
  instance:$=>seq('instance',repeat($.binder),optional(seq(':',$._term)),optional(seq(':=',$._term)),optional(seq('where',repeat($.field))),optional(seq('deriving',repeat1($.identifier)))),
  axiom:$=>seq('axiom',$.identifier,repeat($.binder),':',$._term),


  binder:$=>choice(
    seq('(',sep1($.identifier,' '),optional(seq(':',$._term)),')'),
    seq('{',sep1($.identifier,' '),optional(seq(':',$._term)),'}'),
    seq('[',sep1($.identifier,' '),optional(seq(':',$._term)),']')),

  by_block:$=>seq('by',repeat1($.tactic_item)),
  tactic_item:$=>choice($.tactic_keyword,$.tactic_op,$.atom_i),
  tactic_keyword:_=>choice('intro','intros','apply','exact','refine','rw','simp','unfold','have','show','cases','induction','constructor','use','rfl','refl','trivial','assumption','omega','linarith','ring','norm_num','contradiction','exfalso','sorry','all_goals','any_goals','first','try','repeat','at','using'),
  tactic_op:_=>token(prec(1,choice('<;>',';','·'))),

  _term:$=>choice($.atom_i,$.application,$.binary_op,$.unary_op,$.projection,$.lambda,$.forall,$.let,$.if_expr,$.match,$.do),
  atom_i:$=>choice($.identifier,$.number,$.string,$.char,$.sort,$.hole,$.paren,$.anon,$.list,$.array),
  identifier:_=>/[A-Za-z_α-ωΑ-Ω][A-Za-z0-9_'!?α-ωΑ-Ω]*/,
  number:_=>token(choice(/\d+\.\d+([eE][+-]?\d+)?/,/\d+/)),
  string:_=>token(seq('"',repeat(choice(/[^"\\]/,/\\./)),'"')),
  char:_=>token(seq("'",choice(/[^'\\]/,/\\./),"'")),
  sort:$=>choice('Prop','Type',seq('Sort',$._term)),
  hole:_=>choice('_','?_'),
  paren:$=>seq('(',optional(choice(seq($._term,':',$._term),sep1($._term,','))),')'),
  anon:$=>seq('⟨',sep0($._term,','),'⟩'),
  list:$=>seq('[',sep0($._term,','),']'),
  array:$=>seq('#[',sep0($._term,','),']'),
  application:$=>prec.left(PREC.app,seq($._term,$.atom_i)),
  unary_op:$=>prec(PREC.prefix,seq(token(prec(1,choice('-','¬','!'))),$._term)),
  binary_op:$=>{const t=[
    [PREC.arrow,'right',choice('→','->')],[PREC.iff,'right',choice('↔','<->')],
    [PREC.or,'left',choice('∨','||')],[PREC.and,'left',choice('∧','&&')],
    [PREC.cmp,'left',choice('==','=','<','>','≤','≥','≠','∈','∉','⊆')],
    [PREC.append,'left',choice('++','::')],[PREC.add,'left',choice('+','-','∪')],
    [PREC.mul,'left',choice('*','/','%','×','∩')],[PREC.pow,'right','^'],
    [PREC.comp,'right',choice('∘','>>=')],[PREC.pipe,'left',choice('|>','<|')]];
    return choice(...t.map(([p,a,op])=>{const b=seq($._term,op,$._term);return a==='right'?prec.right(p,b):a==='left'?prec.left(p,b):prec(p,b);}));},
  equation:$=>seq('|',sep1($.pattern,','),'=>',$._term),
  projection:$=>prec(PREC.proj,seq($._term,repeat1(seq('.',choice($.identifier,$.number))))),
  lambda:$=>prec.right(seq(choice('fun','λ'),repeat1(choice($.binder,$.identifier)),choice('=>','↦'),$._term)),
  forall:$=>prec.right(seq(choice('∀','forall'),repeat1(choice($.binder,$.fo_binder,$.identifier)),',',$._term)),
  fo_binder:$=>seq(sep1($.identifier,' '),':',$._term),
  let:$=>prec.right(seq('let',$.identifier,optional(seq(':',$._term)),':=',$._term,optional(';'),prec.right(2,$._term))),
  if_expr:$=>prec.right(seq('if',optional(seq($.identifier,':')),$._term,'then',$._term,'else',$._term)),
  match:$=>seq('match',sep1($._term,','),'with',repeat1($.match_arm)),
  match_arm:$=>seq(optional('|'),sep1($.pattern,','),'=>',$._term),
  pattern:$=>choice($.identifier,$.hole,$.anon,$.number,$.string),
  do:$=>seq('do',repeat1(choice($.atom_i,$.do_punct))),
  do_punct:_=>token(prec(1,choice('←','<-',':=','let','return','at','with'))),
 }
});