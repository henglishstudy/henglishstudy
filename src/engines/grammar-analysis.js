// Factory: initialization and patch order are controlled by main.js.
export default function createGrammarAnalysis(__hsDeps){
const GrammarAnalysis = {
        roles: {
          S:['Chủ ngữ','subject'], V:['Động từ','verb'], O:['Tân ngữ','object'],
          AUX:['Trợ động từ','aux'], C:['Bổ ngữ','complement'], A:['Trạng ngữ','adverbial'],
          M:['Bổ nghĩa','modifier'], NEG:['Phủ định','negative'], CONJ:['Liên từ','modifier'],
          OI:['Tân ngữ gián tiếp','object'], OD:['Tân ngữ trực tiếp','object'], OTHER:['Thành phần khác','other'], UNMARKED:['Chưa gán nhãn','unmarked']
        },
        analyze(sentence) {
          if(!sentence)return {segments:[],invalid:0,partial:false};
          return (0,__hsDeps.parseGrammarSegments)(sentence.grammarAnalysis??sentence['Grammar Analysis'],sentence.english,sentence.grammarSegments);
        },
        segments(sentence){return this.analyze(sentence).segments;},
        hasStudyContent(sentence) {
          return !!__hsDeps.AppState.settings.showGrammarAnalysis && (this.segments(sentence).length>0||!!String(sentence?.grammarAnalysis||sentence?.['Grammar Analysis']||sentence?.grammarNote||'').trim());
        },
        render(sentence, vocabSet) {
          if (!__hsDeps.AppState.settings.showGrammarAnalysis) return '';
          const analysis=this.analyze(sentence),pieces=analysis.segments;
          if (!pieces.length) return '';
          // Build exact char ranges for display tokens so vocabSet underlining stays accurate even when a contraction is split ("He" | "'s")
          const decodedEn = (0,__hsDeps.decodeGrammarText)(sentence.english);
          const dispTokens = __hsDeps.AnswerEngine.tokenizeDisplay(decodedEn);
          const tokRanges = [];
          let scan = 0;
          dispTokens.forEach((tok, ti) => {
            const idx = decodedEn.indexOf(tok, scan);
            const st = idx >= 0 ? idx : scan;
            const en = st + tok.length;
            tokRanges.push({ idx: ti, start: st, end: en });
            scan = en;
          });
          const hasVocabOverlap = (absStart, absEnd) => {
            if (!vocabSet || !vocabSet.size) return false;
            return tokRanges.some(tr => vocabSet.has(tr.idx) && absStart < tr.end && absEnd > tr.start);
          };
          return '<div class="grammar-heading">Phân tích thành phần câu</div><div class="grammar-phrase-row" aria-label="Phân tích thành phần câu">' +
            pieces.map(p=>{
              const role=this.roles[p.role]||this.roles.OTHER;
              const words=__hsDeps.AnswerEngine.tokenizeDisplay(p.text);
              let localScan = 0;
              const baseStart = typeof p.startChar === 'number' ? p.startChar : 0;
              const phrase=words.map(w=>{
                const pos = p.text.indexOf(w, localScan);
                const ls = pos >= 0 ? pos : localScan;
                const le = ls + w.length;
                localScan = le;
                const isVocab = hasVocabOverlap(baseStart + ls, baseStart + le);
                return '<span'+(isVocab?' class="grammar-vocab"':'')+'>'+(0,__hsDeps.escapeHtml)(w)+'</span>';
              }).join(' ');
              return '<div class="grammar-segment" data-grammar-role="'+(0,__hsDeps.escapeHtml)(p.role)+'" data-tone="'+role[1]+'">'+
                '<button type="button" class="grammar-phrase" data-speak-segment="'+(0,__hsDeps.escapeHtml)(p.text)+'" aria-label="Nghe '+(0,__hsDeps.escapeHtml)(p.text)+' - '+(0,__hsDeps.escapeHtml)(role[0])+'" title="Bấm để nghe cụm từ">'+phrase+'</button>'+
                '<span class="grammar-role-label">'+(p.role==='UNMARKED'?'': '<b>'+(0,__hsDeps.escapeHtml)(p.role)+'</b> ')+(0,__hsDeps.escapeHtml)(role[0])+'</span></div>';
            }).join('') + '</div>'+(analysis.invalid||analysis.partial?'<div class="grammar-data-warning">Một số cụm từ chưa có chú giải ngữ pháp.</div>':'');
        }
      };
return GrammarAnalysis;
}
