// Factory: initialization and patch order are controlled by main.js.
export default function createHS68Shadow(__hsDeps){
const HS68Shadow={
        run:null,result:null,message:'',lang:'en-US',scope:'sentence',maxWords:160,
        recognitionClass(){return window.SpeechRecognition||window.webkitSpeechRecognition||null;},
        tokens(text){
          const words=String(text||'').normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)||[];
          const eq={"i'm":"i am","you're":"you are","we're":"we are","they're":"they are","it's":"it's","don't":"do not","doesn't":"does not","didn't":"did not","can't":"can not","cannot":"can not","won't":"will not","isn't":"is not","aren't":"are not","wasn't":"was not","weren't":"were not","i've":"i have","we've":"we have","they've":"they have","you've":"you have","i'll":"i will","we'll":"we will","you'll":"you will","they'll":"they will"};
          return words.flatMap(w=>(Object.hasOwn(eq,w)?eq[w]:w).split(' '));
        },
        compare(reference,heard){
          const a=this.tokens(reference),b=this.tokens(heard);
          if(!a.length||a.length>this.maxWords||!b.length||b.length>500)return null;
          const dp=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
          for(let i=0;i<=a.length;i++)dp[i][0]=i;
          for(let j=0;j<=b.length;j++)dp[0][j]=j;
          for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+Number(a[i-1]!==b[j-1]));
          let i=a.length,j=b.length,matched=0,missing=0,replaced=0,extra=0;const rows=[];
          while(i||j){
            if(i&&j&&a[i-1]===b[j-1]&&dp[i][j]===dp[i-1][j-1]){rows.push({kind:'match',word:a[i-1]});matched++;i--;j--;}
            else if(i&&j&&dp[i][j]===dp[i-1][j-1]+1){rows.push({kind:'replace',word:a[i-1],heard:b[j-1]});replaced++;i--;j--;}
            else if(i&&dp[i][j]===dp[i-1][j]+1){rows.push({kind:'missing',word:a[i-1]});missing++;i--;}
            else{rows.push({kind:'extra',word:b[j-1]});extra++;j--;}
          }
          return {rows:rows.reverse(),matched,missing,replaced,extra,total:a.length,score:Math.max(0,Math.round(100*(1-dp[a.length][b.length]/a.length)))};
        },
        target(s){if(!s)return '';const st=__hsDeps.HS7.studio,w=String(s.english||'').trim().split(/\s+/);return this.scope==='segment'&&st.show?w.slice(st.from,(st.to??w.length-1)+1).join(' '):String(s.english||'').trim();},
        active(){return !!this.run;},
        repaint(){__hsDeps.HS7.rerenderStudio();},
        live(r){if(this.run!==r||__hsDeps.AppState.currentView!=='listening-studio')return;const el=document.getElementById('hs68-live');if(el)el.textContent=[r.final,r.interim].filter(Boolean).join(' ')||'Đang chờ giọng đọc…';},
        errorText(code){return ({'not-allowed':'Không được cấp quyền microphone. Kiểm tra quyền hoặc mở trang học trực tiếp thay vì trong khung nhúng.','service-not-allowed':'Dịch vụ nhận diện chưa được trình duyệt cho phép. Hãy thử Chrome hoặc Edge.','audio-capture':'Không tìm thấy microphone hoạt động. Kiểm tra thiết bị và quyền microphone.','no-speech':'Chưa nhận diện được giọng nói. Hãy thử lại và đọc gần microphone hơn.','network':'Không kết nối được dịch vụ nhận diện. Kiểm tra mạng và thử lại.','language-not-supported':'Ngôn ngữ nhận diện này chưa được hỗ trợ. Hãy thử giọng khác.','aborted':'Đã dừng nhận diện.'})[code]||'Không thể nhận diện giọng nói. Bạn vẫn có thể thu âm và nghe lại.';},
        cancel(clear=true,render=false){
          const r=this.run;this.run=null;
          if(r){clearTimeout(r.timer);clearTimeout(r.stopTimer);try{r.rec.abort();}catch(_){}}
          if(clear){this.result=null;this.message='';}else this.message='Đã hủy lần nhận diện.';
          if(render)this.repaint();
        },
        finish(r,error=''){
          if(this.run!==r)return;this.run=null;clearTimeout(r.timer);clearTimeout(r.stopTimer);
          if(error){this.message=error;try{r.rec.abort();}catch(_){};this.repaint();return;}
          if(__hsDeps.AppState.currentView!=='listening-studio'||__hsDeps.HS7.studio.sentence!==r.sentence)return;
          const spoken=r.final.trim(),out=this.compare(r.target,spoken);
          if(!out){this.message=spoken?'Không thể đối chiếu văn bản này. Hãy thử đọc một đoạn ngắn hơn.':'Chưa nhận được lời đọc hoàn chỉnh. Hãy thử lại.';}
          else{this.result={...out,spoken,target:r.target,sentence:r.sentence};this.message='Đã hoàn thành đối chiếu.';}
          this.repaint();
        },
        stop(){
          const r=this.run;if(!r||r.stopping)return;r.stopping=true;this.message='Đang hoàn tất nhận diện…';this.repaint();
          clearTimeout(r.timer);try{r.rec.stop();}catch(_){this.finish(r,'Không thể hoàn tất lượt nhận diện. Hãy thử lại.');return;}
          if(this.run===r)r.stopTimer=setTimeout(()=>this.finish(r,'Dịch vụ nhận diện chưa trả kết quả. Hãy thử lại.'),8000);
        },
        start(){
          const st=__hsDeps.HS7.studio,{s}=__hsDeps.HS7.studioSelection(),Ctor=this.recognitionClass();if(this.run||st.recording||st.pending||!s)return;
          if(!Ctor){this.message='Trình duyệt chưa hỗ trợ nhận diện giọng nói. Hãy dùng Chrome hoặc Edge, hoặc thu âm để nghe lại.';this.repaint();return;}
          const target=this.target(s),count=this.tokens(target).length;
          if(!count||count>this.maxWords){this.message='Hãy chọn một cụm từ ngắn hơn để luyện nhận diện (tối đa '+this.maxWords+' từ).';this.repaint();return;}
          __hsDeps.HS7.stopSpeech();try{__hsDeps.AudioEngine.stop();document.querySelectorAll('#view-root audio').forEach(a=>a.pause());}catch(_){}
          this.result=null;this.message='Đang mở microphone…';
          let rec;try{rec=new Ctor();rec.lang=this.lang;rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;}catch(_){this.message='Không thể khởi tạo nhận diện. Hãy thử trình duyệt khác.';this.repaint();return;}
          const r={rec,target,sentence:s.id,final:'',interim:'',timer:null,stopTimer:null,stopping:false};this.run=r;
          rec.onstart=()=>{if(this.run!==r)return;clearTimeout(r.timer);if(r.stopping)return;this.message='Đang nghe – bạn hãy đọc câu mẫu.';r.timer=setTimeout(()=>this.stop(),60000);this.repaint();};
          rec.onresult=e=>{if(this.run!==r)return;let f=[],p=[];for(let k=0;k<e.results.length;k++){const item=e.results[k],t=String(item[0]?.transcript||'').trim();if(t)(item.isFinal?f:p).push(t);}r.final=f.join(' ').slice(0,6000);r.interim=p.join(' ').slice(0,6000);this.live(r);};
          rec.onerror=e=>{if(this.run===r)this.finish(r,this.errorText(e.error));};
          rec.onend=()=>this.finish(r);
          r.timer=setTimeout(()=>this.finish(r,'Không mở được microphone. Kiểm tra quyền rồi thử lại.'),20000);
          try{rec.start();}catch(_){this.finish(r,'Không thể mở nhận diện. Kiểm tra microphone và thử lại.');return;}
          this.repaint();
        },
        button(action,label,primary=false,disabled=false){return __hsDeps.HS7.btn('data-hs7-studio-act="shadow-'+action+'"',label,primary,disabled);},
        html(s){
          const st=__hsDeps.HS7.studio,busy=this.active(),unsupported=!this.recognitionClass(),r=this.result&&this.result.sentence===s.id&&this.result.target===this.target(s)?this.result:null,esc=__hsDeps.HS7.esc.bind(__hsDeps.HS7),target=this.target(s),size=this.tokens(target).length;
          const select=(k,label,opts,v)=>'<label>'+label+'<select data-hs7-studio="shadow-'+k+'" '+(busy?'disabled':'')+'>'+opts.map(([val,name])=>'<option value="'+val+'" '+(val===v?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
          const tokens=r?r.rows.map(x=>'<span class="hs68-word" data-kind="'+x.kind+'">'+(x.kind==='extra'?'+ ':'')+esc(x.word)+(x.kind==='replace'?'<small>Nghe thành: '+esc(x.heard)+'</small>':'')+(x.kind==='missing'?'<small>Bỏ sót</small>':'')+'</span>').join(' '):'';
          return '<section class="hs6-card hs68-shadow"><div class="hs68-head"><div class="hs68-mic" aria-hidden="true">🎙️</div><div><h2>Shadowing · Nhận diện lời đọc</h2><p>Nghe mẫu, rồi đọc lại để so sánh với câu gốc.</p></div></div><div class="hs7-studio-select hs68-options">'+select('lang','Giọng tiếng Anh',[['en-US','Mỹ (US)'],['en-GB','Anh (UK)'],['en-AU','Úc (AU)']],this.lang)+select('scope','Nội dung luyện',[['sentence','Cả câu'],...(st.show?[['segment','Cụm đang chọn']]:[])],st.show?this.scope:'sentence')+'</div><div class="hs68-reference"><small>Câu cần đọc</small><p>'+ (st.show||r?esc(target):'Câu mẫu đang ẩn. Nghe trước hoặc hiện câu mẫu để đọc theo.')+'</p><div class="hs7-actions">'+this.button('sample','Nghe mẫu',false,busy||st.playing||st.recording||st.pending)+(!st.show?this.button('reveal','Hiện câu mẫu',false,busy):'')+'</div></div><div class="hs68-controls hs7-actions">'+this.button('start',busy?'Đang nhận diện…':'Bắt đầu nhận diện',true,busy||unsupported||st.recording||st.pending||size>this.maxWords||!size)+this.button('stop','Kết thúc & đối chiếu',false,!busy||!!this.run?.stopping)+ (busy?this.button('cancel','Hủy'):r?this.button('clear','Xóa kết quả'):'')+'</div><div class="hs68-state" role="status" aria-live="polite">'+esc(this.message||(unsupported?'Thiết bị chưa hỗ trợ nhận diện. Thử Chrome hoặc Edge.':size>this.maxWords?'Chọn cụm ngắn hơn trong transcript để luyện.':'Sẵn sàng · tối đa 60 giây mỗi lượt.'))+'</div><div class="hs68-live"><small>'+ (busy?'Lời đọc đang nhận diện':'Lời đọc được nhận diện')+'</small><p id="hs68-live">'+esc(busy?[this.run.final,this.run.interim].filter(Boolean).join(' ')||'Đang chờ giọng đọc…':r?.spoken||'Chưa có lời đọc.')+'</p></div>'+
          (r?'<div class="hs68-result"><div class="hs68-score"><div class="hs68-ring" style="--hs68-score:'+r.score+'%"><strong>'+r.score+'<small>%</small></strong></div><div><h3>Độ khớp nội dung</h3><p>'+r.matched+'/'+r.total+' từ khớp · '+r.replaced+' từ khác · '+r.missing+' từ thiếu · '+r.extra+' từ thừa</p><small>Điểm dựa trên số lỗi thêm, thiếu hoặc thay từ; không phải điểm phát âm.</small></div></div><h3>Đối chiếu từng từ</h3><div class="hs68-words">'+tokens+'</div><div class="hs68-legend"><span data-kind="match">✓ Khớp</span><span data-kind="replace">≠ Khác</span><span data-kind="missing">− Thiếu</span><span data-kind="extra">+ Thừa</span></div><p class="hs7-help">Dấu câu, chữ hoa/thường và một số dạng viết tắt được chuẩn hóa. Nhận diện có thể sai do giọng đọc, tiếng ồn hoặc kết nối.</p></div>':'')+
          '<p class="hs7-help">Nhận diện có thể gửi âm thanh đến dịch vụ của trình duyệt. HENGLISH không lưu âm thanh hay kết quả nhận diện lên hệ thống. Muốn nghe lại giọng mình, hãy dùng chế độ thu âm riêng bên dưới.</p></section>';
        }
      };
return HS68Shadow;
}
