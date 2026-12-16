import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, sendPasswordResetEmail, onAuthStateChanged, updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = Boolean(
  firebaseConfig?.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY" &&
  firebaseConfig?.authDomain && firebaseConfig?.projectId && firebaseConfig.projectId !== "YOUR_PROJECT_ID" &&
  firebaseConfig?.appId && firebaseConfig.appId !== "YOUR_APP_ID"
);
const $ = (selector) => document.querySelector(selector);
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
const syncStatus = $("#syncStatus");

let mode = "login";
let auth = null;
let db = null;
let currentUser = null;
let saveTimer = null;
let applyingRemote = false;
let profileAvatarData = "";

function setMessage(text, error = false) {
  message.textContent = text;
  message.classList.toggle("error", error);
}
function setSyncStatus(text, failed = false) {
  if (!syncStatus) return;
  syncStatus.lastChild.textContent = " " + text;
  syncStatus.classList.toggle("sync-error", failed);
}
function setMode(next) {
  mode = next;
  $("#accountTitle").textContent = next === "register" ? "アカウントを作成" : "ログイン";
  $("#accountLead").textContent = next === "register"
    ? "AlgoNaviをどの端末からでも使えるようにします。"
    : "アカウントにログインして学習データを同期します。";
  submit.textContent = next === "register" ? "アカウントを作成" : "ログイン";
  $("#displayNameField").hidden = next !== "register";
  $("#accountPassword").autocomplete = next === "register" ? "new-password" : "current-password";
  $("#switchAccountMode").textContent = next === "register"
    ? "すでにアカウントをお持ちの方はこちら"
    : "初めての方はこちら";
  setMessage("");
}
function openAccount() {
  if (!dialog.open) dialog.showModal();
  setMode("login");
  if (!configured || !auth) {
    setMessage("Firebaseの初期化ができていません。設定と接続状態を確認してください。", true);
  }
}
function showAccount(user) {
  const signedIn = Boolean(user);
  accountName.textContent = signedIn ? (user.displayName || user.email?.split("@")[0] || "ユーザー") : "ログイン / 登録";
  if (signedIn && profileAvatarData) {
    accountAvatar.innerHTML = "";
    const avatarImage = document.createElement("img");
    avatarImage.src = profileAvatarData;
    avatarImage.alt = "プロフィール画像";
    accountAvatar.append(avatarImage);
  } else {
    accountAvatar.textContent = signedIn
      ? (user.displayName || user.email || "U").trim().slice(0, 1).toUpperCase()
      : "↗";
  }
  renderProfileAvatarPreview();
  accountButton.classList.toggle("signed-in", signedIn);
  accountButton.setAttribute("aria-label", signedIn ? "アカウントメニュー" : "ログイン / 登録");
  logoutButton.hidden = !signedIn;
  $("#menuUserName").textContent = signedIn ? (user.displayName || "ユーザー") : "ゲスト";
  $("#menuUserEmail").textContent = signedIn ? (user.email || "メールアドレス未設定") : "ログインしていません";
}
function localSnapshot() {
  const keys = ["algonavi-theme", "algonavi-code", "algonavi-stdin", "algonavi-language", "algonavi-atcoder"];
  return Object.fromEntries(keys.filter(key => localStorage.getItem(key) !== null)
    .map(key => [key, localStorage.getItem(key)]));
}
async function syncLocalToCloud() {
  if (!currentUser || applyingRemote || !db) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await setDoc(doc(db, "users", currentUser.uid, "private", "appData"), {
        data: localSnapshot(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      setSyncStatus("クラウド同期済み");
    } catch (error) {
      console.error("AlgoNavi sync failed:", error);
      setSyncStatus("同期エラー", true);
    }
  }, 650);
}
async function loadCloudData(user) {
  const ref = doc(db, "users", user.uid, "private", "appData");
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    await setDoc(ref, { data: localSnapshot(), updatedAt: serverTimestamp() });
  } else {
    const remoteData = snapshot.data().data || {};
    const allowed = ["algonavi-theme", "algonavi-code", "algonavi-stdin", "algonavi-language", "algonavi-atcoder"];
    applyingRemote = true;
    try {
      Object.entries(remoteData).forEach(([key, value]) => {
        if (allowed.includes(key) && typeof value === "string") localStorage.setItem(key, value);
      });
    } finally {
      applyingRemote = false;
    }
    window.dispatchEvent(new CustomEvent("algonavi:cloud-loaded"));
  }
  setSyncStatus("クラウド同期済み");
}
function errorMessage(error) {
  const messages = {
    "auth/email-already-in-use": "このメールアドレスはすでに登録されています。",
    "auth/invalid-email": "メールアドレスの形式を確認してください。",
    "auth/weak-password": "パスワードは6文字以上にしてください。",
    "auth/invalid-credential": "メールアドレスまたはパスワードが正しくありません。",
    "auth/user-not-found": "このメールアドレスのアカウントが見つかりません。",
    "auth/wrong-password": "パスワードが正しくありません。",
    "auth/network-request-failed": "通信に失敗しました。ネットワークを確認してください。",
    "auth/too-many-requests": "試行回数が多すぎます。しばらく待ってからお試しください。",
    "auth/operation-not-allowed": "Firebase Consoleでメール/パスワード認証を有効にしてください。",
    "auth/unauthorized-domain": "Firebase Authenticationの承認済みドメインに yuyake1212.github.io を追加してください。",
    "permission-denied": "Firestoreのルールで拒否されました。firestore.rulesを公開してください。"
  };
  return messages[error.code] || error.message || "予期しないエラーが発生しました。";
}

