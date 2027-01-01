// Factory: initialization and patch order are controlled by main.js.
export default function createTimerManager(__hsDeps){
const TimerManager = {
        interval: null,
        start() {
          this.stop();
          this.interval = setInterval(function () {
            if (__hsDeps.AppState.currentView !== 'dictation' || __hsDeps.AppState.session.isPaused) return;
            __hsDeps.AppState.session.elapsedTime = (__hsDeps.AppState.session.elapsedTime || 0) + 1;
            const el = document.getElementById('workspace-timer-value');
            if (el) el.textContent = (0,__hsDeps.formatDuration)(__hsDeps.AppState.session.elapsedTime);
            if (__hsDeps.AppState.session.elapsedTime % 15 === 0) {
              __hsDeps.StorageService.saveActiveSession();
            }
          }, 1000);
        },
        stop() {
          if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
          }
        },
        togglePause() {
          __hsDeps.AppState.session.isPaused = !__hsDeps.AppState.session.isPaused;
          if (__hsDeps.AppState.session.isPaused) {
            clearTimeout(__hsDeps.AppState.ui.autoNextTimer);
            __hsDeps.AudioEngine.stop();
          } else {
            __hsDeps.AudioEngine.setPlayerStatus('ready', false);
          }
          __hsDeps.UIEngine.renderWorkspaceTopbarOnly();
          (0,__hsDeps.showToast)(__hsDeps.AppState.session.isPaused ? 'Đã tạm dừng' : 'Tiếp tục học', __hsDeps.AppState.session.isPaused ? 'Bộ đếm thời gian đã tạm ngưng.' : 'Bộ đếm thời gian đã chạy lại.');
        }
      };
return TimerManager;
}
