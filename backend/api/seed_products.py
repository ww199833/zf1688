#!/usr/bin/env python3
"""
批量建立子類目產品腳本
使用 Python 標準庫（urllib + zlib）實現，無需 pip install
"""
import json
import time
import os
import zlib
import struct
import http.cookiejar
import urllib.request
import urllib.parse

BASE_URL = "http://localhost:5001"
COOKIE_FILE = "/tmp/cookies.txt"

# ─── PNG 編碼器 ──────────────────────────────────────────────────────────────
W, H = 800, 800

def _png_chunk(chunk_type, data):
    chunk_len = struct.pack(">I", len(data))
    chunk_crc = struct.pack(">I", zlib.crc32(chunk_type + data) & 0xffffffff)
    return chunk_len + chunk_type + data + chunk_crc

def write_png(raw_rgb, width, height):
    rows = []
    for y in range(height):
        row = bytes([0] + list(raw_rgb[y * width * 3:(y + 1) * width * 3]))
        rows.append(row)
    raw = b"".join(rows)
    compressed = zlib.compress(raw, 6)
    sig = b"\x89PNG\r\n\x1a\n"
    ihdr_data = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return sig + _png_chunk(b"IHDR", ihdr_data) + _png_chunk(b"IDAT", compressed) + _png_chunk(b"IEND", b"")

def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

FONT_5x7 = {
    "0":[0x7c,0x8a,0x92,0xa2,0x7c],"1":[0x44,0xc4,0x44,0x44,0x7c],
    "2":[0x7c,0x82,0x7c,0x40,0xfe],"3":[0x7c,0x82,0x7c,0x82,0x7c],
    "4":[0x8a,0x92,0xfe,0x10,0x10],"5":[0xfe,0x80,0xfc,0x02,0x7c],
    "6":[0x7c,0x80,0xfe,0x82,0x7c],"7":[0xfe,0x02,0x04,0x08,0x08],
    "8":[0x7c,0x82,0x7c,0x82,0x7c],"9":[0x7c,0x82,0x7e,0x02,0x7c],
    " ":[0x00,0x00,0x00,0x00,0x00],
    "A":[0x7e,0x90,0x90,0x90,0x7e],"B":[0xfc,0x82,0xfc,0x82,0xfc],
    "C":[0x7c,0x82,0x82,0x82,0x7c],"D":[0xfc,0x82,0x82,0x82,0xfc],
    "E":[0xfe,0x80,0xfc,0x80,0xfe],"F":[0xfe,0x80,0xfc,0x80,0x80],
    "G":[0x7c,0x82,0x8e,0x82,0x7c],"H":[0x82,0x82,0xfe,0x82,0x82],
    "I":[0x7c,0x10,0x10,0x10,0x7c],"J":[0x7e,0x08,0x08,0x88,0x70],
    "K":[0x82,0x84,0xf8,0x84,0x82],"L":[0x80,0x80,0x80,0x80,0xfe],
    "M":[0x82,0xc6,0xaa,0x92,0x82],"N":[0x82,0xc2,0xa2,0x92,0x8a],
    "O":[0x7c,0x82,0x82,0x82,0x7c],"P":[0xfc,0x82,0xfc,0x80,0x80],
    "Q":[0x7c,0x82,0x8a,0x84,0x7a],"R":[0xfc,0x82,0xfc,0x84,0x82],
    "S":[0x7c,0x80,0x7c,0x02,0x7c],"T":[0xfe,0x10,0x10,0x10,0x10],
    "U":[0x82,0x82,0x82,0x82,0x7c],"V":[0x82,0x82,0x44,0x44,0x38],
    "W":[0x82,0x82,0x92,0xaa,0x44],"X":[0x82,0x44,0x38,0x44,0x82],
    "Y":[0x82,0x44,0x38,0x10,0x10],"Z":[0xfe,0x04,0x08,0x10,0xfe],
    "a":[0x00,0x7c,0x06,0x7e,0x82],"b":[0x80,0x80,0xfc,0x82,0xfc],
    "c":[0x00,0x7c,0x80,0x80,0x7c],"d":[0x02,0x02,0x7e,0x82,0x7e],
    "e":[0x00,0x7c,0x8e,0x80,0x7c],"f":[0x7c,0x80,0xf8,0x80,0x80],
    "g":[0x00,0x7e,0x82,0x7e,0x02,0x7c],"h":[0x80,0x80,0xfc,0x82,0x82],
    "i":[0x10,0x00,0x30,0x10,0x10],"k":[0x80,0x84,0xf8,0x84,0x82],
    "l":[0x30,0x10,0x10,0x10,0x10],"m":[0x00,0xd6,0x92,0x92,0x82],
    "n":[0x00,0xfc,0x82,0x82,0x82],"o":[0x00,0x7c,0x82,0x82,0x7c],
    "p":[0x00,0xfc,0x82,0xfc,0x80],"q":[0x00,0x7e,0x82,0x7e,0x02],
    "r":[0x00,0xfc,0x82,0x80,0x80],"s":[0x00,0x7c,0x80,0x7c,0x02],
    "t":[0x10,0x7c,0x10,0x10,0x08],"u":[0x00,0x82,0x82,0x86,0x7c],
    "v":[0x00,0x82,0x44,0x44,0x38],"w":[0x00,0x82,0x92,0xaa,0x44],
    "x":[0x00,0x82,0x44,0x28,0x82],"y":[0x00,0x82,0x7e,0x02,0x7c],
    "z":[0x00,0xfe,0x04,0x08,0xfe],
    "#":[0x54,0xfe,0x54,0xfe,0x54],"-":[0x00,0x00,0x7c,0x00,0x00],
    "/":[0x20,0x10,0x08,0x04,0x02],
}

