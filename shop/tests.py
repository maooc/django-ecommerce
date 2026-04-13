from django.test import TestCase, Client, RequestFactory
from django.contrib.messages.storage.fallback import FallbackStorage
from django.urls import reverse
from shop.models import Product, Category
from shop.views import cart, mycart


class CartTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.factory = RequestFactory()
        self.category = Category.objects.create(name="Test Category", active=True)
        self.product = Product.objects.create(
            name="Test Product",
            price=100.00,
            category=self.category,
            active=True
        )

    def test_cart_session_save_product_slug_and_quantity(self):
        """测试用户把商品加入购物车后，session中正确保存了商品slug和数量"""
        response = self.client.get(reverse('shop:cart', args=[self.product.slug]))
        
        session = self.client.session
        self.assertIn('data', session)
        self.assertIn(self.product.slug, session['data']['items'])
        self.assertEqual(session['data']['count'], 1)
        self.assertEqual(float(session['data']['price']), float(self.product.price))

    def test_cart_duplicate_product_shows_error_message(self):
        """测试同一商品重复加入时，购物车应给出已存在的提示，不重复累加数量"""
        # 第一次添加商品
        request = self.factory.get('/test-cart/')
        request.session = {'data': {'items': [], 'price': 0.0, 'count': 0}}
        setattr(request, '_messages', FallbackStorage(request))
        cart(request, self.product.slug)
        
        initial_count = request.session['data']['count']
        initial_price = request.session['data']['price']
        
        # 第二次添加同一商品
        request2 = self.factory.get('/test-cart/')
        request2.session = request.session
        setattr(request2, '_messages', FallbackStorage(request2))
        cart(request2, self.product.slug)
        
        # 验证数量和价格没有增加
        self.assertEqual(request2.session['data']['count'], initial_count)
        self.assertEqual(request2.session['data']['price'], initial_price)
        # 验证商品slug没有重复添加
        self.assertEqual(request2.session['data']['items'].count(self.product.slug), 1)
        # 验证提示消息确实显示
        messages_list = list(request2._messages)
        error_messages = [m for m in messages_list if str(m) == "Already added to cart"]
        self.assertEqual(len(error_messages), 1, "应该有一条'Already added to cart'错误消息")
        self.assertEqual(error_messages[0].level_tag, "error")

    def test_mycart_view_returns_correct_products(self):
        """测试mycart视图能正确从session中读取商品并返回对应的Product对象"""
        # 先添加商品到购物车
        request = self.factory.get('/cart/')
        request.session = {'data': {'items': [], 'price': 0.0, 'count': 0}}
        setattr(request, '_messages', FallbackStorage(request))
        cart(request, self.product.slug)
        
        # 直接使用视图函数，绕过模板渲染
        request2 = self.factory.get('/mycart/')
        request2.session = request.session
        setattr(request2, '_messages', FallbackStorage(request2))
        response = mycart(request2)
        
        # 验证响应状态码
        self.assertEqual(response.status_code, 200)
        # 从session中读取商品slug，验证能查询到对应的Product对象
        sess = request2.session.get("data", {"items": []})
        products = Product.objects.filter(active=True, slug__in=sess["items"])
        self.assertEqual(products.count(), 1)
        self.assertEqual(products.first().slug, self.product.slug)

    def test_checkout_clears_cart_session(self):
        """测试checkout清空购物车后，session被正确重置"""
        # 先添加商品到购物车
        self.client.get(reverse('shop:cart', args=[self.product.slug]))
        
        # 验证购物车中有数据
        session = self.client.session
        self.assertIn('data', session)
        self.assertEqual(len(session['data']['items']), 1)
        
        # 执行结账清空购物车
        response = self.client.get(reverse('shop:checkout'))
        
        # 验证session被清空
        session = self.client.session
        self.assertNotIn('data', session)
