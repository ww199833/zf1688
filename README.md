# 簡約商品站

Flask 小型購物網站，支援商品展示、分類篩選、訂單填寫、後台管理。

## 安裝與執行

```bash
pip install -r requirements.txt
python app.py
```

然後打開瀏覽器進入 http://localhost:5000

## 預設帳號

- 帳號：`admin`
- 密碼：`123456`

## 環境變數

- `SECRET_KEY`：Session 加密金鑰（預設自動生成）
- `FLASK_DEBUG`：設為 `True` 開啟 debug 模式（預設關閉）

```bash
FLASK_DEBUG=True python app.py
```

## 專案結構

```
.
app.py              # 主程式
templates/          # HTML 模板
  index.html        # 首頁
  goods.html        # 商品列表
  intro.html        # 關於我們
  buy.html          # 填寫訂單
  admin_login.html  # 後台登入
  admin_home.html   # 後台首頁
  admin_goods.html  # 商品管理
  admin_orders.html # 訂單管理
static/
  uploads/          # 上傳資料夾
shop.db             # SQLite 資料庫（自動建立）
```

## 主要修正

- 密碼改用 `werkzeug.security` hash 儲存
- 後台全部加 `@login_required` 驗證
- Debug mode 從環境變數控制，不再寫死
