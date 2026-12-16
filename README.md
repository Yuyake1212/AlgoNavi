# AlgoNavi

Competitive Programming Toolkit and Learning Platform.

AtCoder・競技プログラミングの学習とコンテスト準備を支援するWebアプリです。

## Features

- アルゴリズム診断（質問形式・問題文分析） — planned
- Python / C++ コード実行環境 — planned
- アルゴリズム図鑑 — foundation
- コンテスト用テンプレート・チートシート — planned
- Firebase Authenticationによるメールアドレス登録・ログイン
- Cloud Firestoreによるユーザー別データ同期
- ブラウザ内への設定・コード保存（未ログイン時）

## Tech stack

- HTML / CSS / JavaScript
- GitHub Pages
- LocalStorage（初期版）
- Firebase Authentication / Cloud Firestore（Spark無料プラン）

## Firebase setup

See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) for project setup, authentication, Firestore rules, and GitHub Pages authorized domain.

Before account features work, replace the placeholder values in `js/firebase-config.js` with your Firebase Web app config and publish the Firestore rules from `firestore.rules`.

## Development

1. GitHub Pagesで公開
2. アルゴリズム診断
3. Python / C++ 実行環境
4. アルゴリズム解説・コード例の拡充

## Note

STEP 1 is the UI foundation. The code editor UI is not an execution environment yet; execution will be added in a later step.