def draw_pixel_text(img_rgb, text, cx, cy, color, scale=4):
    total_w = len(text) * 6 * scale
    start_x = cx - total_w // 2
    y = cy - (7 * scale) // 2
    for ch in text:
        bitmap = FONT_5x7.get(ch, FONT_5x7.get(ch.upper(), FONT_5x7[" "]))
        for col in range(5):
            bits = bitmap[col] if col < len(bitmap) else 0
            for row in range(7):
                bit_pos = 4 - row
                if (bits >> (6 - row)) & 1:
                    for sy in range(scale):
                        for sx in range(scale):
                            px = start_x + col * scale + sx
                            py = y + row * scale + sy
                            if 0 <= px < W and 0 <= py < H:
                                idx = (py * W + px) * 3
                                img_rgb[idx:idx+3] = color
        start_x += 6 * scale

def draw_circle_stroke(img_rgb, cx, cy, r, color, width=3):
    r2_inner = (r - width) * (r - width)
    r2_outer = (r + width) * (r + width)
    for dy in range(-r - width, r + width + 1):
        for dx in range(-r - width, r + width + 1):
            d2 = dx * dx + dy * dy
            if r2_inner <= d2 <= r2_outer:
                px, py = cx + dx, cy + dy
                if 0 <= px < W and 0 <= py < H:
                    idx = (py * W + px) * 3
                    img_rgb[idx:idx+3] = color