window.addEventListener("algonavi:local-change", syncLocalToCloud);

const profileDialog = $("#profileSettingsDialog");
const profileForm = $("#profileSettingsForm");
const profileMessage = $("#profileSettingsMessage");
const avatarInput = $("#profileAvatarInput");
const avatarPreview = $("#profileAvatarPreview");
function renderProfileAvatarPreview() {
  if (!avatarPreview) return;
  avatarPreview.innerHTML = "";
  if (profileAvatarData) {
    const img = document.createElement("img");
    img.src = profileAvatarData;
    img.alt = "選択中のプロフィール画像";
    avatarPreview.append(img);
  } else {
    const fallback = document.createElement("span");
    fallback.textContent = (currentUser?.displayName || currentUser?.email || "U").trim().slice(0, 1).toUpperCase();
    avatarPreview.append(fallback);
  }
}
avatarInput.addEventListener("change", () => {
  const file = avatarInput.files?.[0];
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    profileMessage.textContent = "JPEG・PNG・WebP画像を選択してください。";
    profileMessage.classList.add("error");
    avatarInput.value = "";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    profileMessage.textContent = "画像は5MB以下にしてください。";
    profileMessage.classList.add("error");
    avatarInput.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const source = new Image();
    source.onload = () => {
      const canvas = document.createElement("canvas");
      const edge = 160;
      const scale = Math.min(1, edge / Math.max(source.width, source.height));
      canvas.width = Math.max(1, Math.round(source.width * scale));
      canvas.height = Math.max(1, Math.round(source.height * scale));
      const context = canvas.getContext("2d");
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL("image/jpeg", 0.72);
      if (compressed.length > 150000) {
        profileMessage.textContent = "画像を圧縮できませんでした。別の画像を選んでください。";
        profileMessage.classList.add("error");
        return;
      }
      profileAvatarData = compressed;
      renderProfileAvatarPreview();
      profileMessage.textContent = "画像を選択しました。変更を保存してください。";
      profileMessage.classList.remove("error");
    };
    source.onerror = () => {
      profileMessage.textContent = "画像を読み込めませんでした。";
      profileMessage.classList.add("error");
    };
    source.src = reader.result;
  };
  reader.readAsDataURL(file);
});
$("#profileAvatarRemove").addEventListener("click", () => {
  profileAvatarData = "";
  avatarInput.value = "";
  renderProfileAvatarPreview();
  profileMessage.textContent = "画像を削除する準備ができました。変更を保存してください。";
  profileMessage.classList.remove("error");
});
function openProfileSettings() {
  if (!currentUser) return openAccount();
  $("#profileDisplayName").value = currentUser.displayName || "";
  $("#profileEmail").value = currentUser.email || "";
  avatarInput.value = "";
  renderProfileAvatarPreview();
  $("#profileTheme").value = localStorage.getItem("algonavi-theme") || "light";
  profileMessage.textContent = "";
  profileMessage.classList.remove("error");
  accountMenu.hidden = true;
  if (!profileDialog.open) profileDialog.showModal();
}
$("#profileSettingsButton").addEventListener("click", openProfileSettings);
$("#profileSettingsClose").addEventListener("click", () => profileDialog.close());
profileDialog.addEventListener("click", event => {
  if (event.target === profileDialog) profileDialog.close();
});
profileForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser || !auth) return;
  const displayName = $("#profileDisplayName").value.trim();
  const theme = $("#profileTheme").value;
  const save = $("#profileSettingsSave");
  save.disabled = true;
  profileMessage.textContent = "保存しています…";
  profileMessage.classList.remove("error");
  try {
    await updateProfile(currentUser, { displayName });
    await setDoc(doc(db, "users", currentUser.uid, "private", "profile"), { avatarData: profileAvatarData, displayName, updatedAt: serverTimestamp() }, { merge: true });
    await currentUser.reload();
    currentUser = auth.currentUser;
    localStorage.setItem("algonavi-theme", theme);
    document.body.classList.toggle("dark", theme === "dark");
    showAccount(currentUser);
    window.dispatchEvent(new CustomEvent("algonavi:local-change"));
    profileMessage.textContent = "設定を保存しました。";
    setSyncStatus("設定を保存しました");
  } catch (error) {
    console.error("Profile settings update failed:", error);
    profileMessage.textContent = errorMessage(error);
    profileMessage.classList.add("error");
  } finally {
    save.disabled = false;
  }
});
$("#menuAtcoderButton").addEventListener("click", () => {
  accountMenu.hidden = true;
  document.querySelector('[data-page="profile"]')?.click();
});
$("#menuThemeButton").addEventListener("click", () => {
  accountMenu.hidden = true;
  document.body.classList.toggle("dark");
  localStorage.setItem("algonavi-theme", document.body.classList.contains("dark") ? "dark" : "light");
  window.dispatchEvent(new CustomEvent("algonavi:local-change"));
});
accountButton.addEventListener("click", () => {
  if (!currentUser) openAccount();
  else accountMenu.hidden = !accountMenu.hidden;
});
document.addEventListener("click", event => {
  if (!accountMenu.contains(event.target) && !accountButton.contains(event.target)) accountMenu.hidden = true;
});
$("#accountClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
$("#switchAccountMode").addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!auth || !db) {
    setMessage("Firebaseに接続できていません。Firebase設定・Authentication・Firestoreを確認してください。", true);
    return;
  }
  const email = $("#accountEmail").value.trim();
  const password = $("#accountPassword").value;
  submit.disabled = true;
  setMessage(mode === "register" ? "アカウントを作成しています…" : "ログインしています…");
  try {
    if (mode === "register") {
      const displayName = $("#displayName").value.trim();
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) await updateProfile(credential.user, { displayName });
      try {
        await setDoc(doc(db, "users", credential.user.uid), {
          displayName: displayName || email.split("@")[0],
          email,
          createdAt: serverTimestamp()
        }, { merge: true });
      } catch (profileError) {
        console.warn("Profile document could not be saved; authentication account was created:", profileError);
      }
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    form.reset();
    dialog.close();
    setSyncStatus("ログイン確認中…");
  } catch (error) {
    console.error("AlgoNavi authentication failed:", error);
    setMessage(errorMessage(error), true);
  } finally {
    submit.disabled = false;
  }
});

