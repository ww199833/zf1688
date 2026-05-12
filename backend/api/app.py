from flask import Flask, jsonify, request, session, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
import os, uuid, json

basedir = os.path.abspath(os.path.dirname(__file__))
app = Flask(__name__, static_folder=os.path.join(basedir, '../../frontend/dist'), static_url_path='')
CAROUSEL_FOLDER = os.path.join(basedir, 'carousel')
UPLOAD_FOLDER = os.path.join(basedir, 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(CAROUSEL_FOLDER, exist_ok=True)
CORS(app, supports_credentials=True)

app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', os.urandom(32).hex())
db_path = os.path.join(basedir, 'shop.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)


# ─── Models ───────────────────────────────────────────────
def slugify(text):
    import re
    s = text.strip().lower()
    s = re.sub(r'[^\w\s-]', '', s)
    s = re.sub(r'[-\s]+', '-', s)
    return s

class Category(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    slug = db.Column(db.String(50), nullable=False, unique=True)
    # parent_id: null = 主分類, non-null = 子分類
    parent_id = db.Column(db.Integer, db.ForeignKey('category.id'), nullable=True)
    sort_order = db.Column(db.Integer, default=0)
    color = db.Column(db.String(20), default='#669f35')
    goods = db.relationship('Goods', backref='category', lazy=True)
    # 子分類
    children = db.relationship('Category', backref=db.backref('parent', remote_side=[id]), lazy=True)

    def to_dict(self, include_children=False):
        data = {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'parent_id': self.parent_id,
            'sort_order': self.sort_order,
            'color': self.color,
        }
        if include_children:
            data['children'] = [c.to_dict() for c in sorted(self.children, key=lambda x: x.sort_order)]
        return data


class FeaturedLabel(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(50), nullable=False, unique=True)   # 識別 key
    name = db.Column(db.String(50), nullable=False)                 # 顯示名稱
    color = db.Column(db.String(20), default='#7c3aed')            # 標籤顏色
    sort_order = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'slug': self.slug,
            'name': self.name,
            'color': self.color,
            'sort_order': self.sort_order,
        }


def seed_featured_labels():
    """初始化預設推薦標籤（只在沒有資料時執行）"""
    defaults = [
        {'slug': 'hot',     'name': '熱銷商品', 'color': '#e53e3e', 'sort_order': 1},
        {'slug': 'recommend','name': '店家推薦','color': '#7c3aed', 'sort_order': 2},
        {'slug': 'new',     'name': '最新上架', 'color': '#16a34a', 'sort_order': 3},
    ]
    for d in defaults:
        existing = FeaturedLabel.query.filter_by(slug=d['slug']).first()
        if not existing:
            db.session.add(FeaturedLabel(**d))
    db.session.commit()


class Goods(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Float, nullable=False)
    content = db.Column(db.Text, default='')
    image = db.Column(db.String(200), default='')
    images = db.Column(db.Text, default='')
    detail_images = db.Column(db.Text, default='')
    cate_id = db.Column(db.Integer, db.ForeignKey('category.id'))
    # featured: 對應 FeaturedLabel.slug，可為空字串表示不展示
    featured = db.Column(db.String(50), default='')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'price': self.price,
            'content': self.content,
            'image': self.image,
            'images': self.images,
            'detail_images': self.detail_images,
            'cate_id': self.cate_id,
            'category_name': self.category.name if self.category else None,
            'category_slug': self.category.slug if self.category else None,
            'featured': self.featured or '',
        }


class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(100), default='')
    address = db.Column(db.String(200), nullable=False)
    goods = db.Column(db.String(100), nullable=False)
    product_id = db.Column(db.Integer, nullable=True)
    num = db.Column(db.Integer, default=1)
    remark = db.Column(db.Text, default='')
    status = db.Column(db.String(20), default='pending')
    delivery = db.Column(db.String(30), default='hct')
    created_at = db.Column(db.DateTime, default=db.func.now())

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'phone': self.phone,
            'email': self.email,
            'address': self.address,
            'goods': self.goods,
            'product_id': self.product_id,
            'num': self.num,
            'remark': self.remark,
            'status': self.status,
            'delivery': self.delivery,
            'created_at': str(self.created_at) if self.created_at else None,
        }


class Admin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user = db.Column(db.String(20), unique=True, nullable=False)
    pwd_hash = db.Column(db.String(256), nullable=False)

    def set_password(self, pwd):
        self.pwd_hash = generate_password_hash(pwd)

    def check_password(self, pwd):
        return check_password_hash(self.pwd_hash, pwd)


# ─── User (Member) Model ─────────────────────────────────
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.now())

    def set_password(self, pwd):
        self.password_hash = generate_password_hash(pwd)

    def check_password(self, pwd):
        return check_password_hash(self.password_hash, pwd)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'created_at': str(self.created_at) if self.created_at else None,
        }


# ─── Carousel Item Model ──────────────────────────────────
class CarouselItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    image_url = db.Column(db.String(500), default='')
    tag = db.Column(db.String(50), default='')
    title = db.Column(db.String(200), default='')
    description = db.Column(db.String(500), default='')
    link_url = db.Column(db.String(300), default='')
    link_text = db.Column(db.String(50), default='')
    sort_order = db.Column(db.Integer, default=0)
    enabled = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'image_url': self.image_url,
            'tag': self.tag,
            'title': self.title,
            'description': self.description,
            'link_url': self.link_url,
            'link_text': self.link_text,
            'sort_order': self.sort_order,
            'enabled': self.enabled,
        }


# ─── Consultation Model ─────────────────────────────────
class Consultation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    session_id = db.Column(db.String(100), default='')
    name = db.Column(db.String(50), default='訪客')
    email = db.Column(db.String(100), default='')
    status = db.Column(db.String(20), default='open')   # open / answered / closed
    unread_admin = db.Column(db.Integer, default=0)       # 未讀訊息數（管理員視角）
    unread_user = db.Column(db.Integer, default=1)       # 未讀訊息數（用戶視角）
    created_at = db.Column(db.DateTime, default=db.func.now())
    updated_at = db.Column(db.DateTime, default=db.func.now(), onupdate=db.func.now())
    messages = db.relationship('ConsultationMessage', backref='consultation', lazy=True, order_by='ConsultationMessage.created_at')

    def to_dict(self, include_messages=False):
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'session_id': self.session_id,
            'name': self.name,
            'email': self.email,
            'status': self.status,
            'unread_admin': self.unread_admin,
            'unread_user': self.unread_user,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_messages:
            data['messages'] = [m.to_dict() for m in self.messages]
        return data


class ConsultationMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    consultation_id = db.Column(db.Integer, db.ForeignKey('consultation.id'), nullable=False)
    sender = db.Column(db.String(10), default='user')   # user / admin / bot
    text = db.Column(db.Text, default='')
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=db.func.now())

    def to_dict(self):
        return {
            'id': self.id,
            'consultation_id': self.consultation_id,
            'sender': self.sender,
            'text': self.text,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


# ─── Banner Config Model ───────────────────────────────
class BannerConfig(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(50), default='default')
    content = db.Column(db.Text, default='')
    enabled = db.Column(db.Boolean, default=True)
    # 樣式設定
    font_size = db.Column(db.Integer, default=13)      # 字體大小（px）
    font_weight = db.Column(db.String(10), default='bold')  # normal / bold
    font_color = db.Column(db.String(20), default='#7B2FFF')  # 文字顏色
    bg_color = db.Column(db.String(20), default='#ffffff')     # 背景顏色
    bg_gradient = db.Column(db.String(200), default='linear-gradient(90deg, #fff 0%, #f5f0ff 50%, #fff 100%)')  # 漸層背景
    use_gradient = db.Column(db.Boolean, default=True)  # 是否使用漸層背景

    def to_dict(self):
        return {
            'id': self.id,
            'key': self.key,
            'content': self.content,
            'enabled': self.enabled,
            'font_size': self.font_size,
            'font_weight': self.font_weight,
            'font_color': self.font_color,
            'bg_color': self.bg_color,
            'bg_gradient': self.bg_gradient,
            'use_gradient': self.use_gradient,
        }


# ─── Page Section Content Model ──────────────────────────
class PageSection(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    section_key = db.Column(db.String(50), unique=True, nullable=False)  # e.g. 'hero', 'about_story'
    title = db.Column(db.String(200), default='')
    subtitle = db.Column(db.String(300), default='')
    content = db.Column(db.Text, default='')        # main body / description
    extra = db.Column(db.Text, default='')          # JSON-like extra data (features, testimonials, etc.)
    image = db.Column(db.String(500), default='')
    image2 = db.Column(db.String(500), default='')
    link = db.Column(db.String(300), default='')
    link_text = db.Column(db.String(100), default='')
    link2 = db.Column(db.String(300), default='')
    link2_text = db.Column(db.String(100), default='')
    enabled = db.Column(db.Boolean, default=True)
    updated_at = db.Column(db.DateTime, default=db.func.now(), onupdate=db.func.now())

    def to_dict(self):
        return {
            'id': self.id,
            'section_key': self.section_key,
            'title': self.title,
            'subtitle': self.subtitle,
            'content': self.content,
            'extra': self.extra,
            'image': self.image,
            'image2': self.image2,
            'link': self.link,
            'link_text': self.link_text,
            'link2': self.link2,
            'link2_text': self.link2_text,
            'enabled': self.enabled,
        }


# ─── Scrollbar Config Model ───────────────────────────────
class ScrollbarConfig(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(50), default='default')
    width = db.Column(db.Integer, default=4)
    track_bg = db.Column(db.String(20), default='transparent')
    thumb_bg = db.Column(db.String(20), default='#7B2FFF')
    thumb_hover = db.Column(db.String(20), default='#9B5FFF')
    border_radius = db.Column(db.Integer, default=2)
    content = db.Column(db.Text, default='')  # 滾動條顯示的文字內容（JSON 陣列）
    enabled = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'key': self.key,
            'width': self.width,
            'track_bg': self.track_bg,
            'thumb_bg': self.thumb_bg,
            'thumb_hover': self.thumb_hover,
            'border_radius': self.border_radius,
            'content': self.content,
            'enabled': self.enabled,
        }


# ─── Home Ticker Model ─────────────────────────────────
class HomeTicker(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(50), default='default')
    items = db.Column(db.Text, default='')    # JSON 陣列，每項為 {text, icon, url}
    speed = db.Column(db.Integer, default=20)  # 滾動速度（秒）
    font_size = db.Column(db.Integer, default=14)
    font_weight = db.Column(db.String(10), default='600')
    font_color = db.Column(db.String(20), default='#ffffff')
    bg_color = db.Column(db.String(20), default='#7B2FFF')
    enabled = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {
            'id': self.id,
            'key': self.key,
            'items': self.items,
            'speed': self.speed,
            'font_size': self.font_size,
            'font_weight': self.font_weight,
            'font_color': self.font_color,
            'bg_color': self.bg_color,
            'enabled': self.enabled,
        }


# ─── Site Config (last updated section) ────────────────
class SiteConfig(db.Model):
    __tablename__ = 'site_config'
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(50), unique=True, nullable=False)
    value = db.Column(db.Text, default='')

    @staticmethod
    def set_value(k, v):
        cfg = SiteConfig.query.filter_by(key=k).first()
        if cfg:
            cfg.value = v
        else:
            cfg = SiteConfig(key=k, value=v)
            db.session.add(cfg)
        db.session.commit()


def mark_updated(section_key):
    SiteConfig.set_value('last_updated_section', section_key)


# ─── Auth Decorator ───────────────────────────────────────
def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get('admin_id'):
            return jsonify({'error': '未授權，請先登入'}), 401
        return f(*args, **kwargs)
    return decorated


