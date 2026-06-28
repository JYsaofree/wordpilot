export const EXAMPLE_PATTERNS = {
  noun: [
    ['The report explains the role of {word} in everyday decisions.', '这份报告解释了“{word}”在日常决策中的作用。'],
    ['Researchers measured {word} before they compared the two groups.', '研究人员先测量“{word}”，再比较两组结果。'],
    ['A clear example of {word} appears in the second paragraph.', '第二段中出现了“{word}”的一个清晰例子。']
  ],
  verb: [
    ['The new rules will {word} how the team handles private data.', '新规定将会影响团队处理私人数据的方式。'],
    ['Managers must learn when to {word} a plan and when to replace it.', '管理者必须学会什么时候调整计划，什么时候更换计划。'],
    ['The evidence can {word} the final decision in a close case.', '在接近的案例中，证据可能决定最终结果。']
  ],
  adjective: [
    ['The article describes a {word} approach to a difficult problem.', '文章描述了一种处理难题的“{word}”方法。'],
    ['A more {word} design made the app easier to use.', '一种更“{word}”的设计让应用更容易使用。'],
    ['The committee rejected the proposal because it was too {word}.', '委员会拒绝了该提案，因为它过于“{word}”。']
  ],
  adverb: [
    ['The system changed {word} as more data became available.', '随着更多数据可用，系统“{word}”地发生变化。'],
    ['She explained the result {word} and then gave an example.', '她“{word}”地解释了结果，然后举了一个例子。']
  ],
  unknown: [
    ['A complete sentence makes {word} easier to remember.', '完整句子会让“{word}”更容易记住。']
  ]
};
export function renderPattern(pattern, word){
  return { en: pattern[0].replaceAll('{word}', word), zh: pattern[1].replaceAll('{word}', word) };
}
export function exampleFromPattern(word, pos, index = 0){
  const list = EXAMPLE_PATTERNS[pos] || EXAMPLE_PATTERNS.unknown;
  return renderPattern(list[index % list.length], word);
}