resetButton.addEventListener("click", async () => {
  const email = $("#accountEmail").value.trim();
  if (!email) {
    setMessage("先にメールアドレスを入力してください。", true);
    $("#accountEmail").focus();
    return;
  }
  if (!auth) return setMessage("Firebaseに接続できていません。", true);
  try {
    await sendPasswordResetEmail(auth, email);
    setMessage("パスワード再設定メールを送信しました。受信トレイを確認してください。");
  } catch (error) {
    setMessage(errorMessage(error), true);
  }
});
logoutButton.addEventListener("click", async () => {
  accountMenu.hidden = true;
  if (!auth) return;
  try {
    await signOut(auth);
    setSyncStatus("端末内保存");
  } catch (error) {
    console.error("AlgoNavi sign out failed:", error);
    setMessage(errorMessage(error), true);
  }
});

setMode("login");
showAccount(null);
if (!configured) {
  submit.disabled = true;
  setMessage("Firebase設定が不足しています。js/firebase-config.jsを確認してください。", true);
  setSyncStatus("Firebase設定が必要", true);
} else {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    submit.disabled = false;
    onAuthStateChanged(auth, async user => {
      currentUser = user;
      showAccount(user);
      if (user) {
        setSyncStatus("同期中…");
        try {
          await loadCloudData(user);
          const profileSnapshot = await getDoc(doc(db, "users", user.uid, "private", "profile"));
          profileAvatarData = profileSnapshot.exists() && typeof profileSnapshot.data().avatarData === "string" ? profileSnapshot.data().avatarData : "";
          showAccount(user);
          renderProfileAvatarPreview();
        } catch (error) {
          console.error("AlgoNavi cloud load failed:", error);
          setSyncStatus("同期エラー", true);
          window.dispatchEvent(new CustomEvent("algonavi:sync-status", { detail: "同期エラー" }));
        }
      } else {
        profileAvatarData = "";
        showAccount(null);
        setSyncStatus("端末内保存");
      }
    });
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    submit.disabled = true;
    setMessage("Firebaseの初期化に失敗しました: " + errorMessage(error), true);
    setSyncStatus("接続エラー", true);
  }
}