# ─── API: Member Auth ────────────────────────────────────
@app.route('/api/register', methods=['POST'])
def user_register():
    data = request.get_json()
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({'error': '請填寫所有必填欄位'}), 400

    if len(password) < 6:
        return jsonify({'error': '密碼至少需要 6 個字元'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': '此電子郵件已被註冊'}), 400

    user = User(name=name, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    session['user_id'] = user.id
    session['user_name'] = user.name
    session['user_email'] = user.email

    return jsonify({'ok': True, 'user': user.to_dict()}), 201


@app.route('/api/login', methods=['POST'])
def user_login():
    data = request.get_json()
    email = (data.get('email') or '').strip()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'error': '請填寫所有欄位'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': '電子郵件或密碼錯誤'}), 401

    session['user_id'] = user.id
    session['user_name'] = user.name
    session['user_email'] = user.email

    return jsonify({'ok': True, 'user': user.to_dict()})


@app.route('/api/logout', methods=['POST'])
def user_logout():
    session.pop('user_id', None)
    session.pop('user_name', None)
    session.pop('user_email', None)
    return jsonify({'ok': True})


@app.route('/api/me', methods=['GET'])
def get_current_user():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'ok': False}), 401
    user = User.query.get(user_id)
    if not user:
        return jsonify({'ok': False}), 401
    return jsonify({'ok': True, 'user': user.to_dict()})


# ─── API: Auth ────────────────────────────────────────────
@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    data = request.get_json()
    admin = Admin.query.filter_by(user=data.get('user')).first()
    if admin and admin.check_password(data.get('pwd', '')):
        session['admin_id'] = admin.id
        session['admin_user'] = admin.user
        return jsonify({'ok': True, 'user': admin.user})
    return jsonify({'error': '帳號或密碼錯誤'}), 401


@app.route('/api/admin/logout', methods=['POST'])
def admin_logout():
    session.clear()
    return jsonify({'ok': True})


@app.route('/api/admin/check', methods=['GET'])
def admin_check():
    if session.get('admin_id'):
        return jsonify({'ok': True, 'user': session.get('admin_user')})
    return jsonify({'ok': False}), 401


# ─── API: Public ──────────────────────────────────────────
@app.route('/api/categories', methods=['GET'])
def get_categories():
    cid = request.args.get('cid', type=int)
    slug = request.args.get('slug', '')
    if cid:
        cats = Category.query.filter_by(parent_id=cid).order_by(Category.sort_order).all()
    elif slug:
        cat = Category.query.filter_by(slug=slug).first()
        if not cat:
            return jsonify([])
        if cat.parent_id is None:
            cats = [cat]
        else:
            cats = [cat]
    else:
        cats = Category.query.filter_by(parent_id=None).order_by(Category.sort_order).all()
    return jsonify([c.to_dict(include_children=True) for c in cats])


@app.route('/api/goods', methods=['GET'])
def get_goods():
    cid = request.args.get('cid', type=int)
    category_slug = request.args.get('category', '')
    if category_slug:
        target_cat = Category.query.filter_by(slug=category_slug).first()
        if not target_cat:
            return jsonify([])
        if target_cat.parent_id is None:
            child_ids = [c.id for c in target_cat.children]
            child_ids.append(target_cat.id)
            goods = Goods.query.filter(Goods.cate_id.in_(child_ids)).all()
        else:
            goods = Goods.query.filter_by(cate_id=target_cat.id).all()
    elif cid:
        goods = Goods.query.filter_by(cate_id=cid).all()
    else:
        goods = Goods.query.all()
    return jsonify([g.to_dict() for g in goods])


@app.route('/api/goods/<int:id>', methods=['GET'])
def get_goods_detail(id):
    g = Goods.query.get_or_404(id)
    return jsonify(g.to_dict())


# ─── API: Featured Goods (Public) ─────────────────────────
@app.route('/api/goods/featured/<type>', methods=['GET'])
def get_featured_goods(type):
    # type 動態對應 FeaturedLabel.slug
    goods = Goods.query.filter_by(featured=type).all()
    return jsonify([g.to_dict() for g in goods])


@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json()
    required = ['name', 'phone', 'address', 'goods']
    missing = [f for f in required if not data.get(f)]
    if missing:
        return jsonify({'error': f'請填寫必填欄位：{", ".join(missing)}'}), 400
    order = Order(
        name=data['name'],
        phone=data['phone'],
        email=data.get('email', ''),
        address=data['address'],
        goods=data['goods'],
        product_id=data.get('product_id'),
        num=data.get('num', 1),
        remark=data.get('remark', ''),
        delivery=data.get('delivery', 'hct'),
    )
    db.session.add(order)
    db.session.commit()
    return jsonify({'ok': True, 'id': order.id}), 201


# ─── API: Carousel (Public + Admin) ──────────────────────
@app.route('/api/carousel', methods=['GET'])
def get_carousel():
    items = CarouselItem.query.filter_by(enabled=True).order_by(CarouselItem.sort_order, CarouselItem.id).all()
    return jsonify([item.to_dict() for item in items])


@app.route('/api/admin/carousel', methods=['GET'])
@admin_required
def admin_list_carousel():
    items = CarouselItem.query.order_by(CarouselItem.sort_order, CarouselItem.id).all()
    return jsonify([item.to_dict() for item in items])


@app.route('/api/admin/carousel', methods=['POST'])
@admin_required
def admin_add_carousel():
    data = request.get_json()
    max_order = db.session.query(db.func.max(CarouselItem.sort_order)).scalar() or 0
    item = CarouselItem(
        image_url=data.get('image_url', ''),
        tag=data.get('tag', ''),
        title=data.get('title', ''),
        description=data.get('description', ''),
        link_url=data.get('link_url', ''),
        link_text=data.get('link_text', ''),
        sort_order=data.get('sort_order', max_order + 1),
        enabled=data.get('enabled', True),
    )
    db.session.add(item)
    db.session.commit()
    mark_updated('carousel')
    return jsonify(item.to_dict()), 201


@app.route('/api/admin/carousel/<int:id>', methods=['PUT'])
@admin_required
def admin_update_carousel(id):
    item = CarouselItem.query.get_or_404(id)
    data = request.get_json()
    item.image_url = data.get('image_url', item.image_url)
    item.tag = data.get('tag', item.tag)
    item.title = data.get('title', item.title)
    item.description = data.get('description', item.description)
    item.link_url = data.get('link_url', item.link_url)
    item.link_text = data.get('link_text', item.link_text)
    item.sort_order = data.get('sort_order', item.sort_order)
    item.enabled = data.get('enabled', item.enabled)
    db.session.commit()
    mark_updated('carousel')
    return jsonify(item.to_dict())


@app.route('/api/admin/carousel/<int:id>', methods=['DELETE'])
@admin_required
def admin_delete_carousel(id):
    item = CarouselItem.query.get_or_404(id)
    db.session.delete(item)
    db.session.commit()
    mark_updated('carousel')
    return jsonify({'ok': True})


# ─── API: Consultation (Public: send/receive) ────────────
AUTO_REPLIES = {
    '查詢訂單進度': '請提供您的訂單編號，小美立刻為您查詢！我們的訂單通常在 3-5 個工作天內送達。',
    '商品問題': '請問您想了解哪個商品的資訊呢？小美可以幫您介紹商品特色、尺寸或庫存情況～',
    '退換貨申請': '我們提供 7 天無條件退換貨服務，請告訴小美您的訂單編號，我來幫您處理！',
    '優惠活動': '目前新會員首購九折優惠中，全站滿千免運！您想要的商品剛好有活動嗎？',
    '其他問題': '好的，小美在此為您服務！請詳細說明您的問題，小美會盡快回覆您～',
}
GREETING = '您好！歡迎來到中豪易購國際貿易，我是線上客服小美，有什麼可以幫到您的嗎？'


@app.route('/api/consultation', methods=['POST'])
def create_consultation():
    """客戶發起諮詢或傳送訊息"""
    data = request.get_json() or {}
    session_id = data.get('session_id', '')
    text = (data.get('text') or '').strip()
    name = data.get('name', '訪客') or '訪客'
    email = data.get('email', '') or ''
    user_id = session.get('user_id')

    if not text:
        return jsonify({'error': '訊息不可為空'}), 400

    # 找或建立諮詢對話
    consultation = Consultation.query.filter_by(session_id=session_id).order_by(Consultation.id.desc()).first()
    is_new = False
    if not consultation:
        consultation = Consultation(
            user_id=user_id,
            session_id=session_id,
            name=name,
            email=email,
            status='open',
            unread_admin=1,
            unread_user=0,
        )
        db.session.add(consultation)
        db.session.flush()
        is_new = True

    # 儲存客戶訊息
    user_msg = ConsultationMessage(consultation_id=consultation.id, sender='user', text=text)
    db.session.add(user_msg)

    # 找出罐頭回覆
    reply_text = None
    for keyword, answer in AUTO_REPLIES.items():
        if keyword in text:
            reply_text = answer
            break
    if not reply_text:
        reply_text = '感謝您的訊息！小美已收到您的問題，我們的客服團隊會在 24 小時內回覆您。如有緊急需求，歡迎致電 02-2766-8888。'

    bot_msg = ConsultationMessage(consultation_id=consultation.id, sender='bot', text=reply_text)
    db.session.add(bot_msg)

    consultation.unread_admin = consultation.unread_admin + 1 if not is_new else 1
    db.session.commit()

    return jsonify({
        'consultation': consultation.to_dict(include_messages=True),
        'reply': bot_msg.to_dict(),
    })


@app.route('/api/consultation/<session_id>', methods=['GET'])
def get_consultation(session_id):
    """取得指定對話（客戶視角）"""
    consultation = Consultation.query.filter_by(session_id=session_id).order_by(Consultation.id.desc()).first()
    if not consultation:
        return jsonify({'consultation': None, 'messages': []})
    # 標記為已讀
    consultation.unread_user = 0
    db.session.commit()
    return jsonify({'consultation': consultation.to_dict(include_messages=True)})


@app.route('/api/consultation/<session_id>/read', methods=['POST'])
def mark_consultation_read(session_id):
    """客戶端標記已讀"""
    consultation = Consultation.query.filter_by(session_id=session_id).first()
    if consultation:
        consultation.unread_user = 0
        db.session.commit()
    return jsonify({'ok': True})


# ─── API: Banner ─────────────────────────────────────────
@app.route('/api/banner', methods=['GET'])
def get_banner():
    banner = BannerConfig.query.filter_by(key='default').first()
    if not banner or not banner.enabled:
        return jsonify({'content': ''})
    return jsonify(banner.to_dict())


@app.route('/api/admin/banner', methods=['GET'])
@admin_required
def admin_get_banner():
    banner = BannerConfig.query.filter_by(key='default').first()
    if not banner:
        return jsonify({'error': 'not found'}), 404
    return jsonify(banner.to_dict())


@app.route('/api/admin/banner', methods=['PUT'])
@admin_required
def admin_update_banner():
    data = request.get_json()
    banner = BannerConfig.query.filter_by(key='default').first()
    if not banner:
        banner = BannerConfig(key='default')
        db.session.add(banner)
    if 'content' in data:
        banner.content = data['content']
    if 'enabled' in data:
        banner.enabled = data['enabled']
    if 'font_size' in data:
        banner.font_size = data['font_size']
    if 'font_weight' in data:
        banner.font_weight = data['font_weight']
    if 'font_color' in data:
        banner.font_color = data['font_color']
    if 'bg_color' in data:
        banner.bg_color = data['bg_color']
    if 'bg_gradient' in data:
        banner.bg_gradient = data['bg_gradient']
    if 'use_gradient' in data:
        banner.use_gradient = data['use_gradient']
    db.session.commit()
    mark_updated('banner')
    return jsonify(banner.to_dict())



# ─── API: Social Links ────────────────────────────────────
SOCIAL_LINKS_KEY = 'social_links'

@app.route('/api/admin/social-links', methods=['GET'])
@admin_required
def admin_get_social_links():
    raw = SiteConfig.query.filter_by(key=SOCIAL_LINKS_KEY).first()
    if raw and raw.value:
        try:
            data = json.loads(raw.value)
            print(f"[DEBUG] GET admin/social-links from DB: {raw.value}")
            return jsonify(data)
        except Exception as e:
            print(f"[DEBUG] GET admin/social-links parse error: {e}")
            pass
    print("[DEBUG] GET admin/social-links: no data, returning defaults")
    return jsonify({'line': '', 'whatsapp': '', 'facebook': '', 'instagram': '', 'wechat': '', 'wechat_qr': ''})


@app.route('/api/admin/social-links', methods=['PUT'])
@admin_required
def admin_update_social_links():
    data = request.get_json()
    print(f"[DEBUG PUT] raw request body: {json.dumps(data, ensure_ascii=False)}")
    print(f"[DEBUG PUT] data keys: {list(data.keys()) if isinstance(data, dict) else 'NOT A DICT'}")
    # 合併更新：只寫入請求中明確出現的欄位，不覆蓋其他舊值
    raw = SiteConfig.query.filter_by(key=SOCIAL_LINKS_KEY).first()
    print(f"[DEBUG PUT] DB raw value: {raw.value if raw else 'NONE'}")
    if raw and raw.value:
        try:
            links = json.loads(raw.value)
        except Exception:
            links = {}
    else:
        links = {}
    print(f"[DEBUG PUT] links before merge: {json.dumps(links, ensure_ascii=False)}")
    # 只更新請求中出現的欄位
    for key in ['line', 'whatsapp', 'facebook', 'instagram', 'wechat', 'wechat_qr']:
        if key in data:
            links[key] = data[key]
    print(f"[DEBUG PUT] links AFTER merge (about to save): {json.dumps(links, ensure_ascii=False)}")
    SiteConfig.set_value(SOCIAL_LINKS_KEY, json.dumps(links, ensure_ascii=False))
    return jsonify(links)


@app.route('/api/admin/social-links/wechat-qr', methods=['POST'])
@admin_required
def admin_upload_wechat_qr():
    """上傳微信 QR Code 圖片並寫入 social_links"""
    print("[DEBUG POST wechat-qr] start")
    if 'file' not in request.files:
        return jsonify({'error': '沒有檔案'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': '沒有選擇檔案'}), 400
    ext = file.filename.rsplit('.', 1)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return jsonify({'error': '不支援的檔案格式'}), 400
    filename = f"wechat_qr_{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)
    url = f'/uploads/{filename}'
    print(f"[DEBUG POST wechat-qr] saved file: {url}")
    raw = SiteConfig.query.filter_by(key=SOCIAL_LINKS_KEY).first()
    print(f"[DEBUG POST wechat-qr] DB before update: {raw.value if raw else 'NONE'}")
    if raw and raw.value:
        try:
            links = json.loads(raw.value)
        except Exception:
            links = {}
    else:
        links = {}
    links['wechat_qr'] = url
    print(f"[DEBUG POST wechat-qr] saving: {json.dumps(links, ensure_ascii=False)}")
    SiteConfig.set_value(SOCIAL_LINKS_KEY, json.dumps(links, ensure_ascii=False))
    print("[DEBUG POST wechat-qr] done")
    return jsonify({'url': url})


@app.route('/api/admin/social-links/wechat-qr', methods=['DELETE'])
@admin_required
def admin_delete_wechat_qr():
    """刪除微信 QR Code"""
    raw = SiteConfig.query.filter_by(key=SOCIAL_LINKS_KEY).first()
    if raw and raw.value:
        try:
            links = json.loads(raw.value)
        except Exception:
            links = {}
    else:
        links = {}
    links['wechat_qr'] = ''
    SiteConfig.set_value(SOCIAL_LINKS_KEY, json.dumps(links, ensure_ascii=False))
    return jsonify({'url': ''})


# ─── Public: Social Links ─────────────────────────────────
@app.route('/api/social-links', methods=['GET'])
def get_social_links():
    raw = SiteConfig.query.filter_by(key=SOCIAL_LINKS_KEY).first()
    if raw and raw.value:
        try:
            return jsonify(json.loads(raw.value))
        except Exception:
            pass
    return jsonify({'line': '', 'whatsapp': '', 'facebook': '', 'instagram': '', 'wechat': '', 'wechat_qr': ''})

# ─── API: Admin Consultations ────────────────────────────
@app.route('/api/admin/consultations', methods=['GET'])
@admin_required
def admin_list_consultations():
    """列出所有諮詢對話，open 優先"""
    filter_status = request.args.get('status', 'all')
    q = Consultation.query
    if filter_status != 'all':
        q = q.filter_by(status=filter_status)
    items = q.order_by(Consultation.status == 'open', Consultation.updated_at.desc()).all()
    return jsonify([c.to_dict() for c in items])


@app.route('/api/admin/consultations/<int:id>', methods=['GET'])
@admin_required
def admin_get_consultation(id):
    """取得單一諮詢對話內容（含訊息）"""
    consultation = Consultation.query.get_or_404(id)
    # 標記為已讀
    consultation.unread_admin = 0
    db.session.commit()
    return jsonify(consultation.to_dict(include_messages=True))


@app.route('/api/admin/consultations/<int:id>/reply', methods=['POST'])
@admin_required
def admin_reply_consultation(id):
    """管理員回覆訊息"""
    consultation = Consultation.query.get_or_404(id)
    data = request.get_json() or {}
    text = (data.get('text') or '').strip()
    if not text:
        return jsonify({'error': '訊息不可為空'}), 400

    msg = ConsultationMessage(
        consultation_id=consultation.id,
        sender='admin',
        text=text,
    )
    db.session.add(msg)
    consultation.status = 'answered'
    consultation.unread_user = consultation.unread_user + 1
    db.session.commit()
    mark_updated('consultation')
    return jsonify(msg.to_dict())


@app.route('/api/admin/consultations/<int:id>/close', methods=['POST'])
@admin_required
def admin_close_consultation(id):
    """結束諮詢"""
    consultation = Consultation.query.get_or_404(id)
    consultation.status = 'closed'
    db.session.commit()
    mark_updated('consultation')
    return jsonify({'ok': True})


@app.route('/api/admin/consultations/unread-count', methods=['GET'])
@admin_required
def admin_consultations_unread():
    """未讀訊息數量（供 Badge 使用）"""
    count = Consultation.query.filter(
        Consultation.status != 'closed',
        Consultation.unread_admin > 0,
    ).count()
    return jsonify({'count': count})


# ─── API: Home Ticker ──────────────────────────────────────
@app.route('/api/home-ticker', methods=['GET'])
def get_home_ticker():
    t = HomeTicker.query.filter_by(key='default').first()
    if not t:
        return jsonify({'enabled': False, 'items': '[]', 'speed': 20, 'font_size': 14, 'font_weight': '600', 'font_color': '#ffffff', 'bg_color': '#7B2FFF'})
    return jsonify(t.to_dict())


@app.route('/api/admin/home-ticker', methods=['GET'])
@admin_required
def admin_get_home_ticker():
    t = HomeTicker.query.filter_by(key='default').first()
    if not t:
        return jsonify({'enabled': True, 'items': '', 'speed': 20, 'font_size': 14, 'font_weight': '600', 'font_color': '#ffffff', 'bg_color': '#7B2FFF'})
    return jsonify(t.to_dict())


@app.route('/api/admin/home-ticker', methods=['PUT'])
@admin_required
def admin_update_home_ticker():
    data = request.get_json()
    t = HomeTicker.query.filter_by(key='default').first()
    if not t:
        t = HomeTicker(key='default')
        db.session.add(t)
    t.items = data.get('items', t.items)
    t.speed = data.get('speed', t.speed)
    t.font_size = data.get('font_size', t.font_size)
    t.font_weight = data.get('font_weight', t.font_weight)
    t.font_color = data.get('font_color', t.font_color)
    t.bg_color = data.get('bg_color', t.bg_color)
    t.enabled = data.get('enabled', t.enabled)
    db.session.commit()
    mark_updated('home-ticker')
    return jsonify(t.to_dict())


# ─── API: Scrollbar Config ─────────────────────────────────
@app.route('/api/scrollbar', methods=['GET'])
def get_scrollbar():
    sb = ScrollbarConfig.query.filter_by(key='default').first()
    if not sb:
        return jsonify({'enabled': False, 'width': 4, 'thumb_bg': '#7B2FFF', 'thumb_hover': '#9B5FFF', 'content': ''})
    return jsonify(sb.to_dict())


@app.route('/api/admin/scrollbar', methods=['GET'])
@admin_required
def admin_get_scrollbar():
    sb = ScrollbarConfig.query.filter_by(key='default').first()
    if not sb:
        return jsonify({'enabled': True, 'width': 4, 'thumb_bg': '#7B2FFF', 'thumb_hover': '#9B5FFF', 'border_radius': 2, 'content': ''})
    return jsonify(sb.to_dict())


@app.route('/api/admin/scrollbar', methods=['PUT'])
@admin_required
def admin_update_scrollbar():
    data = request.get_json()
    sb = ScrollbarConfig.query.filter_by(key='default').first()
    if not sb:
        sb = ScrollbarConfig(key='default')
        db.session.add(sb)
    sb.width = data.get('width', sb.width)
    sb.track_bg = data.get('track_bg', sb.track_bg)
    sb.thumb_bg = data.get('thumb_bg', sb.thumb_bg)
    sb.thumb_hover = data.get('thumb_hover', sb.thumb_hover)
    sb.border_radius = data.get('border_radius', sb.border_radius)
    sb.content = data.get('content', sb.content)
    sb.enabled = data.get('enabled', sb.enabled)
    db.session.commit()
    mark_updated('scrollbar')
    return jsonify(sb.to_dict())


# ─── API: Page Sections ───────────────────────────────────
@app.route('/api/sections', methods=['GET'])
def get_all_sections():
    sections = PageSection.query.all()
    return jsonify({s.section_key: s.to_dict() for s in sections})


@app.route('/api/sections/<key>', methods=['GET'])
def get_section(key):
    s = PageSection.query.filter_by(section_key=key).first()
    if not s:
        return jsonify({'error': 'Section not found'}), 404
    return jsonify(s.to_dict())


@app.route('/api/admin/sections', methods=['GET'])
@admin_required
def admin_list_sections():
    sections = PageSection.query.order_by(PageSection.id).all()
    return jsonify([s.to_dict() for s in sections])


@app.route('/api/admin/sections/<key>', methods=['PUT'])
@admin_required
def admin_update_section(key):
    s = PageSection.query.filter_by(section_key=key).first()
    if not s:
        return jsonify({'error': 'Section not found'}), 404
    data = request.get_json()
    s.title = data.get('title', s.title)
    s.subtitle = data.get('subtitle', s.subtitle)
    s.content = data.get('content', s.content)
    s.extra = data.get('extra', s.extra)
    s.image = data.get('image', s.image)
    s.image2 = data.get('image2', s.image2)
    s.link = data.get('link', s.link)
    s.link_text = data.get('link_text', s.link_text)
    s.link2 = data.get('link2', s.link2)
    s.link2_text = data.get('link2_text', s.link2_text)
    s.enabled = data.get('enabled', s.enabled)
    db.session.commit()
    mark_updated('sections')
    return jsonify(s.to_dict())


# ─── API: Admin ───────────────────────────────────────────
@app.route('/api/admin/goods', methods=['GET'])
@admin_required
def admin_list_goods():
    goods = Goods.query.all()
    return jsonify([g.to_dict() for g in goods])


@app.route('/api/admin/goods', methods=['POST'])
@admin_required
def admin_add_goods():
    data = request.get_json()
    g = Goods(
        name=data['name'],
        price=data['price'],
        cate_id=data.get('cate_id'),
        content=data.get('content', ''),
        image=data.get('image', ''),
        images=data.get('images', ''),
        detail_images=data.get('detail_images', ''),
    )
    db.session.add(g)
    db.session.commit()
    mark_updated('goods')
    return jsonify(g.to_dict()), 201


@app.route('/api/admin/goods/<int:id>', methods=['PUT'])
@admin_required
def admin_update_goods(id):
    g = Goods.query.get_or_404(id)
    data = request.get_json()
    g.name = data.get('name', g.name)
    g.price = data.get('price', g.price)
    g.cate_id = data.get('cate_id', g.cate_id)
    g.content = data.get('content', g.content)
    g.image = data.get('image', g.image)
    g.images = data.get('images', g.images)
    g.detail_images = data.get('detail_images', g.detail_images)
    g.featured = data.get('featured', g.featured)
    db.session.commit()
    mark_updated('goods')
    return jsonify(g.to_dict())


# ─── Featured Label CRUD (Admin) ───────────────────────────
@app.route('/api/admin/featured-labels', methods=['GET'])
@admin_required
def admin_list_featured_labels():
    labels = FeaturedLabel.query.order_by(FeaturedLabel.sort_order).all()
    return jsonify([l.to_dict() for l in labels])


@app.route('/api/admin/featured-labels', methods=['POST'])
@admin_required
def admin_create_featured_label():
    data = request.get_json()
    name = (data.get('name') or '').strip()
    slug = (data.get('slug') or '').strip()
    color = (data.get('color') or '#7c3aed').strip()
    sort_order = int(data.get('sort_order', 99))
    if not name or not slug:
        return jsonify({'error': '名稱與代碼皆為必填'}), 400
    slug = slugify(slug)
    if FeaturedLabel.query.filter_by(slug=slug).first():
        return jsonify({'error': '代碼已存在'}), 400
    label = FeaturedLabel(slug=slug, name=name, color=color, sort_order=sort_order)
    db.session.add(label)
    db.session.commit()
    mark_updated('goods')
    return jsonify(label.to_dict()), 201


@app.route('/api/admin/featured-labels/<int:id>', methods=['PUT'])
@admin_required
def admin_update_featured_label(id):
    label = FeaturedLabel.query.get_or_404(id)
    data = request.get_json()
    if 'name' in data:
        label.name = data['name'].strip()
    if 'color' in data:
        label.color = data['color'].strip()
    if 'sort_order' in data:
        label.sort_order = int(data['sort_order'])
    db.session.commit()
    mark_updated('goods')
    return jsonify(label.to_dict())


@app.route('/api/admin/featured-labels/<int:id>', methods=['DELETE'])
@admin_required
def admin_delete_featured_label(id):
    label = FeaturedLabel.query.get_or_404(id)
    slug = label.slug
    # 移除所有使用此標籤的商品推薦
    for g in Goods.query.filter_by(featured=slug).all():
        g.featured = ''
    db.session.delete(label)
    db.session.commit()
    mark_updated('goods')
    return jsonify({'ok': True})


# Public: get all featured labels (for frontend)
@app.route('/api/featured-labels', methods=['GET'])
def get_featured_labels():
    labels = FeaturedLabel.query.order_by(FeaturedLabel.sort_order).all()
    return jsonify([l.to_dict() for l in labels])


@app.route('/api/admin/goods/<int:id>', methods=['DELETE'])
@admin_required
def admin_delete_goods(id):
    g = Goods.query.get_or_404(id)
    db.session.delete(g)
    db.session.commit()
    mark_updated('goods')
    return jsonify({'ok': True})


# 批量設定商品推薦狀態
@app.route('/api/admin/goods/featured/batch', methods=['POST'])
@admin_required
def admin_batch_featured():
    data = request.get_json()
    updates = data.get('updates', [])
    if not isinstance(updates, list):
        return jsonify({'error': '格式錯誤'}), 400
    for item in updates:
        gid = item.get('id')
        ft = item.get('featured', '')
        if gid:
            g = Goods.query.get(gid)
            if g:
                g.featured = ft
    db.session.commit()
    mark_updated('goods')
    return jsonify({'ok': True, 'count': len(updates)})


@app.route('/api/admin/orders', methods=['GET'])
@admin_required
def admin_list_orders():
    orders = Order.query.order_by(Order.id.desc()).all()
    return jsonify([o.to_dict() for o in orders])


@app.route('/api/admin/orders/<int:id>', methods=['PUT'])
@admin_required
def admin_update_order(id):
    o = Order.query.get_or_404(id)
    data = request.get_json()
    o.status = data.get('status', o.status)
    db.session.commit()
    return jsonify(o.to_dict())


@app.route('/api/admin/categories', methods=['GET'])
@admin_required
def admin_list_categories():
    parents = Category.query.filter_by(parent_id=None).order_by(Category.sort_order, Category.id).all()
    return jsonify([p.to_dict(include_children=True) for p in parents])


@app.route('/api/admin/categories', methods=['POST'])
@admin_required
def admin_add_category():
    data = request.get_json()
    name = (data.get('name') or '').strip()
    if not name:
        return jsonify({'error': '分類名稱不可為空'}), 400
    parent_id = data.get('parent_id')
    color = data.get('color', '#669f35')
    raw_slug = (data.get('slug') or '').strip()
    if not raw_slug:
        raw_slug = slugify(name)
    base_slug = raw_slug
    counter = 1
    while Category.query.filter_by(slug=raw_slug).first():
        raw_slug = f'{base_slug}-{counter}'
        counter += 1
    max_order = db.session.query(db.func.max(Category.sort_order)).filter_by(parent_id=parent_id).scalar() or 0
    c = Category(name=name, slug=raw_slug, parent_id=parent_id, sort_order=max_order + 1, color=color)
    db.session.add(c)
    db.session.commit()
    mark_updated('categories')
    return jsonify(c.to_dict()), 201


@app.route('/api/admin/categories/<int:id>', methods=['PUT'])
@admin_required
def admin_update_category(id):
    c = Category.query.get_or_404(id)
    data = request.get_json()
    name = data.get('name')
    if name is not None:
        name = name.strip()
        if not name:
            return jsonify({'error': '分類名稱不可為空'}), 400
        c.name = name
    raw_slug = data.get('slug')
    if raw_slug is not None:
        raw_slug = (raw_slug or '').strip()
        if not raw_slug:
            raw_slug = slugify(c.name)
        base_slug = raw_slug
        counter = 1
        while True:
            existing = Category.query.filter_by(slug=raw_slug).first()
            if (not existing) or (existing.id == id):
                break
            raw_slug = f'{base_slug}-{counter}'
            counter += 1
        c.slug = raw_slug
    if 'sort_order' in data:
        c.sort_order = data['sort_order']
    if 'color' in data:
        c.color = data['color']
    if 'parent_id' in data:
        new_parent = data['parent_id']
        if new_parent == id:
            return jsonify({'error': '分類不能是自己的父分類'}), 400
        c.parent_id = new_parent
    db.session.commit()
    mark_updated('categories')
    return jsonify(c.to_dict())


@app.route('/api/admin/categories/<int:id>', methods=['DELETE'])
@admin_required
def admin_delete_category(id):
    c = Category.query.get_or_404(id)
    Goods.query.filter_by(cate_id=id).update({'cate_id': None})
    Category.query.filter_by(parent_id=id).update({'parent_id': None})
    db.session.delete(c)
    db.session.commit()
    mark_updated('categories')
    return jsonify({'ok': True})


# ─── API: Site Config ──────────────────────────────────────
@app.route('/api/admin/latest-update', methods=['GET'])
@admin_required
def admin_latest_update():
    cfg = SiteConfig.query.filter_by(key='last_updated_section').first()
    return jsonify({'section': cfg.value if cfg else ''})


# ─── API: Upload ────────────────────────────────────────────
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/upload', methods=['POST'])
@admin_required
def upload_image():
    if 'file' not in request.files:
        return jsonify({'error': '沒有檔案'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': '沒有選擇檔案'}), 400
    if not allowed_file(file.filename):
        return jsonify({'error': '不支援的檔案格式'}), 400
    ext = file.filename.rsplit('.', 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)
    return jsonify({'url': f'/uploads/{filename}'})


@app.route('/uploads/<path:filename>')
def serve_uploads(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)


@app.route('/carousel/<path:filename>')
def serve_carousel(filename):
    return send_from_directory(CAROUSEL_FOLDER, filename)


# ─── SPA fallback ─────────────────────────────────────────
@app.route('/')
def serve():
    response = send_from_directory(app.static_folder, 'index.html')
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response


@app.route('/assets/<path:filename>')
def serve_assets(filename):
    response = send_from_directory(app.static_folder, f'assets/{filename}')
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response


# ─── Init ─────────────────────────────────────────────────
def init_data():
    db.create_all()

    # Migrate: add delivery column to Order table if missing
    from sqlalchemy import inspect
    inspector = inspect(db.engine)

    # Seed default featured labels if none exist
    seed_featured_labels()

    # Migrate: ensure featured_label table exists (create_all doesn't add new tables to existing DB)
    existing_tables = inspector.get_table_names()
    if 'featured_label' not in existing_tables:
        db.session.execute(db.text('''
            CREATE TABLE featured_label (
                id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
                slug VARCHAR(50) NOT NULL UNIQUE,
                name VARCHAR(50) NOT NULL,
                color VARCHAR(20) DEFAULT '#7c3aed',
                sort_order INTEGER DEFAULT 0
            )
        '''))
        db.session.commit()
        seed_featured_labels()

    existing_cols = [c['name'] for c in inspector.get_columns('order')]
    if 'delivery' not in existing_cols:
        db.session.execute(db.text('ALTER TABLE "order" ADD COLUMN delivery VARCHAR(30) DEFAULT \'hct\''))
        db.session.commit()
    if 'email' not in existing_cols:
        db.session.execute(db.text('ALTER TABLE "order" ADD COLUMN email VARCHAR(100) DEFAULT \'\''))
        db.session.commit()
    if 'product_id' not in existing_cols:
        db.session.execute(db.text('ALTER TABLE "order" ADD COLUMN product_id INTEGER'))
        db.session.commit()

    # Migrate existing categories: add slug & color if missing
    for cat in Category.query.all():
        if not cat.slug:
            base = slugify(cat.name)
            s = base
            n = 1
            while Category.query.filter(Category.slug == s, Category.id != cat.id).first():
                s = f'{base}-{n}'
                n += 1
            cat.slug = s
        if not cat.color:
            cat.color = '#669f35'
    db.session.commit()

    if not Category.query.filter_by(parent_id=None).first():
        c1 = Category(name='全部商品', slug='all', color='#669f35')
        c2 = Category(name='助聽器', slug='hearing', color='#c72f40')
        c3 = Category(name='驅鼠器', slug='mouse', color='#5a3b80')
        c4 = Category(name='綠能系統', slug='green', color='#1c8e4e')
        c5 = Category(name='露營電源', slug='camp', color='#de8e9c')
        c6 = Category(name='除溼棒', slug='dehumidifier', color='#577dac')
        c7 = Category(name='戶外用品', slug='outdoor', color='#ff6200')
        c8 = Category(name='健康生活', slug='health', color='#9f6326')
        c9 = Category(name='3C數碼', slug='3c', color='#3a1d3e')
        c10 = Category(name='家用電器', slug='appliance', color='#0153a5')
        for c in [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10]:
            db.session.add(c)
        db.session.commit()
        # Add subcategories
        sub_cats = [
            # 3C數碼 subcategories
            Category(name='藍牙耳機', slug='bluetooth-headset', parent_id=c9.id, color='#3a1d3e'),
            Category(name='機械鍵盤', slug='mechanical-keyboard', parent_id=c9.id, color='#3a1d3e'),
            Category(name='智慧手錶', slug='smart-watch', parent_id=c9.id, color='#3a1d3e'),
            # 家用電器 subcategories
            Category(name='空氣清淨機', slug='air-purifier', parent_id=c10.id, color='#0153a5'),
            Category(name='吸塵器', slug='vacuum', parent_id=c10.id, color='#0153a5'),
            # 戶外用品 subcategories
            Category(name='露營燈', slug='camp-light', parent_id=c7.id, color='#ff6200'),
            Category(name='登山背包', slug='hiking-bag', parent_id=c7.id, color='#ff6200'),
            # 健康生活 subcategories
            Category(name='按摩器材', slug='massage', parent_id=c8.id, color='#9f6326'),
            Category(name='保健食品', slug='supplement', parent_id=c8.id, color='#9f6326'),
        ]
        for s in sub_cats:
            db.session.add(s)
        db.session.commit()

    if not Admin.query.filter_by(user='admin').first():
        admin = Admin(user='admin')
        admin.set_password('123456')
        db.session.add(admin)
        db.session.commit()

    if not Goods.query.first():
        sample_goods = [
            Goods(name='藍牙耳機', price=599, cate_id=1, content='无线降噪耳机，续航30小时', image='https://picsum.photos/seed/ear/400/400'),
            Goods(name='機械鍵盤', price=1299, cate_id=1, content='青轴手感，RGB背光', image='https://picsum.photos/seed/kb/400/400'),
            Goods(name='智慧手錶', price=2499, cate_id=2, content='心率监测、GPS定位', image='https://picsum.photos/seed/watch/400/400'),
            Goods(name='便攜行動電源', price=799, cate_id=3, content='20000mAh大容量', image='https://picsum.photos/seed/power/400/400'),
            Goods(name='USB-C 充電線', price=199, cate_id=3, content='編織線材，耐用不易斷', image='https://picsum.photos/seed/cable/400/400'),
            Goods(name='平板支架', price=459, cate_id=1, content='鋁合金可調角度', image='https://picsum.photos/seed/stand/400/400'),
        ]
        for g in sample_goods:
            db.session.add(g)
        db.session.commit()

    # Initialize carousel items
    if not CarouselItem.query.first():
        default_carousel = [
            CarouselItem(sort_order=1, tag='精選生活美學', title='找到屬於你的理想生活', description='從數位配件到生活好物，精挑細選，只為你。', link_url='/goods', link_text='開始選購 →', image_url='/carousel/1.jpg', enabled=True),
            CarouselItem(sort_order=2, tag='限時特惠', title='全館滿千免運', description='全站消費滿千免運費，優惠活動火熱進行中！', link_url='/goods', link_text='開始選購 →', image_url='/carousel/2.jpg', enabled=True),
            CarouselItem(sort_order=3, tag='新品上市', title='春季新品上市', description='春天嶄新系列，陪你迎接每一個好日子。', link_url='/goods', link_text='開始選購 →', image_url='/carousel/3.jpg', enabled=True),
            CarouselItem(sort_order=4, tag='精選推薦', title='嚴選優質好物', description='專業團隊嚴選，品質有保障，放心選購。', link_url='/goods', link_text='開始選購 →', image_url='/carousel/4.jpg', enabled=True),
            CarouselItem(sort_order=5, tag='熱銷商品', title='人氣暢銷商品', description='超過萬名顧客推薦，回購率超過九成。', link_url='/goods', link_text='開始選購 →', image_url='/carousel/5.jpg', enabled=True),
            CarouselItem(sort_order=6, tag='品質保證', title='安心購物保障', description='七天鑑賞期、24小時客服，全方位守護你的購物。', link_url='/goods', link_text='開始選購 →', image_url='/carousel/6.jpg', enabled=True),
        ]
        for item in default_carousel:
            db.session.add(item)
        db.session.commit()

    # Initialize banner config
    if not BannerConfig.query.first():
        b = BannerConfig(
            key='default',
            content='★ 歡迎來到梨子購物網 ★',
            enabled=True,
            font_size=13,
            font_weight='bold',
            font_color='#7B2FFF',
            bg_color='#ffffff',
            bg_gradient='linear-gradient(90deg, #fff 0%, #f5f0ff 50%, #fff 100%)',
            use_gradient=True,
        )
        db.session.add(b)
        db.session.commit()

    # Initialize home ticker
    if not HomeTicker.query.first():
        import json as _json
        default_items = _json.dumps([
            {'text': '全站滿千免運費', 'icon': '★'},
            {'text': '新會員首購現折 50 元', 'icon': '★'},
            {'text': '每日精選商品限時特價', 'icon': '★'},
        ])
        t = HomeTicker(
            key='default',
            items=default_items,
            speed=20,
            font_size=14,
            font_weight='600',
            font_color='#ffffff',
            bg_color='#7B2FFF',
            enabled=True,
        )
        db.session.add(t)
        db.session.commit()

    # Initialize scrollbar config
    if not ScrollbarConfig.query.first():
        sb = ScrollbarConfig(
            key='default',
            width=4,
            track_bg='transparent',
            thumb_bg='#7B2FFF',
            thumb_hover='#9B5FFF',
            border_radius=2,
            content='',
            enabled=True,
        )
        db.session.add(sb)
        db.session.commit()

    # Initialize page sections
    if not PageSection.query.first():
        default_sections = [
            # Home - Hero
            PageSection(section_key='hero', title='找到屬於你的理想生活', subtitle='精選生活美學', content='從數位配件到生活好物，精挑細選，只為你。', link='/goods', link_text='開始選購 →', link2='#features', link2_text='了解更多'),
            # Home - Stats
            PageSection(section_key='home_stats', title='50K+|4.9|99%|7|24h', subtitle='滿意顧客|平均評分|出貨達成率|天鑑賞期|客服在線', content='customers|rating|shipping|sample_days|support'),
            # Home - Features
            PageSection(section_key='home_features', title='為什麼選擇我們', subtitle='服務特色', content='每個環節都以顧客滿意為目標，購物就是這麼簡單。', extra='[{"icon":"◆","title":"精選好物","desc":"從生活所需到質感配件，嚴格挑選每件商品，只給你最合適的。"},{"icon":"⚡","title":"快速出貨","desc":"每日出貨，24 小時內處理訂單，讓期待不必久等。"},{"icon":"🔒","title":"安全支付","desc":"支援多元支付，全程 SSL 加密，交易記錄完整可查。"},{"icon":"↩","title":"七天退貨","desc":"收到商品後七天內可退貨，購物零風險，安心無負擔。"},{"icon":"🎧","title":"線上客服","desc":"遇到任何問題，隨時線上回覆，即時為你解決疑難。"},{"icon":"★","title":"會員福利","desc":"加入會員，累積消費回饋，享有不定期專屬優惠。"}]'),
            # Home - CTA
            PageSection(section_key='home_cta', title='準備好開始了', subtitle='立即行動', content='瀏覽精選商品，找到適合你的那一件。', link='/goods', link_text='開始選購 →'),
            # Home - CTA Perks
            PageSection(section_key='home_cta_perks', title='退貨保障|快速配送|安全支付|線上客服', subtitle='7 天鑑賞|24h 出貨|SSL 加密|24h 服務', content='↩|🚚|🔒|🎧'),
            # Home - Testimonials
            PageSection(section_key='home_testimonials', title='真實回饋', subtitle='顧客好評', content='來自顧客的回饋，是我們最在意的事。', extra='[{"text":"包裝仔細、商品與描述完全一致，客服回覆快速，是會再回購的店。","name":"林小姐","role":"台北","metric":"回購 3 次"},{"text":"第一次購買就被圈粉了，價錢合理、質感好，身邊朋友都問我在哪買的。","name":"黃先生","role":"新北","metric":"消費 ¥5,000+"},{"text":"退貨流程很順暢，客服態度很好。現在家裡需要什麼都先來這裡找。","name":"陳小姐","role":"高雄","metric":"會員 2 年"},{"text":"頁面設計乾淨舒服，商品資訊清楚，下標後很快就收到，很棒的體驗。","name":"王先生","role":"台中","metric":"消費 ¥8,000+"}]'),
            # About - Hero
            PageSection(section_key='about_hero', title='關於我們', subtitle='ABOUT US', content='我們相信好的生活，來自每一個用心的選擇。從成立第一天起，就致力於為顧客找到兼具質感與實用性的好物。'),
            # About - Story
            PageSection(section_key='about_story', title='用心挑選，只為你的理想生活', subtitle='OUR STORY', content='我們成立於 2020 年，從一個小小的線上代購工作室開始，經過數年的努力，逐步發展成為一個值得信賴的生活風格購物平台。\n\n我們的核心理念很簡單：不僅要賣商品，更要賣一份信任。每一件商品從挑選、上架到出貨，都由團隊親自把關。我們相信，顧客買的不只是一件商品，更是一種生活態度的選擇。', link='/goods', link_text='探索商品 →'),
            # About - Stats
            PageSection(section_key='about_stats', title='5萬+|4.9★|50+|99%', subtitle='滿意顧客|平均評分|精選品牌|出貨達成率', content='customers|rating|brands|shipping'),
            # About - Timeline
            PageSection(section_key='about_timeline', title='成長足跡', subtitle='MILESTONE', extra='[{"year":"2020","event":"公司成立，從網路代購起步，專營日本質感生活用品。"},{"year":"2021","event":"正式上線自有商城，月銷售突破 1,000 件，客服滿意度達 95%。"},{"year":"2022","event":"拓展商品線至數位配件與戶外用品，引進超過 50 個品牌代理。"},{"year":"2023","event":"會員人數突破 3 萬人，完成品牌視覺升級與全站 HTTPS 加密。"},{"year":"2024","event":"推出自有物流整合服務，全台配送天數縮短至平均 1.8 天。"},{"year":"2025","event":"累計服務超過 5 萬名顧客，評價維持 4.9 星，持續成長中。"}]'),
            # About - Values
            PageSection(section_key='about_values', title='核心理念', subtitle='VALUES', extra='[{"icon":"◆","title":"嚴選品質","desc":"每件商品皆由團隊親自把關，拒絕妥協於品質，只推薦真正值得購買的好物。"},{"icon":"⚡","title":"極速服務","desc":"24 小時出貨、專業客服即時回覆，任何問題在當天處理，讓你購物無後顧之憂。"},{"icon":"🔒","title":"誠信交易","desc":"價格透明、資訊公開，所有交易經過 SSL 加密保護，讓你安心消費。"},{"icon":"↩","title":"無憂退換","desc":"7 天內可無條件退貨，退款迅速，保障每一位顧客的消費權益。"}]'),
            # About - Team
            PageSection(section_key='about_team', title='核心團隊', subtitle='TEAM', extra='[{"name":"張明遠","role":"創辦人兼執行長","desc":"擁有 10 年電商運營經驗，致力於打造用戶首選的生活風格購物平台。"},{"name":"林怡君","role":"商品總監","desc":"負責商品開發與供應鏈管理，堅持每一件商品都必須通過品質檢測。"},{"name":"陳建志","role":"技術長","desc":"帶領工程團隊打造流暢的購物體驗，專注於速度與安全性。"},{"name":"黃雅琪","role":"客戶體驗總監","desc":"以顧客角度出發，設計每一個服務環節，追求 100% 滿意度。"}]'),
            # About - CTA
            PageSection(section_key='about_cta', title='歡迎與我們一起探索好物', subtitle='', content='有任何問題，隨時歡迎聯繫客服團隊。', link='/goods', link_text='開始選購 →', link2='/contact', link2_text='聯繫我們'),
            # Contact - Info Cards
            PageSection(section_key='contact_info', title='公司地址|客服電話|電子郵件|LINE 官方', subtitle='台北市信義區松山路 100 號 8 樓|(02) 2766-8888|service@example.com|@example_shop', extra='[{"icon":"📍","title":"公司地址","content":"台北市信義區松山路 100 號 8 樓","sub":"捷運永春站步行 5 分鐘"},{"icon":"📞","title":"客服電話","content":"(02) 2766-8888","sub":"週一至週五 09:00–18:00"},{"icon":"✉","title":"電子郵件","content":"service@example.com","sub":"24 小時內回覆"},{"icon":"💬","title":"LINE 官方","content":"@example_shop","sub":"搜尋加入，好禮不漏接"}]'),
            # Contact - FAQ
            PageSection(section_key='contact_faq', title='常見問題', subtitle='', extra='[{"q":"運費怎麼計算？","a":"單筆訂單滿 ¥499 免運，未滿 ¥499 酌收 ¥60 物流費。"},{"q":"多久會收到商品？","a":"下單後 24 小時內出貨，宅配約 2–3 個工作天送到。"},{"q":"如何辦理退貨？","a":"收到商品 7 天內可申請退貨，請私訊客服或來電辦理。"},{"q":"可以超商取貨嗎？","a":"目前支援 7-ELEVEN、全家、萊爾富門市取貨。"},{"q":"支援哪些付款方式？","a":"信用卡、金融卡轉帳、 LINE Pay、街口支付、超商代碼繳費。"},{"q":"如何修改訂單？","a":"下單後 2 小時內可聯絡客服修改，超過恕無法更改。"}]'),
            # Contact - Form header
            PageSection(section_key='contact_hero', title='聯繫我們', subtitle='GET IN TOUCH', content='有任何問題或建議，歡迎透過以下方式與我們聯繫，我們會盡快回覆您。'),
            # Terms Page
            PageSection(section_key='terms_page', title='服務條款', subtitle='2025 年 1 月 1 日', content='請在使用本網站服務前，仔細閱讀以下服務條款。一旦開始使用本網站，即表示您已同意接受本條款之約束。'),
            # Return Policy Page
            PageSection(section_key='return_policy_page', title='退貨政策', subtitle='', content='我們致力於提供安心的購物保障。以下為完整的退貨、退款須知，請詳閱以保障您的權益。'),
            # Help Page
            PageSection(section_key='help_page', title='使用幫助', subtitle='', content='找到您需要的答案，或透過其他管道聯絡我們的客服團隊。'),
        ]
        for s in default_sections:
            db.session.add(s)
        db.session.commit()


if __name__ == '__main__':
    with app.app_context():
        init_data()
    debug = os.environ.get('FLASK_DEBUG', 'False').lower() in ('true', '1', 'yes')
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=debug)
