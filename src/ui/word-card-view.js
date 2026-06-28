import { h } from './html.js';
import { posMeta } from '../lexicon/pos.js';
export function renderMeaningList(word, onSpeak){
  return h('ul', { class:'meaning-list' }, (word.meanings || []).map(m =>
    h('li', { class:'meaning-item' }, [
      h('div', { class:'meaning-head' }, [h('span',{class:'pos-tag'},posMeta(m.partOfSpeech).short), h('span',{class:'zh-meaning'},m.zh)]),
      m.definition ? h('small',{class:'definition'},m.definition) : null,
      h('div',{class:'pos-example'},[
        h('span',{class:'en-example', onclick:()=>onSpeak?.(m.example?.en)},m.example?.en || ''),
        h('span',{class:'zh-example'},m.example?.zh || '')
      ])
    ])
  ));
}
export function renderUsageList(word, onSpeak){
  return h('ul', { class:'example-list' }, (word.usageExamples || []).map(ex =>
    h('li', { class:'example-item' }, [
      h('span', { class:'usage-label' }, ex.label || '核心用法'),
      h('span', { class:'en-example', onclick:()=>onSpeak?.(ex.en) }, ex.en),
      h('span', { class:'zh-example' }, ex.zh)
    ])
  ));
}
export function renderWordCard(word, { revealed = false, onReveal, onSpeak, onGrade } = {}){
  return h('article', { class:'word-card' }, [
    h('div', { class:'card-top' }, [
      h('div', {}, [h('p',{class:'pill'}, word.sourceQuality === 'gold' ? '金标词' : '学习词'), h('h3',{},word.word), revealed && word.phonetic ? h('p',{class:'phonetic'},word.phonetic) : null]),
      h('button',{class:'round', onclick:()=>onSpeak?.(word.word)},'🔊')
    ]),
    !revealed ? h('div',{class:'front-prompt'},[h('p',{},'先回忆，再展开答案。'), h('button',{class:'primary big', onclick:onReveal},'显示答案')]) :
    h('div',{class:'answer'},[
      h('div',{class:'answer-phonetic'}, word.phonetic ? `音标（美式）：${word.phonetic}` : '音标待补全'),
      h('h4',{},'词性 · 中文义 · 对应例句'), renderMeaningList(word,onSpeak),
      h('h4',{},'搭配 / 用法例句'), renderUsageList(word,onSpeak),
      h('div',{class:'quality-actions'},[1,3,4,5].map(q=>h('button',{onclick:()=>onGrade?.(q)},String(q))))
    ])
  ]);
}
