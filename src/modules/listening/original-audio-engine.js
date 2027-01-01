// Factory: initialization and patch order are controlled by main.js.
export default function createOriginalAudioEngine(__hsDeps){
const OriginalAudioEngine={
        epoch:0,audio:null,utterance:null,raf:0,timer:0,edge:0,job:null,playing:false,
        stop(){this.epoch++;clearTimeout(this.timer);clearTimeout(this.edge);cancelAnimationFrame(this.raf);const a=this.audio;this.audio=null;if(a){a.onloadedmetadata=a.onseeked=a.ontimeupdate=a.onended=a.onerror=a.onwaiting=a.onplaying=a.onseeking=a.onratechange=null;a.pause();a.removeAttribute('src');a.load();}if(this.utterance){this.utterance.onend=this.utterance.onerror=null;this.utterance=null;window.speechSynthesis?.cancel();}this.job=null;this.playing=false;},
        play({group,cues,whole=false,range=null,rate=1,repeats=1,gap=180,onTick=()=>{},onState=()=>{},onDone=()=>{},onError=()=>{}}){
          this.stop();try{__hsDeps.AudioEngine.stop();__hsDeps.HS7.stopSpeech();}catch(_){}const token=this.epoch,active=()=>this.epoch===token,original=!!group.audio&&(whole||cues.length>0&&cues.every(c=>c.source==='original'));
          rate=Math.min(1.5,Math.max(.5,Number(rate)||1));repeats=repeats===0?Infinity:Math.max(1,Number(repeats)||1);
          let round=0,finished=false;const fail=m=>{if(!active()||finished)return;finished=true;this.stop();onTick(null,null);onError(m);};
          const done=()=>{if(!active()||finished)return;onTick(null,null);if(++round<repeats){clearTimeout(this.timer);this.timer=setTimeout(begin,Math.max(0,gap));return;}finished=true;this.stop();onDone();};
          const speak=(i=0)=>{if(!active())return;if(i>=cues.length){done();return;}if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fail('Thiết bị không hỗ trợ TTS.');const c=cues[i],u=new SpeechSynthesisUtterance(c.text);this.utterance=u;u.lang='en-US';u.rate=rate;try{const v=__hsDeps.AudioEngine.getSelectedVoice?.();if(v){u.voice=v;u.lang=v.lang;}u.pitch=__hsDeps.AppState.settings?.pitch||1;}catch(_){}u.onend=()=>{if(active()&&this.utterance===u){this.utterance=null;speak(i+1);}};u.onerror=e=>fail('Không thể phát TTS: '+e.error);onTick(null,c.id);window.speechSynthesis.speak(u);};
          const begin=()=>{if(!active())return;this.playing=true;onState('Đang phát · '+(round+1)+(Number.isFinite(repeats)?'/'+repeats:''));
            if(!original){speak();return;}
            const a=this.audio,start=range?range.start:whole?0:cues[0].start,end=range?range.end:whole?a.duration:cues[cues.length-1].end;
            if(!Number.isFinite(a.duration)||!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||end>a.duration+.035)return fail('Timestamp không khớp với độ dài audio. Kiểm tra dữ liệu LC.');
            const limit=Math.min(end,a.duration);let started=false,confirmed=false,ended=false,waiting=false,launching=false;
            const clearRound=()=>{clearTimeout(this.timer);clearTimeout(this.edge);cancelAnimationFrame(this.raf);a.onseeked=a.ontimeupdate=a.onended=a.onwaiting=a.onplaying=a.onseeking=a.onratechange=null;};
            const finish=()=>{if(!active()||ended)return;ended=true;a.pause();clearRound();done();};
            const tick=()=>{if(!active()||ended||!started||!confirmed)return;const time=a.currentTime;
              if(time>=limit){finish();return;}const cue=cues.find(c=>c.source==='original'&&time>=c.start&&time<c.end);onTick(time,cue?.id||null);
              cancelAnimationFrame(this.raf);clearTimeout(this.edge);
              if(!waiting&&!a.seeking){this.raf=requestAnimationFrame(tick);this.edge=setTimeout(tick,Math.max(4,Math.min(50,(limit-time)*1000/rate)));}};
            const launch=()=>{if(!active()||started||launching||ended||a.seeking)return;if(Math.abs(a.currentTime-start)>.035)return fail('Trình duyệt không thể tua chính xác đến câu nghe.');launching=true;a.playbackRate=rate;started=true;a.play().then(()=>{if(active()&&!ended){confirmed=true;waiting=false;clearTimeout(this.timer);tick();}}).catch(()=>fail('Không phát được audio gốc. Bấm Phát lại và kiểm tra kết nối.'));};
            a.ontimeupdate=tick;a.onended=()=>{if(a.currentTime>=limit-.035)finish();else fail('Audio kết thúc trước timestamp.');};a.onseeking=()=>{if(started&&!ended){waiting=true;clearTimeout(this.edge);cancelAnimationFrame(this.raf);}};a.onwaiting=()=>{if(active()&&!ended){waiting=true;clearTimeout(this.edge);cancelAnimationFrame(this.raf);onState('Đang tải audio…');clearTimeout(this.timer);this.timer=setTimeout(()=>fail('Audio bị gián đoạn. Hãy thử phát lại.'),18000);}};a.onplaying=()=>{if(active()&&!ended){confirmed=true;waiting=false;clearTimeout(this.timer);onState('Đang phát · '+(round+1));tick();}};a.onratechange=tick;
            a.onseeked=()=>{if(!started)launch();else if(active()&&!ended){if(a.currentTime<start-.035||a.currentTime>limit+.035)return fail('Audio bị tua ra ngoài phạm vi câu.');waiting=false;tick();}};
            clearTimeout(this.timer);this.timer=setTimeout(()=>{if(!confirmed)fail('Audio tải quá lâu. Hãy thử lại.');},18000);
            try{if(Math.abs(a.currentTime-start)<.005&&!a.seeking)launch();else a.currentTime=start;}catch(_){fail('Không thể tua đến timestamp.');}
          };
          this.job={token};if(original){const a=new Audio();this.audio=a;a.preload='auto';a.onerror=()=>fail('Audio gốc không khả dụng. Hãy thử lại; hệ thống không tự đổi giọng.');a.onloadedmetadata=()=>{if(!active())return;clearTimeout(this.timer);begin();};onState('Đang tải audio gốc…');this.timer=setTimeout(()=>fail('Audio gốc tải quá lâu. Hãy thử lại.'),18000);a.src=group.audio;a.load();}
          else begin();
        }
      };
return OriginalAudioEngine;
}
