from django.test import TestCase
from django.http import HttpRequest
from django.contrib.messages.storage.fallback import FallbackStorage
from django.contrib.messages import get_messages
from shop.models import Product, Category
from shop.views import cart, mycart


class CartTestCase(TestCase):
    def setUp(self):
        self.category = Category.objects.create(name="Test Category")
        self.product1 = Product.objects.create(
            name="Test Product 1",
            price=100.00,
            category=self.category
        )
        self.product2 = Product.objects.create(
            name="Test Product 2",
            price=200.00,
            category=self.category
        )

    def _setup_request_with_session(self):
        request = HttpRequest()
        request.session = {}
        messages = FallbackStorage(request)
        request._messages = messages
        return request

    def test_add_to_cart_session_storage(self):
        request = self._setup_request_with_session()
        
        cart(request, self.product1.slug)
        
        session = request.session["data"]
        self.assertIn(self.product1.slug, session["items"])
        self.assertEqual(session["count"], 1)
        self.assertEqual(session["price"], 100.00)
        
        cart(request, self.product2.slug)
        
        session = request.session["data"]
        self.assertIn(self.product1.slug, session["items"])
        self.assertIn(self.product2.slug, session["items"])
        self.assertEqual(session["count"], 2)
        self.assertEqual(session["price"], 300.00)

    def test_duplicate_product_add_message(self):
        request = self._setup_request_with_session()
        
        cart(request, self.product1.slug)
        cart(request, self.product1.slug)
        
        messages = list(get_messages(request))
        duplicate_message_found = any(
            "Already added to cart" in str(message) for message in messages
        )
        self.assertTrue(duplicate_message_found)
        
        session = request.session["data"]
        self.assertEqual(session["count"], 1)
        self.assertEqual(session["price"], 100.00)
        self.assertEqual(session["items"].count(self.product1.slug), 1)

    def test_mycart_view_returns_products(self):
        from unittest.mock import patch
        
        request = self._setup_request_with_session()
        cart(request, self.product1.slug)
        cart(request, self.product2.slug)
        
        with patch('shop.views.render') as mock_render:
            mock_render.return_value = ""
            mycart(request)
            
            call_args = mock_render.call_args
            context_products = call_args[0][2]["products"]
            
            self.assertIn(self.product1, context_products)
            self.assertIn(self.product2, context_products)
            self.assertEqual(len(context_products), 2)
            self.assertEqual(context_products.model, Product)
            self.assertTrue(hasattr(context_products, 'filter'))

    def test_checkout_clears_session(self):
        from shop.views import checkout
        
        request = self._setup_request_with_session()
        cart(request, self.product1.slug)
        cart(request, self.product2.slug)
        
        self.assertIn("data", request.session)
        session_before = request.session["data"]
        self.assertEqual(session_before["count"], 2)
        
        checkout(request)
        
        self.assertNotIn("data", request.session)
