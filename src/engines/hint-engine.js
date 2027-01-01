// Factory: initialization and patch order are controlled by main.js.
export default function createHintEngine(__hsDeps){
const HintEngine = {
        getSlotRevealLevel(sentenceId, slotIdx) {
          const map = __hsDeps.AppState.session.slotReveals[sentenceId] || {};
          return map[slotIdx] || 0;
        },
        applyNextHint() {
          const sentence = __hsDeps.DictationEngine.getCurrentSentence();
          if (!sentence) return;
          const c = __hsDeps.AppState.session.checked[sentence.id];
          if (c && (c.revealed || (c.result && c.result.isPerfect))) return;
          if (__hsDeps.DictationEngine.getDifficulty() === 'blind') {
            (0,__hsDeps.showToast)('Chế độ nghe mù', 'Chuyển chế độ nếu bạn muốn dùng gợi ý.', 'warning');
            return;
          }
          if (__hsDeps.DictationEngine.getDifficulty() === 'expert') {
            const target = __hsDeps.AnswerEngine.tokenizeDisplay(sentence.english);
            const typed = __hsDeps.AnswerEngine.tokenizeDisplay(__hsDeps.AppState.session.answers[sentence.id] || '');
            const norm = value => __hsDeps.AnswerEngine.normalizeText(value,__hsDeps.AppState.settings.strictMode,__hsDeps.AppState.settings.ignoreCase);
            const i = target.findIndex((w,j)=>norm(w)!==norm(typed[j]));
            if (i < 0) return;
            const map = __hsDeps.AppState.session.slotReveals[sentence.id] || (__hsDeps.AppState.session.slotReveals[sentence.id] = {});
            const level = Math.min(4,(map[i]||0)+1); map[i]=level;
            const word = target[i];
            if (level===3) {
              __hsDeps.AudioEngine.speak(word,{repeats:1});
              (0,__hsDeps.showToast)('Gợi ý từ '+(i+1),'Nghe âm của từ cần sửa.');
            } else {
              const glimpse = level===4 ? word : word.slice(0,level)+'…';
              (0,__hsDeps.showToast)('Gợi ý từ '+(i+1),glimpse);
            }
            __hsDeps.StorageService.saveActiveSession();
            return;
          }
          const editable = __hsDeps.DictationEngine.getEditableSlots(sentence);
          if (editable.length === 0) return;

          const typedArr = __hsDeps.DictationEngine.getTypedSlotsArray(sentence);
          let targetEditIdx = __hsDeps.AppState.ui.activeSlotIndex || 0;
          if (targetEditIdx >= editable.length) targetEditIdx = 0;

          // If current slot already matches, find next unsolved slot
          const curSlot = editable[targetEditIdx];
          if (curSlot && (typedArr[targetEditIdx] || '').toLowerCase() === curSlot.clean.toLowerCase()) {
            const nextUnsolved = editable.findIndex(function (s, idx) {
              return (typedArr[idx] || '').toLowerCase() !== s.clean.toLowerCase();
            });
            if (nextUnsolved !== -1) targetEditIdx = nextUnsolved;
          }

          const slot = editable[targetEditIdx];
          if (!slot) return;

          if (!__hsDeps.AppState.session.slotReveals[sentence.id]) {
            __hsDeps.AppState.session.slotReveals[sentence.id] = {};
          }
          const currentLevel = __hsDeps.AppState.session.slotReveals[sentence.id][targetEditIdx] || 0;
          const nextLevel = Math.min(4, currentLevel + 1);
          __hsDeps.AppState.session.slotReveals[sentence.id][targetEditIdx] = nextLevel;

          if (nextLevel === 3) {
            __hsDeps.AudioEngine.speak(slot.clean || slot.raw, { repeats: 1 });
            (0,__hsDeps.showToast)('Gợi ý cấp 3', 'Đang phát âm riêng từ cần điền.');
          } else if (nextLevel === 4) {
            typedArr[targetEditIdx] = __hsDeps.AppState.settings.strictMode ? slot.raw : (slot.clean || slot.raw);
            __hsDeps.DictationEngine.setTypedSlotsArray(sentence, typedArr);
          }

          __hsDeps.AppState.ui.activeSlotIndex = targetEditIdx;
          __hsDeps.StorageService.saveActiveSession();
          __hsDeps.UIEngine.renderDictationStageOnly();
          __hsDeps.UIEngine.focusDictationInput();
        }
      };
return HintEngine;
}
