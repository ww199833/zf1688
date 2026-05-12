import os
from functools import wraps
from flask import Flask, render_template, request, redirect, url_for, flash, session
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', os.urandom(32).hex())
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///shop.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = 'static/uploads'
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

db = SQLAlchemy(app)


# ─── Models ───────────────────────────────────────────────
class Category(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    goods = db.relationship('Goods', backref='category', lazy=True)


class Goods(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Float, nullable=False)
    content = db.Column(db.Text, default='')
    cate_id = db.Column(db.Integer, db.ForeignKey('category.id'))


class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    address = db.Column(db.String(200), nullable=False)
    goods = db.Column(db.String(100), nullable=False)
    num = db.Column(db.Integer, default=1)
    remark = db.Column(db.Text, default='')


class Admin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user = db.Column(db.String(20), unique=True, nullable=False)
    pwd_hash = db.Column(db.String(256), nullable=False)

    def set_password(self, pwd):
        self.pwd_hash = generate_password_hash(pwd)

    def check_password(self, pwd):
        return check_password_hash(self.pwd_hash, pwd)


# ─── Auth Decorator ───────────────────────────────────────
def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get('admin_id'):
            flash('請先登入', 'error')
            return redirect(url_for('admin_login'))
        return f(*args, **kwargs)
    return decorated


# ───前台頁面 ─────────────────────────────────────────────
@app.route('/')
def index():
    cate = Category.query.all()
    goods = Goods.query.all()
    return render_template('index.html', cate=cate, goods=goods)


@app.route('/goods')
def goods():
    cate = Category.query.all()
    cid = request.args.get('cid', 0, type=int)
    if cid:
        goods = Goods.query.filter_by(cate_id=cid).all()
    else:
        goods = Goods.query.all()
    return render_template('goods.html', cate=cate, goods=goods, cid=cid)


@app.route('/intro')
def intro():
    return render_template('intro.html')


@app.route('/buy', methods=['GET', 'POST'])
def buy():
    goods = Goods.query.all()
    if request.method == 'POST':
        order = Order(
            name=request.form['name'],
            phone=request.form['phone'],
            address=request.form['address'],
            goods=request.form['goods'],
            num=request.form['num'],
            remark=request.form.get('remark', '')
        )
        db.session.add(order)
        db.session.commit()
        flash('提交成功，我們會盡快聯繫您！', 'success')
        return redirect(url_for('buy'))
    return render_template('buy.html', goods=goods)


# ───後台頁面 ─────────────────────────────────────────────
@app.route('/admin/login', methods=['GET', 'POST'])
def admin_login():
    if session.get('admin_id'):
        return redirect(url_for('admin_home'))
    if request.method == 'POST':
        user = request.form['user']
        pwd = request.form['pwd']
        admin = Admin.query.filter_by(user=user).first()
        if admin and admin.check_password(pwd):
            session['admin_id'] = admin.id
            session['admin_user'] = admin.user
            flash('登入成功', 'success')
            return redirect(url_for('admin_home'))
        flash('帳號或密碼錯誤', 'error')
    return render_template('admin_login.html')


@app.route('/admin/logout')
def admin_logout():
    session.clear()
    flash('已登出', 'info')
    return redirect(url_for('admin_login'))


@app.route('/admin')
@login_required
def admin_home():
    return render_template('admin_home.html')


@app.route('/admin/goods')
@login_required
def admin_goods():
    goods = Goods.query.all()
    cate = Category.query.all()
    return render_template('admin_goods.html', goods=goods, cate=cate)


@app.route('/admin/goods/add', methods=['POST'])
@login_required
def admin_goods_add():
    g = Goods(
        name=request.form['name'],
        price=request.form['price'],
        cate_id=request.form['cid'],
        content=request.form.get('content', '')
    )
    db.session.add(g)
    db.session.commit()
    flash('商品已新增', 'success')
    return redirect(url_for('admin_goods'))


@app.route('/admin/goods/del/<int:id>')
@login_required
def admin_goods_del(id):
    g = Goods.query.get_or_404(id)
    db.session.delete(g)
    db.session.commit()
    flash('商品已刪除', 'success')
    return redirect(url_for('admin_goods'))


@app.route('/admin/orders')
@login_required
def admin_orders():
    orders = Order.query.order_by(Order.id.desc()).all()
    return render_template('admin_orders.html', orders=orders)


# ───初始化數據 ───────────────────────────────────────────
def init_data():
    if not Category.query.first():
        db.session.add(Category(name='熱門商品'))
        db.session.add(Category(name='新品上市'))
        db.session.add(Category(name='特惠專區'))
        db.session.commit()

    if not Admin.query.filter_by(user='admin').first():
        admin = Admin(user='admin')
        admin.set_password('123456')
        db.session.add(admin)
        db.session.commit()


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        init_data()
    debug = os.environ.get('FLASK_DEBUG', 'False').lower() in ('true', '1', 'yes')
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=debug)
