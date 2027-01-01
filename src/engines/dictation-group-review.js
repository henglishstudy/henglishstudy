// Factory: initialization and patch order are controlled by main.js.
export default function createDictationGroupReview(__hsDeps){
const DictationGroupReview = {
        _seqTimer: null,
        _seqIdx: -1,
        _seqActive: false,
        getGroupCode(sentence) {
          if (!sentence || typeof sentence !== 'object') return '';
          const keys = [
            'groupCode', 'groupId', 'group', 'code', 'partGroup', 'setCode',
            'group_code', 'group_id', 'Group', 'Group Code', 'Code', 'Mã nhóm', 'Mã', 'Part2Code'
          ];
          for (let i = 0; i < keys.length; i++) {
            const raw = sentence[keys[i]];
            if (raw != null && String(raw).trim()) return String(raw).trim();
          }
          // Fallback: if Code.gs puts a standalone code like "2.1" in image (not a URL) or note
          const imgRaw = String(sentence.image || '').trim();
          if (imgRaw && !(0,__hsDeps.normalizeImageUrl)(imgRaw) && /^\d+\.\d+[a-z0-9_-]*$/i.test(imgRaw)) {
            return imgRaw;
          }
          const noteRaw = String(sentence.grammarNote || sentence.note || '').trim();
          const m = noteRaw.match(/^\[?(\d+\.\d+[a-z0-9_-]*)\]?$/i);
          if (m) return m[1];
          return '';
        },
        getImageKey(sentence) {
          if (!sentence) return '';
          return (0,__hsDeps.normalizeImageUrl)(sentence.image) || '';
        },
        getGroupEndingAt(sentences, endIdx) {
          if (!Array.isArray(sentences) || endIdx < 1 || endIdx >= sentences.length) return null;
          const target = sentences[endIdx];
          if (!target) return null;

          const meta=target._henReview;
          if(meta){
            if(meta.order!==meta.len-1||endIdx<meta.len-1)return null;
            const start=endIdx-meta.len+1,group=sentences.slice(start,endIdx+1);
            if(!group.every((s,i)=>s._henReview&&s._henReview.id===meta.id&&s._henReview.order===i))return null;
            return {key:meta.id,mode:meta.mode,start,end:endIdx,imageUrl:meta.image,code:meta.code,sentences:group,selectedIdx:-1};
          }
          // Priority 1: TOEIC Part 1 - 4 consecutive sentences sharing the exact same image URL
          if(__hsDeps.AppState.data.source!=='preview')return null;
          const imgKey = this.getImageKey(target);
          if (imgKey) {
            let runStart = endIdx;
            while (runStart > 0 && this.getImageKey(sentences[runStart - 1]) === imgKey) {
              runStart--;
            }
            const runLen = endIdx - runStart + 1;
            if (runLen >= 4 && runLen % 4 === 0) {
              const start = endIdx - 3;
              return {
                key: 'p1:' + start + '-' + endIdx + ':' + imgKey,
                mode: 'part1',
                start,
                end: endIdx,
                imageUrl: imgKey,
                code: '',
                sentences: sentences.slice(start, endIdx + 1),
                selectedIdx: -1
              };
            }
          }

          // Priority 2: TOEIC Part 2 - 4 consecutive sentences sharing the same code (e.g. "2.1")
          const codeKey = this.getGroupCode(target);
          if (codeKey) {
            const normCode = codeKey.toLowerCase();
            let runStart = endIdx;
            while (runStart > 0 && this.getGroupCode(sentences[runStart - 1]).toLowerCase() === normCode) {
              runStart--;
            }
            const runLen = endIdx - runStart + 1;
            if (runLen >= 4 && runLen % 4 === 0) {
              const start = endIdx - 3;
              return {
                key: 'p2:' + start + '-' + endIdx + ':' + normCode,
                mode: 'part2',
                start,
                end: endIdx,
                imageUrl: '',
                code: codeKey,
                sentences: sentences.slice(start, endIdx + 1),
                selectedIdx: -1
              };
            }
          }
          return null;
        },
        open(grp) {
          clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
          __hsDeps.AudioEngine.stop();
          this.stopSeq();
          __hsDeps.AppState.ui.groupReview = Object.assign({}, grp);
          __hsDeps.AppState.ui.lastGroupReviewKey = grp.key;
          __hsDeps.StorageService.flushSaveActiveSession();
          __hsDeps.UIEngine.renderDictationStageOnly();
          const stage = document.getElementById('dictation-stage');
          if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
        continue() {
          const grp = __hsDeps.AppState.ui.groupReview;
          this.stopSeq();
          __hsDeps.AudioEngine.stop();
          __hsDeps.AppState.ui.groupReview = null;
          if (!grp) return;
          __hsDeps.AppState.ui.lastGroupReviewKey = grp.key;
          __hsDeps.DictationEngine.nextSentence(true);
        },
        backToLastSentence() {
          const grp = __hsDeps.AppState.ui.groupReview;
          this.stopSeq();
          __hsDeps.AudioEngine.stop();
          __hsDeps.AppState.ui.groupReview = null;
          __hsDeps.AppState.ui.lastGroupReviewKey = '';
          if (grp) __hsDeps.DictationEngine.goToSentence(grp.end);
          else __hsDeps.UIEngine.renderDictationStageOnly();
        },
        toggleVi(){this.toggleText('Vi');},
        toggleText(lang){
          const key='groupReviewShow'+lang;__hsDeps.AppState.settings[key]=!(__hsDeps.AppState.settings[key]!==false);
          __hsDeps.StorageService.saveSettings();
          document.querySelectorAll('.grv-'+lang.toLowerCase()).forEach(el=>el.hidden=__hsDeps.AppState.settings[key]===false);
          const btn=document.querySelector('[data-grv-toggle-'+lang.toLowerCase()+']');
          if(btn){const shown=__hsDeps.AppState.settings[key]!==false;btn.setAttribute('aria-pressed',shown);btn.innerHTML=(0,__hsDeps.renderSvgIcon)(shown?'eye-off':'eye',{width:15,height:15})+' '+(shown?'Ẩn':'Hiện')+(lang==='En'?' tiếng Anh':' tiếng Việt');}
          document.querySelectorAll('.grv-hidden-copy').forEach(el=>el.hidden=__hsDeps.AppState.settings.groupReviewShowEn!==false||__hsDeps.AppState.settings.groupReviewShowVi!==false);
        },
        selectOption(idx) {
          const grp = __hsDeps.AppState.ui.groupReview;
          if (!grp) return;
          if (grp.mode === 'part2' && idx === 0) return;
          grp.selectedIdx = grp.selectedIdx === idx ? -1 : idx;
          document.querySelectorAll('.grv-item[data-grv-idx]').forEach(function (el) {
            const selected=Number(el.getAttribute('data-grv-idx'))===grp.selectedIdx;el.classList.toggle('is-selected',selected);if(el.hasAttribute('role'))el.setAttribute('aria-pressed',selected);
          });__hsDeps.StorageService.flushSaveActiveSession();
        },
        speakOne(idx) {
          const grp = __hsDeps.AppState.ui.groupReview;
          if (!grp || !grp.sentences[idx]) return;
          const wasPlaying=__hsDeps.AppState.audio.isPlaying&&this._speakingIdx===idx;this.stopSeq();__hsDeps.AudioEngine.stop();if(wasPlaying)return;
          const txt = grp.sentences[idx].english || '';
          if (!txt) return;
          this.markSpeaking(idx);
          __hsDeps.ReviewPlayback.play('group',grp.sentences[idx], {
            mode:grp.mode,order:idx,rate:__hsDeps.AppState.settings.groupReviewRate,
            onError:()=>this.stopSeq(),onEnded: () => { if (!this._seqActive) this.markSpeaking(-1); }
          });
        },
        toggleSeq() {
          if (this._seqActive) {
            this.stopSeq();
            __hsDeps.AudioEngine.stop();
            return;
          }
          const grp = __hsDeps.AppState.ui.groupReview;
          if (!grp || !grp.sentences.length) return;
          this._seqActive = true;
          this._seqIdx = 0;
          this.updateSeqBtn();
          const step = () => {
            if (!this._seqActive || __hsDeps.AppState.currentView !== 'dictation' || !__hsDeps.AppState.ui.groupReview) {
              this.stopSeq();
              return;
            }
            const cur = __hsDeps.AppState.ui.groupReview.sentences[this._seqIdx];
            if (!cur) {
              this.stopSeq();
              return;
            }
            this.markSpeaking(this._seqIdx);
            __hsDeps.ReviewPlayback.play('group',cur, {
              mode:grp.mode,order:this._seqIdx,rate:__hsDeps.AppState.settings.groupReviewRate,onError:()=>{this.stopSeq();(0,__hsDeps.showToast)('Chưa phát được câu','Hãy nhấn nghe lại.','warning');},
              onEnded: () => {
                if (!this._seqActive) return;
                this._seqIdx++;
                if (this._seqIdx < __hsDeps.AppState.ui.groupReview.sentences.length) {
                  this._seqTimer = setTimeout(step, Number(__hsDeps.AppState.settings.groupReviewGap)||850);
                } else {
                  this.stopSeq();
                }
              }
            });
          };
          step();
        },
        stopSeq() {
          __hsDeps.ReviewPlayback.cancel('group');
          this._seqActive = false;
          this._seqIdx = -1;
          clearTimeout(this._seqTimer);
          this._seqTimer = null;
          this.markSpeaking(-1);
          this.updateSeqBtn();
        },
        markSpeaking(idx) {
          this._speakingIdx=idx;const status=document.querySelector('.hen-grv-status');if(status){const g=__hsDeps.AppState.ui.groupReview;status.textContent=idx<0?'Sẵn sàng nghe':('Đang phát '+(g&&g.mode==='part2'?['Question','A','B','C'][idx]:['A','B','C','D'][idx]));}
          document.querySelectorAll('.grv-item[data-grv-idx]').forEach(function (el) {
            el.classList.toggle('is-speaking', Number(el.getAttribute('data-grv-idx')) === idx);
          });
          if(idx>=0&&this._seqActive)(0,__hsDeps.followPlaybackRow)(document.querySelector('.grv-item[data-grv-idx="'+idx+'"]'),()=>this._seqActive&&this._speakingIdx===idx);
        },
        updateSeqBtn() {
          const btn = document.querySelector('[data-grv-play-all]');
          if (!btn) return;
          const label = btn.getAttribute('data-seq-label') || 'Nghe lần lượt';
          btn.innerHTML = (0,__hsDeps.renderSvgIcon)(this._seqActive ? 'square' : 'volume-2', { width: 15, height: 15 }) +
            ' ' + (this._seqActive ? 'Dừng nghe' : label);
        },
        renderAccuracyMeta(sent) {
          const c = __hsDeps.AppState.session.checked[sent.id];
          if (!c || typeof c.accuracy !== 'number') return '<span>Chưa kiểm tra</span>';
          const cls = c.accuracy >= 80 ? 'grv-acc-ok' : c.accuracy >= 50 ? 'grv-acc-mid' : 'grv-acc-bad';
          return '<span class="' + cls + '">Dictation: ' + c.accuracy + '%</span>';
        },
        renderHTML() {
          const grp = __hsDeps.AppState.ui.groupReview;
          if (!grp) return '';
          const showVi = __hsDeps.AppState.settings.groupReviewShowVi !== false, showEn=__hsDeps.AppState.settings.groupReviewShowEn!==false;
          const isLastGroup = grp.end >= (__hsDeps.AppState.session.sentences.length - 1);
          const rangeText = 'Câu ' + (grp.start + 1) + '–' + (grp.end + 1);
          const seqLabel = 'Nghe cả nhóm ('+grp.sentences.length+' câu)';
          const head =
            '<div class="grv-head">' +
              '<div class="grv-head-copy">' +
                '<span class="grv-eyebrow">' +
                  (0,__hsDeps.renderSvgIcon)('check-circle-2', { width: 15, height: 15 }) +
                  (grp.mode === 'part1' ? 'TOEIC Part 1 · Review' : 'TOEIC Part 2 · Review') +
                  (grp.code ? '<span class="grv-code">· Mã ' + (0,__hsDeps.escapeHtml)(grp.code) + '</span>' : '') +
                  '<span class="grv-code">· ' + rangeText + '</span>' +
                '</span>' +
                '<h2>' + (grp.mode === 'part1' ? 'Nghe và đối chiếu mô tả bức tranh' : 'Nghe và đối chiếu phương án trả lời') + '</h2>' +
                '<p>' + (grp.mode === 'part1'
                  ? 'Quan sát ảnh, nghe từng phương án và tự đối chiếu lựa chọn của bạn.'
                  : 'Nghe câu hỏi và các phương án. Bật transcript khi cần đối chiếu.') + '</p>' +
              '</div>' +
              '<div class="grv-head-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-grv-toggle-en aria-pressed="'+showEn+'">'+(0,__hsDeps.renderSvgIcon)(showEn?'eye-off':'eye',{width:15,height:15})+' '+(showEn?'Ẩn':'Hiện')+' tiếng Anh</button>'+
                '<button type="button" class="btn btn-outline btn-sm" data-grv-toggle-vi aria-pressed="'+showVi+'">' +
                  (0,__hsDeps.renderSvgIcon)(showVi ? 'eye-off' : 'eye', { width: 15, height: 15 }) +
                  ' ' + (showVi ? 'Ẩn tiếng Việt' : 'Hiện tiếng Việt') +
                '</button>' +
                '<button type="button" class="btn btn-soft btn-sm" data-grv-play-all data-seq-label="' + seqLabel + '">' +
                  (0,__hsDeps.renderSvgIcon)(this._seqActive ? 'square' : 'volume-2', { width: 15, height: 15 }) +
                  ' ' + (this._seqActive ? 'Dừng nghe' : seqLabel) +
                '</button>' +
              '</div>' +
            '</div>';

          let body = '';
          if (grp.mode === 'part1') {
            const labels = ['A', 'B', 'C', 'D'];
            const cards = grp.sentences.map((s, i) =>
              '<div class="grv-item' + (grp.selectedIdx === i ? ' is-selected' : '') + '" data-grv-idx="' + i + '" role="button" tabindex="0" aria-pressed="'+(grp.selectedIdx===i)+'" aria-label="Phương án ' + labels[i] + '">' +
                '<span class="grv-label">' + labels[i] + '.</span>' +
                '<div class="grv-item-body">' +
                  '<div class="grv-en" '+(showEn?'':'hidden')+'>' + (0,__hsDeps.escapeHtml)(s.english || '') + '</div>' +
                  (s.vietnamese ? '<div class="grv-vi" '+(showVi?'':'hidden')+'>' + (0,__hsDeps.escapeHtml)(s.vietnamese) + '</div>' : '') +
                  '<div class="grv-hidden-copy" '+(showEn||showVi?'hidden':'')+'>Nghe và tự đối chiếu</div>' +
                  '<div class="grv-meta-row">' + this.renderAccuracyMeta(s) + '</div>' +
                '</div>' +
                '<button type="button" class="grv-speak-btn" data-grv-speak="' + i + '" aria-label="Nghe câu ' + labels[i] + '" title="Nghe câu ' + labels[i] + '">' +
                  (0,__hsDeps.renderSvgIcon)('volume-2', { width: 17, height: 17 }) +
                '</button>' +
              '</div>'
            ).join('');
            body =
              '<div class="grv-part1-grid">' +
                '<figure class="grv-photo-card" data-lightbox-src="' + (0,__hsDeps.escapeHtml)(grp.imageUrl) + '" title="Nhấp để phóng to ảnh">' +
                  '<div class="grv-photo-frame">' +
                    '<img src="' + (0,__hsDeps.escapeHtml)(grp.imageUrl) + '" alt="Ảnh minh họa nhóm câu ' + rangeText + '" loading="eager" referrerpolicy="no-referrer" onerror="this.hidden=true;this.nextElementSibling.hidden=false" /><div class="hen-data-note" hidden>Không tải được ảnh. <button type="button" class="btn btn-outline btn-sm" data-grv-retry-img>Thử lại</button></div>' +
                  '</div>' +
                  '<figcaption class="grv-photo-meta"><span>Ảnh chung · ' + rangeText + '</span><span>Nhấp để phóng to</span></figcaption>' +
                '</figure>' +
                '<div class="grv-list">' + cards + '</div>' +
              '</div>';
          } else {
            const labels = ['Question:', 'A.', 'B.', 'C.'];
            const cards = grp.sentences.map((s, i) => {
              const isQ = i === 0;
              return '<div class="grv-item' + (isQ ? ' is-question' : (grp.selectedIdx === i ? ' is-selected' : '')) + '" data-grv-idx="' + i + '"' + (isQ ? '' : ' role="button" tabindex="0" aria-pressed="'+(grp.selectedIdx===i)+'" aria-label="Phương án ' + labels[i] + '"') + '>' +
                '<span class="grv-label">' + labels[i] + '</span>' +
                '<div class="grv-item-body">' +
                  '<div class="grv-en" '+(showEn?'':'hidden')+'>' + (0,__hsDeps.escapeHtml)(s.english || '') + '</div>' +
                  (s.vietnamese ? '<div class="grv-vi" '+(showVi?'':'hidden')+'>' + (0,__hsDeps.escapeHtml)(s.vietnamese) + '</div>' : '') +
                  '<div class="grv-hidden-copy" '+(showEn||showVi?'hidden':'')+'>Nghe và tự đối chiếu</div>' +
                  '<div class="grv-meta-row">' + this.renderAccuracyMeta(s) + '</div>' +
                '</div>' +
                '<button type="button" class="grv-speak-btn" data-grv-speak="' + i + '" aria-label="Nghe ' + labels[i] + '" title="Nghe ' + labels[i] + '">' +
                  (0,__hsDeps.renderSvgIcon)('volume-2', { width: 17, height: 17 }) +
                '</button>' +
              '</div>';
            }).join('');
            body = '<div class="grv-part2-stack">' + cards + '</div>';
          }

          const dock =
            '<div class="grv-dock">' +
              '<button type="button" class="btn btn-outline" data-grv-back>' +
                (0,__hsDeps.renderSvgIcon)('arrow-left', { width: 16, height: 16 }) + ' Xem lại câu ' + (grp.end + 1) +
              '</button>' +
              '<button type="button" class="btn btn-primary" data-grv-continue>' +
                (isLastGroup ? 'Hoàn thành phiên ' : 'Tiếp tục câu ' + (grp.end + 2) + ' ') +
                (0,__hsDeps.renderSvgIcon)('arrow-right', { width: 16, height: 16 }) +
              '</button>' +
            '</div>';

          return '<div class="grv-wrap">' + head +
            '<div class="hen-grv-tools"><span class="hen-grv-status" role="status">Sẵn sàng nghe</span><label>Tốc độ <select id="hen-grv-rate" class="select-input">'+[0.75,0.85,1,1.1,1.25].map(v=>'<option value="'+v+'" '+(Number(__hsDeps.AppState.settings.groupReviewRate)===v?'selected':'')+'>'+v+'×</option>').join('')+'</select></label><label>Khoảng nghỉ <select id="hen-grv-gap" class="select-input">'+[500,850,1500,2500].map(v=>'<option value="'+v+'" '+(Number(__hsDeps.AppState.settings.groupReviewGap)===v?'selected':'')+'>'+v/1000+'s</option>').join('')+'</select></label></div>'+
            (grp.sentences.length!==4?'<p class="hen-data-note">Nhóm này có '+grp.sentences.length+' câu trong dữ liệu. Chưa đủ 4 phương án.</p>':'')+body + dock + '</div>';
        }
      };
return DictationGroupReview;
}
