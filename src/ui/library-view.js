import { h, fragment } from './html.js';
import { posMeta } from '../lexicon/pos.js';
export class LibraryView {
  constructor({ pageSize = 40 } = {}){ this.pageSize = pageSize; this.visible = pageSize; }
  reset(){ this.visible = this.pageSize; }
  render(words, { onDetail, onSpeak, onDelete } = {}){
    const page = words.slice(0, this.visible);
    const list = h('div', { class:'word-list-inner' }, page.map(word => this.row(word, { onDetail, onSpeak, onDelete })));
    const children = [list];
    if(words.length > page.length) children.push(h('button', { class:'ghost load-more-btn', onclick:()=>{ this.visible += this.pageSize; } }, `继续加载 ${page.length}/${words.length}`));
    return fragment(children);
  }
  row(word, actions){
    const meanings = (word.meanings || []).slice(0,2).map(m => h('span',{class:'tag'},`${posMeta(m.partOfSpeech).short} ${m.zh}`));
    return h('div', { class:'word-row' }, [
      h('div',{class:'word-row-head'},[h('strong',{},word.word), h('span',{class:`source-badge ${word.sourceQuality}`}, word.sourceQuality === 'gold' ? '金标' : '学习')]),
      h('div',{},meanings),
      h('small',{},`复习 ${word.repetitions || 0} 次 · 下次 ${word.due || '今天'}`),
      h('div',{class:'word-row-actions'},[
        h('button',{class:'ghost', onclick:()=>actions.onDetail?.(word)},'详情'),
        h('button',{class:'ghost', onclick:()=>actions.onSpeak?.(word.word)},'朗读'),
        h('button',{class:'danger', onclick:()=>actions.onDelete?.(word)},'删除')
      ])
    ]);
  }
}