def draw_line(img_rgb, x1, y1, x2, y2, color, width=2):
    dx = abs(x2 - x1); dy = abs(y2 - y1)
    sx = 1 if x1 < x2 else -1; sy = 1 if y1 < y2 else -1
    err = dx - dy
    while True:
        for wy in range(-width//2, width//2 + 1):
            for wx in range(-width//2, width//2 + 1):
                nx, ny = x1 + wx, y1 + wy
                if 0 <= nx < W and 0 <= ny < H:
                    idx = (ny * W + nx) * 3
                    img_rgb[idx:idx+3] = color
        if x1 == x2 and y1 == y2:
            break
        e2 = 2 * err
        if e2 > -dy: err -= dy; x1 += sx
        if e2 < dx: err += dx; y1 += sy

def generate_product_png(cat_name, prod_name, seq, color_idx):
    bg, fg, dim = COLORS[color_idx % len(COLORS)]
    img = bytearray(W * H * 3)
    for i in range(W * H): img[i*3:i*3+3] = bg
    draw_circle_stroke(img, W//2, H//2, 230, dim, 3)
    draw_circle_stroke(img, W//2, H//2, 330, dim, 2)
    draw_circle_stroke(img, W//2, H//2, 420, dim, 2)
    draw_line(img, W//4, H//2 - 30, 3*W//4, H//2 - 30, dim, 2)
    draw_pixel_text(img, cat_name[:8], W//2, H//2 - 110, fg, 5)
    draw_pixel_text(img, prod_name[:8], W//2, H//2 + 20, fg, 5)
    draw_pixel_text(img, f"#{seq}", W//2, H//2 + 130, dim, 4)
    return write_png(bytes(img), W, H)

# 配色
COLORS = [
    (hex_to_rgb("#FF6B6B"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#CC5555")),
    (hex_to_rgb("#4ECDC4"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#3AA3A0")),
    (hex_to_rgb("#45B7D1"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#3594AD")),
    (hex_to_rgb("#96CEB4"), hex_to_rgb("#2D3436"), hex_to_rgb("#7AA999")),
    (hex_to_rgb("#FFEAA7"), hex_to_rgb("#2D3436"), hex_to_rgb("#D9C48A")),
    (hex_to_rgb("#DDA0DD"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#BB88BB")),
    (hex_to_rgb("#98D8C8"), hex_to_rgb("#2D3436"), hex_to_rgb("#7FB4A8")),
    (hex_to_rgb("#F7DC6F"), hex_to_rgb("#2D3436"), hex_to_rgb("#D1B85C")),
    (hex_to_rgb("#BB8FCE"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#9A77AA")),
    (hex_to_rgb("#85C1E9"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#6D9CC4")),
    (hex_to_rgb("#F8B500"), hex_to_rgb("#2D3436"), hex_to_rgb("#D19A00")),
    (hex_to_rgb("#E74C3C"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#C43E31")),
    (hex_to_rgb("#2ECC71"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#25A85C")),
    (hex_to_rgb("#3498DB"), hex_to_rgb("#FFFFFF"), hex_to_rgb("#2B7FB8")),
]

# ─── HTTP 用 urllib ───────────────────────────────────────────────────────────
class CookieSession:
    def __init__(self, cookie_file):
        self.cookie_file = cookie_file
        self.cookie_jar = http.cookiejar.MozillaCookieJar(cookie_file)
        if os.path.exists(cookie_file):
            try:
                self.cookie_jar.load(ignore_discard=True, ignore_expires=True)
            except Exception:
                pass
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(self.cookie_jar)
        )

    def post(self, url, data=None, json_data=None, files=None):
        if files:
            # multipart/form-data
            boundary = b'----WebKitFormBoundary' + os.urandom(16)
            body_parts = []
            for name, (filename, content, mime) in files.items():
                body_parts.append(b'--' + boundary)
                body_parts.append(f'Content-Disposition: form-data; name="{name}"; filename="{filename}"'.encode())
                body_parts.append(f'Content-Type: {mime}'.encode())
                body_parts.append(b'')
                body_parts.append(content)
            body_parts.append(b'--' + boundary + b'--')
            body_parts.append(b'')
            body = b'\r\n'.join(body_parts)
            req = urllib.request.Request(url, data=body)
            req.add_header('Content-Type', f'multipart/form-data; boundary={boundary.decode("latin-1")}')
        elif json_data is not None:
            body = json.dumps(json_data).encode()
            req = urllib.request.Request(url, data=body)
            req.add_header('Content-Type', 'application/json')
        elif data:
            body = urllib.parse.urlencode(data).encode()
            req = urllib.request.Request(url, data=body)
        else:
            req = urllib.request.Request(url)

        try:
            resp = self.opener.open(req, timeout=15)
            return resp.read()
        except urllib.error.HTTPError as e:
            return e.read()
        except Exception as e:
            return json.dumps({"error": str(e)}).encode()

    def save_cookies(self):
        try:
            self.cookie_jar.save(ignore_discard=True, ignore_expires=True)
        except Exception:
            pass

def upload_image(session, png_data, filename):
    files = {"file": (filename, png_data, "image/png")}
    resp = session.post(f"{BASE_URL}/api/upload", files=files)
    try:
        result = json.loads(resp)
        url = result.get("url", "")
        if not url:
            print(f"  [DEBUG upload] resp={resp[:100]}")
        return url
    except Exception as e:
        print(f"  [DEBUG upload err] {e} resp={resp[:100]}")
        return ""

def create_product(session, data):
    resp = session.post(f"{BASE_URL}/api/admin/goods", json_data=data)
    try:
        result = json.loads(resp)
        if not result.get("ok"):
            print(f"  [DEBUG product] resp={resp[:200]}")
        return result
    except Exception as e:
        print(f"  [DEBUG product err] {e} resp={resp[:200]}")
        return None

# ─── 產品資料 ────────────────────────────────────────────────────────────────
SUBCATEGORIES = [
    {"id":27,"name":"男生衣服","products":[
        {"name":"簡約白襯衫","price":890,"content":"舒適棉質面料，透氣涼爽，適合日常與正式場合穿著。"},
        {"name":"休閒格紋襯衫","price":780,"content":"經典格紋設計，多色可選，百搭實穿休閒首選。"},
        {"name":"保暖針織毛衣","price":1280,"content":"柔軟羊毛混紡，秋冬必備保暖單品，時尚又舒適。"},
        {"name":"運動機能T恤","price":650,"content":"吸濕排汗面料，彈性佳，適合跑步健身與日常穿著。"},
        {"name":"直筒休閒長褲","price":990,"content":"挺版面料，修身剪裁，商務休閒兩用褲款。"},
        {"name":"刷毛連帽外套","price":1580,"content":"內層刷毛設計，防風保暖，戶外活動必備。"},
        {"name":"短袖POLO衫","price":720,"content":"透氣珠地網眼布，休閒上班兩相宜，多色可選。"},
        {"name":"輕薄防曬外套","price":1150,"content":"UPF50+防曬認證，輕量防水，夏季出遊必備。"},
    ]},
    {"id":28,"name":"女生衣服","products":[
        {"name":"優雅雪紡洋裝","price":1280,"content":"輕盈雪紡面料，飄逸裙擺設計，約會派對首選。"},
        {"name":"顯瘦高腰窄裙","price":890,"content":"高腰剪裁，修飾腰線，A字版型顯瘦效果佳。"},
        {"name":"慵懶法袖上衣","price":680,"content":"時尚法袖設計，純棉舒適透氣，百搭日常款式。"},
        {"name":"針織開衫外套","price":1380,"content":"柔軟針織面料，秋季薄外套，可內搭可外穿。"},
        {"name":"運動健身瑜伽服","price":850,"content":"高彈力四向彈性面料，吸濕排汗，適合各類運動。"},
        {"name":"氣質百褶長裙","price":980,"content":"細膩百褶工藝，垂墜感佳，走動間飄逸動人。"},
        {"name":"蕾絲拼接上衣","price":780,"content":"精緻蕾絲領口與袖口設計，優雅女人味滿分。"},
        {"name":"寬鬆男友風T恤","price":550,"content":"oversized版型，時下流行款式，輕鬆打造街頭風。"},
    ]},
    {"id":25,"name":"男生鞋子","products":[
        {"name":"真皮商務皮鞋","price":2680,"content":"頂級頭層牛皮，舒適內裡，正式場合首選。"},
        {"name":"透氣網面運動鞋","price":1880,"content":"輕量化鞋身，透氣網布，跑步健身最佳伴侶。"},
        {"name":"經典白色帆布鞋","price":890,"content":"永恆經典款式，帆布鞋面，休閒百搭不敗。"},
        {"name":"防滑戶外登山鞋","price":2280,"content":"耐磨橡膠大底，抓地力強，Gore-Tex防水內裡。"},
        {"name":"舒適豆豆懶人鞋","price":1380,"content":"一脚蹬設計，記憶鞋墊，舒適度滿分。"},
        {"name":"潮流厚底休閒鞋","price":1680,"content":"時尚厚底設計，增高显瘦，街頭風格必備。"},
        {"name":"真皮沙漠靴","price":2180,"content":"粗獷美式風格，頭層牛皮，帥氣有型。"},
        {"name":"輕便排水沙灘鞋","price":680,"content":"排水孔設計，快速乾燥，海邊渡假最佳選擇。"},
    ]},
    {"id":26,"name":"女生鞋子","products":[
        {"name":"經典小黑皮鞋","price":2280,"content":"義大利真皮，優雅尖頭設計，職場必備單品。"},
        {"name":"舒適粗跟瑪麗珍","price":1680,"content":"粗跟設計站久不累，復古瑪麗珍款式，甜美可愛。"},
        {"name":"一字帶高跟涼鞋","price":1480,"content":"優雅一字帶設計，修飾腳背線條，約會派對必備。"},
        {"name":"厚底增高運動鞋","price":1880,"content":"隱形增高設計，舒適不累腳，時尚與功能兼具。"},
        {"name":"尖頭細跟高跟鞋","price":1980,"content":"性感尖頭設計，細跟優雅，晚宴派對吸睛焦點。"},
        {"name":"平底樂福鞋","price":1280,"content":"舒適平底，經典樂福款式，通勤日常兩相宜。"},
        {"name":"防水台坡跟鞋","price":1580,"content":"防水台設計穿久不累，坡跟舒適優雅。"},
        {"name":"真皮過膝長靴","price":2880,"content":"彈力絨面設計，修饰腿型，保暖時尚兼具。"},
    ]},
    {"id":20,"name":"男生包包","products":[
        {"name":"商務真皮公事包","price":3280,"content":"頭層牛皮，15.6吋筆電隔層，簡潔大容量設計。"},
        {"name":"防潑水後背包","price":1580,"content":"大學生上班族最愛，多層收納，人體工學背帶。"},
        {"name":"簡約側背包","price":980,"content":"輕巧大容量，斜背/側背兩用，城市通勤首選。"},
        {"name":"真皮腰包","price":1280,"content":"頭層牛皮，多卡位設計，騎士/旅遊皆適用。"},
        {"name":"旅行大容量行李袋","price":2180,"content":"防潑水面料，可肩背可手提，短途旅行必備。"},
        {"name":"筆電內膽包","price":680,"content":"緩衝內膽設計，保護筆電，多尺寸可選。"},
        {"name":"真皮手拿包","price":1480,"content":"優雅手拿設計，可拆卸腕帶，正式場合首選。"},
        {"name":"機能戰術胸包","price":1180,"content":"molle系統織帶設計，收納分層清晰，街頭風格。"},
    ]},
    {"id":24,"name":"女生包包","products":[
        {"name":"十字紋真皮手提包","price":2680,"content":"精緻十字紋皮革，五金配件高級感，大容量實用。"},
        {"name":"絎縫鏈條小包","price":1880,"content":"時尚絎縫工藝，金屬鏈條設計，約會派對小包。"},
        {"name":"防潑水尼龍托特包","price":1280,"content":"輕量尼龍面料，大容量主袋，上班購物皆適宜。"},
        {"name":"真皮波士頓包","price":3180,"content":"經典波士頓包型，頭層牛皮，耐看大容量。"},
        {"name":"迷你斜背包","price":880,"content":"精巧迷你的可愛包型，斜背單肩兩用，日常百搭。"},
        {"name":"編織沙灘草編包","price":780,"content":"天然草編工藝，渡假風滿分，夏日海邊必備。"},
        {"name":"真皮相機包","price":1980,"content":"相機內膽保護設計，時尚外觀，文青最愛。"},
        {"name":"透明果凍包","price":580,"content":"PVC果凍材質，時尚前衛，雨水輕易擦拭。"},
    ]},
    {"id":16,"name":"露營燈","products":[
        {"name":"太陽能露營燈","price":680,"content":"太陽能充電，IPX4防水，多段亮度可調。"},
        {"name":"LED滅蚊露營燈","price":880,"content":"二合一功能，照明+滅蚊，戶外過夜必備。"},
        {"name":"北歐極光氛圍燈","price":1280,"content":"模擬極光光效，續航達40小時，帳篷內超有氛圍。"},
        {"name":"金屬古董煤油燈","price":980,"content":"仿真煤油燈造型，金屬外殼，露營質感道具。"},
        {"name":"磁吸式工作燈","price":580,"content":"磁吸底座，可任意固定，維修照明兩用。"},
        {"name":"360度全方位帳篷燈","price":780,"content":"360度無死角照明，掛鉤設計，帳篷客廳兩用。"},
        {"name":"便攜迷你手電筒","price":380,"content":"口袋尺寸，最大亮度200流明，鑰匙圈隨身款。"},
        {"name":"野營火把LED燈","price":880,"content":"仿真火把造型，暖白光效，露營派對超有氣氛。"},
    ]},
    {"id":17,"name":"登山背包","products":[
        {"name":"60L專業登山背包","price":4880,"content":"鋁合金骨架，背負系統出色，多日縱走首選。"},
        {"name":"30L一日登山背包","price":2680,"content":"輕量化的日帰背包，通氣背板，郊山一日遊適用。"},
        {"name":"15L越野跑背包","price":1680,"content":"超輕量設計，水袋相容，跑山追焦最愛。"},
        {"name":"25L城市機能背包","price":1980,"content":"都會風格結合機能設計，防潑水，收納分層清晰。"},
        {"name":"55L女款登山背包","price":4280,"content":"專為女性設計背負系統，S型肩帶，舒適大容量。"},
        {"name":"側取快速拿取攻頂包","price":2280,"content":"側開設計快速拿取裝備，小容量攻頂專用。"},
        {"name":"防水單車通勤背包","price":1580,"content":"全防水設計，反光安全元素，通勤族最愛。"},
        {"name":"20L旅遊萬用背包","price":1880,"content":"可擴充設計，前開拉鍊，拿取便利，旅遊首選。"},
    ]},
    {"id":22,"name":"戶外帳篷","products":[
        {"name":"4人自動彈開帳篷","price":3880,"content":"3秒自動彈開，搭建超easy，家庭露營適用。"},
        {"name":"2人輕量化登山帳","price":4280,"content":"單桿設計，總重1.2kg，輕量玩家的最愛。"},
        {"name":"6人大型家庭帳篷","price":5280,"content":"前後雙門客廳設計，防水係數3000mm，別墅級露營。"},
        {"name":"遮陽天幕帳篷","price":2180,"content":"多用途天幕，遮陽擋雨，露營客廳擴展必備。"},
        {"name":"隧道帳篷","price":4680,"content":"抗風性佳的隧道結構，空間利用率高，長期露營適用。"},
        {"name":"印第安印地安帳篷","price":3280,"content":"網紅拍照道具，高顔值，活動市集皆適用。"},
        {"name":"車尾帳蚊帳","price":2680,"content":"車尾帳延伸空間，防蚊蟲，車露一族必備。"},
        {"name":"快速充氣睡墊帳篷","price":5880,"content":"充氣式睡墊帳篷二合一，舒適度倍增，豪華露營首選。"},
    ]},
    {"id":23,"name":"戶外行動電源","products":[
        {"name":"20000mAh PD快充行動電源","price":1880,"content":"PD65W快充，可充筆電，多輸出接口，戶外必備。"},
        {"name":"太陽能行動電源","price":1280,"content":"折疊式太陽能面板，邊充邊用，野外求生首選。"},
        {"name":"500W便攜儲能電源","price":6880,"content":"500W輸出，AC/DC/USB多接口，露營供電站。"},
        {"name":"1000W大功率儲能站","price":12880,"content":"千瓦級輸出，支援太陽能充電，長期野外作業必備。"},
        {"name":"汽車應急啟動電源","price":1580,"content":"汽車電瓶沒電時的救星，可充手機的多功能工具。"},
        {"name":"20000mAh軍規行動電源","price":2280,"content":"IP67防水防震，軍規認證，恶劣化境使用。"},
        {"name":"磁吸式行動電源","price":980,"content":"MagSafe磁吸設計，iPhone專用，輕巧便攜。"},
        {"name":"露營專用延長線+行動電源","price":1480,"content":"一體化設計，多孔位輸出，露營用電超方便。"},
    ]},
    {"id":18,"name":"按摩器材","products":[
        {"name":"肩頸按摩披肩","price":1680,"content":"仿真人按摩手法，溫熱敷功能，舒緩肩頸疲勞。"},
        {"name":"家用按摩椅墊","price":3880,"content":"全背氣囊包覆，零重力設計，家中享受按摩椅體驗。"},
        {"name":"筋膜槍專業版","price":2280,"content":"6段變速，4種按摩頭，深層放鬆肌肉緊繃。"},
        {"name":"足部智能按摩機","price":2680,"content":"氣囊包裹+熱敷，15分鐘智能程序，舒緩久站疲勞。"},
        {"name":"眼部按摩熱敷儀","price":1280,"content":"氣壓+熱敷+音樂，舒緩眼疲勞，黑眼圈說再見。"},
        {"name":"手持式迷你按摩器","price":680,"content":"輕巧便攜，隨時隨地按摩，辦公室必備好物。"},
        {"name":"腿部氣壓按摩儀","price":1980,"content":"分段氣囊，促進血液循環，久坐久站者適用。"},
        {"name":"頭部刮痧按摩梳","price":480,"content":"水牛角材質，疏通經絡，養生美容皆適用。"},
    ]},
    {"id":19,"name":"保健食品","products":[
        {"name":"深海魚油軟膠囊","price":880,"content":"高濃度EPA+DHA，維持心血管健康，每瓶90粒。"},
        {"name":"維他命D3+K2膠囊","price":680,"content":"促進鈣質吸收，維持骨骼健康，每日一粒輕鬆补充。"},
        {"name":"蔓越莓私密保養膠囊","price":780,"content":"高濃度蔓越莓萃取，守護女性私密健康。"},
        {"name":"葉黃素游離型膠囊","price":980,"content":"10mg游離型葉黃素，長時間使用3C產品的守護者。"},
        {"name":"益生菌30包入","price":1180,"content":"300億活性菌，多種菌株，調整體質維護消化道機能。"},
        {"name":"UC-II非變性二型膠原蛋白","price":1480,"content":"專利成分，關節保養，每日一顆守護行動力。"},
        {"name":"日本輔酶Q10膠囊","price":880,"content":"30mg高濃度，調整體質，展現青春光采。"},
        {"name":"螺旋藻錠","price":580,"content":"超級食物，富含蛋白質與維生素，增強體力精神好。"},
    ]},
    {"id":11,"name":"藍牙耳機","products":[
        {"name":"主動降噪真無線耳機","price":2980,"content":"ANC主動降噪，35小時續航，Hi-Res認證高解析音樂。"},
        {"name":"開放式不入耳耳機","price":1680,"content":"耳掛式設計，長時間佩戴舒適，運動健身首選。"},
        {"name":"遊戲低延遲藍牙耳機","price":1880,"content":"40ms低延遲模式，RGB燈效，遊戲玩家的最愛。"},
        {"name":"兒童有聲書藍牙耳機","price":880,"content":"音量限制設計，保護聽力，親子共讀必備。"},
        {"name":"單耳商務藍牙耳機","price":980,"content":"輕巧掛耳式，長效待機，通話降噪，商務人士必備。"},
        {"name":"頭戴式重低音耳機","price":2280,"content":"40mm超大驅動單體，被動降噪，隔音效果出眾。"},
        {"name":"骨傳導運動耳機","price":2680,"content":"不入耳骨傳導技術，IP68防水，跑步游泳皆可。"},
        {"name":"折疊便攜藍牙耳機","price":1380,"content":"折疊收納設計，30小時續航，旅行好伴侶。"},
    ]},
    {"id":12,"name":"機械鍵盤","products":[
        {"name":"青軸機械鍵盤87鍵","price":1680,"content":"段落感強，Click音效，打字節奏感十足，辦公打字首選。"},
        {"name":"紅軸線性機械鍵盤","price":1880,"content":"線性手感，柔和回饋，長時間打字不累，遊戲打字皆可。"},
        {"name":"Gasket結構静音鍵盤","price":2680,"content":"Gasket安裝專利結構，輸入手感柔順，聲音純淨。"},
        {"name":"87鍵便攜機械鍵盤","price":1480,"content":"緊湊87鍵佈局，方便外出攜帶，支援藍牙有線雙模。"},
        {"name":"光軸電競機械鍵盤","price":2280,"content":"光學觸發技術，0.2ms超快回應，電競玩家的武器。"},
        {"name":"人體工學分體式鍵盤","price":3280,"content":"分體式設計，符合人體工學，減少手腕負擔。"},
        {"name":"矮軸輕薄機械鍵盤","price":1980,"content":"矮軸設計，機身更薄，外觀簡潔大方，辦公首選。"},
        {"name":"67鍵迷你機械鍵盤","price":1280,"content":"小巧精悍，省空間，Fn組合鍵功能完整，便攜性佳。"},
    ]},
    {"id":13,"name":"智慧手錶","products":[
        {"name":"旗艦級智慧手錶","price":4880,"content":"AMOLED大螢幕，血氧心率监测，GPS定位，續航達14天。"},
        {"name":"專業運動GPS手錶","price":5880,"content":"雙頻GPS定位，100+運動模式，鐵人三項適用。"},
        {"name":"入門款智慧手環","price":980,"content":"輕盈無感佩戴，心率睡眠监测，續航達20天。"},
        {"name":"女性時尚智慧手錶","price":3280,"content":"玫瑰金時尚外觀，月經週期追踪，美麗與健康兼顧。"},
        {"name":"兒童安全定位手錶","price":1880,"content":"即時定位，電子圍籬，SOS緊急求救，守護孩子安全。"},
        {"name":"血壓心電圖智慧手錶","price":4280,"content":"血壓測量+心電圖ECG，健康監測送禮自用兩相宜。"},
        {"name":"輕薄時尚 AMOLED 智慧錶","price":2680,"content":"超薄機身設計，14天超長續航，支付功能支援。"},
        {"name":"戶外探險三防手錶","price":6880,"content":"100米防水，軍規防撞，夜視功能，探險家最愛。"},
    ]},
    {"id":14,"name":"空氣清淨機","products":[
        {"name":"HEPA除醛空氣清淨機","price":3880,"content":"H13級HEPA濾網，有效過濾PM2.5與甲醛，適用20坪空間。"},
        {"name":"小型便攜空氣清淨機","price":1280,"content":"口袋尺寸，USB供電，桌面小空間淨化神器。"},
        {"name":"等離子除臭清淨機","price":2680,"content":"等離子主動除菌，去除異味，母嬰家庭適用。"},
        {"name":"抗敏除螨清淨機","price":3280,"content":"多功能過濾系統，抗敏HEPA+活性碳，過敏兒救星。"},
        {"name":"車用迷你空氣清淨機","price":680,"content":"車載USB供電，負離子淨化，去除車內异味。"},
        {"name":"抗菌水洗空氣清淨機","price":1980,"content":"無需更換濾網，水洗即可，清潔維護超簡單。"},
        {"name":"新風系統全熱交換機","price":12880,"content":"全熱交換新風系統，引入新鮮空氣同時保留能量。"},
        {"name":"智能聯網空氣清淨機","price":4580,"content":"APP遠程控制，PM2.5即時监测，自動模式AI淨化。"},
    ]},
    {"id":15,"name":"吸塵器","products":[
        {"name":"無線手持吸塵器","price":2880,"content":"輕量化設計，30分鐘續航，車家兩用除螨神器。"},
        {"name":"掃拖一體機器人","price":6880,"content":"AI智能導航，掃地拖地一機完成，自動回充省心。"},
        {"name":"有塵袋大容量吸塵器","price":1980,"content":"大功率馬達，20L超大容量，適合大戶型使用。"},
        {"name":"除螨儀紫外線吸塵器","price":1680,"content":"UV-C紫外線殺螨，熱風烘乾，床單沙發清潔必備。"},
        {"name":"無線濕拖洗地機","price":4880,"content":"清水污水分離設計，吸拖洗一次完成，告別傳統拖把。"},
        {"name":"便攜小型桌面吸塵器","price":580,"content":"USB充電，小巧精悍，鍵盤桌面灰塵一吸即淨。"},
        {"name":"1600W專業桶式吸塵器","price":3280,"content":"大功率商用等級，乾濕兩用，裝修開荒適用。"},
        {"name":"過濾系統寵物專用吸塵器","price":3580,"content":"HEPA過濾系統，寵物毛髮專用吸頭，養寵家庭必備。"},
    ]},
]

# ─── 主程式 ──────────────────────────────────────────────────────────────────
def main():
    session = CookieSession(COOKIE_FILE)

    # 登入
    print("登入中...", end="", flush=True)
    resp = session.post(
        f"{BASE_URL}/api/admin/login",
        json_data={"user": "admin", "pwd": "123456"}
    )
    result = json.loads(resp)
    if result.get("ok"):
        print(f" OK ({result.get('user')})")
        session.save_cookies()
    else:
        print(f" 失敗: {result}")
        return

    total_products = 0
    total_images = 0

    for cat_idx, cat in enumerate(SUBCATEGORIES):
        cat_id = cat["id"]
        cat_name = cat["name"]
        print(f"\n[{cat_idx+1}/{len(SUBCATEGORIES)}] {cat_name}")

        for prod_idx, prod in enumerate(cat["products"]):
            print(f"  [{prod_idx+1}/8] {prod['name']}...", end="", flush=True)
            images_list = []

            for img_seq in range(1, 9):
                color_idx = (cat_idx * 8 + prod_idx * 8 + img_seq) % len(COLORS)
                png_data = generate_product_png(cat_name, prod["name"], img_seq, color_idx)
                filename = f"{cat_name}_{prod['name']}_{img_seq}.png"
                url = upload_image(session, png_data, filename)
                if url:
                    images_list.append(url)
                    total_images += 1

            product_data = {
                "name": prod["name"],
                "price": prod["price"],
                "content": prod["content"],
                "cate_id": cat_id,
                "image": images_list[0] if images_list else "",
                "images": json.dumps(images_list[:8]),
                "detail_images": json.dumps(images_list[4:8] if len(images_list) > 4 else images_list),
            }

            result = create_product(session, product_data)
            if result and result.get("ok"):
                total_products += 1
                print(f" ✓ ({len(images_list)}張)")
            else:
                print(f" ✗")
            time.sleep(0.1)

    print(f"\n{'='*50}")
    print(f"完成！共建立 {total_products}/{len(SUBCATEGORIES)*8} 個產品，上傳 {total_images} 張圖")
    print(f"{'='*50}")

if __name__ == "__main__":
    main()
