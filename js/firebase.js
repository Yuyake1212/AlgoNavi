import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, sendPasswordResetEmail, onAuthStateChanged, updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = firebaseConfig.apiKey !== "YOUR_API_KEY"
  && firebaseConfig.projectId !== "YOUR_PROJECT_ID"
  && firebaseConfig.appId !== "YOUR_APP_ID";

const $ = (s) => document.querySelector(s);
const dialog = $("#accountDialog");
const form = $("#accountForm");
const message = $("#accountMessage");
const submit = $("#accountSubmit");
const accountButton = $("#accountButton");
const accountName = $("#accountName");
const accountAvatar = $("#accountAvatar");
const accountMenu = $("#accountMenu");
const logoutButton = $("#logoutButton");
const resetButton = $("#resetPasswordButton");
const openAccount = () => { dialog.showModal(); setMode("login"); if (!configured) setMessage("先にFirebaseの設定を完了してください。手順は FIREBASE_SETUP.md にあります。",true); };
let mode = "login";
let auth = null;
let db = null;
let currentUser = null;
let saveTimer = null;
let applyingRemote = false;

function setMessage(text, error = false) {
  message.textContent = text;
  message.classList.toggle("error", error);
}
function setMode(next) {
  mode = next;
  $("#accountTitle").textContent = next === "register" ? "アカウントを作成" : "ログイン";
  $("#accountLead").textContent = next === "register"
    ? "AlgoNaviをどの端末からでも使えるようにします。"
    : "アカウントにログインして学習データを同期します。";
  $("#accountSubmit").textContent = next === "register" ? "アカウントを作成" : "ログイン";
  $("#displayNameField").hidden = next !== "register";
  $("#switchAccountMode").textContent = next === "register" ? "すでにアカウントをお持ちの方はこちら" : "初めての方はこちら";
  setMessage("");
}
function showAccount(user) {
  accountName.textContent = user ? (user.displayName || user.email.split("@")[0]) : "ログイン";
  accountAvatar.textContent = user ? (user.displayName || user.email).trim().slice(0,1).toUpperCase() : "↗";
  accountButton.classList.toggle("signed-in", !!user);
  accountButton.setAttribute("aria-label", user ? "アカウントメニュー" : "ログイン");
}
function localSnapshot() {
  const keys = ["algonavi-theme","algonavi-code","algonavi-stdin","algonavi-language","algonavi-atcoder"];
  return Object.fromEntries(keys.filter(k => localStorage.getItem(k) !== null).map(k => [k,localStorage.getItem(k)]));
}
async function syncLocalToCloud() {
  if (!currentUser || applyingRemote || !db) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await setDoc(doc(db,"users",currentUser.uid,"private","appData"), {
        data: localSnapshot(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      window.dispatchEvent(new CustomEvent("algonavi:sync-status",{detail:"同期済み"}));
    } catch (error) {
      console.error("AlgoNavi sync failed:",error);
      window.dispatchEvent(new CustomEvent("algonavi:sync-status",{detail:"同期できませんでした"}));
    }
  },700);
}
async function loadCloudData(user) {
  const ref = doc(db,"users",user.uid,"private","appData");
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref,{data:localSnapshot(),updatedAt:serverTimestamp()});
    return;
  }
  const data = snap.data().data || {};
  applyingRemote = true;
  Object.entries(data).forEach(([key,value]) => {
    if (["algonavi-theme","algonavi-code","algonavi-stdin","algonavi-language","algonavi-atcoder"].includes(key) && typeof value === "string") {
      localStorage.setItem(key,value);
    }
  });
  applyingRemote = false;
  window.dispatchEvent(new CustomEvent("algonavi:cloud-loaded"));
}
window.addEventListener("algonavi:local-change",syncLocalToCloud);

accountButton.addEventListener("click",() => {
  if (!currentUser) openAccount();
  else accountMenu.hidden = !accountMenu.hidden;
});
document.addEventListener("click",e => {
  if (!accountMenu.contains(e.target) && !accountButton.contains(e.target)) accountMenu.hidden = true;
});
$("#accountClose").addEventListener("click",() => dialog.close());
$("#switchAccountMode").addEventListener("click",() => setMode(mode === "login" ? "register" : "login"));
form.addEventListener("submit",async e => {
  e.preventDefault();
  if (!auth) return;
  const email = $("#accountEmail").value.trim();
  const password = $("#accountPassword").value;
  submit.disabled = true;
  setMessage(mode === "register" ? "アカウントを作成しています…" : "ログインしています…");
  try {
    if (mode === "register") {
      const name = $("#displayName").value.trim();
      const credential = await createUserWithEmailAndPassword(auth,email,password);
      if (name) await updateProfile(credential.user,{displayName:name});
      await setDoc(doc(db,"users",credential.user.uid),{
        displayName:name || email.split("@")[0],
        email,
        createdAt:serverTimestamp()
      },{merge:true});
      await loadCloudData(credential.user);
    } else {
      await signInWithEmailAndPassword(auth,email,password);
    }
    dialog.close();
    form.reset();
  } catch (error) {
    const messages = {
      "auth/email-already-in-use":"このメールアドレスはすでに登録されています。",
      "auth/invalid-email":"メールアドレスの形式を確認してください。",
      "auth/weak-password":"パスワードは6文字以上にしてください。",
      "auth/invalid-credential":"メールアドレスまたはパスワードが正しくありません。",
      "auth/network-request-failed":"通信に失敗しました。ネットワークを確認してください。",
      "auth/too-many-requests":"試行回数が多すぎます。しばらく待ってからお試しください。"
    };
    setMessage(messages[error.code] || "処理に失敗しました: " + error.message,true);
  } finally { submit.disabled = false; }
});
resetButton.addEventListener("click",async () => {
  const email = $("#accountEmail").value.trim();
  if (!email) return setMessage("先にメールアドレスを入力してください。",true);
  try {
    await sendPasswordResetEmail(auth,email);
    setMessage("パスワード再設定メールを送信しました。");
  } catch (error) { setMessage("メールを送信できませんでした: "+error.message,true); }
});
logoutButton.addEventListener("click",async () => {
  accountMenu.hidden = true;
  if (auth) await signOut(auth);
});
if (!configured) {
  showAccount(null);
  accountButton.title = "Firebase設定が必要です";
  submit.disabled = true;
  setMessage("Firebaseの設定がまだ完了していません。");
} else {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    onAuthStateChanged(auth,async user => {
      currentUser = user;
      showAccount(user);
      logoutButton.hidden = !user;
      if (user) {
        try {
          await loadCloudData(user);
          window.dispatchEvent(new CustomEvent("algonavi:sync-status",{detail:"クラウド同期"}));
        } catch (error) {
          console.error("AlgoNavi cloud load failed:",error);
          window.dispatchEvent(new CustomEvent("algonavi:sync-status",{detail:"同期エラー"}));
        }
      } else {
        window.dispatchEvent(new CustomEvent("algonavi:sync-status",{detail:"端末内保存"}));
      }
    });
  } catch (error) {
    console.error("Firebase initialization failed:",error);
    setMessage("Firebaseの初期化に失敗しました。設定内容を確認してください。",true);
  }
}
