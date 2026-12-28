// Firebase 網頁設定（和番茄園讀書社、歷史、地理同一個專案）。這些值本來就是公開的，
// 誰能讀寫由 Firestore 規則決定（civicsRecords/{uid}：只有本人）。
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBi_Zo3JzHlVofpDhYSWrcnSnqtGUqtmEw",
  authDomain: "tomato-garden-study.firebaseapp.com",
  projectId: "tomato-garden-study",
  storageBucket: "tomato-garden-study.firebasestorage.app",
  messagingSenderId: "271152568516",
  appId: "1:271152568516:web:6f00643b746b039bb31191",
  googleClientId: "271152568516-gr6vaf1f3bgb9391514qeetsrv02r0v2.apps.googleusercontent.com" // iPhone、iPad 登入用，和歷史、數學同一個
};
