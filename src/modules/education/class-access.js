// Factory: initialization and patch order are controlled by main.js.
export default function createClassAccess(__hsDeps){
const ClassAccess = {
        tokenKey:'henglish_class_grants_v1', knownKey:'henglish_private_ids_v1', memory:[], pending:false, message:'',
        available(){return __hsDeps.ClassroomTransport.available();},
        read(){if(this.memoryOnly)return this.memory.filter(x=>x.expiresAt>Date.now());try{const value=JSON.parse(sessionStorage.getItem(this.tokenKey)||'[]');return Array.isArray(value)?value.filter(x=>x&&typeof x.token==='string'&&typeof x.classId==='string'&&x.expiresAt>Date.now()):[];}catch(e){return this.memory.filter(x=>x.expiresAt>Date.now());}},
        write(entries){this.memory=entries.slice(0,20);try{sessionStorage.setItem(this.tokenKey,JSON.stringify(this.memory));this.memoryOnly=false;}catch(e){this.memoryOnly=true;}},
        tokens(){return this.read().map(x=>x.token);},
        prune(classes){const ids=new Set(classes.map(c=>c.id));this.write(this.read().filter(x=>ids.has(x.classId)));},
        knownPrivate(){const ids=__hsDeps.StorageService.read(this.knownKey,[]);return Array.isArray(ids)?ids:[];},
        rpc(name,...args){return __hsDeps.ClassroomTransport.rpc(name,args,65000);},
        messageKind:'',memoryOnly:false,
        async join(key){
          if(this.pending)return;
          this.pending=true;this.messageKind='pending';this.message='Đang xác minh và tải nội dung lớp…';__hsDeps.StudyUI.classStatus();
          const slow=setTimeout(()=>{if(this.pending){this.message='Đang chuẩn bị bài học của lớp. Vui lòng chờ thêm…';__hsDeps.StudyUI.classStatus();}},6500);
          try{
            const res=await this.rpc('enrollClass',String(key).normalize('NFKC').trim(),this.tokens(),true);
            if(!res||!res.ok){this.messageKind='error';this.message=__hsDeps.LearnerMessages.classFailure(res);return;}
            const entries=this.read().filter(x=>x.classId!==res.classId);entries.unshift({classId:res.classId,token:res.token,expiresAt:res.expiresAt});this.write(entries);
            if(res.payload&&Array.isArray(res.payload.courses)){++__hsDeps.DataService.requestId;__hsDeps.AppState.data.syncing=false;__hsDeps.AppState.data.slow=false;__hsDeps.DataService.applyPayload(res.payload,'gas');}
            else await __hsDeps.DataService.load(false);
            if((__hsDeps.AppState.data.classes||[]).some(c=>c.id===res.classId)){
              this.messageKind='success';this.message='Đã tham gia '+res.className+'.';(0,__hsDeps.showToast)('Đã tham gia lớp',res.className);
            }else{this.messageKind='error';this.message='Mã lớp đã được xác nhận nhưng nội dung chưa sẵn sàng. Vui lòng thử lại.';}
          }catch(e){this.messageKind='error';this.message=__hsDeps.LearnerMessages.classConnection;}
          finally{
            clearTimeout(slow);this.pending=false;
            if(__hsDeps.AppState.currentView==='classes'){if(this.messageKind==='success')__hsDeps.UIEngine.render();else __hsDeps.StudyUI.classStatus();}
            else if(__hsDeps.AppState.currentView!=='dictation')__hsDeps.UIEngine.updateSidebarBadges();
          }
        },
        async leave(id){
          if(this.pending)return;
          this.pending=true;this.messageKind='pending';this.message='Đang rời lớp…';__hsDeps.StudyUI.classStatus();
          try{this.write(this.read().filter(x=>x.classId!==id));await __hsDeps.DataService.load(false);this.messageKind='success';this.message='Đã rời lớp học.';}
          catch(e){this.messageKind='error';this.message='Chưa thể cập nhật lớp học. Vui lòng thử lại.';}
          finally{this.pending=false;if(__hsDeps.AppState.currentView==='classes')__hsDeps.UIEngine.render();}
        }
      };
return ClassAccess;
}
